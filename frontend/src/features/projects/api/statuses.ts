import { api } from "../../../lib/api";
import type { StatusValues, WorkflowStatus } from "../../../types/status";

export const listStatuses = async (
	projectId: string,
): Promise<WorkflowStatus[]> =>
	(await api(`/v1/projects/${projectId}/statuses`)).data;

const url = (projectId: string) => `/v1/projects/${projectId}/statuses`;

export const saveStatus = (
	projectId: string,
	values: StatusValues,
	id?: number,
) =>
	id
		? api(`${url(projectId)}/${id}`, "PATCH", values)
		: api(url(projectId), "POST", values);

export const deleteStatus = (projectId: string, id: number) =>
	api(`${url(projectId)}/${id}`, "DELETE");

export const reorderStatuses = (projectId: string, ids: number[]) =>
	api(`${url(projectId)}/order`, "PUT", { ids });
