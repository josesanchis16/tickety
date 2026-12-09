import { useTranslation } from "react-i18next";
import { PageHeader } from "../components/ui/PageHeader";

export function NotFound() {
	const { t } = useTranslation();

	return (
		<PageHeader
			title={t("layout.notFound")}
			crumbs={[
				{ label: t("projects.title"), to: "/projects" },
				{ label: t("layout.notFound") },
			]}
			backTo="/projects"
		/>
	);
}
