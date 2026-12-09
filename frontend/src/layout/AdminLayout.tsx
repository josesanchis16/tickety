import { Outlet, useBlocker } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useUnsavedChanges } from "../lib/unsavedChanges";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

const isDirty = () => useUnsavedChanges.getState().isDirty;

export function AdminLayout() {
	const { t } = useTranslation();

	// One guard for every screen: back button, links, browser history and tab close.
	useBlocker({
		shouldBlockFn: () => isDirty() && !window.confirm(t("layout.unsaved")),
		enableBeforeUnload: isDirty,
	});

	return (
		<div className="flex min-h-screen flex-col bg-surface text-ink md:flex-row">
			<Sidebar />
			<div className="flex min-w-0 flex-1 flex-col">
				<Navbar />
				<main className="flex flex-col gap-6 p-6">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
