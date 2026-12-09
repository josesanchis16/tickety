import type { ComponentProps } from "react";

export function Button(props: ComponentProps<"button">) {
	return (
		<button
			type="button"
			{...props}
			className="h-11 cursor-pointer rounded-lg bg-accent px-4 font-bold text-white disabled:cursor-wait disabled:opacity-60"
		/>
	);
}
