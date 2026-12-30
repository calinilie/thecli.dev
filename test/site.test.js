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
    assert.equal(html.match(/<h1>/g)?.length, 1)
    const title = html.match(/<title>(.+)<\/title>/)[1]
    assert.ok(!titles.has(title))
    titles.add(title)
  }
  assert.equal(titles.size, sitemap.match(/<loc>/g).length)
  assert.ok(read('robots.txt').includes('Sitemap: ' + base + '/sitemap.xml'))
})

test('profile and articles identify the same author', () => {
  const data = file => JSON.parse(read(file).match(/application\/ld\+json">(.+)<\/script>/)[1])
  const profile = data('index.html')
  assert.equal(profile['@type'], 'ProfilePage')
  for (const file of pages.filter(f => /^(blog|work)\/[^/]+\/index\.html$/.test(f))) {
    const article = data(file)
    assert.equal(article['@type'], 'Article')
    assert.equal(article.author['@id'], profile.mainEntity['@id'])
    assert.equal(article.author.name, profile.mainEntity.name)
    if (file.startsWith('blog/')) assert.ok(Date.parse(article.datePublished))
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
})

test('the site links to X and publishes no RSS feeds', () => {
  assert.ok(!files.some(file => file.endsWith('index.xml')))
  for (const file of pages) {
    const html = read(file)
    assert.doesNotMatch(html, /application\/rss\+xml|href="[^"]*index\.xml"/)
    if (html.includes('<footer')) assert.match(html, /href="https:\/\/x\.com\/calin_ilie"/)
  }
})
