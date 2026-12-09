import { Link } from "@tanstack/react-router";
import { FolderKanban } from "lucide-react";
import { useTranslation } from "react-i18next";

/** One entry per section that exists. */
const sections = [
	{ to: "/projects", label: "projects.title", Icon: FolderKanban },
] as const;

export function Sidebar() {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-6 bg-ink p-4 text-surface md:w-56 md:shrink-0">
			<p className="flex items-center gap-2.5 px-2 text-xl font-bold">
				<img src="/favicon.svg" alt="" className="size-8" />
				Tickety
			</p>
			<nav aria-label={t("layout.main")} className="flex gap-1 md:flex-col">
				{sections.map(({ to, label, Icon }) => (
					<Link
						key={to}
						to={to}
						className="flex items-center gap-2.5 rounded-lg p-2.5 hover:bg-ink-hover aria-[current=page]:bg-ink-hover aria-[current=page]:font-bold"
					>
						<Icon aria-hidden="true" className="size-5" />
						{t(label)}
					</Link>
				))}
			</nav>
		</div>
	);
}
