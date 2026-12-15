import rss from "@astrojs/rss";
import { HTML_LANG, type Lang } from "@i18n/langs";
import { getSortedPosts } from "@utils/content-utils";
import { getPostUrlBySlug } from "@utils/url-utils";
import type { APIContext } from "astro";
import MarkdownIt from "markdown-it";
import sanitizeHtml from "sanitize-html";
import { siteConfig } from "@/config";
import { localize } from "@/types/config";

const parser = new MarkdownIt();

function stripInvalidXmlChars(str: string): string {
	return str.replace(
		// biome-ignore lint/suspicious/noControlCharactersInRegex: https://www.w3.org/TR/xml/#charsets
		/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F﷐-﷯￾￿]/g,
		"",
	);
}

/** RSS feed with the posts of one language */
export async function buildRss(context: APIContext, lang: Lang) {
	if (!context.site) {
		throw new Error("[rss] `site` must be set in astro.config.mjs");
	}
	const blog = await getSortedPosts(lang);

	return rss({
		title: siteConfig.title,
		description: localize(siteConfig.subtitle, lang) || "No description",
		site: context.site,
		items: blog.map((post) => {
			const content =
				typeof post.body === "string" ? post.body : String(post.body || "");
			const cleanedContent = stripInvalidXmlChars(content);
			return {
				title: post.data.title,
				pubDate: post.data.published,
				description: post.data.description || "",
				link: getPostUrlBySlug(post.slug),
				content: sanitizeHtml(parser.render(cleanedContent), {
					allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
				}),
			};
		}),
		customData: `<language>${HTML_LANG[lang]}</language>`,
	});
}
