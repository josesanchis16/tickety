import { useEffect } from "react";
import { create } from "zustand";

/** True while the current screen has changes that leaving would lose. */
export const useUnsavedChanges = create(() => ({ isDirty: false }));

export const discardChanges = () =>
	useUnsavedChanges.setState({ isDirty: false });

/** Every screen with a form calls this; the layout asks before leaving. */
export function useDirtyForm(isDirty: boolean) {
	useEffect(() => {
		useUnsavedChanges.setState({ isDirty });
		return discardChanges;
	}, [isDirty]);
}
