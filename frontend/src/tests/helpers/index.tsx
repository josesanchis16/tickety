import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../../App";

export function open(path: string) {
	window.history.pushState({}, "", path);
	render(<App />);
}

export const type = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });

export const click = (role: "button" | "link", name: string) =>
	fireEvent.click(screen.getByRole(role, { name }));

/** Clicks a button of the modal with this title, once it is open. */
export async function answer(title: string, button: string) {
	const dialog = await screen.findByRole("dialog", { name: title });
	fireEvent.click(within(dialog).getByRole("button", { name: button }));
}
