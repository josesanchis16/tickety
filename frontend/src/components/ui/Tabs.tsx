import { Link, type LinkProps } from "@tanstack/react-router";

export type Tab = {
	to: LinkProps["to"];
	label: string;
	badge?: string;
	/** Only current on its own URL, not on the ones below it. */
	exact?: boolean;
};

/** Links, not an ARIA tablist: each tab is a screen with its own URL. */
export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
	return (
		<nav aria-label={label} className="flex flex-wrap border-b border-line">
			{tabs.map((tab) => (
				<Link
					key={tab.label}
					to={tab.to}
					activeOptions={{ exact: tab.exact, includeSearch: false }}
					className="-mb-px border-b-3 border-transparent px-3.5 py-2.5 whitespace-nowrap text-slate aria-[current=page]:border-accent aria-[current=page]:font-bold aria-[current=page]:text-ink"
				>
					{tab.label}
					{tab.badge && (
						<span className="ml-1 rounded-[5px] bg-badge px-1.5 py-px text-[11px] font-bold text-ink">
							{tab.badge}
						</span>
					)}
				</Link>
			))}
		</nav>
	);
}
