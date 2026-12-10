import type { ProjectRole } from "../../../constants/enums/member";
import { api } from "../../../lib/api";
import type { Page } from "../../../types/api";
import type { Member } from "../../../types/member";

const url = (projectId: string) => `/v1/projects/${projectId}/members`;

export const listMembers = (
	projectId: string,
	page: number,
): Promise<Page<Member>> => api(`${url(projectId)}?page=${page}`);

export const addMember = (
	projectId: string,
	email: string,
	role: ProjectRole,
) => api(url(projectId), "POST", { email, role });

export const changeMember = (
	projectId: string,
	id: number,
	role: ProjectRole,
) => api(`${url(projectId)}/${id}`, "PATCH", { role });

export const removeMember = (projectId: string, id: number) =>
	api(`${url(projectId)}/${id}`, "DELETE");
