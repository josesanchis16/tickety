import { useTranslation } from "react-i18next";
import { UserRole } from "../../constants/enums/user";
import { paths } from "../../constants/paths";
import { useUser } from "../../features/auth/hooks/useAuth";
import { ProjectForm } from "../../features/projects/components/ProjectForm";
import { PageLayout } from "../../layout/PageLayout";

export function ProjectCreatePage() {
	const { t } = useTranslation();
	const isAdmin = useUser().data?.role === UserRole.Admin;

	return (
		<PageLayout
			title={t("projects.new")}
			crumbs={[
				{ label: t("projects.title"), to: paths.projects },
				{ label: t("projects.new") },
			]}
			backTo={paths.projects}
		>
			{isAdmin ? (
				<ProjectForm />
			) : (
				<p role="alert">{t("projects.forbidden")}</p>
			)}
		</PageLayout>
	);
}
