import { processAssignmentSlaBreaches } from "../../services/sla.service.js";
import { reassignBreachedAssignments } from "../../services/reassignment.service.js";

export async function runProcessSlaJob() {
  const breaches = await processAssignmentSlaBreaches();
  const reassignments = await reassignBreachedAssignments();

  console.log("processAssignmentSlaBreaches", breaches);
  console.log("reassignBreachedAssignments", reassignments);
}
