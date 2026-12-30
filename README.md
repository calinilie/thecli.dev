# TheCLI.dev

The site serves static HTML, CSS, images and fonts. Use Node.js 24 and npm to build it.

```sh
npm ci
npm test
npm run preview
```

Open http://127.0.0.1:4177/ in a browser. The preview uses Python 3 and listens on the loopback interface.
Run `npm run build` after you edit a file. Each build replaces the generated `public/` directory.

## Editing

- Edit the introduction and biography in `content/_index.md`.
- Edit the navigation, contact details and profile data in `templates.js`. Keep the job title consistent with the biography.
- Add a Markdown file in `content/blog/` for an article or `content/work/` for a case study. Copy an existing file as a starting point.
- Use lowercase filenames with hyphens. The filename determines the URL. Keep published filenames and heading anchors stable.
- Set a title and description. For articles, include an ISO timestamp with offset and a list of tags. For case studies, include the company and display weight.
- If you add a cover, put the original in `static/images/`. Set `image` to its path under `/images/` and describe it in `imageAlt`.
- Use `draft: true` to exclude an item from output. All repository files are public. Keep private drafts and attachments outside the repository.
- Review Markdown as carefully as HTML. The renderer accepts inline HTML.
- Change typography and layout in `static/site.css`. Font licenses are in `static/fonts/`.

## Hosting

Use `npm run build` and serve only `public/`. The build needs no theme checkout, server runtime or environment variables.
The canonical origin in `templates.js` also supplies sitemap and sharing URLs.

The archive keeps the original post, topic, category and image paths. The old page-one URLs redirect to their section.
The old second and third topic pages redirect to `/tags/`, which now lists all topics.
The build generates `/index.json` from published Markdown. Search indexes can skip duplicate topic listings.
