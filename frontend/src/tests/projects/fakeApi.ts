import { vi } from "vitest";

const web = {
	id: 1,
	key: "WEB",
	name: "Website",
	description: null,
	color: "#6366f1",
	starts_on: null,
	due_on: null,
	client: "Acme",
	status: "active",
	visibility: "private",
	default_rate: "45.00",
	can: { update: true, delete: true, join: false, archive: true },
};

const alan = { id: 7, name: "Alan", email: "alan@x.test" };

const grace = { id: 2, name: "Grace", email: "grace@x.test", role: "member" };

export const readOnly = {
	data: {
		...web,
		can: { update: false, delete: false, join: false, archive: false },
	},
};

export const joinable = {
	data: {
		...web,
		can: { update: false, delete: false, join: true, archive: false },
		join_requested: false,
	},
};

const workflow = [
	{ id: 4, name: "In review", color: "#2f6db5", category: "in_progress" },
	{ id: 5, name: "Done", color: "#2f8f5b", category: "done" },
];

type Answer = { status: number; body?: object };

/** Signed in, one project; `answers` overrides one "METHOD url" call. */
export function fakeApi(answers: Record<string, Answer> = {}) {
	const calls: string[] = [];
	const bodies: unknown[] = [];

	vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
		const call = `${init.method ?? "GET"} ${url}`;
		calls.push(call);
		if (init.body) bodies.push(JSON.parse(String(init.body)));
		const answer = answers[call];
		if (answer) {
			return Response.json(answer.body ?? {}, { status: answer.status });
		}
		if (url === "/api/auth/me") {
			return Response.json({ data: { id: 1, name: "Ada", role: "admin" } });
		}
		if (call.startsWith("GET /api/v1/projects?page=1")) {
			const meta = { current_page: 1, last_page: 2, total: 1 };
			return Response.json({ data: [web], meta });
		}
		if (call === "GET /api/v1/projects/1") {
			return Response.json({ data: web });
		}
		if (call === "GET /api/v1/projects/1/members?page=1") {
			const meta = { current_page: 1, last_page: 1, total: 1 };
			return Response.json({ data: [grace], meta });
		}
		if (call === "GET /api/v1/projects/1/join-requests") {
			const meta = { current_page: 1, last_page: 1, total: 1 };
			return Response.json({ data: [alan], meta });
		}
		if (call === "GET /api/v1/projects/1/statuses") {
			return Response.json({ data: workflow });
		}
		return new Response(null, { status: 204 });
	});

	return { calls, bodies };
}
