# blog

Personal blog in Chinese and Japanese. Static site built with [Astro](https://astro.build) on top of the [Fuwari](https://github.com/saicaca/fuwari) theme (MIT).

- Chinese is served at `/`, Japanese at `/ja/`
- Posts live in `src/content/posts/zh/` and `src/content/posts/ja/`. The same file name in both folders is the same post in two languages; a post may exist in only one
- Search, archive, tags and RSS are separate per language

## Commands

| Command | What it does |
|:--|:--|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Local dev server at `localhost:4321` (search does not work in dev) |
| `pnpm build` | Build to `./dist/` and create the search index |
| `pnpm preview` | Serve the built site locally |
| `pnpm check:dist` | Verify the built site: page languages, hreflang pairs, search index, RSS |
| `pnpm new-post <zh\|ja> <name>` | Create a new post |
| `pnpm lint` | Format and lint `src/` |

## Writing a post

```sh
pnpm new-post zh my-post      # src/content/posts/zh/my-post.md
pnpm new-post ja my-post      # optional Japanese version of the same post
```

Front matter: `title`, `published`, `description`, `image`, `tags`, `category`, `draft`. A post with `draft: true` is visible in `pnpm dev` only.

Site name, profile and navigation are configured in `src/config.ts`.
