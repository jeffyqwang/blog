import I18nKey from "@i18n/i18nKey";
import {
	DEFAULT_LANG,
	isLang,
	LANGS,
	type Lang,
	resolveLang,
} from "@i18n/langs";
import { i18n } from "@i18n/translation";

export function pathsEqual(path1: string, path2: string) {
	const normalizedPath1 = path1.replace(/^\/|\/$/g, "").toLowerCase();
	const normalizedPath2 = path2.replace(/^\/|\/$/g, "").toLowerCase();
	return normalizedPath1 === normalizedPath2;
}

function joinUrl(...parts: string[]): string {
	const joined = parts.join("/");
	return joined.replace(/\/+/g, "/");
}

export function url(path: string) {
	return joinUrl("", import.meta.env.BASE_URL, path);
}

/** Site path in the given language: zh -> `/archive/`, ja -> `/ja/archive/` */
export function localizedUrl(path: string, lang?: string): string {
	const l = resolveLang(lang);
	return url(l === DEFAULT_LANG ? path : `/${l}/${path}`);
}

/** Path without the base and without the language prefix, e.g. `/ja/posts/a/` -> `/posts/a/` */
function stripBaseAndLang(pathname: string): { lang: Lang; rest: string } {
	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	let rest = pathname;
	if (base && rest.startsWith(base)) rest = rest.slice(base.length);
	if (!rest.startsWith("/")) rest = `/${rest}`;
	const first = rest.split("/")[1];
	if (first !== DEFAULT_LANG && isLang(first)) {
		return { lang: first, rest: rest.slice(first.length + 1) || "/" };
	}
	return { lang: DEFAULT_LANG, rest };
}

export function isHomePath(pathname: string): boolean {
	return pathsEqual(stripBaseAndLang(pathname).rest, "/");
}

/**
 * The same page in every language, for pages that exist in all languages
 * (home, archive, about). Paginated list pages (`/2/`) have no guaranteed
 * counterpart, so they return an empty object.
 * Posts do not use this: see `getPostAlternates` in content-utils.
 */
export function getDefaultAlternates(
	pathname: string,
): Partial<Record<Lang, string>> {
	const { rest } = stripBaseAndLang(pathname);
	if (/^\/\d+\/?$/.test(rest)) return {};
	const result: Partial<Record<Lang, string>> = {};
	for (const l of LANGS) result[l] = localizedUrl(rest, l);
	return result;
}

/**
 * A post's full slug is `<lang>/<slug>` (its path under src/content/posts).
 * Throws when a post is not inside a language folder.
 */
export function splitPostSlug(fullSlug: string): { lang: Lang; slug: string } {
	const index = fullSlug.indexOf("/");
	const first = index < 0 ? "" : fullSlug.slice(0, index);
	if (!isLang(first) || index === fullSlug.length - 1) {
		throw new Error(
			`[i18n] post "${fullSlug}" must be placed in src/content/posts/<${LANGS.join("|")}>/`,
		);
	}
	return { lang: first, slug: fullSlug.slice(index + 1) };
}

/** `zh/hello` -> `/posts/hello/`, `ja/hello` -> `/ja/posts/hello/` */
export function getPostUrlBySlug(fullSlug: string): string {
	const { lang, slug } = splitPostSlug(fullSlug);
	return localizedUrl(`/posts/${slug}/`, lang);
}

export function getTagUrl(tag: string, lang?: string): string {
	if (!tag) return localizedUrl("/archive/", lang);
	return localizedUrl(`/archive/?tag=${encodeURIComponent(tag.trim())}`, lang);
}

export function getCategoryUrl(category: string | null, lang?: string): string {
	if (
		!category ||
		category.trim() === "" ||
		category.trim().toLowerCase() ===
			i18n(I18nKey.uncategorized, lang).toLowerCase()
	)
		return localizedUrl("/archive/?uncategorized=true", lang);
	return localizedUrl(
		`/archive/?category=${encodeURIComponent(category.trim())}`,
		lang,
	);
}

export function getDir(path: string): string {
	const lastSlashIndex = path.lastIndexOf("/");
	if (lastSlashIndex < 0) {
		return "/";
	}
	return path.substring(0, lastSlashIndex + 1);
}
