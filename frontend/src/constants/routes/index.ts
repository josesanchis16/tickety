import { createRoute, createRouter, redirect } from "@tanstack/react-router";
import { paths } from "../paths";
import { projectRoutes } from "./projects";
import { root } from "./root";

const home = createRoute({
	getParentRoute: () => root,
	path: paths.home,
	beforeLoad: () => {
		throw redirect({ to: paths.projects });
	},
});

const routeTree = root.addChildren([home, ...projectRoutes]);

/** A factory, so that each test gets a router that reads its own URL. */
export const createAppRouter = () => createRouter({ routeTree });

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createAppRouter>;
	}
}
