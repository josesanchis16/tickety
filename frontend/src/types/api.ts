/** A page of a Laravel paginated resource. */
export type Page<T> = {
	data: T[];
	meta: { current_page: number; last_page: number; total: number };
};
