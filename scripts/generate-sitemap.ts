import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

const manifest = JSON.parse(
  readFileSync(resolve('public/lessons/manifest.json'), 'utf-8')
)

// Set your real domain here once deployed
const BASE_URL = (process.env.SITE_URL ?? 'https://cppvisual.vercel.app').replace(/\/$/, '')

const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

interface SitemapEntry {
  loc: string
  priority: string
  changefreq: string
  lastmod?: string
}

const staticUrls: SitemapEntry[] = [
  { loc: '/', priority: '1.0', changefreq: 'weekly', lastmod: today },
  { loc: '/playground', priority: '0.8', changefreq: 'monthly', lastmod: today },
  { loc: '/playground/grafuri', priority: '0.8', changefreq: 'monthly', lastmod: today },
  { loc: '/despre', priority: '0.6', changefreq: 'monthly', lastmod: today },
]

const categoryUrls: SitemapEntry[] = [
  'tipuri-si-operatii',
  'structuri-decizionale',
  'structuri-repetitive',
  'tablouri',
  'algoritmi-sortare',
  'subprograme',
  'siruri-caractere',
  'matrice',
  'prelucrare-numere',
].map(cat => ({
  loc: `/materie/${cat}`,
  priority: '0.8',
  changefreq: 'monthly',
  lastmod: today,
}))

const lessonUrls: SitemapEntry[] = manifest.lessons.map(
  (lesson: { category: string; id: string }) => ({
    loc: `/lectie/${lesson.category}/${lesson.id}`,
    priority: '0.9',
    changefreq: 'monthly',
    lastmod: today,
  })
)

const allUrls = [...staticUrls, ...categoryUrls, ...lessonUrls]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    url => `  <url>
    <loc>${BASE_URL}${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

writeFileSync(resolve('public/sitemap.xml'), sitemap)
console.log(`✓ Sitemap generated: ${allUrls.length} URLs → public/sitemap.xml`)
