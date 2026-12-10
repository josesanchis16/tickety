import { Link, useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../../components/ui/Button";
import { paths } from "../../constants/paths";
import { errorKey } from "../../features/projects/api/errorKey";
import { JoinButton } from "../../features/projects/components/JoinButton";
import { ProjectForm } from "../../features/projects/components/ProjectForm";
import { useProject } from "../../features/projects/hooks/useProject";
import { PageLayout } from "../../layout/PageLayout";

export function ProjectEditPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: paths.project });
	const { data: project, error } = useProject(projectId);
	const title = project?.name ?? t("projects.edit");

	return (
		<PageLayout
			title={title}
			crumbs={[
				{ label: t("projects.title"), to: paths.projects },
				{ label: title },
			]}
			backTo={paths.projects}
			actions={
				project && (
					<>
						<JoinButton project={project} />
						<Link
							to={paths.projectMembers}
							params={{ projectId }}
							className={buttonClass("secondary")}
						>
							{t("members.title")}
						</Link>
					</>
				)
			}
		>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{project && <ProjectForm key={project.id} project={project} />}
		</PageLayout>
	);
}
