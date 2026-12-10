import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import i18next from "../../i18n";
import { click, open, type } from "../helpers";
import { fakeApi, readOnly } from "./fakeApi";

const url = "/api/v1/projects/1/statuses";
const openWorkflow = async () => {
	open("/projects/1/settings/workflow");
	await screen.findByText("In review");
};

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
	vi.restoreAllMocks();
});

test("adds and edits a status", async () => {
	const { calls, bodies } = fakeApi();
	await openWorkflow();

	click("button", "Add status");
	type("Name", "Blocked");
	click("button", "Save");
	await vi.waitFor(() => expect(calls).toContain(`POST ${url}`));
	expect(bodies[0]).toMatchObject({ name: "Blocked", category: "todo" });

	await vi.waitFor(() => expect(screen.queryByLabelText("Name")).toBeNull());
	click("button", "Edit Done");
	type("Name", "Shipped");
	click("button", "Save");
	await vi.waitFor(() => expect(calls).toContain(`PATCH ${url}/5`));
});

test("asks before closing a modal with unsaved changes", async () => {
	confirm.mockReturnValue(false);
	fakeApi();
	await openWorkflow();

	click("button", "Edit Done");
	type("Name", "Shipped");
	click("button", "Close");
	expect(confirm).toHaveBeenCalled();
	expect(screen.getByDisplayValue("Shipped")).toBeDefined();

	confirm.mockReturnValue(true);
	click("button", "Cancel");
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("explains why the last status of a category stays", async () => {
	fakeApi({ [`DELETE ${url}/5`]: { status: 409 } });
	await openWorkflow();

	click("button", "Delete Done");
	click("button", "Delete status");

	expect(await screen.findByText(/at least one status/)).toBeDefined();
});

test("reorders with the keyboard", async () => {
	// jsdom has no layout: give each row its own place for dnd-kit to measure.
	vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
		function (this: Element) {
			const row = this.closest("li");
			const index = row
				? [...(row.parentNode?.children ?? [])].indexOf(row)
				: 0;
			return new DOMRect(0, index * 50, 200, 40);
		},
	);
	const { calls, bodies } = fakeApi();
	await openWorkflow();
	const handle = screen.getByRole("button", { name: "Reorder In review" });
	const press = async (code: string) => {
		fireEvent.keyDown(handle, { code });
		await new Promise((done) => setTimeout(done, 20));
	};

	await press("Space");
	await press("ArrowDown");
	await press("Space");

	await vi.waitFor(() => expect(calls).toContain(`PUT ${url}/order`));
	expect(bodies[0]).toEqual({ ids: [5, 4] });
});

test("only lists the statuses for someone who cannot edit", async () => {
	fakeApi({ "GET /api/v1/projects/1": { status: 200, body: readOnly } });
	await openWorkflow();

	expect(screen.queryByRole("button", { name: "Add status" })).toBeNull();
	expect(
		screen.queryByRole("button", { name: /Reorder|Edit|Delete/ }),
	).toBeNull();
});
