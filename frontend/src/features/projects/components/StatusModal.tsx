import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { SelectField } from "../../../components/ui/SelectField";
import { TextField } from "../../../components/ui/TextField";
import { StatusCategory } from "../../../constants/enums/status";
import { ModalLayout } from "../../../layout/ModalLayout";
import { ApiError } from "../../../lib/api";
import { confirmDiscard } from "../../../lib/confirm";
import { useDirtyForm } from "../../../lib/unsavedChanges";
import type { StatusValues, WorkflowStatus } from "../../../types/status";
import { errorKey } from "../api/errorKey";
import { saveStatus } from "../api/statuses";

type Props = {
	projectId: string;
	/** Missing when adding one. */
	status?: WorkflowStatus;
	onClose: () => void;
};

export function StatusModal({ projectId, status, onClose }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const { register, handleSubmit, formState } = useForm<StatusValues>({
		defaultValues: {
			name: status?.name ?? "",
			color: status?.color ?? "#5b6074",
			category: status?.category ?? StatusCategory.Todo,
		},
	});
	useDirtyForm(formState.isDirty);
	const save = useMutation({
		mutationFn: (values: StatusValues) =>
			saveStatus(projectId, values, status?.id),
		onSuccess: async () => {
			await client.invalidateQueries({ queryKey: ["projects", "statuses"] });
			onClose();
		},
	});
	const rejected = save.error instanceof ApiError ? save.error.fields : [];

	async function cancel() {
		if (await confirmDiscard()) onClose();
	}

	return (
		<ModalLayout
			title={
				status ? t("workflow.edit", { name: status.name }) : t("workflow.add")
			}
			onClose={cancel}
		>
			<form
				onSubmit={handleSubmit((values) => save.mutate(values))}
				className="flex flex-col gap-4"
			>
				<TextField
					{...register("name")}
					label={t("workflow.fields.name")}
					required
					maxLength={50}
					error={rejected.includes("name") ? t("workflow.taken") : undefined}
				/>
				<TextField
					{...register("color")}
					label={t("workflow.fields.color")}
					type="color"
				/>
				<SelectField
					{...register("category")}
					label={t("workflow.fields.category")}
					error={
						rejected.includes("category")
							? t("workflow.lastOfCategory")
							: undefined
					}
				>
					{Object.values(StatusCategory).map((category) => (
						<option key={category} value={category}>
							{t(`workflow.category.${category}`)}
						</option>
					))}
				</SelectField>
				{save.error && rejected.length === 0 && (
					<p role="alert" className="text-accent">
						{t(errorKey(save.error))}
					</p>
				)}
				<div className="flex justify-end gap-2">
					<Button variant="secondary" onClick={cancel}>
						{t("layout.cancel")}
					</Button>
					<Button type="submit" disabled={save.isPending}>
						{t("projects.save")}
					</Button>
				</div>
			</form>
		</ModalLayout>
	);
}
