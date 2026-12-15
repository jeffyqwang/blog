import I18nKey from "@i18n/i18nKey";
import type { Lang } from "@i18n/langs";
import { i18n } from "@i18n/translation";
import { LinkPreset, type NavBarLink } from "@/types/config";

/** Navbar presets; `url` has no language prefix, add it with `localizedUrl` */
export function getLinkPresets(lang: Lang): {
	[key in LinkPreset]: NavBarLink;
} {
	return {
		[LinkPreset.Home]: {
			name: i18n(I18nKey.home, lang),
			url: "/",
		},
		[LinkPreset.About]: {
			name: i18n(I18nKey.about, lang),
			url: "/about/",
		},
		[LinkPreset.Archive]: {
			name: i18n(I18nKey.archive, lang),
			url: "/archive/",
		},
	};
}
