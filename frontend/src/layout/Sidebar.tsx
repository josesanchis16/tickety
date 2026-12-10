import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { sections } from "../constants/navigation";
import { UserMenu } from "./UserMenu";

export function Sidebar() {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-6 bg-ink px-3.5 py-5 text-sidebar md:sticky md:top-0 md:h-screen md:w-[220px] md:shrink-0">
			<p className="flex items-center gap-2.5 px-1.5 text-xl font-bold text-white">
				<img src="/favicon.svg" alt="" className="size-[30px]" />
				Tickety
			</p>
			<nav
				aria-label={t("layout.main")}
				className="flex gap-0.5 text-[15px] md:flex-col"
			>
				{sections.map(({ to, label }) => (
					<Link
						key={to}
						to={to}
						className="rounded-lg p-2.5 hover:bg-ink-hover aria-[current=page]:bg-ink-hover aria-[current=page]:font-bold aria-[current=page]:text-white"
					>
						{t(label)}
					</Link>
				))}
			</nav>
			<UserMenu />
		</div>
	);
}
