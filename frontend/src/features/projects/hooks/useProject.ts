import { useQuery } from "@tanstack/react-query";
import { getProject } from "../api/projects";

export const useProject = (projectId: string) =>
	useQuery({
		queryKey: ["projects", "detail", projectId],
		queryFn: () => getProject(projectId),
		// The form copies the values once, so they must never come from an old cache.
		gcTime: 0,
	});
