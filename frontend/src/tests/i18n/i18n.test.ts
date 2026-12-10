import { expect, test } from "vitest";
import { pickLanguage, resources } from "../../i18n";

test("picks the first supported browser language, English otherwise", () => {
	expect(pickLanguage(["fr-FR", "es-ES", "en"])).toBe("es");
	expect(pickLanguage(["EN-us"])).toBe("en");
	expect(pickLanguage(["de"])).toBe("en");
	expect(pickLanguage([])).toBe("en");
});

function keys(value: object, prefix = ""): string[] {
	return Object.entries(value).flatMap(([key, child]) =>
		typeof child === "object"
			? keys(child, `${prefix}${key}.`)
			: [`${prefix}${key}`],
	);
}

test("every language has the same keys", () => {
	expect(keys(resources.es).sort()).toEqual(keys(resources.en).sort());
});
