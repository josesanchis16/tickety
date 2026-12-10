import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	type Modifier,
	PointerSensor,
	type UniqueIdentifier,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import type { WorkflowStatus } from "../../../types/status";
import { errorKey } from "../api/errorKey";
import { reorderStatuses } from "../api/statuses";

type Props = {
	projectId: string;
	statuses: WorkflowStatus[];
	children: (ordered: WorkflowStatus[]) => ReactNode;
};

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** Saves the order after a drag, with the mouse, touch or keyboard. */
export function SortableStatuses({ projectId, statuses, children }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const queryKey = ["projects", "statuses", projectId];
	// Local state, because the query cache repaints a frame late and the list blinks.
	const [dropped, setDropped] = useState<WorkflowStatus[]>();
	const ordered = dropped ?? statuses;
	const reorder = useMutation({
		mutationFn: (next: WorkflowStatus[]) =>
			reorderStatuses(
				projectId,
				next.map((status) => status.id),
			),
		// Back to the server's order, which puts it right if saving failed.
		onSettled: async (_data, _error, next) => {
			await client.invalidateQueries({ queryKey });
			setDropped((current) => (current === next ? undefined : current));
		},
	});
	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);
	const position = (id: UniqueIdentifier) =>
		ordered.findIndex((status) => status.id === id);

	function drop({ active, over }: DragEndEvent) {
		if (!over || active.id === over.id) return;
		reorder.mutate(arrayMove(statuses, position(active.id), position(over.id)));
	}

	// dnd-kit announces drags to screen readers in English unless told otherwise.
	const announce = (id: UniqueIdentifier, over?: UniqueIdentifier) =>
		t("workflow.drag.position", {
			name: ordered[position(id)]?.name,
			position: position(over ?? id) + 1,
			total: ordered.length,
		});

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			modifiers={[verticalOnly]}
			onDragEnd={drop}
			accessibility={{
				screenReaderInstructions: {
					draggable: t("workflow.drag.instructions"),
				},
				announcements: {
					onDragStart: ({ active }) => announce(active.id),
					onDragOver: ({ active, over }) => announce(active.id, over?.id),
					onDragEnd: ({ active, over }) => announce(active.id, over?.id),
					onDragCancel: () => t("workflow.drag.cancelled"),
				},
			}}
		>
			<SortableContext items={ordered} strategy={verticalListSortingStrategy}>
				{children(ordered)}
			</SortableContext>
			{reorder.error && (
				<p role="alert" className="text-accent">
					{t(errorKey(reorder.error))}
				</p>
			)}
		</DndContext>
	);
}
