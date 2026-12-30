import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const base = 'https://thecli.dev'
const name = 'Calin Laurentiu Ilie'
const email = 'calinilielaur@gmail.com'
const github = 'https://github.com/calinilie'
const xProfile = 'https://x.com/calin_ilie'
const linkedin = 'https://www.linkedin.com/in/calinlaurentiuilie/'
const styleVersion = createHash('sha256').update(readFileSync('static/site.css')).digest('hex').slice(0, 12)
const cable = readFileSync('cable.svg', 'utf8')
const arrow = '<svg aria-hidden="true" class="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h17M12 4l8 8-8 8"/></svg>'
export const slug = s => s.toLowerCase().replace(/[^\p{L}\d -]/gu, '').trim().replace(/ +/g, '-')
export const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

function head(p) {
  const url = base + p.path
  const image = base + (p.image || '/images/me.jpg')
  const title = esc(p.path === '/' ? `${name} · Engineering leader and entrepreneur | TheCLI.dev` : `${p.title}${p.company ? " · " + p.company : ""} · ${name}`)
  const desc = esc(p.description || `${p.title} · TheCLI.dev`)
  const person = {
    '@type': 'Person', '@id': base + '/#calin', name, url: base + '/',
    image: base + '/images/me.jpg', sameAs: [github, linkedin, xProfile]
  }
  let schema
  if (p.path === '/') {
    schema = {
      '@type': 'ProfilePage', url, name, description: p.description,
      mainEntity: { ...person, jobTitle: 'Director of Engineering', worksFor: { '@type': 'Organization', name: 'Embankment' } }
    }
  } else if (p.article) {
    schema = {
      '@type': 'Article', mainEntityOfPage: url, headline: p.title, description: p.description,
      image, author: person, datePublished: p.date
    }
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c')
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="${name}">
<meta name="robots" content="${p.noindex ? 'noindex,follow' : 'max-image-preview:large'}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plex-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=${styleVersion}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="TheCLI.dev">
<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
${p.article && p.date ? `<meta property="article:published_time" content="${p.date}">` : ''}
${schema ? `<script type="application/ld+json">${json}</script>` : ''}`
}

export function page(p, body) {
  return `<!doctype html>
<html lang="en">
<head>${head(p)}</head>
<body id="top">
  <a class="skip" href="#content">Skip to content</a>
  <header class="wrap mast">
    <a aria-label="TheCLI.dev" class="brand" href="/"><img src="/mark.svg" alt="" width="31" height="28">TheCLI.dev</a>
    <nav aria-label="Main">
      <a href="/#work">Work</a>
      <a href="/#about">About</a>
      <a href="/blog/">Writing</a>
      <a href="#contact">Contact ${arrow}</a>
    </nav>
  </header>
  <main id="content" class="wrap">${body}</main>
  <footer class="wrap" id="contact">
    <div class="foot">
      <div>
        <h2>Get in touch</h2>
        <a class="mail" href="mailto:${email}">${email} ${arrow}</a>
      </div>
      <div class="social">
        <a href="${github}">GitHub ${arrow}</a>
        <a href="${linkedin}">LinkedIn ${arrow}</a>
        <a href="${xProfile}" aria-label="X (@calin_ilie)">X ${arrow}</a>
      </div>
    </div>
    <div class="fine"><span>© <span class="signature">${name}</span>. Views are my own.</span><a href="#top">Back to top ↑</a></div>
  </footer>
</body>
</html>`
}

export function cases(items, heading = 'h2') {
  return `<div class="cases">${items.map(p => `
    <a class="case" href="${p.path}">
      <div><div class="eyebrow">${esc(p.company)}</div><${heading} class="case-title">${esc(p.title)}</${heading}></div>
      ${arrow}
    </a>`).join('')}</div>`
}

export function links(items) {
  return items.map(p => `<a class="post" href="${p.path}">${esc(p.title)} ${arrow}</a>`).join('')
}

function date(value) {
  const day = value.slice(0,10)
  const formatted = new Date(day).toLocaleDateString('en-GB', { dateStyle:'long', timeZone:'UTC' })
  return `<time datetime="${day}">${formatted}</time>`
}

export function postList(posts) {
  return posts.map(p => `<a href="${p.path}" class="post">
    ${p.thumb ? `<img loading="lazy" src="${p.thumb}" alt="" width="120" height="82">` : ''}
    <div><div class="eyebrow">${date(p.date)}</div><span class="post-title">${esc(p.title)}</span></div>
    ${arrow}
  </a>`).join('')
}

export function home(p, projects, posts) {
  return `
  <section class="hero" id="hero">
    <div class="intro">
      <div class="eyebrow location"><span></span>Copenhagen, Denmark</div>
      <h1>Calin <br>Laurentiu Ilie<span>.</span></h1>
      <p>${esc(p.intro)}</p>
      <div class="actions">
        <a class="primary" href="#work">See my work ${arrow}</a>
        <a href="/blog/">Read my writing ${arrow}</a>
      </div>
    </div>
    <div class="portrait">
      <img class="photo" src="/images/portrait-940.webp"
        srcset="/images/portrait-480.webp 480w, /images/portrait-720.webp 720w, /images/portrait-940.webp 940w"
        sizes="(max-width: 740px) 88vw, (max-width: 1300px) 35vw, 448px"
        width="940" height="990" fetchpriority="high" alt="Calin Laurentiu Ilie sitting on a mountain road">
      ${cable}
    </div>
  </section>
  <section class="band" id="work"><h2>Selected work</h2>${cases(projects, 'h3')}</section>
  <section class="band" id="about">
    <h2>About me</h2>
    <div class="bio">${p.content}</div>
  </section>
  <section class="band" id="recent-posts">
    <h2>Writing</h2>
    <div>${postList(posts.slice(0,3))}<a class="under" href="/blog/">All writing ${arrow}</a></div>
  </section>`
}

export function listing(title, body) {
  return `<section class="listing" id="list-page"><h1>${esc(title)}<span>.</span></h1>${body}</section>`
}

export function article(p, others) {
  const section = p.company ? '/work/' : '/blog/'
  const tags = (p.tags || []).map(t => `<a href="/tags/${slug(t)}/">#${esc(t)}</a>`).join(' ')
  return `<article class="article" id="single">
    <header>
      <a class="eyebrow" href="${section}">← ${p.company ? 'Selected work' : 'Writing'}</a>
      ${p.company ? `<span class="eyebrow"> / ${esc(p.company)}</span>` : ''}
      <h1>${esc(p.title)}</h1>
      <div class="byline"><a href="/#about">${name}</a>${p.date ? ' · ' + date(p.date) : ''}</div>
    </header>
    ${p.cover ? `<img class="cover" src="${p.cover}" width="${p.width}" height="${p.height}" alt="${esc(p.imageAlt)}">` : ''}
    ${p.date && p.headings.length ? `<details id="TableOfContents">
      <summary>In this article</summary>
      ${p.headings.map(h => `<a href="#${h.id}">${esc(h.title)}</a>`).join('')}
    </details>` : ''}
    <div class="prose">${p.content}</div>
    <div class="reply">
      <a class="under" href="mailto:${email}?subject=${encodeURIComponent(p.title)}">Write to me about this ${arrow}</a>
      <div>${tags}</div>
    </div>
  </article>
  <section class="band" id="recent-posts">
    <h2>More ${p.company ? 'work' : 'writing'}</h2>
    <div>${p.company ? links(others) : postList(others.slice(0,2))}</div>
  </section>`
}
