import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { ApiError } from "../../../lib/api";
import type { Project } from "../../../types/project";
import { askToJoin } from "../api/joinRequests";

export function JoinButton({ project }: { project: Project }) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const ask = useMutation({
		mutationFn: () => askToJoin(String(project.id)),
		onSettled: () => client.invalidateQueries({ queryKey: ["projects"] }),
	});
	// 409: already asked, which the refreshed project will show.
	const failed =
		ask.error && !(ask.error instanceof ApiError && ask.error.status === 409);

	if (!project.can.join) return null;
	if (project.join_requested) {
		return <p role="status">{t("joinRequests.sent")}</p>;
	}

	return (
		<>
			{failed && (
				<p role="alert" className="text-accent">
					{t("auth.error")}
				</p>
			)}
			<Button disabled={ask.isPending} onClick={() => ask.mutate()}>
				{t("joinRequests.ask")}
			</Button>
		</>
	);
}
