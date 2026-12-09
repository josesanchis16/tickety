export class ApiError extends Error {
	status: number;

	constructor(status: number) {
		super(`API request failed with status ${status}`);
		this.status = status;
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
	if (!response.ok) throw new ApiError(response.status);

	const isJson = response.headers.get("content-type")?.includes("json");
	return isJson ? response.json() : undefined;
}
