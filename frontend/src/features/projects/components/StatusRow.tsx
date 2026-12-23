import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StatusCategory } from "../../../constants/enums/status";
import type { WorkflowStatus } from "../../../types/status";

const badges = {
	[StatusCategory.Todo]: "bg-badge text-ink",
	[StatusCategory.InProgress]: "bg-progress text-progress-ink",
	[StatusCategory.Done]: "bg-done text-done-ink",
};

const iconButton =
	"cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface";

type Props = {
	status: WorkflowStatus;
	/** Missing when the user can only read the workflow. */
	actions?: { edit: () => void; remove: () => void };
};

export function StatusRow({ status, actions }: Props) {
	const { t } = useTranslation();
	const { attributes, listeners, setNodeRef, transform, transition } =
		useSortable({ id: status.id, disabled: !actions });
	const name = status.name;

	return (
		<li
			ref={setNodeRef}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			className="flex items-center gap-3 rounded-control border border-line bg-white p-3.5"
		>
			{actions && (
				<button
					type="button"
					{...attributes}
					{...listeners}
					aria-label={t("workflow.reorder", { name })}
					className={`${iconButton} cursor-grab touch-none`}
				>
					<GripVertical aria-hidden="true" className="size-4" />
				</button>
			)}
			<span
				aria-hidden="true"
				className="size-3 shrink-0 rounded-sm"
				style={{ backgroundColor: status.color }}
			/>
			<b className="mr-auto">{name}</b>
			<span
				className={`rounded-md px-2 py-0.5 text-xs font-bold ${badges[status.category]}`}
			>
				{t(`workflow.category.${status.category}`)}
			</span>
			{actions && (
				<span className="flex">
					<button
						type="button"
						onClick={actions.edit}
						aria-label={t("workflow.edit", { name })}
						className={iconButton}
					>
						<Pencil aria-hidden="true" className="size-4" />
					</button>
					<button
						type="button"
						onClick={actions.remove}
						aria-label={t("workflow.deleteName", { name })}
						className={iconButton}
					>
						<Trash2 aria-hidden="true" className="size-4" />
					</button>
				</span>
			)}
		</li>
	);
}
