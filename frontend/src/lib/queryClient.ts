import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { userKey } from "../features/auth/hooks/useAuth";
import { ApiError } from "./api";
import { discardChanges } from "./unsavedChanges";

export function createQueryClient() {
	// Any 401 means the session is gone: back to the sign-in screen.
	const onError = (error: Error) => {
		if (error instanceof ApiError && error.status === 401) {
			discardChanges();
			client.setQueryData(userKey, null);
		}
	};
	const client: QueryClient = new QueryClient({
		queryCache: new QueryCache({ onError }),
		mutationCache: new MutationCache({ onError }),
		defaultOptions: {
			queries: { retry: false, refetchOnWindowFocus: false },
		},
	});

	return client;
}
