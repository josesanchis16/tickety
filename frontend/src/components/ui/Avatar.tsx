const tones = { neutral: "bg-ink-hover", accent: "bg-accent" };

type Props = { name: string; tone?: keyof typeof tones };

/** Initials; the name is always written next to it. */
export function Avatar({ name, tone = "neutral" }: Props) {
	const initials = name
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<span
			aria-hidden="true"
			className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white ${tones[tone]}`}
		>
			{initials}
		</span>
	);
}
