import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import sharp from 'sharp'
import { base, esc, slug, page, home, listing, article, links, postList, cases } from './templates.js'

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

const profile = read('_index')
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
  if (!info.noindex) urls.push(base + path)
  write(path.endsWith('/') ? path + 'index.html' : path, page({ ...info, path }, body))
}

// Keep the original three-item pagination URLs working after switching to a single list.
function alias(from, to) {
  write(from + 'index.html', `<!doctype html><html lang="en"><title>Moved</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${base + to}">
<meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Continue</a></html>`)
}

function archive(path, info, html) {
  publish(path, info, listing(info.title, html))
  alias(path + 'page/1/', path)
}

publish('/', profile, home(profile, projects, posts))
archive('/blog/', blog, postList(posts) + '<a href="/tags/" class="under">Browse by topic →</a>')
archive('/work/', work, cases(projects))
archive('/tags/', { title: 'Topics', noindex: true }, links(tags))
for (const number of [2,3]) alias(`/tags/page/${number}/`, '/tags/')
archive('/categories/', {title:'Categories', noindex:true}, '<a href="/blog/">Browse all writing →</a>')
for (const tag of tags) {
  const matches = posts.filter(p => p.tags?.includes(tag.title))
  archive(tag.path, {title: `Writing on ${tag.title}`, noindex:true}, postList(matches))
}
for (const p of [...projects, ...posts]) {
  const others = (p.company ? projects : posts).filter(item => item !== p)
  publish(p.path, { ...p, article: true }, article(p, others))
}

publish('/404.html', {title:'Page not found', noindex:true}, listing('Page not found', '<a href="/">Return home →</a>'))
write('/index.json', JSON.stringify(posts.map(({title, description, image, content, path}) =>
  ({title, description, image, content, permalink: base + path}))))
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${esc(url)}</loc></url>`).join('\n')}
</urlset>`)
write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`)
console.log(`Built ${urls.length} indexable pages in public/`)
