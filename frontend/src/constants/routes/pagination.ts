/** `?page=` for listings. The first page keeps a clean URL. */
export const validatePage = (
	search: Record<string, unknown>,
): { page?: number } => {
	const page = Number(search.page);
	return Number.isInteger(page) && page > 1 ? { page } : {};
};
