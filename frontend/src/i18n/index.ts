import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en/common.json";
import es from "./locales/es/common.json";

export const resources = { en: { common: en }, es: { common: es } };

export function pickLanguage(preferred: readonly string[]) {
	for (const tag of preferred) {
		const language = tag.split("-")[0].toLowerCase();
		if (language === "es" || language === "en") return language;
	}
	return "en";
}

// navigator.languages is the browser side of the Accept-Language header.
const language = pickLanguage(navigator.languages);
document.documentElement.lang = language;

i18next.use(initReactI18next).init({
	resources,
	lng: language,
	fallbackLng: "en",
	defaultNS: "common",
	initAsync: false,
	interpolation: { escapeValue: false },
});

export default i18next;
