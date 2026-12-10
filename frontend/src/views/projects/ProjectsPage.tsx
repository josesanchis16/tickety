import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../../components/ui/Button";
import { Pagination } from "../../components/ui/Pagination";
import { UserRole } from "../../constants/enums/user";
import { paths } from "../../constants/paths";
import { useUser } from "../../features/auth/hooks/useAuth";
import { errorKey } from "../../features/projects/api/errorKey";
import { listProjects } from "../../features/projects/api/projects";
import { ProjectCard } from "../../features/projects/components/ProjectCard";
import { PageLayout } from "../../layout/PageLayout";

export function ProjectsPage() {
	const { t } = useTranslation();
	const { page = 1, archived = false } = useSearch({ from: paths.projects });
	const isAdmin = useUser().data?.role === UserRole.Admin;
	const { data, error } = useQuery({
		queryKey: ["projects", page, archived],
		queryFn: () => listProjects(page, archived),
	});

	return (
		<PageLayout
			title={t(archived ? "archive.list" : "projects.title")}
			crumbs={
				archived
					? [
							{ label: t("projects.title"), to: paths.projects },
							{ label: t("archive.list") },
						]
					: [{ label: t("projects.title") }]
			}
			backTo={archived ? paths.projects : undefined}
			actions={
				data &&
				!archived && (
					<>
						<Link
							to={paths.projects}
							search={{ archived: true }}
							className={buttonClass("secondary")}
						>
							{t("archive.link")}
						</Link>
						{isAdmin && (
							<Link to={paths.newProject} className={buttonClass()}>
								{t("projects.new")}
							</Link>
						)}
					</>
				)
			}
		>
			{error && <p role="alert">{t(errorKey(error))}</p>}
			{data?.data.length === 0 && (
				<p>{t(archived ? "archive.empty" : "projects.empty")}</p>
			)}
			<ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{data?.data.map((project) => (
					<li key={project.id}>
						<ProjectCard project={project} />
					</li>
				))}
			</ul>
			{data && (
				<Pagination
					to={paths.projects}
					page={page}
					last={data.meta.last_page}
				/>
			)}
		</PageLayout>
	);
}
