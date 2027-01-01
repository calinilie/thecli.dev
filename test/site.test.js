import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { base } from '../templates.js'

const files = readdirSync('public', { recursive: true })
const read = file => readFileSync('public/' + file, 'utf8')
const pages = files.filter(path => path.endsWith('.html'))

test('internal links, anchors, images and styles resolve', () => {
  for (const file of pages) {
    for (const [, ref] of read(file).matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(ref, base + '/' + file)
      if (url.origin !== base) continue
      const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
      assert.ok(files.includes(target), file + ' → ' + ref)
      if (url.hash) assert.ok(read(target).includes(`id="${url.hash.slice(1)}"`), file + ' → ' + ref)
    }
  }
})

test('all indexable pages have unique metadata, canonical URLs and local share images', () => {
  const sitemap = read('sitemap.xml')
  const titles = new Set()
  for (const file of pages) {
    const html = read(file)
    if (html.includes('noindex')) continue
    const url = base + '/' + file.replace(/index\.html$/, '')
    assert.ok(sitemap.includes(`<loc>${url}</loc>`))
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`))
    assert.ok(html.includes(`<meta property="og:url" content="${url}">`))
    const image = html.match(/property="og:image" content="([^"]+)"/)[1]
    assert.ok(files.includes(new URL(image).pathname.slice(1)))
    assert.match(html, /name="description" content="[^"]+"/)
    assert.match(html, /name="twitter:title" content="[^"]+"/)
    assert.match(html, /name="twitter:description" content="[^"]+"/)
    assert.equal(html.match(/<h1>/g)?.length, 1)
    const title = html.match(/<title>(.+)<\/title>/)[1]
    assert.ok(!titles.has(title))
    titles.add(title)
  }
  assert.equal(titles.size, sitemap.match(/<loc>/g).length)
  assert.ok(read('robots.txt').includes('Sitemap: ' + base + '/sitemap.xml'))
  assert.ok(sitemap.includes('<lastmod>'))
  assert.ok(sitemap.includes('<loc>https://thecli.dev/about/</loc>'))
})

test('profile and articles identify the same author', () => {
  const data = file => JSON.parse(read(file).match(/application\/ld\+json">(.+)<\/script>/)[1])
  const profile = data('index.html')
  const person = profile['@graph'].find(node => node['@type'] === 'ProfilePage').mainEntity
  assert.equal(person.name, 'Calin Ilie')
  assert.equal(person.alternateName, 'Calin Laurentiu Ilie')
  assert.equal(person.email, 'calin@thecli.dev')
  assert.deepEqual(person.sameAs, [
    'https://github.com/calinilie',
    'https://www.linkedin.com/in/calinlaurentiuilie/',
    'https://x.com/calin_ilie',
    'https://eubooks.ai/author',
    'https://nordicdeliverydesk.com/author/en/'
  ])
  for (const file of pages.filter(f => /^(blog|work)\/[^/]+\/index\.html$/.test(f))) {
    const article = data(file)['@graph'].find(node => node['@type'] === 'Article')
    assert.equal(article.author['@id'], person['@id'])
    assert.equal(article.author.name, person.name)
    assert.ok(Date.parse(article.datePublished))
    assert.ok(Date.parse(article.dateModified))
  }
})

test('original posts remain available', () => {
  const json = JSON.parse(read('index.json'))
  for (const key of ['gke-summit-22', 'hanging-out-with-team', 'sql-server-ag-on-k8s-part1']) {
    const path = 'blog/' + key + '/'
    const url = base + '/' + path
    assert.ok(json.some(post => post.permalink === url))
  }
  assert.ok(read('blog/hanging-out-with-team/index.html').includes('id="our-time-in-northern-italy"'))
  assert.ok(read('blog/gke-summit-22/index.html').includes('id="autopilot-everything"'))
  assert.ok(read('blog/gke-summit-22/index.html').includes('Sunnyvale'))
  assert.ok(read('blog/gke-summit-22/index.html').includes('Of course'))
  assert.ok(read('blog/sql-server-ag-on-k8s-part1/index.html').includes('To begin with'))
  assert.ok(read('index.html').includes('id="recent-posts"'))
  for (const id of [
    'how-do-you-forecast-demand-before-youve-tested-everything',
    'who-would-make-time-for-the-work',
    'what-moved-to-arm'
  ]) assert.ok(read('work/uber/index.html').includes(`id="${id}"`), id)
  for (const id of ['who-gets-the-call', 'who-owns-the-fix']) {
    assert.ok(read('work/e-conomic/index.html').includes(`id="${id}"`), id)
  }
})

test('the site links to X, publishes no RSS feed, and shows the contact email in HTML', () => {
  assert.ok(!files.includes('feed.xml'))
  assert.ok(files.includes('favicon.ico'))
  for (const file of pages) {
    const html = read(file)
    assert.doesNotMatch(html, /application\/rss\+xml|href="[^"]*feed\.xml"/)
    if (html.includes('<footer')) {
      assert.match(html, /href="https:\/\/x\.com\/calin_ilie"/)
      assert.match(html, /calin@thecli\.dev/)
      assert.doesNotMatch(html, /calinilielaur@gmail\.com/)
    }
  }
  assert.doesNotMatch(read('404.html'), /canonical" href="https:\/\/thecli.dev\/404.html"/)
  assert.ok(!files.includes('categories/index.html') || read('categories/index.html').includes('Moved'))
})
