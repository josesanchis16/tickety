import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";
import i18next from "./i18n";

test("shows the logo and the translated status", async () => {
	await i18next.changeLanguage("es");
	render(<App />);

	expect(screen.getByRole("img", { name: "Tickety" })).toBeDefined();
	expect(screen.getByText("Tickety está en desarrollo.")).toBeDefined();
});
