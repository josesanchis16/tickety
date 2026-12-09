import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/ui/PageHeader";
import { getProject } from "./api";
import { errorKey } from "./errorKey";
import { ProjectForm } from "./ProjectForm";

export function ProjectEditPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: "/projects/$projectId" });
	const { data: project, error } = useQuery({
		queryKey: ["projects", "detail", projectId],
		queryFn: () => getProject(projectId),
		// The form copies the values once, so they must never come from an old cache.
		gcTime: 0,
	});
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
			/>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{project && <ProjectForm key={project.id} project={project} />}
		</>
	);
}
