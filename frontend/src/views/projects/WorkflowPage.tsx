import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { paths } from "../../constants/paths";
import { errorKey } from "../../features/projects/api/errorKey";
import { listStatuses } from "../../features/projects/api/statuses";
import { StatusList } from "../../features/projects/components/StatusList";
import { ProjectLayout } from "../../layout/ProjectLayout";

export function WorkflowPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: paths.projectWorkflow });
	const { data, error } = useQuery({
		queryKey: ["projects", "statuses", projectId],
		queryFn: () => listStatuses(projectId),
	});

	return (
		<ProjectLayout settings>
			{(project) => (
				<>
					<h2 className="text-[28px] font-bold">{t("tabs.workflow")}</h2>
					{error && <p role="alert">{t(errorKey(error))}</p>}
					{data && (
						<StatusList
							projectId={projectId}
							statuses={data}
							canEdit={project.can.update}
						/>
					)}
				</>
			)}
		</ProjectLayout>
	);
}
