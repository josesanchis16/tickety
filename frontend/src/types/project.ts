import type {
	ProjectStatus,
	ProjectVisibility,
} from "../constants/enums/project";

export type Project = {
	id: number;
	key: string;
	name: string;
	description: string | null;
	color: string;
	starts_on: string | null;
	due_on: string | null;
	client: string | null;
	status: ProjectStatus;
	visibility: ProjectVisibility;
	default_rate?: string | null; //Missing unless the user can edit the project.
	can: { update: boolean; delete: boolean; join: boolean; archive: boolean };
	/** Only in the answer for one project. */
	join_requested?: boolean;
};

/** What the form holds. The API reads an empty string as null. */
export type ProjectValues = Record<
	Exclude<keyof Project, "id" | "can" | "join_requested">,
	string
>;
