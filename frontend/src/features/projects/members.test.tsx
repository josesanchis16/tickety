import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import App from "../../App";
import i18next from "../../i18n";
import { fakeApi, readOnly } from "./fakeApi";

function open(path: string) {
	window.history.pushState({}, "", path);
	render(<App />);
}

const type = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (role: "button" | "link", name: string) =>
	fireEvent.click(screen.getByRole(role, { name }));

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

test("adds, changes and removes members", async () => {
	const { calls, bodies } = fakeApi();
	open("/projects/1/members");
	await screen.findByText("Grace");

	type("Email", "alan@x.test");
	click("button", "Add member");
	await vi.waitFor(() =>
		expect(calls).toContain("POST /api/v1/projects/1/members"),
	);
	expect(bodies[0]).toEqual({ email: "alan@x.test", role: "member" });

	type("Role of Grace", "viewer");
	await vi.waitFor(() =>
		expect(calls).toContain("PATCH /api/v1/projects/1/members/2"),
	);

	const remove = screen.getByRole("button", { name: "Remove" });
	await vi.waitFor(() => expect(remove).toHaveProperty("disabled", false));
	fireEvent.click(remove);
	await vi.waitFor(() =>
		expect(calls).toContain("DELETE /api/v1/projects/1/members/2"),
	);
});

test("explains a rejected email and asks before leaving", async () => {
	confirm.mockReturnValue(false);
	fakeApi({ "POST /api/v1/projects/1/members": { status: 422 } });
	open("/projects/1/members");
	await screen.findByText("Grace");

	type("Email", "nobody@x.test");
	click("button", "Add member");
	expect(await screen.findByText(/No user has this email/)).toBeDefined();

	click("link", "Back");
	await vi.waitFor(() => expect(confirm).toHaveBeenCalled());
	expect(window.location.pathname).toBe("/projects/1/members");

	confirm.mockReturnValue(true);
	click("link", "Back");
	await screen.findByDisplayValue("Website");
	expect(window.location.pathname).toBe("/projects/1");
});

test("is read only for someone who cannot edit", async () => {
	const answers = { "GET /api/v1/projects/1": { status: 200, body: readOnly } };
	fakeApi(answers);
	open("/projects/1");
	await screen.findByDisplayValue("Website");

	expect(screen.getByLabelText("Name").matches(":disabled")).toBe(true);
	expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
	expect(screen.queryByRole("button", { name: "Delete project" })).toBeNull();

	click("link", "Members");
	await screen.findByText("Grace");
	expect(screen.queryByRole("button", { name: "Add member" })).toBeNull();
	expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
});

test("offers new projects to administrators only", async () => {
	const body = { data: { id: 1, name: "Ada", role: "user" } };
	fakeApi({ "GET /api/auth/me": { status: 200, body } });
	open("/projects");
	await screen.findByRole("link", { name: /Website/ });

	expect(screen.queryByRole("link", { name: "New project" })).toBeNull();
});
