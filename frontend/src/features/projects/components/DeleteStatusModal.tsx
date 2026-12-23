import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { ModalLayout } from "../../../layout/ModalLayout";
import { ApiError } from "../../../lib/api";
import type { WorkflowStatus } from "../../../types/status";
import { errorKey } from "../api/errorKey";
import { deleteStatus } from "../api/statuses";

type Props = {
	projectId: string;
	status: WorkflowStatus;
	onClose: () => void;
};

export function DeleteStatusModal({ projectId, status, onClose }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const remove = useMutation({
		mutationFn: () => deleteStatus(projectId, status.id),
		onSuccess: async () => {
			await client.invalidateQueries({ queryKey: ["projects", "statuses"] });
			onClose();
		},
	});
	const isBlocked =
		remove.error instanceof ApiError && remove.error.status === 409;

	return (
		<ModalLayout
			title={t("workflow.deleteTitle", { name: status.name })}
			onClose={onClose}
		>
			<div className="flex flex-col gap-4">
				<p>{t("workflow.deleteWarning")}</p>
				{remove.error && (
					<p role="alert" className="text-accent">
						{t(isBlocked ? "workflow.cannotDelete" : errorKey(remove.error))}
					</p>
				)}
				<div className="flex justify-end gap-2">
					<Button variant="secondary" onClick={onClose}>
						{t("layout.cancel")}
					</Button>
					<Button disabled={remove.isPending} onClick={() => remove.mutate()}>
						{t("workflow.delete")}
					</Button>
				</div>
			</div>
		</ModalLayout>
	);
}
