/** Initials; the name is always written next to it. */
export function Avatar({ name }: { name: string }) {
	const initials = name
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<span
			aria-hidden="true"
			className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink-hover text-xs font-bold text-white"
		>
			{initials}
		</span>
	);
}
