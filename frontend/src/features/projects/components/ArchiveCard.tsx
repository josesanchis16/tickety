import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ActionCard } from "../../../components/ui/ActionCard";
import { Button } from "../../../components/ui/Button";
import { ProjectStatus } from "../../../constants/enums/project";
import { useUnsavedChanges } from "../../../lib/unsavedChanges";
import type { Project } from "../../../types/project";
import { errorKey } from "../api/errorKey";
import { archiveProject, unarchiveProject } from "../api/projects";

export function ArchiveCard({ project }: { project: Project }) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const archived = project.status === ProjectStatus.Archived;
	const toggle = useMutation({
		mutationFn: () =>
			(archived ? unarchiveProject : archiveProject)(project.id),
		onSuccess: () => client.invalidateQueries({ queryKey: ["projects"] }),
	});
	const action = archived ? "unarchive" : "archive";

	function confirm() {
		// Archiving reloads the form, so unsaved changes would be lost.
		const { isDirty } = useUnsavedChanges.getState();
		if (isDirty && !window.confirm(t("layout.unsaved"))) return;
		if (window.confirm(t(`archive.${action}.confirm`))) toggle.mutate();
	}

	return (
		<ActionCard
			title={t(`archive.${action}.title`)}
			description={t(`archive.${action}.description`)}
		>
			<Button variant="secondary" disabled={toggle.isPending} onClick={confirm}>
				{t(`archive.${action}.button`)}
			</Button>
			{toggle.error && (
				<p role="alert" className="w-full text-accent">
					{t(errorKey(toggle.error))}
				</p>
			)}
		</ActionCard>
	);
}
