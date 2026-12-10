/** Every screen's URL. API endpoints live in each feature's api/. */
export const paths = {
	home: "/",
	projects: "/projects",
	newProject: "/projects/new",
	project: "/projects/$projectId",
	projectMembers: "/projects/$projectId/members",
} as const;
