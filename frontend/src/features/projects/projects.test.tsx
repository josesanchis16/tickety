import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import App from "../../App";
import i18next from "../../i18n";
import { fakeApi } from "./fakeApi";

function open(path: string) {
	window.history.pushState({}, "", path);
	render(<App />);
}

const type = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (role: "button" | "link", name: string) =>
	fireEvent.click(screen.getByRole(role, { name }));
const heading = (name: string) => screen.findByRole("heading", { name });
const crumbs = () =>
	screen.getByRole("navigation", { name: "Breadcrumb" }).textContent;

let confirm: ReturnType<typeof vi.fn>;

beforeAll(() => i18next.changeLanguage("en"));
beforeEach(() => {
	confirm = vi.fn(() => true);
	vi.stubGlobal("confirm", confirm);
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
	expect(confirm).not.toHaveBeenCalled();
});

test("asks before leaving with unsaved changes", async () => {
	confirm.mockReturnValue(false);
	fakeApi();
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	type("Name", "Renamed");
	click("link", "Back");
	await vi.waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
	expect(window.location.pathname).toBe("/projects/1");

	click("button", "Sign out");
	expect(confirm).toHaveBeenCalledTimes(2);
	expect(screen.getByDisplayValue("Renamed")).toBeDefined();

	confirm.mockReturnValue(true);
	click("link", "Back");
	await heading("Projects");
});

test("leaves an untouched form without asking", async () => {
	fakeApi();
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	click("link", "Back");

	await heading("Projects");
	expect(confirm).not.toHaveBeenCalled();
});

test("saves changes", async () => {
	const { calls } = fakeApi();
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	type("Name", "Renamed");
	click("button", "Save");

	await heading("Projects");
	expect(calls).toContain("PATCH /api/v1/projects/1");
	expect(confirm).not.toHaveBeenCalled();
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
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	click("button", "Delete project");

	await heading("Projects");
	expect(calls).toContain("DELETE /api/v1/projects/1");
});

test("explains why a project with tasks stays", async () => {
	fakeApi({ "DELETE /api/v1/projects/1": { status: 409 } });
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	click("button", "Delete project");

	expect(await screen.findByText(/Archive it instead/)).toBeDefined();
});

test("tells a non-administrator why there is nothing to see", async () => {
	fakeApi({ "GET /api/v1/projects?page=1": { status: 403 } });
	open("/projects");

	expect(await screen.findByText(/Only administrators/)).toBeDefined();
	expect(screen.queryByRole("link", { name: "New project" })).toBeNull();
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
