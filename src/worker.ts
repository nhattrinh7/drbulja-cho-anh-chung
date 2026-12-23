import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { runKnowledgeGraphIndexer } from "@queries/chatbot-knowledge-graph";

export { PluginBridge };
const EMDASH_CRON = '*/5 * * * *'
const KG_CRON = '2-57/5 * * * *'
const emdashScheduled = createScheduledHandler({ generalCron: EMDASH_CRON });
// Optional deployment variable; Wrangler can regenerate its binding types.
type ChatWorkerEnv = Env & { KG_BACKFILL_MODE?: string };

export default {
	...handler,
	scheduled(controller, env, ctx) {
		if (controller.cron === KG_CRON) {
			// Keep KG two minutes away from EmDash maintenance so both workloads
			// do not consume the same D1 resource window.
			const minute = new Date(controller.scheduledTime).getUTCMinutes();
			if (env.KG_BACKFILL_MODE === "true" || minute % 30 === 2) {
			ctx.waitUntil(runKnowledgeGraphIndexer(env.DB, env.AI).catch((error) => {
				console.error("[chat-kg] scheduled index failed:", error);
			}));
			}
			return
		}
		if (controller.cron === EMDASH_CRON) return emdashScheduled(controller, env, ctx);
		console.warn(`[scheduled] Ignoring unexpected Cron expression: ${controller.cron}`)
	},
} satisfies ExportedHandler<ChatWorkerEnv>;
