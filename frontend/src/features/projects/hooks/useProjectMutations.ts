import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { paths } from "../../../constants/paths";
import { ApiError } from "../../../lib/api";
import { discardChanges } from "../../../lib/unsavedChanges";
import type { ProjectValues } from "../../../types/project";
import { deleteProject, saveProject } from "../api/projects";

export function useProjectMutations(
	id: number | undefined,
	onRejected: (field: keyof ProjectValues) => void,
) {
	const client = useQueryClient();
	const navigate = useNavigate();

	function leave() {
		discardChanges();
		client.removeQueries({ queryKey: ["projects"] });
		navigate({ to: paths.projects });
	}

	const save = useMutation({
		mutationFn: (values: ProjectValues) => saveProject(values, id),
		onSuccess: leave,
		onError: (error) => {
			if (!(error instanceof ApiError)) return;
			for (const field of error.fields)
				onRejected(field as keyof ProjectValues);
		},
	});
	const remove = useMutation({ mutationFn: deleteProject, onSuccess: leave });

	return { save, remove };
}
