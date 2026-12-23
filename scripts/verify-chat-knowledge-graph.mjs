// Local SQLite + fake AI binding contract test; does not claim live D1/AI parity.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import ts from 'typescript';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drbulja-kg-'));
const root = new URL('../', import.meta.url);
const file = (name) => fs.readFileSync(new URL(name, root), 'utf8');
try {
  for (const name of ['extraction','indexing','retrieval']) {
    const source = file(`src/queries/chatbot-knowledge-graph/${name}.ts`);
    const js = ts.transpileModule(source, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/from "\.\/([a-z]+)"/g,'from "./$1.mjs"');
    fs.writeFileSync(path.join(dir,`${name}.mjs`),js);
  }
  // Execute the real worker entry with stubbed EmDash/graph imports, testing
  // dispatch without deploying or calling any live services.
  const workerJs = ts.transpileModule(file('src/worker.ts'), {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
    .replace('"@emdash-cms/cloudflare/worker"','"./emdash-stub.mjs"')
    .replace('"@queries/chatbot-knowledge-graph"','"./graph-stub.mjs"');
  fs.writeFileSync(path.join(dir,'worker.mjs'),workerJs);
  fs.writeFileSync(path.join(dir,'emdash-stub.mjs'), 'export default {}; export const PluginBridge = {}; export let calls = 0; export const createScheduledHandler = () => () => { calls++; };');
  fs.writeFileSync(path.join(dir,'graph-stub.mjs'), 'export let calls = 0; export async function runKnowledgeGraphIndexer() { calls++; }');
  const worker=(await import(pathToFileURL(path.join(dir,'worker.mjs')).href)).default;
  const cmsStub=await import(pathToFileURL(path.join(dir,'emdash-stub.mjs')).href);
  const graphStub=await import(pathToFileURL(path.join(dir,'graph-stub.mjs')).href);
  const EMDASH_CRON='*/5 * * * *';
  const KG_CRON='2-57/5 * * * *';
  const tick=async(minute,mode,cron)=>{
    const tasks=[];
    await worker.scheduled({cron,scheduledTime:Date.UTC(2026,0,1,12,minute)}, {KG_BACKFILL_MODE:mode}, {waitUntil:p=>tasks.push(p)});
    await Promise.all(tasks);
  };
  for(let minute=0;minute<60;minute+=5) await tick(minute,'false',EMDASH_CRON);
  assert.equal(cmsStub.calls,12,'EmDash retains every five-minute tick');
  assert.equal(graphStub.calls,0,'EmDash tick never starts KG concurrently');
  for(let minute=2;minute<60;minute+=5) await tick(minute,'false',KG_CRON);
  assert.equal(graphStub.calls,2,'regular KG only at :00 and :30');
  assert.equal(cmsStub.calls,12,'KG tick never starts EmDash concurrently');
  for(let minute=2;minute<60;minute+=5) await tick(minute,'true',KG_CRON);
  assert.equal(cmsStub.calls,12);
  assert.equal(graphStub.calls,14,'backfill runs every five minutes');
  await tick(7,undefined,KG_CRON);
  assert.equal(graphStub.calls,14,'missing flag defaults to normal');
  await tick(30,'true','0 * * * *');
  assert.equal(graphStub.calls,14,'unrelated cron never runs KG');
  const config=ts.parseConfigFileTextToJson('wrangler.jsonc',file('wrangler.jsonc')).config;
  assert.deepEqual(config.triggers.crons,[EMDASH_CRON,KG_CRON]);
  assert.equal(config.vars.KG_BACKFILL_MODE,'true','temporary production backfill remains explicitly enabled');
  const {extractionPrompt,parseGraphFacts} = await import(pathToFileURL(path.join(dir,'extraction.mjs')).href);
  const prompt=extractionPrompt();
  assert.match(prompt,/exactly one valid JSON object/i);
  assert.match(prompt,/no explanation, Markdown, code fence, comments, or trailing commas/i);
  assert.match(prompt,/literal backslash/i);
  assert.match(prompt,/JSON\.parse without repair/i);
  const {runKnowledgeGraphIndexer:runKnowledgeGraphIndexerImpl} = await import(pathToFileURL(path.join(dir,'indexing.mjs')).href);
  const runKnowledgeGraphIndexer=(db,ai)=>runKnowledgeGraphIndexerImpl(db,ai,{d1WriteCooldownMs:0});
  const {retrieveKnowledgeGraph} = await import(pathToFileURL(path.join(dir,'retrieval.mjs')).href);
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON;');
  for (const type of ['pages','posts','products','services']) db.exec(`CREATE TABLE ec_${type}(id TEXT PRIMARY KEY,locale TEXT NOT NULL DEFAULT 'en',title TEXT,slug TEXT,excerpt TEXT,content TEXT,description TEXT,layout TEXT,status TEXT,deleted_at TEXT,updated_at TEXT);`);
  const insert = (type,id,title,excerpt,locale='en',status='published') => db.prepare(`INSERT INTO ec_${type}(id,locale,title,slug,excerpt,content,description,layout,status,updated_at) VALUES(?,?,?,?,?,'[]','[]','[]',?,'2026-01-01')`).run(id,locale,title,id,excerpt,status);
  const count = (table, where='1') => Number(db.prepare(`SELECT count(*) AS n FROM ${table} WHERE ${where}`).get().n);
  // Content predates KG migration; exercise real FTS backfill.
  insert('posts','p1','Lab profile','Ada developed the X-100 phase shifter.');
  db.exec(file('scripts/chat-search-schema.sql'));
  db.exec(file('scripts/chat-knowledge-graph-schema.sql'));
  db.exec(file('scripts/chat-knowledge-graph-schema.sql'));
  assert.equal(count('kg_index_jobs'),1,'idempotent backfill');
  insert('products','p2','X-100 phase shifter','The X-100 phase shifter uses titanium dioxide.');
  insert('services','s1','Design service','Service description only.');
  insert('pages','a1','About','Ada developed the X-100 phase shifter.');
  insert('posts','fr','Recherche','Ada developed the X-100 phase shifter.','fr');
  insert('posts','draft','Draft','Ada developed the X-100 phase shifter.','en','draft');
  assert.equal(count('kg_index_jobs'),5,'all four collections, draft excluded');
  const fact1={source:'Ada',sourceType:'person',relation:'DEVELOPED',target:'X-100 phase shifter',targetType:'technology',evidence:'Ada developed the X-100 phase shifter.'};
  const fact2={source:'X-100 phase shifter',sourceType:'technology',relation:'USES_MATERIAL',target:'titanium dioxide',targetType:'material',evidence:'The X-100 phase shifter uses titanium dioxide.'};
  assert.deepEqual(parseGraphFacts(JSON.stringify({facts:[{...fact1,evidence:'invented sentence'}]}),fact1.evidence),[]);
  assert.deepEqual(parseGraphFacts(JSON.stringify({facts:[{...fact1,relation:'FAKE'}]}),fact1.evidence),[]);
  assert.equal(parseGraphFacts({choices:[{message:{content:JSON.stringify({facts:[fact1]})}}]},fact1.evidence).length,1);
  const latexSource=String.raw`X-100 uses \(TiO_2\) material.`;
  const repairable=String.raw`Model output follows:
\`\`\`json
{"facts":[{"source":"X-100","sourceType":"technology","relation":"USES_MATERIAL","target":"\(TiO_2\)","targetType":"material","evidence":"X-100 uses \(TiO_2\) material."},]}
\`\`\``;
  assert.equal(parseGraphFacts(repairable,latexSource).length,1,'bounded repair handles wrappers, invalid literal backslashes and trailing commas');
  assert.throws(()=>parseGraphFacts('{"facts":[{"source":"Ada"',fact1.evidence),/JSON|Unterminated|Expected/i,'truncated JSON is never invented');
  assert.throws(()=>parseGraphFacts('not JSON',fact1.evidence));
  // Adapter implements only the D1 methods used by the feature.
  class Statement {
    constructor(sql,args=[]){this.sql=sql;this.args=args;}
    bind(...args){return new Statement(this.sql,args);}
    async first(){return db.prepare(this.sql).get(...this.args) ?? null;}
    async all(){return {results:db.prepare(this.sql).all(...this.args),success:true};}
    async run(){return {success:true,meta:db.prepare(this.sql).run(...this.args)};}
  }
  const d1={prepare:sql=>new Statement(sql),batch:async statements=>{
    db.exec('BEGIN');
    try {const out=[];for(const st of statements)out.push(await st.run());db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}
  }};
  let calls=0, firstAiCall=null;
  const ai={run:async(model,input,options)=>{calls++;firstAiCall??={model,input,options};const text=input.messages[1].content;return {response:JSON.stringify({facts:[fact1,fact2].filter(f=>text.includes(f.evidence))})};}};
  // Test adapter's synchronous transaction must not interleave between jobs.
  d1.batch=async statements=>{db.exec('BEGIN');try{const results=statements.map(st=>({success:true,meta:db.prepare(st.sql).run(...st.args)}));db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}};
  await runKnowledgeGraphIndexer(d1,ai);
  assert.equal(calls,5);
  assert.equal(firstAiCall.model,'openai/gpt-4o-mini');
  assert.equal(firstAiCall.options.gateway.id,'default');
  assert.equal(firstAiCall.options.gateway.skipCache,true);
  assert.equal(firstAiCall.input.response_format.type,'json_schema');
  assert.equal(firstAiCall.input.response_format.json_schema.strict,true);
  assert.equal(firstAiCall.input.response_format.json_schema.schema.additionalProperties,false);
  assert.equal('reasoning_effort' in firstAiCall.input,false);
  assert.equal(firstAiCall.input.temperature,0.1);
  assert.equal(count('kg_index_jobs',"status='done'"),5);
  assert.equal(count('kg_entities',"locale='en'"),3);
  assert.equal(count('kg_relations'),3,'two EN relations plus one FR relation');
  assert.equal(count('kg_evidence'),4,'shared relation has multiple proofs');
  const graph=await retrieveKnowledgeGraph(d1,'Which material did Ada use?','en',[]);
  assert.ok(graph.hints.some(h=>h.relation==='DEVELOPED'));
  assert.ok(graph.hints.some(h=>h.target==='titanium dioxide'),'two-hop relation found');
  assert.equal(graph.chunks.length,2);
  assert.ok(graph.chunks.every(c=>c.locale==='en'));
  const merged=await retrieveKnowledgeGraph(d1,'Ada','en',graph.chunks);
  assert.equal(merged.chunks.length,0,'do not duplicate FTS chunks');
  assert.ok(merged.hints.length>0);
  assert.equal((await retrieveKnowledgeGraph(d1,'Canada','en',[])).hints.length,0,'word boundary');
  assert.equal((await retrieveKnowledgeGraph(d1,'Ada','de',[])).hints.length,0,'strict locale');
  await runKnowledgeGraphIndexer(d1,ai); assert.equal(calls,5,'no repeated AI after empty/success');
  db.prepare("UPDATE ec_posts SET status='draft' WHERE id='p1'").run();
  assert.equal(count('kg_evidence'),3,'unpublish invalidates immediately');
  assert.ok((await retrieveKnowledgeGraph(d1,'Ada','en',[])).hints.some(h=>h.relation==='DEVELOPED'),'other source still supports fact');
  db.prepare("DELETE FROM ec_pages WHERE id='a1'").run();
  assert.equal((await retrieveKnowledgeGraph(d1,'Ada','en',[])).hints.length,0,'orphan edge invisible before cleanup');
  db.prepare("UPDATE ec_products SET excerpt='New data only.' WHERE id='p2'").run();
  assert.equal(count('kg_evidence'),1,'old proof removed on edit');
  assert.equal(count('kg_index_jobs',"status='pending'"),1);
  await runKnowledgeGraphIndexer(d1,ai);
  assert.equal(count('kg_relations'),1,'cleanup removes orphan edges');
  assert.equal(count('kg_entities',"locale='en'"),0,'cleanup removes orphan nodes');
  // Publish, soft-delete, retry and edit racing with AI completion.
  db.prepare("UPDATE ec_posts SET status='published' WHERE id='draft'").run();
  assert.equal(count('kg_index_jobs',"status='pending'"),1);
  await runKnowledgeGraphIndexer(d1,{run:async()=>{throw new Error('test AI unavailable');}});
  assert.equal(count('kg_index_jobs',"status='pending' AND attempts=1 AND last_error IS NOT NULL"),1);
  db.exec("UPDATE kg_index_jobs SET available_at=0 WHERE status='pending'");
  await runKnowledgeGraphIndexer(d1,{run:async()=>{db.prepare("UPDATE ec_posts SET deleted_at='2026-01-02' WHERE id='draft'").run();return {response:JSON.stringify({facts:[fact1]})};}});
  assert.equal(count('kg_evidence'),1,'stale lease cannot recreate deleted source');
  assert.equal(count('kg_entities',"locale='en'"),0);
  assert.equal(count('kg_index_jobs',"status='running'"),0);
  // FTS index remains queryable; destructive FTS rebuild then KG schema backfill.
  assert.ok(db.prepare("SELECT count(*) n FROM search_fts WHERE search_fts MATCH 'data'").get().n>0);
  db.exec(file('scripts/chat-search-schema.sql'));
  db.exec(file('scripts/chat-knowledge-graph-schema.sql'));
  assert.equal(count('kg_index_jobs'),count('search_chunks'));
  assert.equal(count('kg_evidence'),0,'FTS rebuild invalidates old chunk proofs');
  // Test the larger per-tick batch, AI concurrency, serialized D1 writes and idle cost.
  await runKnowledgeGraphIndexer(d1,ai);
  for(let i=0;i<125;i++) insert('posts',`batch-${i}`,`Batch ${i}`,'Service description only.');
  let active=0, peak=0, batchCalls=0, writeActive=0, writePeak=0;
  const batchAi={run:async()=>{batchCalls++;active++;peak=Math.max(peak,active);await Promise.resolve();active--;return {response:'{"facts":[]}'};}};
  const baseBatch=d1.batch;
  d1.batch=async statements=>{writeActive++;writePeak=Math.max(writePeak,writeActive);await Promise.resolve();try{return await baseBatch(statements);}finally{writeActive--;}};
  await runKnowledgeGraphIndexer(d1,batchAi);
  assert.equal(batchCalls,120,'maximum 120 chunks per tick');
  assert.equal(peak,3,'maximum three simultaneous AI jobs per invocation');
  assert.equal(writePeak,1,'job persistence is serialized');
  assert.equal(count('kg_index_jobs',"status='pending'"),5,'remaining jobs stay unleased');
  assert.equal(count('kg_index_jobs',"status='running'"),0);
  await runKnowledgeGraphIndexer(d1,batchAi);
  assert.equal(batchCalls,125);
  await runKnowledgeGraphIndexer(d1,batchAi);
  assert.equal(batchCalls,125,'idle tick makes no AI calls');
  // A slow group consumes the claim window: no other jobs should be leased.
  for(let i=0;i<6;i++) insert('posts',`slow-${i}`,`Slow ${i}`,'Service description only.');
  const originalNow=Date.now; let clock=originalNow(); let slowCalls=0;
  try {
    Date.now=()=>clock;
    await runKnowledgeGraphIndexer(d1,{run:async()=>{slowCalls++;clock+=4*60*1000;return {response:'{"facts":[]}'};}});
  } finally {Date.now=originalNow;}
  assert.equal(slowCalls,3,'stop claiming new work after claim window');
  assert.equal(count('kg_index_jobs',"status='pending'"),3);
  assert.equal(count('kg_index_jobs',"status='running'"),0);
  await runKnowledgeGraphIndexer(d1,batchAi);
  assert.equal(count('kg_index_jobs',"status='pending'"),0);
  // Expired leases are requeued before claiming and safely run again.
  const reclaimedChunk=db.prepare("SELECT chunk_id FROM kg_index_jobs ORDER BY chunk_id LIMIT 1").get().chunk_id;
  db.prepare("UPDATE kg_index_jobs SET status='running', attempts=1, available_at=0, lease_token='expired-test' WHERE chunk_id=?").run(reclaimedChunk);
  await runKnowledgeGraphIndexer(d1,batchAi);
  assert.equal(count('kg_index_jobs',`chunk_id=${reclaimedChunk} AND status='done' AND attempts=2`),1,'expired lease is reclaimed and rerun');
  d1.batch=baseBatch;
  db.exec(file('scripts/chat-knowledge-graph-reset.sql'));
  assert.equal(count('kg_entities'),0,'model reset removes derived entities');
  assert.equal(count('kg_relations'),0,'model reset removes derived relations');
  assert.equal(count('kg_evidence'),0,'model reset removes derived evidence');
  assert.equal(count('kg_index_jobs'),count('search_chunks'),'model reset requeues every searchable chunk');
  assert.equal(count('kg_index_jobs',"status='pending' AND attempts=0 AND last_error IS NULL"),count('search_chunks'),'fresh model run starts with clean pending jobs');
  console.log('Knowledge Graph contract PASS (SQLite, mocked AI binding, CRUD, 2-hop retrieval, locale, evidence, retry, stale lease, rebuild, schedule, backfill, batch cap, claim window).');
} finally {fs.rmSync(dir,{recursive:true,force:true});}
