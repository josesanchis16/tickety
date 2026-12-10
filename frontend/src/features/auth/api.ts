import { ApiError, api } from "../../lib/api";

export type User = {
	id: number;
	name: string;
	email: string;
	role: "admin" | "user";
};

/** Resolves to null when nobody is signed in. */
export async function getUser(): Promise<User | null> {
	try {
		return (await api("/auth/me")).data;
	} catch (error) {
		if (error instanceof ApiError && error.status === 401) return null;
		throw error;
	}
}

export const login = (email: string, password: string) =>
	api("/auth/login", "POST", { email, password });

export const logout = () => api("/auth/logout", "POST");
