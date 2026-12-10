import type { ComponentProps, ReactNode } from "react";
import { PageHeader } from "../components/ui/PageHeader";

type Props = ComponentProps<typeof PageHeader> & { children?: ReactNode };

/** Every screen inside AdminLayout renders through this one. */
export function PageLayout({ children, ...header }: Props) {
	return (
		<>
			<PageHeader {...header} />
			{children}
		</>
	);
}
