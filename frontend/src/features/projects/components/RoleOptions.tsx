import { useTranslation } from "react-i18next";
import { ProjectRole } from "../../../constants/enums/member";

export function RoleOptions() {
	const { t } = useTranslation();

	return Object.values(ProjectRole).map((role) => (
		<option key={role} value={role}>
			{t(`members.role.${role}`)}
		</option>
	));
}
