import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { useUser } from "../auth/useAuth";
import { listProjects } from "./api";
import { errorKey } from "./errorKey";
import { ProjectCard } from "./ProjectCard";

export function ProjectsPage() {
	const { t } = useTranslation();
	const { page = 1 } = useSearch({ from: "/projects" });
	const isAdmin = useUser().data?.role === "admin";
	const { data, error } = useQuery({
		queryKey: ["projects", page],
		queryFn: () => listProjects(page),
	});

	return (
		<>
			<PageHeader
				title={t("projects.title")}
				crumbs={[{ label: t("projects.title") }]}
				actions={
					data &&
					isAdmin && (
						<Link to="/projects/new" className={buttonClass()}>
							{t("projects.new")}
						</Link>
					)
				}
			/>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{data?.data.length === 0 && <p>{t("projects.empty")}</p>}
			<ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{data?.data.map((project) => (
					<li key={project.id}>
						<ProjectCard project={project} />
					</li>
				))}
			</ul>
			{data && (
				<Pagination to="/projects" page={page} last={data.meta.last_page} />
			)}
		</>
	);
}
