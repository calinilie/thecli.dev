import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import sharp from 'sharp'
import { base, esc, slug, page, home, listing, article, about, links, postList, cases, name } from './templates.js'

const md = new MarkdownIt({ html: true })
md.renderer.rules.heading_open = (tokens, i, options, env) => {
  const title = tokens[i + 1].content
  const root = slug(title)
  let id = root
  for (let n = 2; env.ids.has(id); n++) id = root + '-' + n
  env.ids.add(id)
  if (tokens[i].tag === 'h2') env.headings.push({ id, title })
  return `<${tokens[i].tag} id="${id}">`
}

function read(file) {
  const source = readFileSync(`content/${file}.md`, 'utf8').replaceAll('\r\n', '\n')
  const [, header, body] = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const headings = []
  const content = md.render(body, { headings, ids: new Set() })
  return { ...parse(header), content, headings }
}

function collection(section) {
  return readdirSync(`content/${section}`)
    .filter(file => file.endsWith('.md') && !file.startsWith('_'))
    .map(file => {
      const key = file.slice(0, -3)
      return { ...read(`${section}/${key}`), key, path: `/${section}/${key}/` }
    })
    .filter(p => !p.draft)
}

function write(path, data) {
  const file = 'public' + path
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, data)
}

function rfc822(value) {
  return new Date(value).toUTCString()
}

function isoDay(value) {
  return (value || '').slice(0, 10)
}

async function favicon() {
  const png = await sharp('static/images/favicon.png').resize(32, 32).png().toBuffer()
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry[0] = 32
  entry[1] = 32
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(22, 12)
  write('/favicon.ico', Buffer.concat([header, entry, png]))
}

const profile = read('_index')
const aboutPage = read('about')
const blog = read('blog/_index')
const work = read('work/_index')
const posts = collection('blog').sort((a,b) => Date.parse(b.date) - Date.parse(a.date))
const projects = collection('work').sort((a,b) => a.weight - b.weight)
const tags = [...new Set(posts.flatMap(p => p.tags || []))].map(title => ({
  title, path: `/tags/${slug(title)}/`
}))

rmSync('public', { recursive: true, force: true })
cpSync('static', 'public', { recursive: true })
const portrait = sharp('static/images/me.jpg')
  .extract({ left: 304, top: 350, width: 940, height: 990 }).greyscale()
for (const width of [480, 720, 940]) {
  await portrait.clone().resize(width).webp({quality: 80}).toFile(`public/images/portrait-${width}.webp`)
}
await portrait.clone().jpeg({ quality: 82 }).toFile('public/images/portrait.jpg')
await favicon()
for (const p of posts) {
  if (!p.image) continue
  const src = sharp('static' + p.image).rotate()
  const meta = await src.metadata()
  p.thumb = `/images/${p.key}-thumb.webp`
  p.cover = `/images/${p.key}-cover.webp`
  p.width = meta.width
  p.height = meta.height
  await src.clone().resize(240, 164).webp().toFile('public' + p.thumb)
  await src.resize(1500, null, { withoutEnlargement: true }).webp().toFile('public' + p.cover)
}

const urls = []
function publish(path, info, body) {
  if (!info.noindex) urls.push({
    loc: base + path,
    lastmod: isoDay(info.modified || info.date || profile.modified)
  })
  const file = path === '/404.html' ? '/404.html' : path.endsWith('/') ? path + 'index.html' : path
  write(file, page({ ...info, path: path === '/404.html' ? '/404' : path }, body))
}

function alias(from, to) {
  write(from + 'index.html', `<!doctype html><html lang="en"><title>Moved</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${base + to}">
<meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Continue</a></html>`)
}

function archive(path, info, html) {
  publish(path, info, listing(info.title, html))
  alias(path + 'page/1/', path)
}

publish('/', { ...profile, modified: profile.modified }, home(profile, projects))
publish('/about/', aboutPage, about(aboutPage))
archive('/blog/', { ...blog, items: posts, modified: posts[0]?.modified || blog.modified },
  '<h2 class="archive-heading">Archive</h2>' + postList(posts) + '<a href="/tags/" class="under">Browse by topic →</a>')
archive('/work/', { ...work, items: projects }, cases(projects))
archive('/tags/', {
  title: 'Topics',
  description: 'Topics covered in Calin Ilie\'s writing archive, including Kubernetes, leadership and distributed systems.',
  noindex: true
}, links(tags))
for (const number of [2,3]) alias(`/tags/page/${number}/`, '/tags/')
alias('/categories/', '/blog/')
alias('/categories/page/1/', '/blog/')
for (const tag of tags) {
  const matches = posts.filter(p => p.tags?.includes(tag.title))
  archive(tag.path, {
    title: `Writing on ${tag.title}`,
    description: `Archived writing by Calin Ilie on ${tag.title}.`,
    noindex: true
  }, postList(matches))
}
for (const p of [...projects, ...posts]) {
  const others = (p.company ? projects : posts).filter(item => item !== p)
  publish(p.path, { ...p, article: true }, article(p, others))
}

publish('/404.html', {
  title: 'Page not found',
  description: 'This page is not on TheCLI.dev.',
  noindex: true
}, listing('Page not found', '<a href="/">Return home →</a>'))
write('/index.json', JSON.stringify(posts.map(({title, description, image, content, path}) =>
  ({title, description, image, content, permalink: base + path}))))
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${esc(url.loc)}</loc><lastmod>${esc(url.lastmod)}</lastmod></url>`).join('\n')}
</urlset>`)
write('/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Writing by ${esc(name)}</title>
    <link>${base}/blog/</link>
    <description>${esc(blog.description)}</description>
    <language>en</language>
    ${posts.map(p => `<item>
      <title>${esc(p.title)}</title>
      <link>${base + p.path}</link>
      <guid>${base + p.path}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`).join('\n    ')}
  </channel>
</rss>`)
write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`)
console.log(`Built ${urls.length} indexable pages in public/`)
