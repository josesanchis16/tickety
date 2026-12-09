export class ApiError extends Error {
	status: number;
	/** Names of the fields a 422 answer rejected. */
	fields: string[];

	constructor(status: number, fields: string[] = []) {
		super(`API request failed with status ${status}`);
		this.status = status;
		this.fields = fields;
	}
}

function xsrfToken() {
	const cookie = document.cookie
		.split("; ")
		.find((part) => part.startsWith("XSRF-TOKEN="));
	return decodeURIComponent(cookie?.slice("XSRF-TOKEN=".length) ?? "");
}

/** Calls the API with the session cookie, adding CSRF protection to writes. */
export async function api(path: string, method = "GET", body?: object) {
	if (method !== "GET") await fetch("/sanctum/csrf-cookie");

	const response = await fetch(`/api${path}`, {
		method,
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
			"X-XSRF-TOKEN": xsrfToken(),
		},
		body: body && JSON.stringify(body),
	});
	if (!response.ok) {
		const body = response.status === 422 ? await response.json() : undefined;
		throw new ApiError(response.status, Object.keys(body?.errors ?? {}));
	}

	const isJson = response.headers.get("content-type")?.includes("json");
	return isJson ? response.json() : undefined;
}
