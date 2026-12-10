/** Every screen's URL. API endpoints live in each feature's api/. */
export const paths = {
	home: "/",
	projects: "/projects",
	newProject: "/projects/new",
	/** Opens the project's first tab. */
	project: "/projects/$projectId",
	projectBoard: "/projects/$projectId/board",
	projectList: "/projects/$projectId/list",
	projectCalendar: "/projects/$projectId/calendar",
	projectTimeline: "/projects/$projectId/timeline",
	projectSettings: "/projects/$projectId/settings",
	projectMembers: "/projects/$projectId/settings/members",
	projectWorkflow: "/projects/$projectId/settings/workflow",
	projectLabels: "/projects/$projectId/settings/labels",
} as const;
