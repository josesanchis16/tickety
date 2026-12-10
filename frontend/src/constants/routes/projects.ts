import { createRoute, redirect } from "@tanstack/react-router";
import { createElement } from "react";
import { MembersPage } from "../../views/projects/MembersPage";
import { ProjectCreatePage } from "../../views/projects/ProjectCreatePage";
import { ProjectPlaceholderPage } from "../../views/projects/ProjectPlaceholderPage";
import { ProjectSettingsPage } from "../../views/projects/ProjectSettingsPage";
import { ProjectsPage } from "../../views/projects/ProjectsPage";
import { WorkflowPage } from "../../views/projects/WorkflowPage";
import { paths } from "../paths";
import { validatePage } from "./pagination";
import { root } from "./root";

const projects = createRoute({
	getParentRoute: () => root,
	path: paths.projects,
	validateSearch: (
		search: Record<string, unknown>,
	): { page?: number; archived?: boolean } => ({
		...validatePage(search),
		...(search.archived ? { archived: true } : {}),
	}),
	component: ProjectsPage,
});

const newProject = createRoute({
	getParentRoute: () => root,
	path: paths.newProject,
	component: ProjectCreatePage,
});

const project = createRoute({
	getParentRoute: () => root,
	path: paths.project,
	beforeLoad: ({ params }) => {
		throw redirect({ to: paths.projectBoard, params });
	},
});

const placeholder = <Path extends string>(path: Path, settings = false) =>
	createRoute({
		getParentRoute: () => root,
		path,
		component: () => createElement(ProjectPlaceholderPage, { settings }),
	});

const projectSettings = createRoute({
	getParentRoute: () => root,
	path: paths.projectSettings,
	component: ProjectSettingsPage,
});

const projectMembers = createRoute({
	getParentRoute: () => root,
	path: paths.projectMembers,
	validateSearch: validatePage,
	component: MembersPage,
});

const projectWorkflow = createRoute({
	getParentRoute: () => root,
	path: paths.projectWorkflow,
	component: WorkflowPage,
});

export const projectRoutes = [
	projects,
	newProject,
	project,
	placeholder(paths.projectBoard),
	placeholder(paths.projectList),
	placeholder(paths.projectCalendar),
	placeholder(paths.projectTimeline),
	projectSettings,
	projectMembers,
	projectWorkflow,
	placeholder(paths.projectLabels, true),
] as const;
