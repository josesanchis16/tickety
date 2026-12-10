import { api } from "../../../lib/api";
import type { WorkflowStatus } from "../../../types/status";

export const listStatuses = async (
	projectId: string,
): Promise<WorkflowStatus[]> =>
	(await api(`/v1/projects/${projectId}/statuses`)).data;
