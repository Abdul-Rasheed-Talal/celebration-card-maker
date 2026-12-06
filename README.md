# QuickCard

QuickCard is a mobile-first card maker built with Next.js App Router, React, TypeScript, and Tailwind CSS. It includes 21 occasion collections with five finished card designs each (105 total), converted from the approved sample into standalone WebP artwork. Card text and optional photos are rendered in the browser; uploaded photos are never sent to a server. Fonts are self-hosted at build time with `next/font`. The homepage's six "Popular right now" cards refresh daily with five designs for the nearest UK/USA occasion and one for the following occasion. The date ranking currently covers New Year, Valentine's Day, Easter, Mother's Day (UK and USA dates), Father's Day, Halloween, USA Thanksgiving, and Christmas; lunar or locally variable dates such as Eid, Diwali, and Freedom Day are not date-ranked.

## Getting Started

### Requirements

- Node.js 20.9 or newer (Node.js 22 LTS recommended).
- npm 9 or newer (the project uses a version 3 `package-lock.json`).

Check the installed versions with:

```powershell
node --version
npm --version
```

### Clone and install

```powershell
git clone https://github.com/Ali-developer-12/celebration-card-maker.git
cd celebration-card-maker
npm install
```

### Configure environment variables

Create `.env.local` from the example. In Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`. Edit `.env.local`:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
```

| Variable | Purpose | Required? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Base URL used for canonical metadata, `sitemap.xml`, and `robots.txt`. Use `http://localhost:3000` locally and your HTTPS domain in production. | Recommended locally; required for correct production URLs. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics measurement ID. Analytics stays disabled when empty. | Optional |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console verification token. | Optional |

These `NEXT_PUBLIC_` values are public, not secrets. Do not put credentials or private keys in them. The app has a fallback URL, but replace it before deploying.

### Run locally

Start the development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production run, build first and then start the server:

```powershell
npm run build
npm start
```

The production server also listens at [http://localhost:3000](http://localhost:3000) by default. Run `npm run lint` to check the source.

### Deploy to Vercel

1. Push the repository to GitHub, then sign in to Vercel and select **Add New → Project**.
2. Import `Ali-developer-12/celebration-card-maker`. Vercel will detect Next.js and use `npm run build`.
3. In **Project Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to the production HTTPS URL. Add `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` only if you use those services.
4. Select **Deploy**. Add the custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL` if the production URL changes.

### Common problems

- **Port 3000 is already in use:** start on another port with `npm run dev -- --port 3001`, then open `http://localhost:3001`. For production, use `npm start -- --port 3001`.
- **Wrong Node.js version:** check `node --version`, install Node.js 20.9+ (22 LTS recommended), restart the terminal, then run `npm install` again.
- **Card images do not load:** confirm the files exist under `public/templates/` and that the template uses a URL starting with `/templates/` (not `/public/templates/`). Paths are case-sensitive on Vercel/Linux.
- **Build fails after installing dependencies:** run `npm ci` from the project root, check that `.env.local` contains a valid full URL for `NEXT_PUBLIC_SITE_URL`, then retry `npm run build`.

## Add a template

Add one JSON file under `data/templates/<category-slug>/` and its original WebP artwork under `public/templates/<category-slug>/`. The JSON contract in `src/lib/types.ts` includes `id`, `occasion`, `category`, `title`, `isPremium`, `background`, `width`, `height`, `alt`, `texts`, and `photoWindow`. `photoWindow` is either `null` or a measured percentage rectangle with a `shape` (`rounded-rect`, `circle`, `arch`, `oval`, `heart`, `diamond`, or `star`); `radius` applies to rounded rectangles. Keep text and window coordinates as percentages of the card canvas. Text defaults should be original editable copy; do not copy sample-person names into templates. The gallery uses the original artwork, while the editor and exports use generated transparent overlay PNGs.

After adding or changing template geometry or artwork, run `npm run make:overlays` to regenerate the overlay PNGs and validate their alpha windows. The editor moves and zooms the photo behind the overlay, moves and resizes text, and exports a PNG or JPG. Photo files stay local in the browser.

To re-import the supplied HTML sample, run `npm run import:sample-templates -- "C:\path\to\all-105-templates-v2.html"`. The script requires Python 3.9 or later and Pillow, extracts the 105 JPEG backgrounds, converts them to WebP under 150 KB each, and updates the matching template JSON files while preserving each existing `photoWindow`. It expects exactly five designs for each of the 21 occasion keys in the approved sample.

## Add a category

Add category metadata to `data/content/categories.json` (a unique slug, display name, title, description, original 150–250-word intro and ideas, and FAQs), then add five JSON templates to `data/templates/<category-slug>/` and matching artwork to `public/templates/<category-slug>/`. The category and template routes, navigation, internal links, and sitemap are generated from these data files. Run the build to verify every route.

## Add a guide

Add a guide entry to `data/content/guides.json`, connect it to an existing category slug, and the guide page and sitemap entry will be generated from that data.

## Future backend, database, and login

Version 1 has no database, sign-in flow, or payment processing. Pages and components access template data through `src/lib/api-client.ts`; the JSON loader is isolated in `src/lib/templates.ts`. `src/lib/auth.ts` and `src/lib/db.ts` provide the reserved function stubs. The health endpoint is at `/api/health`. Replace the API-client implementation when a service is introduced, keeping the card JSON contract and component interfaces stable. The `/login`, `/signup`, `/account`, and `/my-cards` routes are reserved placeholders.

## SEO and deployment

The App Router statically generates the homepage, 21 category pages, 105 template detail pages, 105 editor pages, and four guides. Metadata, canonical URLs, Open Graph/Twitter tags, category FAQ and SoftwareApplication structured data, `sitemap.xml`, and `robots.txt` are included. Set `NEXT_PUBLIC_SITE_URL` in the deployment environment; analytics does not load without `NEXT_PUBLIC_GA_ID`. Add real AdSense slot IDs only after AdSense approval. Ad placeholders are limited to content pages, not the editor.

The app uses standard Next.js build and start commands; verify the hosting provider supports the chosen Next.js output mode before deployment. For Vercel setup, see [Deploy to Vercel](#deploy-to-vercel) above. Review legal copy and replace `[YOUR EMAIL HERE]` before publishing.
