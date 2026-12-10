import { createRootRoute } from "@tanstack/react-router";
import { AdminLayout } from "../../layout/AdminLayout";
import { NotFound } from "../../views/errors/NotFound";

/** On its own so that the domain files and index.ts do not import each other. */
export const root = createRootRoute({
	component: AdminLayout,
	notFoundComponent: NotFound,
});
