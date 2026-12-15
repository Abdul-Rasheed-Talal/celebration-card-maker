# Sanity CMS (admin panel) — how it works

QuickCards is a static site. Sanity is only an **editing panel**: content is
pulled in at **build time**, never from the visitor's browser.

```
Studio (team edits) ──publish──▶ Sanity dataset
                                      │ webhook
                                      ▼
Cloudflare build: prebuild = fetch-sanity.mjs ──▶ merge over local JSON
                  + download images to public/templates/<category>/
                  then generate-ad-templates.mjs
                                      │
                                      ▼
                        static site (unchanged architecture)
```

## Inert until configured

Without `SANITY_PROJECT_ID` + `SANITY_DATASET` build variables,
`scripts/fetch-sanity.mjs` is a no-op and the build is identical to
local-JSON-only. Local JSON (`data/templates-catalog.json`,
`data/content/categories.json`) always remains the base/fallback.

When configured, Sanity documents merge over local JSON **by slug/id**:
same slug/id replaces, new ones are added. If Sanity is configured but
unreachable or invalid, the build **fails loudly** rather than silently
shipping stale content — the previous deploy stays live.

## Pieces

| Path | What |
| --- | --- |
| `studio/` | Sanity Studio, a separate package so the website has zero Sanity deps. Schemas in `studio/schemas/` mirror the JSON shapes exactly (`sanity/schemas/` is a re-export shim). |
| `scripts/fetch-sanity.mjs` | Build-time fetch (plain HTTPS + GROQ, no SDK), image download, merge. |
| `scripts/lib/sanity-merge.mjs` | Pure transform/merge/validation logic. |
| `scripts/seed-sanity.mjs` | One-time import of existing JSON into Sanity. Dry-run by default. |
| `scripts/sanity.test.mjs` | Tests incl. mock-API end-to-end (`npm run test:sanity`). |

## Webhook → rebuild

1. Cloudflare dashboard → Workers & Pages → the quickcards project →
   Settings → Build → **Deploy hooks** → create hook (branch `main`), copy URL.
2. sanity.io/manage → project → API → **Webhooks** → Create webhook:
   URL = the deploy hook, dataset `production`, trigger on
   create/update/delete, filter `_type in ["category", "template"]`.
3. Publishing in Studio now triggers a Cloudflare rebuild (~1–2 min),
   and the new template appears on the site.

Treat the deploy-hook URL like a password (anyone with it can trigger builds).

## Notes / limits

- Deleting a document in Sanity does **not** delete the local-JSON entry;
  removal still needs a code change. Sanity is additive/replacing.
- Ad-banner templates are generated each build; extra ad templates added
  in Sanity are preserved (the generator only replaces its own IDs).
- Background images: WebP at layout size (portrait 900×1200, square
  1080×1080, landscape 1280×720). Overlay (optional) is transparent PNG/WebP
  frame art drawn over the user's photo.
- Free plan (checked Dec 2026, verify at sanity.io/pricing): 20 seats,
  10,000 documents, 2 public datasets, 250k API + 1M CDN requests/month,
  100 GB assets/bandwidth. Build-time-only usage is a tiny fraction.
  Caveat: free-plan roles are only Administrator/Viewer — every editor is
  a full admin, so invite only trusted team members.
