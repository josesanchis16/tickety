import type common from "../i18n/locales/en/common.json";

// Types every t() call against the English file; i18n.test.ts keeps Spanish in step.
declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: "common";
		resources: { common: typeof common };
	}
}
