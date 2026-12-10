import type { UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SelectField } from "../../../components/ui/SelectField";
import { TextAreaField } from "../../../components/ui/TextAreaField";
import { TextField } from "../../../components/ui/TextField";
import {
	ProjectStatus,
	ProjectVisibility,
} from "../../../constants/enums/project";
import type { Project, ProjectValues } from "../../../types/project";

type Props = {
	project?: Project;
	register: UseFormRegister<ProjectValues>;
	rejected: Partial<Record<keyof ProjectValues, unknown>>;
};

export function ProjectFields({ project, register, rejected }: Props) {
	const { t } = useTranslation();
	// "archived" is only listed to display a project that already is.
	const statuses = Object.values(ProjectStatus).filter(
		(status) => status !== ProjectStatus.Archived || project?.status === status,
	);
	const showRate = project?.can.archive ?? true;

	// The API answers in English, so each field has its own translated message.
	const field = (name: keyof ProjectValues) => ({
		...register(name),
		label: t(`projects.fields.${name}`),
		error: rejected[name]
			? t(
					name === "key" || name === "due_on"
						? `projects.invalid.${name}`
						: "projects.invalid.value",
				)
			: undefined,
	});

	return (
		<>
			<TextField {...field("name")} required maxLength={255} />
			<div className="grid w-32">
				<TextField
					{...field("key")}
					required
					pattern="[A-Za-z]{2,6}"
					title={t("projects.invalid.key")}
				/>
			</div>
			<TextAreaField {...field("description")} maxLength={10000} />
			<TextField {...field("client")} maxLength={255} />
			<div className="grid gap-3.5 sm:grid-cols-2">
				<SelectField {...field("status")}>
					{statuses.map((status) => (
						<option key={status} value={status}>
							{t(`projects.status.${status}`)}
						</option>
					))}
				</SelectField>
				<SelectField {...field("visibility")}>
					{Object.values(ProjectVisibility).map((visibility) => (
						<option key={visibility} value={visibility}>
							{t(`projects.visibility.${visibility}`)}
						</option>
					))}
				</SelectField>
				<TextField {...field("starts_on")} type="date" />
				<TextField {...field("due_on")} type="date" />
				{showRate && (
					<TextField
						{...field("default_rate")}
						type="number"
						min="0"
						step="0.01"
					/>
				)}
				<TextField {...field("color")} type="color" />
			</div>
		</>
	);
}
