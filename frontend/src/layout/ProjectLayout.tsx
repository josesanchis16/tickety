import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Tabs } from "../components/ui/Tabs";
import { ProjectStatus } from "../constants/enums/project";
import { projectTabs, settingsTabs } from "../constants/navigation/projectTabs";
import { paths } from "../constants/paths";
import { errorKey } from "../features/projects/api/errorKey";
import { JoinButton } from "../features/projects/components/JoinButton";
import { useProject } from "../features/projects/hooks/useProject";
import type { Project } from "../types/project";
import { PageLayout } from "./PageLayout";

type Props = {
	settings?: boolean;
	/** `fresh` is false while the project may still come from the cache. */
	children: (project: Project, fresh: boolean) => ReactNode;
};

/** Header and tabs shared by every screen of one project. */
export function ProjectLayout({ settings, children }: Props) {
	const { t } = useTranslation();
	const { projectId = "" } = useParams({ strict: false });
	const { data: project, error, isFetchedAfterMount } = useProject(projectId);
	const title = project?.name ?? t("projects.edit");
	const translate = (tabs: typeof projectTabs | typeof settingsTabs) =>
		tabs.map((tab) => ({ ...tab, label: t(tab.label) }));

	return (
		<PageLayout
			title={title}
			marker={project?.color}
			meta={project?.key}
			crumbs={[
				{ label: t("projects.title"), to: paths.projects },
				...(settings
					? [{ label: title, to: paths.project }, { label: t("tabs.settings") }]
					: [{ label: title }]),
			]}
			backTo={paths.projects}
			actions={project && <JoinButton project={project} />}
		>
			<Tabs label={t("tabs.project")} tabs={translate(projectTabs)} />
			{settings && (
				<Tabs label={t("tabs.settings")} tabs={translate(settingsTabs)} />
			)}
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{project?.status === ProjectStatus.Archived && (
				<p role="status" className="font-medium">
					{t("archive.notice")}
				</p>
			)}
			{project && children(project, isFetchedAfterMount)}
		</PageLayout>
	);
}
