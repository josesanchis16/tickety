import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { listProjects } from "./api";
import { errorKey } from "./errorKey";
import { ProjectCard } from "./ProjectCard";

export function ProjectsPage() {
	const { t } = useTranslation();
	const { page = 1 } = useSearch({ from: "/projects" });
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
					data && (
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
			{data && data.meta.last_page > 1 && (
				<nav
					aria-label={t("projects.pagination")}
					className="flex items-center gap-3"
				>
					{page > 1 && (
						<Link
							to="/projects"
							search={{ page: page - 1 }}
							className={buttonClass("secondary")}
						>
							{t("projects.previous")}
						</Link>
					)}
					<span>{t("projects.page", { page, last: data.meta.last_page })}</span>
					{page < data.meta.last_page && (
						<Link
							to="/projects"
							search={{ page: page + 1 }}
							className={buttonClass("secondary")}
						>
							{t("projects.next")}
						</Link>
					)}
				</nav>
			)}
		</>
	);
}
