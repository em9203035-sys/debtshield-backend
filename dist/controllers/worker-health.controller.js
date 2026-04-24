import { ok } from "../lib/api-response.js";
import { listWorkerHeartbeats } from "../services/worker-health.service.js";
export async function getWorkerHealth(req, res) {
    const items = await listWorkerHeartbeats();
    res.json(ok(items, undefined, req.requestId));
}
