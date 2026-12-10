import { fireEvent, render, screen } from "@testing-library/react";
import App from "../../App";

export function open(path: string) {
	window.history.pushState({}, "", path);
	render(<App />);
}

export const type = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });

export const click = (role: "button" | "link", name: string) =>
	fireEvent.click(screen.getByRole(role, { name }));
