/* Checks the built site in ./dist. Run after `pnpm build`: `pnpm check:dist`
 *
 * It verifies the things that can silently go wrong with a two-language site:
 *   1. every page under /ja/ is marked lang="ja", every other page lang="zh-CN"
 *   2. navigation text matches the page language
 *   3. a post links to its other language version (hreflang) only when that
 *      version exists, and the link is declared on both sides
 *   4. the search index and the RSS feed are split by language
 *   5. no demo content of the theme is left on any page
 * Exits with code 1 and a list of problems when a check fails.
 */

import fs from "node:fs"
import path from "node:path"

const DIST = "dist"
const problems = []
const fail = (file, message) => problems.push(`${file}: ${message}`)

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("dist/index.html not found. Run `pnpm build` first.")
  process.exit(1)
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

const files = walk(DIST)
const pages = files.filter((f) => f.endsWith(".html") && !f.startsWith(path.join(DIST, "pagefind")))
const rel = (f) => path.relative(DIST, f)
const isJa = (f) => rel(f).startsWith(`ja${path.sep}`)

// label of the archive link in each language's navigation (see src/i18n/languages)
const NAV = { zh: "归档", ja: "Archive" }
const DEMO = ["Lorem ipsum", "Lorem Ipsum", "Demo Site", "fuwari.vercel.app", "demo-avatar"]

const hreflangOf = (html) =>
  Object.fromEntries(
    [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
      m[1],
      new URL(m[2]).pathname,
    ]),
  )

// ---- 1, 2, 5: every page
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8")
  const lang = isJa(file) ? "ja" : "zh"
  const expected = lang === "ja" ? "ja" : "zh-CN"
  const actual = html.match(/<html lang="([^"]*)"/)?.[1]
  if (actual !== expected) fail(rel(file), `<html lang> is "${actual}", expected "${expected}"`)

  const other = lang === "ja" ? "zh" : "ja"
  if (!html.includes(`aria-label="${NAV[lang]}"`))
    fail(rel(file), `navigation link "${NAV[lang]}" is missing`)
  if (html.includes(`aria-label="${NAV[other]}"`))
    fail(rel(file), `navigation is in the wrong language ("${NAV[other]}")`)

  if (!/<link rel="canonical" href="[^"]+"/.test(html)) fail(rel(file), "canonical link is missing")

  for (const text of DEMO) {
    if (html.includes(text)) fail(rel(file), `theme demo content left: "${text}"`)
  }
}

// ---- 3: posts and their other language version
const postDir = { zh: path.join(DIST, "posts"), ja: path.join(DIST, "ja", "posts") }
const postUrl = { zh: (slug) => `/posts/${slug}/`, ja: (slug) => `/ja/posts/${slug}/` }
const hreflang = { zh: "zh-CN", ja: "ja" }
const slugsOf = (lang) =>
  fs.existsSync(postDir[lang])
    ? walk(postDir[lang])
        .filter((f) => f.endsWith("index.html"))
        .map((f) => path.relative(postDir[lang], path.dirname(f)).split(path.sep).join("/"))
    : []
const slugs = { zh: slugsOf("zh"), ja: slugsOf("ja") }

for (const lang of ["zh", "ja"]) {
  const other = lang === "zh" ? "ja" : "zh"
  for (const slug of slugs[lang]) {
    const file = path.join(postDir[lang], slug, "index.html")
    const declared = hreflangOf(fs.readFileSync(file, "utf8"))
    const hasOther = slugs[other].includes(slug)
    if (hasOther) {
      if (declared[hreflang[other]] !== postUrl[other](slug))
        fail(rel(file), `should declare its ${other} version ${postUrl[other](slug)}`)
      if (declared[hreflang[lang]] !== postUrl[lang](slug))
        fail(rel(file), "should declare itself in hreflang")
    } else if (Object.keys(declared).length > 0) {
      fail(rel(file), `has no ${other} version but declares hreflang`)
    }
  }
}

// ---- 4: search index and RSS per language
const entryFile = path.join(DIST, "pagefind", "pagefind-entry.json")
if (!fs.existsSync(entryFile)) {
  fail("pagefind", "search index is missing")
} else {
  const languages = Object.keys(JSON.parse(fs.readFileSync(entryFile, "utf8")).languages ?? {})
  for (const [lang, code] of [["zh", "zh-cn"], ["ja", "ja"]]) {
    if (slugs[lang].length > 0 && !languages.includes(code))
      fail("pagefind", `no search index for "${code}" (found: ${languages.join(", ") || "none"})`)
  }
}

for (const [lang, file, prefix] of [
  ["zh", "rss.xml", "/posts/"],
  ["ja", path.join("ja", "rss.xml"), "/ja/posts/"],
]) {
  const full = path.join(DIST, file)
  if (!fs.existsSync(full)) {
    fail(file, "RSS feed is missing")
    continue
  }
  const xml = fs.readFileSync(full, "utf8")
  const links = [...xml.matchAll(/<item>.*?<link>([^<]+)<\/link>/gs)].map((m) => new URL(m[1]).pathname)
  if (links.length !== slugs[lang].length)
    fail(file, `has ${links.length} items, expected ${slugs[lang].length} (${lang} posts)`)
  for (const link of links) {
    if (!link.startsWith(prefix)) fail(file, `contains a post of another language: ${link}`)
  }
}

if (problems.length > 0) {
  console.error(`check-dist: ${problems.length} problem(s)\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(
  `check-dist: OK (${pages.length} pages, zh posts: ${slugs.zh.length}, ja posts: ${slugs.ja.length})`,
)
