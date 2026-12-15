# Notes for coding agents

Personal blog, Chinese + Japanese, static. Astro 5 + the Fuwari theme (Svelte for the few interactive components, Tailwind 3, Pagefind search, Swup page transitions). Deployed on Vercel.

## Layout

- `src/i18n/langs.ts`: the languages (`zh` at `/`, `ja` at `/ja/`). Keep in sync with `i18n` in `astro.config.mjs`
- `src/content/posts/<lang>/`: posts. Same file name in `zh/` and `ja/` = same post in two languages. A post outside a language folder fails the build on purpose
- `src/content/spec/<lang>/about.md`: about page
- `src/pages/`: Chinese pages. `src/pages/ja/` holds thin wrappers that render the same page components for Japanese
- `src/config.ts`: site name, profile, navbar. Texts that differ by language are `{ zh, ja }`
- `scripts/check-dist.mjs`: checks the built site; run in CI

## Rules

- **Language is never guessed on the server.** In `.astro` files use `const lang = resolveLang(Astro.currentLocale)` and pass it on: `i18n(key, lang)`, `localizedUrl(path, lang)`, `getTagUrl(tag, lang)`. Calling these without `lang` on the server throws. Client-only Svelte components may omit it (read from `<html lang>`)
- Internal links go through `localizedUrl` / `getPostUrlBySlug`, never a hand-written `/ja/...`
- The language switch is a full page load (`data-no-swup`). The navbar is not re-rendered by Swup, so anything in it that depends on the current page must be updated in a Swup hook (see `syncLangSwitch` in `Navbar.astro`)
- Do not `@apply` a class defined in another stylesheet (each file is compiled on its own; it fails at random)
- Do not rewrite the Svelte components in React
- After changing pages, layouts or i18n: `pnpm exec biome ci ./src && pnpm astro check && pnpm build && pnpm check:dist`

## Never commit

Secrets, tokens, `.env` files, private notes, anything about the author's employer or its clients. The repository is public. Commits use the GitHub noreply address.
