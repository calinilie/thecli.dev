import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const base = 'https://thecli.dev'
export const name = 'Calin Ilie'
export const alternateName = 'Calin Laurentiu Ilie'
export const email = 'calin@thecli.dev'
export const portrait = '/images/portrait.jpg'
export const portraitAlt = 'Calin Ilie sitting on a mountain road'
const github = 'https://github.com/calinilie'
const xProfile = 'https://x.com/calin_ilie'
const linkedin = 'https://www.linkedin.com/in/calinlaurentiuilie/'
const eubooks = 'https://eubooks.ai'
const nordic = 'https://nordicdeliverydesk.com'
const styleVersion = createHash('sha256').update(readFileSync('static/site.css')).digest('hex').slice(0, 12)
const cable = readFileSync('cable.svg', 'utf8')
const arrow = '<svg aria-hidden="true" class="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h17M12 4l8 8-8 8"/></svg>'
export const slug = s => s.toLowerCase().replace(/[^\p{L}\d -]/gu, '').trim().replace(/ +/g, '-')
export const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const person = {
  '@type': 'Person',
  '@id': base + '/#calin',
  name,
  alternateName,
  url: base + '/',
  image: base + portrait,
  email,
  jobTitle: 'Leads product and platform engineering',
  worksFor: { '@type': 'Organization', name: 'Embankment' },
  sameAs: [github, linkedin, xProfile, 'https://eubooks.ai/author', 'https://nordicdeliverydesk.com/author/en/'],
  knowsAbout: [
    'Platform engineering',
    'Infrastructure',
    'Stateful orchestration',
    'Site reliability',
    'Distributed systems'
  ],
  owns: [
    { '@type': 'Organization', name: 'EU Books', url: eubooks },
    { '@type': 'Organization', name: 'Nordic Delivery Desk', url: nordic }
  ]
}

export const faqs = [
  {
    q: 'Who is Calin Ilie?',
    a: 'Calin Ilie is an engineering leader based in Copenhagen who leads product and platform engineering at Embankment. He previously led platform and infrastructure at Visma e-conomic and platform teams at Uber.'
  },
  {
    q: 'What has he built?',
    a: 'At Uber he helped build and run Odin, Uber\'s stateful orchestration platform. The teams he led moved millions of cores from Uber\'s own data centers to Oracle and Google Cloud, brought Arm into the fleet alongside x86, and took autoscaler adoption from 58% to 100%. At Visma e-conomic, p99 latency on critical ERP workflows went from 1.15s to 0.4s, and deploys went from 2 to 10 per day without more failures.'
  },
  {
    q: 'What is he working on now?',
    a: 'He leads product and platform engineering at Embankment. On the side, he builds two small businesses, EU Books and Nordic Delivery Desk.'
  },
  {
    q: 'How do I contact him?',
    a: `Email ${email}, or use LinkedIn, GitHub or X. He usually replies within a few days.`
  }
]

function mailLink(label = email, extra = '') {
  return `<!--email_off--><a class="mail" href="mailto:${email}${extra}">${esc(label)} ${arrow}</a><!--/email_off-->`
}

function crumbs(p) {
  if (p.path === '/' || p.noindex && p.path === '/404') return null
  const items = [{ name: 'Home', path: '/' }]
  if (p.path === '/about/') items.push({ name: 'About', path: '/about/' })
  else if (p.path === '/work/') items.push({ name: 'Work', path: '/work/' })
  else if (p.path.startsWith('/work/')) {
    items.push({ name: 'Work', path: '/work/' })
    items.push({ name: p.company || p.title, path: p.path })
  } else if (p.path === '/blog/') items.push({ name: 'Writing', path: '/blog/' })
  else if (p.path.startsWith('/blog/')) {
    items.push({ name: 'Writing', path: '/blog/' })
    items.push({ name: p.title, path: p.path })
  } else if (p.path === '/tags/' || p.path.startsWith('/tags/')) {
    items.push({ name: 'Writing', path: '/blog/' })
    items.push({ name: p.title, path: p.path })
  } else return null
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: base + item.path
    }))
  }
}

function schemaFor(p) {
  const url = base + p.path
  const image = base + (p.shareImage || portrait)
  const graph = []
  if (p.path === '/') {
    graph.push({
      '@type': 'ProfilePage',
      url,
      name,
      description: p.description,
      mainEntity: person
    })
  } else if (p.path === '/about/') {
    graph.push({
      '@type': 'AboutPage',
      url,
      name: p.title,
      description: p.description,
      mainEntity: person
    })
    graph.push({
      '@type': 'FAQPage',
      url: url + '#faq',
      mainEntity: faqs.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a }
      }))
    })
  } else if (p.path === '/work/') {
    graph.push({
      '@type': 'CollectionPage',
      url,
      name: p.title,
      description: p.description,
      hasPart: (p.items || []).map(item => ({
        '@type': 'Article',
        url: base + item.path,
        headline: item.title,
        description: item.description
      }))
    })
  } else if (p.path === '/blog/') {
    graph.push({
      '@type': 'Blog',
      url,
      name: p.title,
      description: p.description,
      blogPost: (p.items || []).map(item => ({
        '@type': 'BlogPosting',
        url: base + item.path,
        headline: item.title,
        description: item.description,
        datePublished: item.date
      }))
    })
  } else if (p.article) {
    graph.push({
      '@type': 'Article',
      mainEntityOfPage: url,
      headline: p.title,
      description: p.description,
      image,
      author: person,
      datePublished: p.date,
      dateModified: p.modified || p.date
    })
  }
  const trail = crumbs(p)
  if (trail) graph.push(trail)
  if (!graph.length) return ''
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
  return `<!--email_off--><script type="application/ld+json">${json}</script><!--/email_off-->`
}

function pageTitle(p) {
  if (p.path === '/') return `${name} · I build and run platforms that businesses depend on | TheCLI.dev`
  if (p.path === '/about/') return `About ${name} · TheCLI.dev`
  return `${p.title}${p.company ? ' · ' + p.company : ''} · ${name}`
}

function head(p) {
  const url = p.path === '/404' ? base + '/404' : base + p.path
  const image = base + (p.shareImage || portrait)
  const title = esc(pageTitle(p))
  const desc = esc(p.description || `${p.title} · TheCLI.dev`)
  const canonical = p.path === '/404' ? '' : `<link rel="canonical" href="${url}">`
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="${name}">
<meta name="robots" content="${p.noindex ? 'noindex,follow' : 'max-image-preview:large'}">
${canonical}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/images/favicon.png">
<link rel="alternate" type="application/rss+xml" title="Writing by ${name}" href="/feed.xml">
<link rel="preload" href="/fonts/plex-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=${styleVersion}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="TheCLI.dev">
<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="940">
<meta property="og:image:height" content="990">
<meta property="og:image:alt" content="${esc(portraitAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(portraitAlt)}">
${p.article && p.date ? `<meta property="article:published_time" content="${p.date}">` : ''}
${p.article && (p.modified || p.date) ? `<meta property="article:modified_time" content="${p.modified || p.date}">` : ''}
${schemaFor(p)}`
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
      <a href="/work/">Work</a>
      <a href="/about/">About</a>
      <a href="/blog/">Writing</a>
      <a href="#contact">Contact ${arrow}</a>
    </nav>
  </header>
  <main id="content" class="wrap">${body}</main>
  <footer class="wrap" id="contact">
    <div class="foot">
      <div>
        <h2>Get in touch</h2>
        ${mailLink()}
        <p class="reply-note">I usually reply within a few days.</p>
      </div>
      <div class="social">
        <a href="${github}">GitHub ${arrow}</a>
        <a href="${linkedin}">LinkedIn ${arrow}</a>
        <a href="${xProfile}" aria-label="X (@calin_ilie)">X ${arrow}</a>
      </div>
    </div>
    <p class="also">Also building <a href="${eubooks}">EU Books</a> and <a href="${nordic}">Nordic Delivery Desk</a>.</p>
    <div class="fine"><span>© <span class="signature">${name}</span>. Views are my own.</span><a href="#top">Back to top ↑</a></div>
  </footer>
</body>
</html>`
}

export function cases(items, heading = 'h2') {
  return `<div class="cases">${items.map(p => `
    <a class="case" href="${p.path}">
      <div>
        <div class="eyebrow">${esc(p.company)}</div>
        <${heading} class="case-title">${esc(p.title)}</${heading}>
        ${p.outcome ? `<p class="outcome">${esc(p.outcome)}</p>` : ''}
      </div>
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
    ${p.thumb ? `<img loading="lazy" src="${p.thumb}" alt="${esc(p.imageAlt || p.title)}" width="120" height="82">` : ''}
    <div><div class="eyebrow">${date(p.date)}</div><span class="post-title">${esc(p.title)}</span></div>
    ${arrow}
  </a>`).join('')
}

export function home(p, projects) {
  return `
  <section class="hero" id="hero">
    <div class="intro">
      <div class="eyebrow location"><span></span>${name} · Copenhagen, Denmark</div>
      <h1>I build and run platforms that businesses depend on<span>.</span></h1>
      <p>${esc(p.intro)}</p>
      <div class="actions">
        <a class="primary" href="/work/">See my work ${arrow}</a>
        <a href="/about/">About me ${arrow}</a>
      </div>
    </div>
    <div class="portrait">
      <img class="photo" src="/images/portrait-940.webp"
        srcset="/images/portrait-480.webp 480w, /images/portrait-720.webp 720w, /images/portrait-940.webp 940w"
        sizes="(max-width: 740px) 88vw, (max-width: 1300px) 35vw, 448px"
        width="940" height="990" fetchpriority="high" alt="${esc(portraitAlt)}">
      ${cable}
    </div>
  </section>
  <section class="band" id="work"><h2>Selected work</h2>${cases(projects, 'h3')}</section>
  <section class="band" id="about">
    <h2>About me</h2>
    <div class="bio">${p.content}<p><a class="under" href="/about/">More about me ${arrow}</a></p></div>
  </section>
  <section class="band" id="archive">
    <h2>Writing archive</h2>
    <div>
      <p class="archive-note">Notes from 2022 and 2023 on Kubernetes, SQL Server and leading a distributed team.</p>
      <a class="under" href="/blog/">Browse the archive ${arrow}</a>
    </div>
  </section>`
}

export function listing(title, body) {
  return `<section class="listing" id="list-page"><h1>${esc(title)}<span>.</span></h1>${body}</section>`
}

export function about(p) {
  return `<article class="article about-page" id="about-page">
    <header>
      <div class="eyebrow">About</div>
      <h1>About Calin Ilie<span>.</span></h1>
    </header>
    <div class="prose">${p.content}</div>
    <section class="faq" id="faq">
      <h2>FAQ</h2>
      ${faqs.map(item => `<h3>${esc(item.q)}</h3><p>${esc(item.a).replace(email, `<!--email_off-->${email}<!--/email_off-->`)}</p>`).join('')}
    </section>
  </article>`
}

export function article(p, others) {
  const section = p.company ? '/work/' : '/blog/'
  const tags = (p.tags || []).map(t => `<a href="/tags/${slug(t)}/">#${esc(t)}</a>`).join(' ')
  return `<article class="article" id="single">
    <header>
      <a class="eyebrow" href="${section}">← ${p.company ? 'Selected work' : 'Writing'}</a>
      ${p.company ? `<span class="eyebrow"> / ${esc(p.company)}</span>` : ''}
      <h1>${esc(p.title)}</h1>
      ${p.outcome ? `<p class="lede">${esc(p.outcome)}</p>` : ''}
      <div class="byline"><a href="/about/">${name}</a>${p.date ? ' · ' + date(p.date) : ''}</div>
    </header>
    ${p.cover ? `<img class="cover" src="${p.cover}" width="${p.width}" height="${p.height}" alt="${esc(p.imageAlt)}">` : ''}
    ${p.date && p.headings.length ? `<details id="TableOfContents">
      <summary>In this article</summary>
      ${p.headings.map(h => `<a href="#${h.id}">${esc(h.title)}</a>`).join('')}
    </details>` : ''}
    <div class="prose">${p.content}</div>
    <div class="reply">
      <!--email_off--><a class="under" href="mailto:${email}?subject=${encodeURIComponent(p.title)}">Write to me about this ${arrow}</a><!--/email_off-->
      <div>${tags}</div>
    </div>
  </article>
  <section class="band" id="recent-posts">
    <h2>More ${p.company ? 'work' : 'writing'}</h2>
    <div>${p.company ? links(others) : postList(others.slice(0,2))}</div>
  </section>`
}
