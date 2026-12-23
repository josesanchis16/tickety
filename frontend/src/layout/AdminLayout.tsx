import { Outlet, useBlocker } from "@tanstack/react-router";
import { confirmDiscard } from "../lib/confirm";
import { useUnsavedChanges } from "../lib/unsavedChanges";
import { ConfirmModal } from "./ConfirmModal";
import { Sidebar } from "./Sidebar";

const isDirty = () => useUnsavedChanges.getState().isDirty;

export function AdminLayout() {
	// One guard for every screen: back button, links, browser history and tab close.
	useBlocker({
		shouldBlockFn: async () => !(await confirmDiscard()),
		enableBeforeUnload: isDirty,
	});

	return (
		<div className="flex min-h-screen flex-col bg-surface text-ink md:flex-row">
			<Sidebar />
			<main className="flex min-w-0 flex-1 flex-col gap-5 px-7 py-6">
				<Outlet />
			</main>
			<ConfirmModal />
		</div>
	);
}
