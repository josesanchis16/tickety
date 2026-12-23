import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import i18next from "../../i18n";
import { answer, click, open } from "../helpers";
import { fakeApi, readOnly } from "./fakeApi";

const current = () =>
	screen
		.getAllByRole("link", { current: "page" })
		.map((link) => link.textContent);

beforeAll(() => i18next.changeLanguage("en"));
beforeEach(() => {
	vi.stubGlobal("scrollTo", () => {});
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("a project opens on its board, with the design's tabs", async () => {
	fakeApi();
	open("/projects/1");
	await screen.findByRole("heading", { name: "Website" });

	expect(window.location.pathname).toBe("/projects/1/board");
	expect(current()).toContain("Board");

	click("link", "Settings");
	await screen.findByRole("heading", { name: "General" });
	expect(current()).toEqual(expect.arrayContaining(["Settings", "General"]));

	click("link", "Labels");
	await screen.findByText("This section is not available yet.");
	expect(current()).not.toContain("General");
});

test("lists the statuses of the workflow", async () => {
	fakeApi();
	open("/projects/1/settings/workflow");

	const name = await screen.findByText("In review");

	expect(name.closest("li")?.textContent).toBe("In reviewIn progress");
});

test("archives a project", async () => {
	const { calls } = fakeApi();
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	click("button", "Archive");
	await answer("Archive project", "Archive");

	await vi.waitFor(() =>
		expect(calls).toContain("POST /api/v1/projects/1/archive"),
	);
});

test("shows an archived project as read only and restores it", async () => {
	const body = {
		data: {
			...readOnly.data,
			status: "archived",
			can: { ...readOnly.data.can, archive: true },
		},
	};
	const { calls } = fakeApi({
		"GET /api/v1/projects/1": { status: 200, body },
	});
	open("/projects/1/settings");
	await screen.findByText(/it is read only/);

	expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
	click("button", "Restore");
	await answer("Restore project", "Restore");

	await vi.waitFor(() =>
		expect(calls).toContain("DELETE /api/v1/projects/1/archive"),
	);
});

test("lists archived projects apart", async () => {
	const { calls } = fakeApi();
	open("/projects");
	await screen.findByRole("link", { name: /Website/ });

	click("link", "Archived");

	await screen.findByRole("heading", { name: "Archived projects" });
	expect(calls).toContain("GET /api/v1/projects?page=1&archived=1");
});
