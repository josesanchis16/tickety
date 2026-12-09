import type { ComponentProps } from "react";

type Props = ComponentProps<"input"> & { label: string };

export function TextField({ label, ...input }: Props) {
	return (
		<label className="flex flex-col gap-1.5 text-sm font-medium">
			{label}
			<input
				{...input}
				className="h-11 rounded-lg border border-slate px-3 text-base font-normal"
			/>
		</label>
	);
}
