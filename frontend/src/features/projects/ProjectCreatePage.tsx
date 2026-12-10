import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/ui/PageHeader";
import { useUser } from "../auth/useAuth";
import { ProjectForm } from "./ProjectForm";

export function ProjectCreatePage() {
	const { t } = useTranslation();
	const isAdmin = useUser().data?.role === "admin";

	return (
		<>
			<PageHeader
				title={t("projects.new")}
				crumbs={[
					{ label: t("projects.title"), to: "/projects" },
					{ label: t("projects.new") },
				]}
				backTo="/projects"
			/>
			{isAdmin ? (
				<ProjectForm />
			) : (
				<p role="alert">{t("projects.forbidden")}</p>
			)}
		</>
	);
}
