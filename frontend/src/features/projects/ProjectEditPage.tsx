import { Link, useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { errorKey } from "./errorKey";
import { ProjectForm } from "./ProjectForm";
import { useProject } from "./useProject";

export function ProjectEditPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: "/projects/$projectId" });
	const { data: project, error } = useProject(projectId);
	const title = project?.name ?? t("projects.edit");

	return (
		<>
			<PageHeader
				title={title}
				crumbs={[
					{ label: t("projects.title"), to: "/projects" },
					{ label: title },
				]}
				backTo="/projects"
				actions={
					project && (
						<Link
							to="/projects/$projectId/members"
							params={{ projectId }}
							className={buttonClass("secondary")}
						>
							{t("members.title")}
						</Link>
					)
				}
			/>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{project && <ProjectForm key={project.id} project={project} />}
		</>
	);
}
