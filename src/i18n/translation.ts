import type I18nKey from "./i18nKey";
import { type Lang, resolveLang } from "./langs";
import { ja } from "./languages/ja";
import { zh_CN } from "./languages/zh_CN";

export type Translation = {
	[K in I18nKey]: string;
};

const map: Record<Lang, Translation> = {
	zh: zh_CN,
	ja: ja,
};

export function getTranslation(lang: Lang): Translation {
	return map[lang];
}

/**
 * Translate a UI string.
 * Server side (.astro): `i18n(key, lang)` with `lang = resolveLang(Astro.currentLocale)`.
 * Client-only components may omit `lang`; it is read from `<html lang>`.
 */
export function i18n(key: I18nKey, lang?: string): string {
	return getTranslation(resolveLang(lang))[key];
}
