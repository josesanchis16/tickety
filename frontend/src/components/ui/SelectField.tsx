import type { ComponentProps } from "react";
import { controlClass, Field, type FieldProps } from "./Field";

export function SelectField({
	label,
	error,
	...select
}: ComponentProps<"select"> & FieldProps) {
	return (
		<Field label={label} error={error}>
			<select
				{...select}
				aria-invalid={Boolean(error)}
				className={`h-11 ${controlClass}`}
			/>
		</Field>
	);
}
