import { useTranslation } from "react-i18next";
import { StatusCategory } from "../../../constants/enums/status";
import type { WorkflowStatus } from "../../../types/status";

const badges = {
	[StatusCategory.Todo]: "bg-badge text-ink",
	[StatusCategory.InProgress]: "bg-progress text-progress-ink",
	[StatusCategory.Done]: "bg-done text-done-ink",
};

export function StatusList({ statuses }: { statuses: WorkflowStatus[] }) {
	const { t } = useTranslation();

	return (
		<section className="flex max-w-md flex-col gap-3 rounded-card border border-line bg-white p-4">
			<h3 className="text-lg font-bold">{t("workflow.statuses")}</h3>
			<p className="text-sm text-muted">{t("workflow.hint")}</p>
			<ol className="flex flex-col gap-2.5">
				{statuses.map((status) => (
					<li
						key={status.id}
						className="flex items-center gap-3 rounded-control border border-line p-3.5"
					>
						<span
							aria-hidden="true"
							className="size-3 shrink-0 rounded-sm"
							style={{ backgroundColor: status.color }}
						/>
						<b className="mr-auto">{status.name}</b>
						<span
							className={`rounded-md px-2 py-0.5 text-xs font-bold ${badges[status.category]}`}
						>
							{t(`workflow.category.${status.category}`)}
						</span>
					</li>
				))}
			</ol>
		</section>
	);
}
