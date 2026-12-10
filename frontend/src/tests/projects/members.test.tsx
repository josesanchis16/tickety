import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import i18next from "../../i18n";
import { answer, click, open, type } from "../helpers";
import { fakeApi, readOnly } from "./fakeApi";

beforeAll(() => i18next.changeLanguage("en"));
beforeEach(() => {
	vi.stubGlobal("scrollTo", () => {});
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("adds, changes and removes members", async () => {
	const { calls, bodies } = fakeApi();
	open("/projects/1/settings/members");
	await screen.findByText("Grace");

	click("button", "Add member");
	type("Email", "alan@x.test");
	await answer("Add member", "Add member");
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
	await answer("Remove member", "Remove");
	await vi.waitFor(() =>
		expect(calls).toContain("DELETE /api/v1/projects/1/members/2"),
	);
});

test("explains a rejected email and asks before closing", async () => {
	fakeApi({ "POST /api/v1/projects/1/members": { status: 422 } });
	open("/projects/1/settings/members");
	await screen.findByText("Grace");

	click("button", "Add member");
	type("Email", "nobody@x.test");
	await answer("Add member", "Add member");
	expect(await screen.findByText(/No user has this email/)).toBeDefined();

	await answer("Add member", "Cancel");
	await answer("Unsaved changes", "Cancel");
	expect(screen.getByDisplayValue("nobody@x.test")).toBeDefined();

	await answer("Add member", "Cancel");
	await answer("Unsaved changes", "Leave");
	await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("is read only for someone who cannot edit", async () => {
	const answers = { "GET /api/v1/projects/1": { status: 200, body: readOnly } };
	fakeApi(answers);
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	expect(screen.getByLabelText("Name").matches(":disabled")).toBe(true);
	expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
	expect(screen.queryByRole("button", { name: "Delete project" })).toBeNull();

	click("link", "Members & rates");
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
