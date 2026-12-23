import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { SelectField } from "../../../components/ui/SelectField";
import { TextField } from "../../../components/ui/TextField";
import { ProjectRole } from "../../../constants/enums/member";
import { ModalLayout } from "../../../layout/ModalLayout";
import { ApiError } from "../../../lib/api";
import { confirmDiscard } from "../../../lib/confirm";
import { useDirtyForm } from "../../../lib/unsavedChanges";
import { errorKey } from "../api/errorKey";
import { addMember } from "../api/members";
import { RoleOptions } from "./RoleOptions";

type Props = { projectId: string; onClose: () => void };

export function AddMemberModal({ projectId, onClose }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const { register, handleSubmit, formState } = useForm({
		defaultValues: { email: "", role: ProjectRole.Member as ProjectRole },
	});
	useDirtyForm(formState.isDirty);
	const add = useMutation({
		mutationFn: ({ email, role }: { email: string; role: ProjectRole }) =>
			addMember(projectId, email, role),
		onSuccess: async () => {
			await client.invalidateQueries({ queryKey: ["projects"] });
			onClose();
		},
	});
	const rejected = add.error instanceof ApiError && add.error.status === 422;

	async function cancel() {
		if (await confirmDiscard()) onClose();
	}

	return (
		<ModalLayout title={t("members.add")} onClose={cancel}>
			<form
				onSubmit={handleSubmit((values) => add.mutate(values))}
				className="flex flex-col gap-4"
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
				{add.error && !rejected && (
					<p role="alert" className="text-accent">
						{t(errorKey(add.error))}
					</p>
				)}
				<div className="flex justify-end gap-2">
					<Button variant="secondary" onClick={cancel}>
						{t("layout.cancel")}
					</Button>
					<Button type="submit" disabled={add.isPending}>
						{t("members.add")}
					</Button>
				</div>
			</form>
		</ModalLayout>
	);
}
