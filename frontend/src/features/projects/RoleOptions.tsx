import { useTranslation } from "react-i18next";
import { roles } from "./membersApi";

export function RoleOptions() {
	const { t } = useTranslation();

	return roles.map((role) => (
		<option key={role} value={role}>
			{t(`members.role.${role}`)}
		</option>
	));
}
