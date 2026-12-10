import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import type { JoinRequest } from "../../../types/joinRequest";
import { errorKey } from "../api/errorKey";
import { approveJoinRequest, rejectJoinRequest } from "../api/joinRequests";

type Props = { projectId: string; request: JoinRequest };

export function JoinRequestRow({ projectId, request }: Props) {
	const { t } = useTranslation();
	const client = useQueryClient();
	const answer = useMutation({
		mutationFn: (action: typeof approveJoinRequest) =>
			action(projectId, request.id),
		// Also after a failure: someone else may have answered it already.
		onSettled: () => client.invalidateQueries({ queryKey: ["projects"] }),
	});

	return (
		<li className="flex flex-wrap items-center gap-3 p-4">
			<span className="mr-auto flex flex-col">
				<b>{request.name}</b>
				<span className="text-sm text-muted">{request.email}</span>
			</span>
			<Button
				disabled={answer.isPending}
				onClick={() => answer.mutate(approveJoinRequest)}
			>
				{t("joinRequests.approve")}
			</Button>
			<Button
				variant="secondary"
				disabled={answer.isPending}
				onClick={() => answer.mutate(rejectJoinRequest)}
			>
				{t("joinRequests.reject")}
			</Button>
			{answer.error && (
				<p role="alert" className="w-full text-accent">
					{t(errorKey(answer.error))}
				</p>
			)}
		</li>
	);
}
