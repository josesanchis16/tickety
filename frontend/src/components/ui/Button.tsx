import type { ComponentProps } from "react";

const variants = {
	primary: "bg-accent text-white",
	secondary: "border border-line bg-white text-ink",
};

type Variant = keyof typeof variants;

/** Also for links that have to look like buttons. */
export const buttonClass = (variant: Variant = "primary") =>
	`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-control px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`;

export function Button({
	variant,
	...props
}: ComponentProps<"button"> & { variant?: Variant }) {
	return <button type="button" {...props} className={buttonClass(variant)} />;
}
