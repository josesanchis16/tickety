import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { discardChanges, useUnsavedChanges } from "../../../lib/unsavedChanges";
import { getUser, logout } from "../api/auth";

export const userKey = ["user"];

// Never refetched on its own: a 401 anywhere is what ends the session.
export const useUser = () =>
	useQuery({ queryKey: userKey, queryFn: getUser, staleTime: Infinity });

export function useSignOut() {
	const { t } = useTranslation();
	const client = useQueryClient();
	const mutation = useMutation({
		mutationFn: logout,
		onSuccess: () => {
			discardChanges();
			client.setQueryData(userKey, null);
		},
	});

	// Signing out is not a navigation, so the layout's guard does not see it.
	function signOut() {
		const { isDirty } = useUnsavedChanges.getState();
		if (!isDirty || window.confirm(t("layout.unsaved"))) mutation.mutate();
	}

	return { signOut, failed: mutation.isError };
}
