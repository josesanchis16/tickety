import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ActionCard } from "../../../components/ui/ActionCard";
import { Button } from "../../../components/ui/Button";
import { ProjectStatus } from "../../../constants/enums/project";
import { confirm, confirmDiscard } from "../../../lib/confirm";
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

	async function ask() {
		// Archiving reloads the form, so unsaved changes would be lost.
		if (!(await confirmDiscard())) return;
		const accepted = await confirm({
			title: t(`archive.${action}.title`),
			message: t(`archive.${action}.confirm`),
			action: t(`archive.${action}.button`),
		});
		if (accepted) toggle.mutate();
	}

	return (
		<ActionCard
			title={t(`archive.${action}.title`)}
			description={t(`archive.${action}.description`)}
		>
			<Button variant="secondary" disabled={toggle.isPending} onClick={ask}>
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
