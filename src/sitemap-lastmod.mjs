import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const projectRoot = fileURLToPath(new URL("..", import.meta.url))

// Lit la date `updatedAt` des contenus publiés pour renseigner `<lastmod>` dans le sitemap.
// Les routes reprennent le slug par défaut d'Astro : nom du fichier en minuscules.
const collections = [
  { dir: "src/content/blog", route: "/blog" },
  { dir: "src/content/project", route: "/projets" }
]

function readFrontmatter(file) {
  const source = readFileSync(file, "utf8")
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}
  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^(slug|updatedAt|isDraft):\s*['"]?([^'"]*?)['"]?\s*$/)
    if (field) data[field[1]] = field[2]
  }
  return data
}

export function getContentLastmod(root = projectRoot) {
  const lastmod = new Map()
  for (const { dir, route } of collections) {
    let latest
    for (const name of readdirSync(join(root, dir))) {
      if (!/\.mdx?$/.test(name)) continue
      const data = readFrontmatter(join(root, dir, name))
      if (data.isDraft === "true" || !data.updatedAt) continue
      const date = new Date(data.updatedAt)
      if (Number.isNaN(date.getTime())) continue
      const slug = data.slug || name.replace(/\.mdx?$/, "").toLowerCase()
      lastmod.set(`${route}/${slug}`, date)
      if (!latest || date > latest) latest = date
    }
    if (latest) lastmod.set(route, latest)
  }
  return lastmod
}
