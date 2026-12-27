# Timey landing

Russian-, English-, and Belarusian-language landing site for the Timey tracker. The existing Cloudflare Pages site continues to work.

## Deploy separately to Cloudflare Workers

The landing consists of `index.html` and `history.html`. A tiny build step copies them to `dist/`. The Worker serves those files as Cloudflare Workers Static Assets. This deployment **does not** modify the separate `MarkKab/timey` tracker repository or its `tracker-api` Worker.

### Cloudflare dashboard / Git integration

1. Open **Cloudflare → Workers & Pages → Create application → Import a repository (GitHub)** under Workers.
2. Choose **MarkKab/timey-landing** and select **feat/hero-v1** as the production branch (not the default `main` branch).
3. Configure the Worker name as **timey-landing-worker** (must match `wrangler.jsonc`).
4. Set **Build command** to `npm run build`; **Deploy command** to `npx wrangler deploy`. Root directory: repository root (`/`).
5. Save and deploy. Cloudflare supplies the final `*.workers.dev` URL; do not assume the account subdomain.
6. Test both `/` and `/history.html` through Wi-Fi without a proxy, and verify the Try Timey buttons open `https://tracker-api.mark-kab7.workers.dev/`.

When connecting an already-created Worker through **Settings → Builds**, use the same repository/branch/build/deploy commands and matching Worker name.

### Local build (optional)

```sh
npm install
npm run build
npm run deploy:worker
```

No DNS or custom domain is required for the initial test. The existing Pages site `https://timey-landing.pages.dev/` is not removed or redirected.

### Triggering a build after changing branch

After changing the Cloudflare production branch from `main` to `feat/hero-v1`, do **not** retry a build labeled `main`: retry reuses the old revision. Push a new commit to `feat/hero-v1` to trigger an automatic production build. The build details must show `feat/hero-v1` before checking deployment results.

## Search indexing (production Pages)

The canonical public host is `https://timey.by`. Russian, English, and Belarusian landing and history pages are listed in `sitemap.xml`; Demo is intentionally noindex. `npm run build` copies the IndexNow public verification file and headers. After a confirmed production Pages update, run `node scripts/notify-indexnow.mjs / /en/ /be/ /history /en/history /be/history` with only the paths actually added or changed. The command checks live canonical responses before notifying. Do not submit demo, app, or preview URLs; this is not part of the build itself.
