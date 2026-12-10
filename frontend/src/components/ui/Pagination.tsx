import { Link, type LinkProps } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "./Button";

type Props = { to: LinkProps["to"]; page: number; last: number };

/** For routes that keep the page number in `?page=`. */
export function Pagination({ to, page, last }: Props) {
	const { t } = useTranslation();
	if (last <= 1) return null;

	const link = (target: number, label: string) => (
		<Link
			to={to}
			search={
				// Keeps the other filters of the listing.
				((current: object) => ({
					...current,
					page: target,
				})) as unknown as LinkProps["search"]
			}
			className={buttonClass("secondary")}
		>
			{label}
		</Link>
	);

	return (
		<nav aria-label={t("pagination.label")} className="flex items-center gap-3">
			{page > 1 && link(page - 1, t("pagination.previous"))}
			<span>{t("pagination.page", { page, last })}</span>
			{page < last && link(page + 1, t("pagination.next"))}
		</nav>
	);
}
