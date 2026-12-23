import { useTranslation } from "react-i18next";
import { ProjectLayout } from "../../layout/ProjectLayout";

/** A tab the design has and that is not built yet. */
export function ProjectPlaceholderPage({ settings }: { settings?: boolean }) {
	const { t } = useTranslation();

	return (
		<ProjectLayout settings={settings}>
			{() => <p className="text-muted">{t("tabs.empty")}</p>}
		</ProjectLayout>
	);
}

// Its own component: wrapping a lazy one in a route stops the router preloading it.
export const SettingsPlaceholderPage = () => (
	<ProjectPlaceholderPage settings />
);
