import { useTranslation } from "react-i18next";
import logo from "./assets/logo.svg";

function App() {
	const { t } = useTranslation();

	return (
		<main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-ink">
			<h1>
				<img src={logo} alt="Tickety" className="w-80 max-w-full" />
			</h1>
			<p className="text-muted">{t("home.status")}</p>
		</main>
	);
}

export default App;
