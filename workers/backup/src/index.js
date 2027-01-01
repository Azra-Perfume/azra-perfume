import { WorkflowEntrypoint } from "cloudflare:workers";
import { runBackup } from "./backup-logic.js";

export class AzraBackupWorkflow extends WorkflowEntrypoint {
  async run(_event, step) {
    return runBackup(this.env, step);
  }
}

export default {
  async fetch() {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  },
};
