import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

type Props = {
	title: string;
	/** Asked for by the close button and Escape. The parent decides, and unmounts it. */
	onClose: () => void;
	showCloseButton?: boolean;
	children: ReactNode;
};

/** Every modal renders through this one. The native dialog traps and restores focus. */
export function ModalLayout({
	title,
	onClose,
	showCloseButton = true,
	children,
}: Props) {
	const { t } = useTranslation();
	const dialog = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const element = dialog.current;
		if (element && !element.open) element.showModal();
		// Closing before unmounting gives the focus back to what opened it.
		return () => element?.close?.();
	}, []);

	return (
		<dialog
			ref={dialog}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			// A second Escape closes it even so: reopen it if the parent kept it.
			onClose={() => {
				const element = dialog.current;
				if (element?.isConnected && !element.open) element.showModal();
			}}
			className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-card border border-line bg-white p-5 text-ink backdrop:bg-ink/50"
		>
			<div className="mb-4 flex items-center justify-between gap-3">
				<h2 id={titleId} className="text-lg font-bold">
					{title}
				</h2>
				{showCloseButton && (
					<button
						type="button"
						onClick={onClose}
						aria-label={t("layout.close")}
						className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface"
					>
						<X aria-hidden="true" className="size-5" />
					</button>
				)}
			</div>
			{children}
		</dialog>
	);
}
