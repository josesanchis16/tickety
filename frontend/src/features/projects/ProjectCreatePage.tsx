import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/ui/PageHeader";
import { ProjectForm } from "./ProjectForm";

export function ProjectCreatePage() {
	const { t } = useTranslation();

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
			<ProjectForm />
		</>
	);
}
