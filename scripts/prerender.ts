/**
 * SSG pre-render script
 *
 * Runs after `vite build`. For every lesson and category URL it:
 *  1. Reads the built dist/index.html template
 *  2. Replaces the generic <title>, <meta>, and OG tags with page-specific values
 *  3. Injects a JSON-LD schema and <link rel="canonical">
 *  4. Seeds <div id="root"> with visible HTML so Googlebot sees real content
 *     without running JavaScript (React replaces it on mount – no hydration used)
 *  5. Writes dist/{path}/index.html
 *
 * Vercel serves a file-system match before applying rewrites, so these static
 * HTML files are served directly – no rewrite rule changes needed.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const distDir = resolve(root, 'dist')
const BASE_URL = (process.env.SITE_URL ?? 'https://cppvisual.vercel.app').replace(/\/$/, '')

// ── helpers ───────────────────────────────────────────────────────────────────

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Serialize JSON safely for inline <script> blocks */
function safeJson(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

function truncate(str: string, max = 155): string {
  if (str.length <= max) return str
  return str.slice(0, max - 1).trimEnd() + '…'
}

// ── data ──────────────────────────────────────────────────────────────────────

const categoryNames: Record<string, string> = {
  'tipuri-si-operatii': 'Tipuri de Date și Operații',
  'structuri-decizionale': 'Structuri Decizionale',
  'structuri-repetitive': 'Structuri Repetitive',
  'tablouri': 'Tablouri (Vectori)',
  'algoritmi-sortare': 'Algoritmi de Sortare',
  'subprograme': 'Subprograme (Funcții)',
  'siruri-caractere': 'Șiruri de Caractere',
  'matrice': 'Matrice',
  'prelucrare-numere': 'Prelucrarea Numerelor',
}

const difficultyLabel: Record<string, string> = {
  incepator: 'începător',
  mediu: 'mediu',
  avansat: 'avansat',
}

// ── core writer ───────────────────────────────────────────────────────────────

interface Page {
  urlPath: string   // e.g. /lectie/matrice/declarare-matrice
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  schema: object
  bodyHtml: string  // injected into <div id="root"> for crawlers
}

function writePage(page: Page, template: string): void {
  let html = template

  // <title>
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${esc(page.title)}</title>`,
  )

  // <meta name="description">
  html = html.replace(
    /(<meta name="description" content=")[^"]*(")/,
    `$1${esc(page.description)}$2`,
  )

  // OG title / description
  html = html.replace(
    /(<meta property="og:title" content=")[^"]*(")/,
    `$1${esc(page.ogTitle)}$2`,
  )
  html = html.replace(
    /(<meta property="og:description" content=")[^"]*(")/,
    `$1${esc(page.ogDescription)}$2`,
  )

  // Twitter title / description
  html = html.replace(
    /(<meta name="twitter:title" content=")[^"]*(")/,
    `$1${esc(page.ogTitle)}$2`,
  )
  html = html.replace(
    /(<meta name="twitter:description" content=")[^"]*(")/,
    `$1${esc(page.ogDescription)}$2`,
  )

  // Canonical + JSON-LD injected right before </head>
  const headInject = [
    `  <link rel="canonical" href="${BASE_URL}${esc(page.urlPath)}" />`,
    `  <script type="application/ld+json">${safeJson(page.schema)}</script>`,
  ].join('\n')
  html = html.replace('</head>', `${headInject}\n  </head>`)

  // Seed #root with crawler-visible HTML
  html = html.replace('<div id="root"></div>', `<div id="root">${page.bodyHtml}</div>`)

  // Write file
  const fsPath = resolve(distDir, page.urlPath.replace(/^\//, ''))
  mkdirSync(fsPath, { recursive: true })
  writeFileSync(resolve(fsPath, 'index.html'), html, 'utf-8')
}

// ── main ──────────────────────────────────────────────────────────────────────

const template = readFileSync(resolve(distDir, 'index.html'), 'utf-8')
const manifest = JSON.parse(
  readFileSync(resolve(root, 'public/lessons/manifest.json'), 'utf-8'),
)

let count = 0

// ── lesson pages ─────────────────────────────────────────────────────────────

for (const entry of manifest.lessons as Array<{
  id: string
  category: string
  latestVersion: number
  title: string
  difficulty: string
  estimatedMinutes: number
}>) {
  const lessonFile = resolve(
    root,
    `public/lessons/${entry.category}/${entry.id}-v${entry.latestVersion}.json`,
  )
  if (!existsSync(lessonFile)) {
    console.warn(`  ⚠ Missing lesson file: ${lessonFile}`)
    continue
  }

  const lesson = JSON.parse(readFileSync(lessonFile, 'utf-8'))
  const catName = categoryNames[entry.category] ?? entry.category
  const diff = difficultyLabel[lesson.difficulty] ?? lesson.difficulty
  const firstObjective: string = lesson.objectives?.[0] ?? lesson.summary

  const description = truncate(
    `${firstObjective}. Lecție interactivă cu ${lesson.steps.length} pași vizuali. ` +
    `Nivel: ${diff}. Timp estimat: ${lesson.estimatedMinutes} minute.`,
  )

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title,
    description: lesson.summary,
    learningResourceType: 'InteractiveResource',
    teaches: lesson.objectives,
    timeRequired: `PT${lesson.estimatedMinutes}M`,
    inLanguage: 'ro',
    educationalLevel:
      lesson.difficulty === 'incepator' ? 'beginner'
      : lesson.difficulty === 'mediu' ? 'intermediate'
      : 'advanced',
    url: `${BASE_URL}/lectie/${entry.category}/${entry.id}`,
    isPartOf: {
      '@type': 'Course',
      name: `${catName} — C++ Visual Bacalaureat`,
      provider: { '@type': 'Person', name: 'Darius Cosoreci', url: `${BASE_URL}/despre` },
    },
  }

  const objectivesHtml = (lesson.objectives as string[])
    .map(o => `<li>${esc(o)}</li>`)
    .join('')

  const bodyHtml = `<div style="font-family:system-ui,sans-serif;max-width:820px;margin:0 auto;padding:1.5rem">` +
    `<nav aria-label="breadcrumb"><a href="/">C++ Visual Bacalaureat</a> › ` +
    `<a href="/materie/${entry.category}">${esc(catName)}</a> › ${esc(lesson.title)}</nav>` +
    `<h1>${esc(lesson.title)}</h1>` +
    `<p>${esc(lesson.summary)}</p>` +
    `<h2>Ce vei învăța</h2><ul>${objectivesHtml}</ul>` +
    `<p><strong>Dificultate:</strong> ${esc(diff)} · ` +
    `<strong>Timp:</strong> ${lesson.estimatedMinutes} min · ` +
    `<strong>Pași interactivi:</strong> ${lesson.steps.length}</p>` +
    `</div>`

  writePage({
    urlPath: `/lectie/${entry.category}/${entry.id}`,
    title: `${lesson.title} în C++ — C++ Visual Bacalaureat`,
    description,
    ogTitle: `${lesson.title} — C++ Visual Bacalaureat`,
    ogDescription: truncate(lesson.summary, 120),
    schema,
    bodyHtml,
  }, template)

  count++
}

// ── category pages ────────────────────────────────────────────────────────────

for (const [slug, name] of Object.entries(categoryNames)) {
  const lessons = (manifest.lessons as Array<{ category: string; id: string; title: string }>)
    .filter(l => l.category === slug)

  const description = truncate(
    `Lecții interactive despre ${name} în C++. ` +
    `Vizualizare pas cu pas, cu memorie animată. ` +
    `${lessons.length} lecții gratuite pentru Bacalaureat informatică.`,
  )

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${name} în C++ — Lecții Bacalaureat`,
    description,
    inLanguage: 'ro',
    url: `${BASE_URL}/materie/${slug}`,
    provider: { '@type': 'Person', name: 'Darius Cosoreci', url: `${BASE_URL}/despre` },
    hasPart: lessons.map(l => ({
      '@type': 'LearningResource',
      name: l.title,
      url: `${BASE_URL}/lectie/${l.category}/${l.id}`,
    })),
  }

  const listHtml = lessons
    .map(l => `<li><a href="/lectie/${l.category}/${l.id}">${esc(l.title)}</a></li>`)
    .join('')

  const bodyHtml =
    `<div style="font-family:system-ui,sans-serif;max-width:820px;margin:0 auto;padding:1.5rem">` +
    `<nav aria-label="breadcrumb"><a href="/">C++ Visual Bacalaureat</a> › ${esc(name)}</nav>` +
    `<h1>${esc(name)} în C++</h1>` +
    `<p>Lecții interactive despre ${esc(name)} în C++ pentru Bacalaureat informatică. ` +
    `Vizualizare pas cu pas, memorie animată, exemple clare.</p>` +
    `<h2>Lecții disponibile</h2><ul>${listHtml}</ul>` +
    `</div>`

  writePage({
    urlPath: `/materie/${slug}`,
    title: `${name} în C++ — Lecții Bacalaureat | C++ Visual`,
    description,
    ogTitle: `${name} — C++ Visual Bacalaureat`,
    ogDescription: `${lessons.length} lecții interactive despre ${name} în C++ pentru Bacalaureat.`,
    schema,
    bodyHtml,
  }, template)

  count++
}

console.log(`✓ Pre-rendered ${count} pages → dist/`)
