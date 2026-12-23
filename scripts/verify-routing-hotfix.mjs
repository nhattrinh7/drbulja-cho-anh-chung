/**
 * Staging-only HTTP regression: legacy archives and CJK route canonical loops.
 * Example: node scripts/verify-routing-hotfix.mjs --base-url https://example.workers.dev
 * This is not a substitute for source tests, build, or Cloudflare staging data.
 */
import assert from "node:assert/strict";

const baseIndex = process.argv.indexOf("--base-url");
const suppliedBaseUrl = baseIndex > -1 ? process.argv[baseIndex + 1] : null;
if (!suppliedBaseUrl) {
  console.error("Usage: node scripts/verify-routing-hotfix.mjs --base-url https://example.workers.dev");
  process.exitCode = 2;
} else {
  const base = new URL(suppliedBaseUrl);
  assert(["http:", "https:"].includes(base.protocol), "base-url must use HTTP(S)");

  const cases = [
    ...["researches", "workshops", "patents", "tutorials", "solutions"].map((slug) =>
      [`Legacy English: ${slug}`, `/${slug}/`]),
    ["Japanese homepage", "/ja/"],
    ["Korean homepage", "/ko/"],
    ["Chinese homepage", "/zh/"],
    ["Japanese archive", "/ja/category/研究"],
    ["Korean archive", "/ko/category/연구"],
    ["Chinese archive", "/zh/category/研究"],
    ["Japanese products", "/ja/products"],
    ["Korean products", "/ko/products"],
    ["Chinese products", "/zh/products"],
    ["Japanese services", "/ja/services"],
    ["Korean services", "/ko/services"],
    ["Chinese services", "/zh/services"],
    ["Japanese contact", "/ja/contact"],
    ["Korean contact", "/ko/contact"],
    ["Chinese contact", "/zh/contact"],
  ];
  let failed = 0;

  for (const [label, path] of cases) {
    let url = new URL(path, base);
    const visited = new Set();
    const hops = [];
    try {
      for (let i = 0; i <= 6; i++) {
        const fingerprint = `${url.origin}${url.pathname}${url.search}`;
        if (visited.has(fingerprint)) throw Error(`Redirect loop: ${fingerprint}`);
        visited.add(fingerprint);
        const response = await fetch(url, {
          method: "GET",
          redirect: "manual",
          headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
          signal: AbortSignal.timeout(15000),
        });
        if ([301, 302, 303, 307, 308].includes(response.status)) {
          const location = response.headers.get("location");
          if (!location) throw Error(`${response.status} has no Location header`);
          hops.push(`${response.status} ${location}`);
          url = new URL(location, url);
          if (url.origin !== base.origin) throw Error(`Unexpected off-site redirect: ${url}`);
          continue;
        }
        if (response.status !== 200) throw Error(`Final HTTP ${response.status}`);
        console.log(`PASS ${label}: ${path}${hops.length ? ` (${hops.join(" -> ")})` : ""}`);
        break;
      }
      if (hops.length > 6) throw Error(`More than six redirects: ${hops.join(" -> ")}`);
    } catch (error) {
      failed++;
      console.error(`FAIL ${label}: ${path} — ${error.message}${hops.length ? `; ${hops.join(" -> ")}` : ""}`);
    }
  }
  console.log(`\nRouting hotfix: ${cases.length - failed}/${cases.length} HTTP cases passed`);
  if (failed) process.exitCode = 1;
}
