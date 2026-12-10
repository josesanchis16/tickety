import { paths } from "../paths";

/** The tabs of a project, as the design draws them. `badge` is the release that fills one. */
export const projectTabs = [
	{ to: paths.projectBoard, label: "tabs.board" },
	{ to: paths.projectList, label: "tabs.list" },
	{ to: paths.projectCalendar, label: "tabs.calendar", badge: "v1.x" },
	{ to: paths.projectTimeline, label: "tabs.timeline", badge: "v2+" },
	{ to: paths.projectSettings, label: "tabs.settings" },
] as const;

export const settingsTabs = [
	{ to: paths.projectSettings, label: "tabs.general", exact: true },
	{ to: paths.projectMembers, label: "tabs.members" },
	{ to: paths.projectWorkflow, label: "tabs.workflow" },
	{ to: paths.projectLabels, label: "tabs.labels" },
] as const;
