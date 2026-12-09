import type { ComponentProps } from "react";
import { controlClass, Field, type FieldProps } from "./Field";

export function TextAreaField({
	label,
	error,
	...textarea
}: ComponentProps<"textarea"> & FieldProps) {
	return (
		<Field label={label} error={error}>
			<textarea
				rows={4}
				{...textarea}
				aria-invalid={Boolean(error)}
				className={`py-2 ${controlClass}`}
			/>
		</Field>
	);
}
