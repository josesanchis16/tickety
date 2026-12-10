import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import App from "../../App";
import i18next from "../../i18n";

const ada = { id: 1, name: "Ada", email: "ada@example.com" };

/** A fake API holding one session. */
function fakeApi({ signedIn = false, loginStatus = 200 } = {}) {
	const json = (body: object, status = 200) => Response.json(body, { status });

	vi.stubGlobal("fetch", async (url: string) => {
		if (url === "/api/auth/me") {
			return signedIn ? json({ data: ada }) : json({}, 401);
		}
		if (url === "/api/auth/login") {
			signedIn = loginStatus === 200;
			return json({}, loginStatus);
		}
		if (url === "/api/auth/logout") signedIn = false;
		if (url.startsWith("/api/v1/projects")) {
			return json({ data: [], meta: { current_page: 1, last_page: 1 } });
		}
		return new Response(null, { status: 204 });
	});
}

async function submitCredentials() {
	fireEvent.change(await screen.findByLabelText("Email"), {
		target: { value: ada.email },
	});
	fireEvent.change(screen.getByLabelText("Password"), {
		target: { value: "secret-password" },
	});
	fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

beforeAll(() => i18next.changeLanguage("en"));
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("signs in and out", async () => {
	fakeApi();
	render(<App />);

	await submitCredentials();
	expect(await screen.findByText("Ada")).toBeDefined();

	fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
	expect(await screen.findByLabelText("Email")).toBeDefined();
});

test("keeps an existing session", async () => {
	fakeApi({ signedIn: true });
	render(<App />);

	expect(await screen.findByText("Ada")).toBeDefined();
});

test.each([
	[422, "Wrong email or password."],
	[429, "Too many attempts. Wait a while and try again."],
	[500, "Something went wrong. Reload the page and try again."],
])("explains a %i answer", async (loginStatus, message) => {
	fakeApi({ loginStatus });
	render(<App />);

	await submitCredentials();

	expect((await screen.findByRole("alert")).textContent).toBe(message);
});
