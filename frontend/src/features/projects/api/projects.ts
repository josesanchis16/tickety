import { api } from "../../../lib/api";
import type { Page } from "../../../types/api";
import type { Project, ProjectValues } from "../../../types/project";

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
