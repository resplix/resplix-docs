# Resplix documentation

Use Node.js 22 or newer. Run `npm ci` and `npm run dev` for local development. Build to `dist` with `npm run build`; deploy the Worker with static assets using `npx wrangler@4 deploy`.

## Edit

Add an MDX file under `src/content`. Start with JSON metadata between two frontmatter delimiters. The content index uses the page ID, category, order, summary, and optional URL aliases. Write headings beginning at H2. Add `[#published-anchor]` at the end of a heading to keep its existing fragment.

Use normal Markdown for tables, links, and code fences. For a runnable example under `examples/`, add an empty fence and set its source path relative to that directory.

Set the fence language to enable syntax highlighting, for example `.env`, `yaml`, `go`, `rust`, or `bash`. Use `text` for plain output.

````md
```go {"source":"radixip/engine.go","label":"engine.go"}
```
````

## Verify

- Run `npm run typecheck` and `npm run check:docs` to validate the build, page IDs, headings, internal links, and legacy routes.
- Install Chromium with `npx playwright install chromium` and run `npm run test:browser` against the built site.
- Run `bash scripts/check-go-examples.sh ../radixip ../storefront` and `bash scripts/check-rust-examples.sh ../radixip ../storefront` with the pinned sibling source checkouts. The Go script uses local temporary files by default. Set `DOCS_TEST_REDIS` for Redis and `DOCS_TEST_S3` for a disposable S3-compatible endpoint with `hot` and `archive` buckets; the workflow provisions these services.
