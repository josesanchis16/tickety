import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/Button";
import { useQuestion } from "../lib/confirm";
import { ModalLayout } from "./ModalLayout";

/** Mounted once, in AdminLayout; opened by confirm(). */
export function ConfirmModal() {
	const { t } = useTranslation();
	const { question, answer } = useQuestion();
	if (!question) return null;

	return (
		<ModalLayout title={question.title} onClose={() => answer?.(false)}>
			<p>{question.message}</p>
			<div className="mt-4 flex justify-end gap-2">
				<Button variant="secondary" onClick={() => answer?.(false)}>
					{t("layout.cancel")}
				</Button>
				<Button onClick={() => answer?.(true)}>{question.action}</Button>
			</div>
		</ModalLayout>
	);
}
