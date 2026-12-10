import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { useSignOut, useUser } from "../features/auth/hooks/useAuth";

/** The user at the foot of the sidebar; opening it offers to sign out. */
export function UserMenu() {
	const { t } = useTranslation();
	const { data: user } = useUser();
	const { signOut, failed } = useSignOut();
	const name = user?.name ?? "";

	return (
		<details className="mt-auto border-t border-ink-hover pt-3">
			<summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg p-2 text-sm hover:bg-ink-hover [&::-webkit-details-marker]:hidden">
				<Avatar name={name} tone="accent" />
				{name}
			</summary>
			<div className="flex flex-col gap-2 pt-2">
				<Button variant="secondary" onClick={signOut}>
					<LogOut aria-hidden="true" className="size-4" />
					{t("auth.signOut")}
				</Button>
				{failed && (
					<p role="alert" className="text-sm">
						{t("auth.error")}
					</p>
				)}
			</div>
		</details>
	);
}
