import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createAppRouter } from "./constants/routes";
import { userKey, useUser } from "./features/auth/hooks/useAuth";
import { createQueryClient } from "./lib/queryClient";
import { LoginPage } from "./views/auth/LoginPage";

/** The sign-in screen replaces the router, so the URL survives signing in. */
function Session() {
	const { t } = useTranslation();
	const client = useQueryClient();
	const { data: user, isError } = useUser();
	const [router] = useState(createAppRouter);

	if (user) return <RouterProvider router={router} />;
	if (user === null) {
		return (
			<LoginPage
				onSignedIn={(signedIn) => {
					// Nothing cached by a previous account may be shown to this one.
					client.removeQueries({ predicate: (q) => q.queryKey[0] !== "user" });
					client.setQueryData(userKey, signedIn);
				}}
			/>
		);
	}
	return isError ? <p role="alert">{t("auth.error")}</p> : null;
}

export default function App() {
	const [client] = useState(createQueryClient);

	return (
		<QueryClientProvider client={client}>
			<Session />
		</QueryClientProvider>
	);
}
