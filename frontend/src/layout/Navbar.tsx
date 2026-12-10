import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/Button";
import { useSignOut, useUser } from "../features/auth/hooks/useAuth";

export function Navbar() {
	const { t } = useTranslation();
	const { data: user } = useUser();
	const { signOut, failed } = useSignOut();

	return (
		<div className="flex flex-wrap items-center justify-end gap-3 border-b border-line bg-white px-6 py-3">
			{failed && (
				<p role="alert" className="text-sm text-accent">
					{t("auth.error")}
				</p>
			)}
			<span className="text-sm font-medium">{user?.name}</span>
			<Button variant="secondary" onClick={signOut}>
				<LogOut aria-hidden="true" className="size-4" />
				{t("auth.signOut")}
			</Button>
		</div>
	);
}
