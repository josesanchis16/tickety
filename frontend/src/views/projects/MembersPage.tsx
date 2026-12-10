import { useQuery } from "@tanstack/react-query";
import { useParams, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Pagination } from "../../components/ui/Pagination";
import { paths } from "../../constants/paths";
import { errorKey } from "../../features/projects/api/errorKey";
import { listMembers } from "../../features/projects/api/members";
import { AddMemberForm } from "../../features/projects/components/AddMemberForm";
import { JoinRequests } from "../../features/projects/components/JoinRequests";
import { MemberRow } from "../../features/projects/components/MemberRow";
import { useProject } from "../../features/projects/hooks/useProject";
import { PageLayout } from "../../layout/PageLayout";

export function MembersPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: paths.projectMembers });
	const { page = 1 } = useSearch({ from: paths.projectMembers });
	const project = useProject(projectId);
	const members = useQuery({
		queryKey: ["projects", "members", projectId, page],
		queryFn: () => listMembers(projectId, page),
	});
	const error = project.error ?? members.error;
	const canEdit = project.data?.can.update ?? false;

	return (
		<PageLayout
			title={t("members.title")}
			crumbs={[
				{ label: t("projects.title"), to: paths.projects },
				{
					label: project.data?.name ?? t("projects.edit"),
					to: paths.project,
				},
				{ label: t("members.title") },
			]}
			backTo={paths.project}
		>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{canEdit && <AddMemberForm projectId={projectId} />}
			{canEdit && <JoinRequests projectId={projectId} />}
			{members.data?.data.length === 0 && <p>{t("members.empty")}</p>}
			<ul className="max-w-2xl divide-y divide-line rounded-2xl border border-line bg-white empty:hidden">
				{members.data?.data.map((member) => (
					<MemberRow
						key={member.id}
						projectId={projectId}
						member={member}
						canEdit={canEdit}
					/>
				))}
			</ul>
			{members.data && (
				<Pagination
					to={paths.projectMembers}
					page={page}
					last={members.data.meta.last_page}
				/>
			)}
		</PageLayout>
	);
}
