import { useQuery } from "@tanstack/react-query";
import { useParams, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Pagination } from "../../components/ui/Pagination";
import { paths } from "../../constants/paths";
import { errorKey } from "../../features/projects/api/errorKey";
import { listMembers } from "../../features/projects/api/members";
import { JoinRequests } from "../../features/projects/components/JoinRequests";
import { MembersCard } from "../../features/projects/components/MembersCard";
import { ProjectLayout } from "../../layout/ProjectLayout";

export function MembersPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: paths.projectMembers });
	const { page = 1 } = useSearch({ from: paths.projectMembers });
	const members = useQuery({
		queryKey: ["projects", "members", projectId, page],
		queryFn: () => listMembers(projectId, page),
	});

	return (
		<ProjectLayout settings>
			{(project) => (
				<>
					<h2 className="text-[28px] font-bold">{t("tabs.members")}</h2>
					{members.error && <p role="alert">{t(errorKey(members.error))}</p>}
					{project.can.update && <JoinRequests projectId={projectId} />}
					{members.data && (
						<>
							<MembersCard
								projectId={projectId}
								members={members.data}
								canEdit={project.can.update}
							/>
							<Pagination
								to={paths.projectMembers}
								page={page}
								last={members.data.meta.last_page}
							/>
						</>
					)}
				</>
			)}
		</ProjectLayout>
	);
}
