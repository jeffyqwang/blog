import { type CollectionEntry, getCollection } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { LANGS, type Lang } from "@i18n/langs";
import { i18n } from "@i18n/translation";
import {
	getCategoryUrl,
	getPostUrlBySlug,
	splitPostSlug,
} from "@utils/url-utils.ts";

/** All published posts of every language (drafts are visible in dev only) */
async function getAllPosts() {
	return getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
}

// Retrieve the posts of one language and sort them by publication date
async function getRawSortedPosts(lang: Lang) {
	const allBlogPosts = await getAllPosts();
	// splitPostSlug throws for posts outside src/content/posts/<lang>/
	const posts = allBlogPosts.filter(
		(post) => splitPostSlug(post.slug).lang === lang,
	);

	const sorted = posts.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

export async function getSortedPosts(lang: Lang) {
	const sorted = await getRawSortedPosts(lang);

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].slug;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].slug;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(lang: Lang): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts(lang);

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.slug,
		data: post.data,
	}));

	return sortedPostsList;
}

/**
 * URLs of every language version of a post, keyed by language.
 * A language is present only when a published post with the same file name
 * exists in that language folder.
 */
export async function getPostAlternates(
	fullSlug: string,
): Promise<Partial<Record<Lang, string>>> {
	const { slug } = splitPostSlug(fullSlug);
	const existing = new Set((await getAllPosts()).map((post) => post.slug));
	const result: Partial<Record<Lang, string>> = {};
	for (const l of LANGS) {
		if (existing.has(`${l}/${slug}`)) {
			result[l] = getPostUrlBySlug(`${l}/${slug}`);
		}
	}
	return result;
}

export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(lang: Lang): Promise<Tag[]> {
	const allBlogPosts = await getRawSortedPosts(lang);

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(lang: Lang): Promise<Category[]> {
	const allBlogPosts = await getRawSortedPosts(lang);
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { category: string | null } }) => {
		if (!post.data.category) {
			const ucKey = i18n(I18nKey.uncategorized, lang);
			count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c, lang),
		});
	}
	return ret;
}
