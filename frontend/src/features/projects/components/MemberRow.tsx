import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { controlClass } from "../../../components/ui/Field";
import type { ProjectRole } from "../../../constants/enums/member";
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
		<li className="flex flex-wrap items-center gap-3 p-4">
			<span className="mr-auto flex flex-col">
				<b>{member.name}</b>
				<span className="text-sm text-muted">{member.email}</span>
			</span>
			{canEdit ? (
				<>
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
					<Button
						variant="secondary"
						disabled={pending}
						onClick={() => {
							const message = t("members.confirmRemove", { name: member.name });
							if (window.confirm(message)) remove.mutate();
						}}
					>
						{t("members.remove")}
					</Button>
				</>
			) : (
				<span>{t(`members.role.${member.role}`)}</span>
			)}
			{failure && (
				<p role="alert" className="w-full text-accent">
					{t(errorKey(failure))}
				</p>
			)}
		</li>
	);
}
