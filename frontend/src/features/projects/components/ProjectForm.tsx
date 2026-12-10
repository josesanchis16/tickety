import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import {
	ProjectStatus,
	ProjectVisibility,
} from "../../../constants/enums/project";
import { useDirtyForm } from "../../../lib/unsavedChanges";
import type { Project, ProjectValues } from "../../../types/project";
import { errorKey } from "../api/errorKey";
import { useProjectMutations } from "../hooks/useProjectMutations";
import { ProjectFields } from "./ProjectFields";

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

/** With a `heading`, the save button sits next to it instead of in the card. */
type Props = { project?: Project; heading?: string };

export function ProjectForm({ project, heading }: Props) {
	const { t } = useTranslation();
	const { register, handleSubmit, setError, formState } = useForm({
		defaultValues: toValues(project),
	});
	useDirtyForm(formState.isDirty);
	const canEdit = project?.can.update ?? true;
	const { save } = useProjectMutations(project?.id, (field) =>
		setError(field, { type: "server" }),
	);

	const submit = canEdit && (
		<Button type="submit" disabled={save.isPending}>
			{t(heading ? "projects.saveChanges" : "projects.save")}
		</Button>
	);

	return (
		<form
			onSubmit={handleSubmit((values) => save.mutate(values))}
			className="flex flex-col gap-4"
		>
			{heading && (
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 className="text-[28px] font-bold">{heading}</h2>
					{submit}
				</div>
			)}
			<div className="flex max-w-[640px] flex-col gap-3.5 rounded-card border border-line bg-white p-5">
				<fieldset disabled={!canEdit} className="contents">
					<ProjectFields
						project={project}
						register={register}
						rejected={formState.errors}
					/>
				</fieldset>
				{save.error && (
					<p role="alert" className="text-accent">
						{t(errorKey(save.error))}
					</p>
				)}
				{!heading && <div>{submit}</div>}
			</div>
		</form>
	);
}
