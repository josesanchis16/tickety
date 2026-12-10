import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "./Button";

export type Crumb = { label: string; to?: LinkProps["to"] };

type Props = {
	title: string;
	/** Required: every screen has breadcrumbs. */
	crumbs: Crumb[];
	/** Where the back button goes. Every secondary screen sets it. */
	backTo?: LinkProps["to"];
	actions?: ReactNode;
	/** Color of the thing the screen is about: drawn before a smaller title. */
	marker?: string;
	meta?: string;
};

export function PageHeader({
	title,
	crumbs,
	backTo,
	actions,
	marker,
	meta,
}: Props) {
	const { t } = useTranslation();

	return (
		<header className="flex flex-col gap-3">
			<nav aria-label={t("layout.breadcrumb")} className="text-sm text-slate">
				<ol className="flex flex-wrap gap-2">
					{crumbs.map((crumb, index) => (
						<li key={crumb.label} className="flex gap-2">
							{index > 0 && <span aria-hidden="true">/</span>}
							{crumb.to ? (
								<Link to={crumb.to} className="underline">
									{crumb.label}
								</Link>
							) : (
								<span aria-current="page">{crumb.label}</span>
							)}
						</li>
					))}
				</ol>
			</nav>
			<div className="flex flex-wrap items-center gap-3">
				{backTo && (
					<Link to={backTo} className={buttonClass("secondary")}>
						<ArrowLeft aria-hidden="true" className="size-4" />
						{t("layout.back")}
					</Link>
				)}
				<div className="mr-auto flex items-center gap-2.5">
					{marker && (
						<span
							aria-hidden="true"
							className="size-3 shrink-0 rounded-sm"
							style={{ backgroundColor: marker }}
						/>
					)}
					<h1 className={`font-bold ${marker ? "text-xl" : "text-[28px]"}`}>
						{title}
					</h1>
					{meta && <span className="text-sm text-muted">{meta}</span>}
				</div>
				{actions}
			</div>
		</header>
	);
}
