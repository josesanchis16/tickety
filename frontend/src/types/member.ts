import type { ProjectRole } from "../constants/enums/member";

export type Member = {
	id: number;
	name: string;
	email?: string; //Missing unless the user can edit the project.
	role: ProjectRole;
};
