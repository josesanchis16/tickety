import { useTranslation } from "react-i18next";
import { ActionCard } from "../../../components/ui/ActionCard";
import { Button } from "../../../components/ui/Button";
import type { Project } from "../../../types/project";
import { errorKey } from "../api/errorKey";
import { useProjectMutations } from "../hooks/useProjectMutations";

export function DeleteCard({ project }: { project: Project }) {
	const { t } = useTranslation();
	const { remove } = useProjectMutations(project.id, () => {});

	return (
		<ActionCard
			title={t("projects.delete")}
			description={t("projects.deleteDescription")}
		>
			<Button
				variant="secondary"
				disabled={remove.isPending}
				onClick={() => {
					if (window.confirm(t("projects.confirmDelete")))
						remove.mutate(project.id);
				}}
			>
				{t("projects.delete")}
			</Button>
			{remove.error && (
				<p role="alert" className="w-full text-accent">
					{t(errorKey(remove.error))}
				</p>
			)}
		</ActionCard>
	);
}
