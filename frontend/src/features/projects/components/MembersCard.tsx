import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import type { Page } from "../../../types/api";
import type { Member } from "../../../types/member";
import { AddMemberModal } from "./AddMemberModal";
import { MemberRow } from "./MemberRow";

type Props = { projectId: string; members: Page<Member>; canEdit: boolean };

export function MembersCard({ projectId, members, canEdit }: Props) {
	const { t } = useTranslation();
	const [adding, setAdding] = useState(false);

	return (
		<section className="max-w-3xl overflow-x-auto rounded-card border border-line bg-white">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
				<h3 className="text-lg font-bold">
					{t("members.title")} ({members.meta.total})
				</h3>
				{canEdit && (
					<Button onClick={() => setAdding(true)}>{t("members.add")}</Button>
				)}
			</div>
			{members.data.length === 0 ? (
				<p className="p-4">{t("members.empty")}</p>
			) : (
				<table className="w-full text-left">
					<thead className="bg-surface text-sm">
						<tr>
							<th className="px-4 py-2.5">{t("members.member")}</th>
							<th className="px-4 py-2.5">{t("members.roleLabel")}</th>
							<td />
						</tr>
					</thead>
					<tbody>
						{members.data.map((member) => (
							<MemberRow
								key={member.id}
								projectId={projectId}
								member={member}
								canEdit={canEdit}
							/>
						))}
					</tbody>
				</table>
			)}
			{adding && (
				<AddMemberModal
					projectId={projectId}
					onClose={() => setAdding(false)}
				/>
			)}
		</section>
	);
}
