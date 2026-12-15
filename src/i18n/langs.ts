/**
 * Languages of this site.
 *
 * - `zh` is served at `/`, `ja` at `/ja/`
 * - posts live in `src/content/posts/<lang>/`; the same file name in both
 *   folders means "the same post in two languages"
 */
export const LANGS = ["zh", "ja"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "zh";

/** Value for `<html lang>` and `hreflang` */
export const HTML_LANG: Record<Lang, string> = {
	zh: "zh-CN",
	ja: "ja",
};

/** Value for `og:locale` */
export const OG_LOCALE: Record<Lang, string> = {
	zh: "zh_CN",
	ja: "ja_JP",
};

/** Label shown on the language switch (always written in that language) */
export const LANG_LABEL: Record<Lang, string> = {
	zh: "中文",
	ja: "日本語",
};

export function isLang(value: unknown): value is Lang {
	return (
		typeof value === "string" && (LANGS as readonly string[]).includes(value)
	);
}

/**
 * Turn `Astro.currentLocale` / `<html lang>` / "zh_CN" etc. into a `Lang`.
 *
 * On the server the language must be passed in (use `Astro.currentLocale`).
 * In the browser it falls back to `<html lang>`, so client-only components
 * can call `i18n(key)` without arguments.
 * A missing or unknown language throws instead of silently falling back,
 * so a page can never be built in the wrong language without anyone noticing.
 */
export function resolveLang(lang?: string | null): Lang {
	let raw = lang;
	if (!raw && typeof document !== "undefined") {
		raw = document.documentElement.lang;
	}
	if (!raw) {
		throw new Error(
			"[i18n] language is required on the server: pass resolveLang(Astro.currentLocale)",
		);
	}
	const code = raw.toLowerCase().replace("_", "-").split("-")[0];
	if (isLang(code)) return code;
	throw new Error(`[i18n] unsupported language: "${raw}"`);
}

export function otherLangs(lang: Lang): Lang[] {
	return LANGS.filter((l) => l !== lang);
}
