import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import type { WorkflowStatus } from "../../../types/status";
import { DeleteStatusModal } from "./DeleteStatusModal";
import { SortableStatuses } from "./SortableStatuses";
import { StatusModal } from "./StatusModal";
import { StatusRow } from "./StatusRow";

type Props = {
	projectId: string;
	statuses: WorkflowStatus[];
	canEdit: boolean;
};

/** The open modal: adding, editing one or confirming a deletion. */
type Open =
	| { add: true }
	| { edit: WorkflowStatus }
	| { remove: WorkflowStatus };

export function StatusList({ projectId, statuses, canEdit }: Props) {
	const { t } = useTranslation();
	const [open, setOpen] = useState<Open>();
	const close = () => setOpen(undefined);

	return (
		<section className="flex max-w-xl flex-col gap-3 rounded-card border border-line bg-white p-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h3 className="text-lg font-bold">{t("workflow.statuses")}</h3>
				{canEdit && (
					<Button variant="secondary" onClick={() => setOpen({ add: true })}>
						{t("workflow.add")}
					</Button>
				)}
			</div>
			<p className="text-sm text-muted">
				{canEdit && `${t("workflow.dragHint")} `}
				{t("workflow.hint")}
			</p>
			<SortableStatuses projectId={projectId} statuses={statuses}>
				{(ordered) => (
					<ol className="flex flex-col gap-2.5">
						{ordered.map((status) => (
							<StatusRow
								key={status.id}
								status={status}
								actions={
									canEdit
										? {
												edit: () => setOpen({ edit: status }),
												remove: () => setOpen({ remove: status }),
											}
										: undefined
								}
							/>
						))}
					</ol>
				)}
			</SortableStatuses>
			{open && "remove" in open && (
				<DeleteStatusModal
					projectId={projectId}
					status={open.remove}
					onClose={close}
				/>
			)}
			{open && !("remove" in open) && (
				<StatusModal
					projectId={projectId}
					status={"edit" in open ? open.edit : undefined}
					onClose={close}
				/>
			)}
		</section>
	);
}
