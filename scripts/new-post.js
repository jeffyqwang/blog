/* Create a new post markdown file with front-matter.
 * Usage: pnpm new-post <zh|ja> <filename>
 * The same filename under zh/ and ja/ means "the same post in two languages".
 */

import fs from "fs"
import path from "path"

const LANGS = ["zh", "ja"]

function getDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

const args = process.argv.slice(2)

if (args.length < 2 || !LANGS.includes(args[0])) {
  console.error(`Error: language and filename are required
Usage: pnpm new-post <${LANGS.join("|")}> <filename>`)
  process.exit(1) // Terminate the script and return error code 1
}

const lang = args[0]
let fileName = args[1]

// Add .md extension if not present
const fileExtensionRegex = /\.(md|mdx)$/i
if (!fileExtensionRegex.test(fileName)) {
  fileName += ".md"
}

const targetDir = path.join("./src/content/posts/", lang)
const fullPath = path.join(targetDir, fileName)

if (fs.existsSync(fullPath)) {
  console.error(`Error: File ${fullPath} already exists `)
  process.exit(1)
}

// recursive mode creates multi-level directories
const dirPath = path.dirname(fullPath)
if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
}

const content = `---
title: ${args[1]}
published: ${getDate()}
description: ''
image: ''
tags: []
category: ''
draft: false 
---
`

fs.writeFileSync(fullPath, content)

console.log(`Post ${fullPath} created`)
