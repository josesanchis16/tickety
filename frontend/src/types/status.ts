import type { StatusCategory } from "../constants/enums/status";

export type WorkflowStatus = {
	id: number;
	name: string;
	color: string;
	category: StatusCategory;
};

export type StatusValues = Omit<WorkflowStatus, "id">;
