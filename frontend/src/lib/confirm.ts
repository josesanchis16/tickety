import { create } from "zustand";
import i18next from "../i18n";
import { useUnsavedChanges } from "./unsavedChanges";

export type Question = { title: string; message: string; action: string };

/** The question on screen, drawn by ConfirmModal. */
export const useQuestion = create<{
	question?: Question;
	answer?: (accepted: boolean) => void;
}>(() => ({}));

/** window.confirm as a modal: resolves to true when the action is chosen. */
export function confirm(question: Question) {
	// Only one at a time: a newer question cancels the one before.
	useQuestion.getState().answer?.(false);

	return new Promise<boolean>((resolve) => {
		useQuestion.setState({
			question,
			answer: (accepted) => {
				useQuestion.setState({ question: undefined, answer: undefined });
				resolve(accepted);
			},
		});
	});
}

/** True when there is nothing unsaved, or the user agrees to lose it. */
export async function confirmDiscard() {
	return (
		!useUnsavedChanges.getState().isDirty ||
		confirm({
			title: i18next.t("layout.unsavedTitle"),
			message: i18next.t("layout.unsaved"),
			action: i18next.t("layout.leave"),
		})
	);
}
