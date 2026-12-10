import type { ReactNode } from "react";

export type FieldProps = { label: string; error?: string };

export const controlClass =
	"rounded-control border border-slate bg-white px-3 text-base font-normal aria-invalid:border-accent";

export function Field({
	label,
	error,
	children,
}: FieldProps & { children: ReactNode }) {
	return (
		<div className="flex flex-col gap-1.5 text-sm font-medium">
			{/* biome-ignore lint/a11y/noLabelWithoutControl: the control arrives as children. */}
			<label className="flex flex-col gap-1.5">
				{label}
				{children}
			</label>
			{/* Outside the label, so it does not become part of the field's name. */}
			{error && (
				<p role="alert" className="font-normal text-accent">
					{error}
				</p>
			)}
		</div>
	);
}
