import type { APIRoute } from "astro"

export const prerender = false

// Adresse attendue par la plupart des robots et outils SEO.
// Le sitemap réel est généré par @astrojs/sitemap sous /sitemap-index.xml.
export const GET: APIRoute = () =>
  new Response(null, {
    status: 301,
    headers: { Location: "/sitemap-index.xml" }
  })
