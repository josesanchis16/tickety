import { useQuery } from "@tanstack/react-query";
import { getProject } from "../api/projects";

export const useProject = (projectId: string) =>
	useQuery({
		queryKey: ["projects", "detail", projectId],
		queryFn: () => getProject(projectId),
		// Tabs show the cached project at once; forms wait for this refetch.
		refetchOnMount: "always",
	});
