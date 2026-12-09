import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import logo from "./assets/logo.svg";
import { Button } from "./components/ui/Button";
import { getUser, logout, type User } from "./features/auth/api";
import { LoginPage } from "./features/auth/LoginPage";
import { ApiError } from "./lib/api";

function App() {
	const { t } = useTranslation();
	// undefined while we ask the API who is signed in.
	const [user, setUser] = useState<User | null>();
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		getUser().then(setUser, () => setFailed(true));
	}, []);

	async function signOut() {
		setFailed(false);
		try {
			await logout();
			setUser(null);
		} catch (error) {
			// An expired session is already signed out.
			if (error instanceof ApiError && error.status === 401) setUser(null);
			else setFailed(true);
		}
	}

	if (user === null) return <LoginPage onSignedIn={setUser} />;

	return (
		<main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-ink">
			{user && (
				<>
					<h1>
						<img src={logo} alt="Tickety" className="w-80 max-w-full" />
					</h1>
					<p>{t("home.greeting", { name: user.name })}</p>
					<p className="text-muted">{t("home.status")}</p>
					<Button onClick={signOut}>{t("auth.signOut")}</Button>
				</>
			)}
			{failed && <p role="alert">{t("auth.error")}</p>}
		</main>
	);
}

export default App;
