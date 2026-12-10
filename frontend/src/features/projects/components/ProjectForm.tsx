import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { SelectField } from "../../../components/ui/SelectField";
import { TextAreaField } from "../../../components/ui/TextAreaField";
import { TextField } from "../../../components/ui/TextField";
import {
	ProjectStatus,
	ProjectVisibility,
} from "../../../constants/enums/project";
import { useDirtyForm } from "../../../lib/unsavedChanges";
import type { Project, ProjectValues } from "../../../types/project";
import { errorKey } from "../api/errorKey";
import { useProjectMutations } from "../hooks/useProjectMutations";

const toValues = (project?: Project): ProjectValues => ({
	name: project?.name ?? "",
	key: project?.key ?? "",
	description: project?.description ?? "",
	color: project?.color ?? "#6366f1",
	starts_on: project?.starts_on ?? "",
	due_on: project?.due_on ?? "",
	client: project?.client ?? "",
	status: project?.status ?? ProjectStatus.Active,
	visibility: project?.visibility ?? ProjectVisibility.Private,
	default_rate: project?.default_rate ?? "",
});

export function ProjectForm({ project }: { project?: Project }) {
	const { t } = useTranslation();
	const { register, handleSubmit, setError, formState } = useForm({
		defaultValues: toValues(project),
	});
	useDirtyForm(formState.isDirty);
	const canEdit = project?.can.update ?? true;
	const { save, remove } = useProjectMutations(project?.id, (field) =>
		setError(field, { type: "server" }),
	);
	const pending = save.isPending || remove.isPending;
	const failure = save.error ?? remove.error;

	// The API answers in English, so each field has its own translated message.
	const field = (name: keyof ProjectValues) => ({
		...register(name),
		label: t(`projects.fields.${name}`),
		error: formState.errors[name]
			? t(
					name === "key" || name === "due_on"
						? `projects.invalid.${name}`
						: "projects.invalid.value",
				)
			: undefined,
	});

	return (
		<form
			onSubmit={handleSubmit((values) => save.mutate(values))}
			className="grid max-w-2xl gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2"
		>
			{/* "contents" keeps the fields in the form's grid. */}
			<fieldset disabled={!canEdit} className="contents">
				<TextField {...field("name")} required maxLength={255} />
				<TextField
					{...field("key")}
					required
					pattern="[A-Za-z]{2,6}"
					title={t("projects.invalid.key")}
				/>
				<div className="sm:col-span-2">
					<TextAreaField {...field("description")} maxLength={10000} />
				</div>
				<TextField {...field("client")} maxLength={255} />
				<SelectField {...field("status")}>
					{Object.values(ProjectStatus).map((status) => (
						<option key={status} value={status}>
							{t(`projects.status.${status}`)}
						</option>
					))}
				</SelectField>
				<TextField {...field("starts_on")} type="date" />
				<TextField {...field("due_on")} type="date" />
				<SelectField {...field("visibility")}>
					{Object.values(ProjectVisibility).map((visibility) => (
						<option key={visibility} value={visibility}>
							{t(`projects.visibility.${visibility}`)}
						</option>
					))}
				</SelectField>
				{canEdit && (
					<TextField
						{...field("default_rate")}
						type="number"
						min="0"
						step="0.01"
					/>
				)}
				<TextField {...field("color")} type="color" />
			</fieldset>
			{failure && (
				<p role="alert" className="text-accent sm:col-span-2">
					{t(errorKey(failure))}
				</p>
			)}
			<div className="flex flex-wrap justify-between gap-3 sm:col-span-2">
				{canEdit && (
					<Button type="submit" disabled={pending}>
						{t("projects.save")}
					</Button>
				)}
				{project?.can.delete && (
					<Button
						variant="secondary"
						disabled={pending}
						onClick={() => {
							if (window.confirm(t("projects.confirmDelete")))
								remove.mutate(project.id);
						}}
					>
						{t("projects.delete")}
					</Button>
				)}
			</div>
		</form>
	);
}
