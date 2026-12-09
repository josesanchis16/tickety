import {
	createRootRoute,
	createRoute,
	createRouter,
	redirect,
} from "@tanstack/react-router";
import { ProjectCreatePage } from "./features/projects/ProjectCreatePage";
import { ProjectEditPage } from "./features/projects/ProjectEditPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import { AdminLayout } from "./layout/AdminLayout";
import { NotFound } from "./layout/NotFound";

const root = createRootRoute({
	component: AdminLayout,
	notFoundComponent: NotFound,
});

const home = createRoute({
	getParentRoute: () => root,
	path: "/",
	beforeLoad: () => {
		throw redirect({ to: "/projects" });
	},
});

const projects = createRoute({
	getParentRoute: () => root,
	path: "/projects",
	validateSearch: (search): { page?: number } => {
		const page = Number(search.page);
		return Number.isInteger(page) && page > 1 ? { page } : {};
	},
	component: ProjectsPage,
});

const newProject = createRoute({
	getParentRoute: () => root,
	path: "/projects/new",
	component: ProjectCreatePage,
});

const editProject = createRoute({
	getParentRoute: () => root,
	path: "/projects/$projectId",
	component: ProjectEditPage,
});

const routeTree = root.addChildren([home, projects, newProject, editProject]);

/** A factory, so that each test gets a router that reads its own URL. */
export const createAppRouter = () => createRouter({ routeTree });

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createAppRouter>;
	}
}
