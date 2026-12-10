import { FolderKanban } from "lucide-react";
import { paths } from "../paths";

/** The sidebar entries: one per section that exists. */
export const sections = [
	{ to: paths.projects, label: "projects.title", Icon: FolderKanban },
] as const;
