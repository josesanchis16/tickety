import type { UserRole } from "../constants/enums/user";

export type User = {
	id: number;
	name: string;
	email: string;
	role: UserRole;
};
