import { ApiError } from "../../../lib/api";

export function errorKey(error: unknown) {
	const status = error instanceof ApiError ? error.status : 0;
	if (status === 403) return "projects.forbidden";
	if (status === 404) return "projects.missing";
	if (status === 409) return "projects.hasTasks";
	if (status === 422) return "projects.invalid.form";
	return "auth.error";
}
