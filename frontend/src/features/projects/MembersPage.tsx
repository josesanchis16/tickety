import { useQuery } from "@tanstack/react-query";
import { useParams, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { AddMemberForm } from "./AddMemberForm";
import { errorKey } from "./errorKey";
import { MemberRow } from "./MemberRow";
import { listMembers } from "./membersApi";
import { useProject } from "./useProject";

export function MembersPage() {
	const { t } = useTranslation();
	const { projectId } = useParams({ from: "/projects/$projectId/members" });
	const { page = 1 } = useSearch({ from: "/projects/$projectId/members" });
	const project = useProject(projectId);
	const members = useQuery({
		queryKey: ["projects", "members", projectId, page],
		queryFn: () => listMembers(projectId, page),
	});
	const error = project.error ?? members.error;
	const canEdit = project.data?.can.update ?? false;

	return (
		<>
			<PageHeader
				title={t("members.title")}
				crumbs={[
					{ label: t("projects.title"), to: "/projects" },
					{
						label: project.data?.name ?? t("projects.edit"),
						to: "/projects/$projectId",
					},
					{ label: t("members.title") },
				]}
				backTo="/projects/$projectId"
			/>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{canEdit && <AddMemberForm projectId={projectId} />}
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
					to="/projects/$projectId/members"
					page={page}
					last={members.data.meta.last_page}
				/>
			)}
		</>
	);
}
