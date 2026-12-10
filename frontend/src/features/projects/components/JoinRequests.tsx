import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { errorKey } from "../api/errorKey";
import { listJoinRequests } from "../api/joinRequests";
import { JoinRequestRow } from "./JoinRequestRow";

/** Pending requests; renders nothing when there are none. */
export function JoinRequests({ projectId }: { projectId: string }) {
	const { t } = useTranslation();
	// shortcut: first page only, answering brings in the next ones; paginate if queues get long.
	const { data, error } = useQuery({
		queryKey: ["projects", "joinRequests", projectId],
		queryFn: () => listJoinRequests(projectId),
	});

	if (error) return <p role="alert">{t(errorKey(error))}</p>;
	if (!data?.data.length) return null;

	return (
		<section className="flex max-w-2xl flex-col gap-3">
			<h2 className="text-xl font-bold">{t("joinRequests.title")}</h2>
			<ul className="divide-y divide-line rounded-card border border-line bg-white">
				{data.data.map((request) => (
					<JoinRequestRow
						key={request.id}
						projectId={projectId}
						request={request}
					/>
				))}
			</ul>
		</section>
	);
}
