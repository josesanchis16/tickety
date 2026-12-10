import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import i18next from "../../i18n";
import { click, open } from "../helpers";
import { fakeApi, joinable } from "./fakeApi";

beforeAll(() => i18next.changeLanguage("en"));
beforeEach(() => vi.stubGlobal("scrollTo", () => {}));
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("asks to join an internal project", async () => {
	const answers = { "GET /api/v1/projects/1": { status: 200, body: joinable } };
	const { calls } = fakeApi(answers);
	open("/projects/1/settings");
	await screen.findByDisplayValue("Website");

	// What the API says once the request is stored.
	joinable.data.join_requested = true;
	click("button", "Ask to join");

	expect(await screen.findByText("Request sent")).toBeDefined();
	expect(calls).toContain("POST /api/v1/projects/1/join-requests");
});

test.each([
	["Approve", "POST /api/v1/projects/1/join-requests/7/approve"],
	["Reject", "DELETE /api/v1/projects/1/join-requests/7"],
])("a manager can %s a request", async (button, call) => {
	const { calls } = fakeApi();
	open("/projects/1/settings/members");
	await screen.findByText("Alan");

	click("button", button);

	await vi.waitFor(() => expect(calls).toContain(call));
});
