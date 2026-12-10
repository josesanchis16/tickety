import { api } from "../../../lib/api";
import type { Page } from "../../../types/api";
import type { JoinRequest } from "../../../types/joinRequest";

const url = (projectId: string) => `/v1/projects/${projectId}/join-requests`;

export const listJoinRequests = (
	projectId: string,
): Promise<Page<JoinRequest>> => api(url(projectId));

export const askToJoin = (projectId: string) => api(url(projectId), "POST");

export const approveJoinRequest = (projectId: string, id: number) =>
	api(`${url(projectId)}/${id}/approve`, "POST");

export const rejectJoinRequest = (projectId: string, id: number) =>
	api(`${url(projectId)}/${id}`, "DELETE");
