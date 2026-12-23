import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import i18next from "../../i18n";
import { answer, click, open, type } from "../helpers";
import { fakeApi } from "./fakeApi";

const heading = (name: string) => screen.findByRole("heading", { name });
const crumbs = () =>
	screen.getByRole("navigation", { name: "Breadcrumb" }).textContent;

beforeAll(() => i18next.changeLanguage("en"));
beforeEach(() => {
	vi.stubGlobal("scrollTo", () => {});
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("lists projects, with breadcrumbs and pagination", async () => {
	fakeApi();
	open("/");

	expect(await screen.findByRole("link", { name: /Website/ })).toBeDefined();
	expect(window.location.pathname).toBe("/projects");
	expect(crumbs()).toBe("Projects");
	expect(screen.getByRole("link", { name: "Next" })).toBeDefined();
});

test("creates a project and returns to the list without asking", async () => {
	const { calls, bodies } = fakeApi();
	open("/projects/new");
	await heading("New project");
	expect(crumbs()).toBe("Projects/New project");

	type("Name", "Mobile");
	type("Key", "MOB");
	click("button", "Save");

	await heading("Projects");
	expect(calls).toContain("POST /api/v1/projects");
	expect(bodies[0]).toMatchObject({ name: "Mobile", key: "MOB" });
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("asks before leaving with unsaved changes", async () => {
	fakeApi();
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	type("Name", "Renamed");
	click("link", "Back");
	await answer("Unsaved changes", "Cancel");
	expect(window.location.pathname).toBe("/projects/1/settings");

	click("button", "Sign out");
	await answer("Unsaved changes", "Cancel");
	expect(screen.getByDisplayValue("Renamed")).toBeDefined();

	click("link", "Back");
	await answer("Unsaved changes", "Leave");
	await heading("Projects");
});

test("leaves an untouched form without asking", async () => {
	fakeApi();
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	click("link", "Back");

	await heading("Projects");
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("saves changes", async () => {
	const { calls } = fakeApi();
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	type("Name", "Renamed");
	click("button", "Save changes");

	await heading("Projects");
	expect(calls).toContain("PATCH /api/v1/projects/1");
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("explains a rejected field", async () => {
	const body = { errors: { key: ["The key has already been taken."] } };
	fakeApi({ "POST /api/v1/projects": { status: 422, body } });
	open("/projects/new");
	await heading("New project");

	type("Name", "Other");
	type("Key", "WEB");
	click("button", "Save");

	expect(await screen.findByText(/not used by another project/)).toBeDefined();
	expect(screen.getByLabelText("Key").getAttribute("aria-invalid")).toBe(
		"true",
	);
});

test("deletes a project", async () => {
	const { calls } = fakeApi();
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	click("button", "Delete project");
	await answer("Delete project", "Delete project");

	await heading("Projects");
	expect(calls).toContain("DELETE /api/v1/projects/1");
});

test("explains why a project with tasks stays", async () => {
	fakeApi({ "DELETE /api/v1/projects/1": { status: 409 } });
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	click("button", "Delete project");
	await answer("Delete project", "Delete project");

	expect(await screen.findByText(/Archive it instead/)).toBeDefined();
});

test("goes to sign in when the session has expired", async () => {
	fakeApi({ "GET /api/v1/projects?page=1": { status: 401 } });
	open("/projects");

	expect(await screen.findByLabelText("Password")).toBeDefined();
});

test("shows breadcrumbs and a way back on an unknown page", async () => {
	fakeApi();
	open("/nowhere");

	await heading("Page not found");
	expect(crumbs()).toBe("Projects/Page not found");
	expect(screen.getByRole("link", { name: "Back" })).toBeDefined();
});
