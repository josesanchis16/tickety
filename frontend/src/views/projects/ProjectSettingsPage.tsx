import { useTranslation } from "react-i18next";
import { ArchiveCard } from "../../features/projects/components/ArchiveCard";
import { DeleteCard } from "../../features/projects/components/DeleteCard";
import { ProjectForm } from "../../features/projects/components/ProjectForm";
import { ProjectLayout } from "../../layout/ProjectLayout";

export function ProjectSettingsPage() {
	const { t } = useTranslation();

	return (
		<ProjectLayout settings>
			{(project, fresh) =>
				fresh && (
					<>
						{/* Remounts when archived or restored, to copy the new values. */}
						<ProjectForm
							key={`${project.id}-${project.status}`}
							project={project}
							heading={t("tabs.general")}
						/>
						{project.can.archive && <ArchiveCard project={project} />}
						{project.can.delete && <DeleteCard project={project} />}
					</>
				)
			}
		</ProjectLayout>
	);
}
