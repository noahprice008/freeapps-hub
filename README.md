# ELEVEX Apps hub (apps.elevex.digital)

Static one-page site: `index.html` + `img/` + `screens/` + `fonts/` + `v/`. Replaces the former FreeApps hub (freeapps.elevex.digital).
`v/` still holds the TikTok videos and covers that the n8n queues download, so the old hostname keeps serving them.

## Deploy (same Docker + Caddy + 2-minute cron pattern as before)
1. DNS (Hostinger): add an A record `elevexapps` -> the VPS IP. Keep the existing `freeapps` A record.
2. Caddy: serve both hostnames from the same container, and redirect only the old *pages*:

```
elevexapps.elevex.digital {
    reverse_proxy freeapps-hub:80
}
freeapps.elevex.digital {
    @pages not path /v/* /img/*
    redir @pages https://elevexapps.elevex.digital{uri} permanent
    reverse_proxy freeapps-hub:80
}
```

3. Reload Caddy, then check https://elevexapps.elevex.digital and https://elevexapps.elevex.digital/v/ru01_four.mp4 load.
4. Forms post JSON to n8n webhooks (CORS origins must include `https://apps.elevex.digital`):
   - Become a tester: `https://n8n.elevex.digital/webhook/elevexapps-testers`
   - Share an idea + Send a message (`type` = `idea` | `message`): `https://n8n.elevex.digital/webhook/elevexapps-feedback`
   - Get updates (monthly newsletter + new-app alerts, double opt-in; n8n workflow "ELEVEX Apps: updates sign-up", data table `elevexapps_updates_subscribers`): `https://n8n.elevex.digital/webhook/elevexapps-updates`. The confirm and unsubscribe links are n8n pages: `.../elevexapps-updates-confirm?token=` and `.../elevexapps-updates-unsubscribe?token=`.

## Short links (for videos)
`/#tester`, `/#idea`, `/#message` open the matching tab of the "Join in" section. The paths `/tester`, `/idea` and `/message` work too (nginx falls back to index.html; the page rewrites them to the hash form).

## Cross-links
Header ("elevex.digital" pill + "Build your app"), hero, business band and footer all link to elevex.digital with `utm_source=elevexapps&utm_medium=hub&utm_campaign=<placement>`. Every "Build your app" button (custom app for a business) goes to the ELEVEX intake (`https://elevex.digital/solutions#consultation`).

## Screenshots
Phone screens are `screens/<app>-<n>.webp` (900x1854), with a 320x659 copy in `screens/sm/`. To refresh an app (e.g. `tsw-*`, `magen-*`), replace the files with the same names; add or remove `<img>` tags in that app's card if the count changes.

To capture fresh ones from the live apps: `npm i --no-save playwright sharp && npx playwright install chromium && node tools/capture-screens.mjs tsw magen` (the pages are listed in `SHOTS`; it writes both sizes). Then raise the `?v=` number on those pictures in `index.html`, because browsers keep them for 30 days. The same six pictures are in elevexbeta and consulting (`public/work/screens`): change all three together.

## Shared header and footer
The header links, menu and footer columns match elevex.digital (src/components/site-header.tsx, site-footer.tsx and src/lib/company.ts in elevexbeta), consult and this hub. Change all three together.

## Look and wording (29 Dec 2026)
The page uses the same look as elevex.digital: navy page top, then white, tinted and navy sections that never repeat side by side, headings of 30/48px, round buttons and navy cards. Each heading says what the visitor gets, in plain words. No small label lines above headings, no spinning X and no live 3D. The four steps read the same as on elevex.digital (`STEPS` in page-kit.tsx).

## Counting visitors (29 Dec 2026)
In the UK and Europe nothing is downloaded from Google Analytics before "Accept"; elsewhere it is on and no question shows. Same rule as elevex.digital, whose privacy page describes it: change both together.

## Compression and cache
nginx in this repo gzips HTML, CSS, JS, JSON, SVG, manifests and woff2. HTML and the web manifest revalidate on each visit. Versioned images (`?v=5`) and `/js/` bundles are held for 30 days; fonts for a year; `/v/` videos for a week.

Caddy on the VPS already reverse-proxies this container. After deploy, keep HTML uncached at the proxy, and turn on Caddy `encode gzip zstd` if it is not already compressing responses in front of nginx.
