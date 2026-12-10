import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { paths } from "../../../constants/paths";
import type { Project } from "../../../types/project";

export function ProjectCard({ project }: { project: Project }) {
	const { t } = useTranslation();

	return (
		<Link
			to={paths.project}
			params={{ projectId: String(project.id) }}
			className="flex h-full flex-col gap-2 rounded-card border border-line bg-white p-5"
		>
			<span className="flex items-center gap-2.5">
				<span
					aria-hidden="true"
					className="size-3 shrink-0 rounded-sm"
					style={{ backgroundColor: project.color }}
				/>
				<b className="text-lg">{project.name}</b>
				<span className="text-sm text-muted">{project.key}</span>
			</span>
			<span className="text-sm text-muted">
				{[project.client, t(`projects.status.${project.status}`)]
					.filter(Boolean)
					.join(" · ")}
			</span>
		</Link>
	);
}
