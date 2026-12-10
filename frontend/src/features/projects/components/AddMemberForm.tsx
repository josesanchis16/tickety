import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { SelectField } from "../../../components/ui/SelectField";
import { TextField } from "../../../components/ui/TextField";
import { ProjectRole } from "../../../constants/enums/member";
import { ApiError } from "../../../lib/api";
import { useDirtyForm } from "../../../lib/unsavedChanges";
import { errorKey } from "../api/errorKey";
import { addMember } from "../api/members";
import { RoleOptions } from "./RoleOptions";

export function AddMemberForm({ projectId }: { projectId: string }) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const { register, handleSubmit, reset, formState } = useForm({
		defaultValues: { email: "", role: ProjectRole.Member as ProjectRole },
	});
	useDirtyForm(formState.isDirty);
	const add = useMutation({
		mutationFn: ({ email, role }: { email: string; role: ProjectRole }) =>
			addMember(projectId, email, role),
		onSuccess: () => {
			reset();
			return client.invalidateQueries({ queryKey: ["projects"] });
		},
	});
	const rejected = add.error instanceof ApiError && add.error.status === 422;

	return (
		<form
			onSubmit={handleSubmit((values) => add.mutate(values))}
			className="flex max-w-2xl flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-5"
		>
			<TextField
				{...register("email")}
				label={t("members.email")}
				type="email"
				required
				error={rejected ? t("members.rejected") : undefined}
			/>
			<SelectField {...register("role")} label={t("members.roleLabel")}>
				<RoleOptions />
			</SelectField>
			<Button type="submit" disabled={add.isPending}>
				{t("members.add")}
			</Button>
			{add.error && !rejected && (
				<p role="alert" className="text-accent">
					{t(errorKey(add.error))}
				</p>
			)}
		</form>
	);
}
