import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { controlClass } from "../../../components/ui/Field";
import type { ProjectRole } from "../../../constants/enums/member";
import { confirm } from "../../../lib/confirm";
import type { Member } from "../../../types/member";
import { errorKey } from "../api/errorKey";
import { changeMember, removeMember } from "../api/members";
import { RoleOptions } from "./RoleOptions";

type Props = { projectId: string; member: Member; canEdit: boolean };

export function MemberRow({ projectId, member, canEdit }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	// Refetches the project too: people can take away their own permissions.
	const onSuccess = () => client.invalidateQueries({ queryKey: ["projects"] });
	const change = useMutation({
		mutationFn: (role: ProjectRole) => changeMember(projectId, member.id, role),
		onSuccess,
	});
	const remove = useMutation({
		mutationFn: () => removeMember(projectId, member.id),
		onSuccess,
	});
	const pending = change.isPending || remove.isPending;
	const failure = change.error ?? remove.error;

	return (
		<tr className="border-t border-line">
			<td className="px-4 py-3">
				<span className="flex items-center gap-2.5">
					<Avatar name={member.name} />
					<span className="flex flex-col">
						<b className="text-sm">{member.name}</b>
						<span className="text-sm text-muted">{member.email}</span>
					</span>
				</span>
			</td>
			<td className="px-4 py-3">
				{canEdit ? (
					<select
						aria-label={t("members.roleOf", { name: member.name })}
						value={member.role}
						disabled={pending}
						onChange={(event) =>
							change.mutate(event.target.value as ProjectRole)
						}
						className={`h-11 ${controlClass}`}
					>
						<RoleOptions />
					</select>
				) : (
					t(`members.role.${member.role}`)
				)}
			</td>
			<td className="px-4 py-3 text-right">
				{canEdit && (
					<Button
						variant="secondary"
						disabled={pending}
						onClick={async () => {
							const accepted = await confirm({
								title: t("members.removeTitle"),
								message: t("members.confirmRemove", { name: member.name }),
								action: t("members.remove"),
							});
							if (accepted) remove.mutate();
						}}
					>
						{t("members.remove")}
					</Button>
				)}
				{failure && (
					<p role="alert" className="text-accent">
						{t(errorKey(failure))}
					</p>
				)}
			</td>
		</tr>
	);
}
