import { useTranslation } from "react-i18next";
import { paths } from "../../constants/paths";
import { PageLayout } from "../../layout/PageLayout";

export function NotFound() {
	const { t } = useTranslation();

	return (
		<PageLayout
			title={t("layout.notFound")}
			crumbs={[
				{ label: t("projects.title"), to: paths.projects },
				{ label: t("layout.notFound") },
			]}
			backTo={paths.projects}
		/>
	);
}
