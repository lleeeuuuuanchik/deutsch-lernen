import { INDEX, SITE } from '~~/app/game/pages.js'
export default defineEventHandler((e) => {
  setHeader(e, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${INDEX.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`
})
