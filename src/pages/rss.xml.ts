import { buildRss } from "@utils/rss-utils";
import type { APIContext } from "astro";

export async function GET(context: APIContext) {
	return buildRss(context, "zh");
}
