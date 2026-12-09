import type { ComponentProps } from "react";
import { controlClass, Field, type FieldProps } from "./Field";

export function TextField({
	label,
	error,
	...input
}: ComponentProps<"input"> & FieldProps) {
	return (
		<Field label={label} error={error}>
			<input
				{...input}
				aria-invalid={Boolean(error)}
				className={`h-11 ${controlClass}`}
			/>
		</Field>
	);
}
