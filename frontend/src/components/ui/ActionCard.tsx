import type { ReactNode } from "react";

type Props = { title: string; description: string; children: ReactNode };

/** A destructive action with its explanation, set apart from the forms. */
export function ActionCard({ title, description, children }: Props) {
	return (
		<section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger-line bg-white p-4">
			<div>
				<h3 className="font-bold">{title}</h3>
				<p className="text-sm text-muted">{description}</p>
			</div>
			{children}
		</section>
	);
}
