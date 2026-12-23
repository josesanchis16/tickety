import {
	createRoute,
	lazyRouteComponent,
	redirect,
} from "@tanstack/react-router";
import { paths } from "../paths";
import { validatePage } from "./pagination";
import { root } from "./root";

// Each screen is its own chunk, downloaded when it is first opened.
const MembersPage = lazyRouteComponent(
	() => import("../../views/projects/MembersPage"),
	"MembersPage",
);
const ProjectCreatePage = lazyRouteComponent(
	() => import("../../views/projects/ProjectCreatePage"),
	"ProjectCreatePage",
);
const ProjectPlaceholderPage = lazyRouteComponent(
	() => import("../../views/projects/ProjectPlaceholderPage"),
	"ProjectPlaceholderPage",
);
const SettingsPlaceholderPage = lazyRouteComponent(
	() => import("../../views/projects/ProjectPlaceholderPage"),
	"SettingsPlaceholderPage",
);
const ProjectSettingsPage = lazyRouteComponent(
	() => import("../../views/projects/ProjectSettingsPage"),
	"ProjectSettingsPage",
);
const ProjectsPage = lazyRouteComponent(
	() => import("../../views/projects/ProjectsPage"),
	"ProjectsPage",
);
const WorkflowPage = lazyRouteComponent(
	() => import("../../views/projects/WorkflowPage"),
	"WorkflowPage",
);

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

const placeholder = <Path extends string>(
	path: Path,
	component = ProjectPlaceholderPage,
) => createRoute({ getParentRoute: () => root, path, component });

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
	placeholder(paths.projectLabels, SettingsPlaceholderPage),
] as const;
