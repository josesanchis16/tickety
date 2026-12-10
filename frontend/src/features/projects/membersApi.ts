import { api } from "../../lib/api";
import type { Page } from "./api";

export const roles = ["manager", "member", "viewer"] as const;

export type Role = (typeof roles)[number];

export type Member = {
	id: number;
	name: string;
	/** Missing unless the user can edit the project. */
	email?: string;
	role: Role;
};

const url = (projectId: string) => `/v1/projects/${projectId}/members`;

export const listMembers = (
	projectId: string,
	page: number,
): Promise<Page<Member>> => api(`${url(projectId)}?page=${page}`);

export const addMember = (projectId: string, email: string, role: Role) =>
	api(url(projectId), "POST", { email, role });

export const changeMember = (projectId: string, id: number, role: Role) =>
	api(`${url(projectId)}/${id}`, "PATCH", { role });

export const removeMember = (projectId: string, id: number) =>
	api(`${url(projectId)}/${id}`, "DELETE");
