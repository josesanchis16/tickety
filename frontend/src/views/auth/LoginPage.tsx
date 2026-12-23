import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import logo from "../../assets/logo.svg";
import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/TextField";
import { Images } from "../../constants/images";
import { getUser, login } from "../../features/auth/api/auth";
import { ApiError } from "../../lib/api";
import type { User } from "../../types/user";

function errorKey(error: unknown) {
	const status = error instanceof ApiError ? error.status : 0;
	if (status === 422) return "auth.failed";
	if (status === 429) return "auth.locked";
	return "auth.error";
}

export function LoginPage({
	onSignedIn,
}: {
	onSignedIn: (user: User) => void;
}) {
	const { t } = useTranslation();
	const [error, setError] = useState<ReturnType<typeof errorKey>>();
	const [pending, setPending] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setError(undefined);
		setPending(true);
		try {
			await login(String(form.get("email")), String(form.get("password")));
			const user = await getUser();
			if (!user) throw new Error("Signed in without a session");
			onSignedIn(user);
		} catch (caught) {
			setError(errorKey(caught));
			setPending(false);
		}
	}

	return (
		<div className="flex min-h-screen bg-surface text-ink">
			<div className="hidden flex-1 flex-col justify-between gap-10 bg-ink p-14 text-surface lg:flex">
				<p className="flex items-center gap-3 text-3xl font-bold">
					<img src={Images.logo} alt="" className="size-10" />
					Tickety
				</p>
				<div className="flex max-w-md flex-col gap-5">
					<p className="text-4xl font-bold">{t("auth.tagline")}</p>
					<p className="text-lg text-faint">{t("auth.description")}</p>
				</div>
				<p className="text-sm text-faint">
					AGPL-3.0 · github.com/josesanchis16/tickety
				</p>
			</div>

			<main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-12">
				<img src={logo} alt="Tickety" className="w-48 lg:hidden" />
				<form
					onSubmit={submit}
					className="flex w-full max-w-sm flex-col gap-5 rounded-card border border-line bg-white p-9"
				>
					<h1 className="text-2xl font-bold">{t("auth.title")}</h1>
					<TextField
						label={t("auth.email")}
						name="email"
						type="email"
						autoComplete="username"
						required
					/>
					<TextField
						label={t("auth.password")}
						name="password"
						type="password"
						autoComplete="current-password"
						required
					/>
					{error && (
						<p role="alert" className="text-sm text-accent">
							{t(error)}
						</p>
					)}
					<Button type="submit" disabled={pending}>
						{t("auth.title")}
					</Button>
				</form>
			</main>
		</div>
	);
}
