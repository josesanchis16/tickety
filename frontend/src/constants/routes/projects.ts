import { createRoute } from "@tanstack/react-router";
import { MembersPage } from "../../views/projects/MembersPage";
import { ProjectCreatePage } from "../../views/projects/ProjectCreatePage";
import { ProjectEditPage } from "../../views/projects/ProjectEditPage";
import { ProjectsPage } from "../../views/projects/ProjectsPage";
import { paths } from "../paths";
import { validatePage } from "./pagination";
import { root } from "./root";

const projects = createRoute({
	getParentRoute: () => root,
	path: paths.projects,
	validateSearch: validatePage,
	component: ProjectsPage,
});

const newProject = createRoute({
	getParentRoute: () => root,
	path: paths.newProject,
	component: ProjectCreatePage,
});

const editProject = createRoute({
	getParentRoute: () => root,
	path: paths.project,
	component: ProjectEditPage,
});

const projectMembers = createRoute({
	getParentRoute: () => root,
	path: paths.projectMembers,
	validateSearch: validatePage,
	component: MembersPage,
});

export const projectRoutes = [
	projects,
	newProject,
	editProject,
	projectMembers,
] as const;
