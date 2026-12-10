import { api } from "../../lib/api";

export const statuses = ["active", "paused", "archived"] as const;
export const visibilities = ["private", "internal"] as const;

export type Project = {
	id: number;
	key: string;
	name: string;
	description: string | null;
	color: string;
	starts_on: string | null;
	due_on: string | null;
	client: string | null;
	status: (typeof statuses)[number];
	visibility: (typeof visibilities)[number];
	/** Missing unless the user can edit the project. */
	default_rate?: string | null;
	can: { update: boolean; delete: boolean };
};

export type Page<T> = {
	data: T[];
	meta: { current_page: number; last_page: number };
};

/** What the form holds. The API reads an empty string as null. */
export type ProjectValues = Record<
	Exclude<keyof Project, "id" | "can">,
	string
>;

export const listProjects = (page: number): Promise<Page<Project>> =>
	api(`/v1/projects?page=${page}`);

export const getProject = async (id: string): Promise<Project> =>
	(await api(`/v1/projects/${id}`)).data;

export const saveProject = (values: ProjectValues, id?: number) =>
	id
		? api(`/v1/projects/${id}`, "PATCH", values)
		: api("/v1/projects", "POST", values);

export const deleteProject = (id: number) =>
	api(`/v1/projects/${id}`, "DELETE");
