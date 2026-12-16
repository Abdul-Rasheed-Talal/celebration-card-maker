# QuickCards Template Upload Playbook for AI Agents & Browser Bots

> **Audience:** Autonomous browser agents (Chrome/Computer-Use/Playwright agents), LLM assistants, or CLI coding agents tasked with uploading or editing templates on QuickCards.  
> **Studio URL:** `https://quickcards.sanity.studio/`  
> **Live Site URL:** `https://quickcards.bytellia.com/`  
> **Sanity Project:** `lx6wa39i` · **Dataset:** `production`  
> *(Also accessible inside Sanity Studio under **📖 How to Upload Templates (Guide) → 🤖 AI Agent / Bot**.)*

---

## 1. Hard Invariants (Never Violate These)

1. **Blank-text PNG rule:** The uploaded `background` image MUST contain artwork/decorations only—**never** bake editable strings (`"Happy Birthday"`, recipient name, venue, date, offer price) into the image pixels. All editable copy belongs in `texts[]`.
2. **Automatic WebP & cutout pipeline:** Uploading `PNG`, `JPG`, or `WebP` is valid. At build time, `scripts/fetch-sanity.mjs` converts every `background` to optimized `.webp` (max `1440px`, preserving aspect ratio) and **automatically punches out** `<slug>-overlay.webp` whenever `photoWindow` is set and `overlay` is empty. Leave `overlay` empty unless explicitly handed a custom transparent overlay file.
3. **Exact schema constraints:**
   - `slug.current`: required, unique, regex `^[a-z0-9-]+$`, max 90 chars (e.g. `birthday-gold-balloons-21`). Reusing an existing slug **overwrites** that live template!
   - `title`: required, human-readable string (e.g. `Gold Balloons Birthday Card`).
   - `category`: required reference to an existing `category` document (34 categories exist—do **not** create duplicate categories unless instructed).
   - `layout`: one of `"portrait"` (`900×1200`), `"square"` (`1080×1080`), `"landscape"` (`1280×720`). Match the uploaded image's aspect ratio.
   - `texts`: required array, **min 1 item**. Allowed `key` values: `"title" | "name" | "message" | "date" | "venue" | "rsvp"`.
     - `x`, `y`: numbers `0..100` (percentage of card canvas; keep `x` in `8..92`, `y` in `8..92` so text never clips).
     - `font`: `"Playfair Display" | "Inter" | "Great Vibes"`.
     - `size`: positive number (`18..90`, px at full card width; typical: `title` 46–60, `name` 34–44, `message` 22–28, `date/venue` 22–26, `rsvp` 18–22).
     - `color`: valid hex matching `^#[0-9a-fA-F]{3,8}$`. **Contrast check required:** dark hex (`#1B2622`, `#2B1D14`, `#781E34`, `#0F6B62`) on light backgrounds; light hex (`#FFFFFF`, `#FFF8EC`, `#F4D484`) on dark backgrounds.
     - `align`: `"left" | "center" | "right"`.
   - `photoWindow` (optional): `{ x, y, width, height, radius?, shape }` where `x + width <= 100`, `y + height <= 100`, `shape` ∈ `"rounded-rect" | "arch" | "oval" | "circle" | "heart" | "diamond" | "star"`, `radius` ∈ `0..50` (for `rounded-rect`).
   - `isInvitation`: `true` ONLY for invitation categories (`*-invitations`), `false` otherwise.
   - `isPremium`: `false` unless explicitly requested.
   - SEO fields (recommended on every upload):
     - `seoTitle`: `<= 100` chars (ideal 50–65 chars)
     - `seoDescription`: `<= 240` chars (ideal 120–155 chars)
     - `description`: 2–3 helpful sentences displayed on `/<category>/<slug>/`
     - `tags`: 5–8 lowercase search keywords (used in site search + HTML/JSON-LD keywords)
     - `alt`: concise visual description of the card image.
4. **Safety & Auth:** Never log, echo, commit, or paste Sanity tokens/cookies. If `https://quickcards.sanity.studio/` shows a login screen, pause and ask the human operator to sign in—do not attempt to bypass auth.

---

## 2. Deterministic Browser-Agent Workflow (`https://quickcards.sanity.studio/`)

> **Pro tip for browser agents:** Dragging on HTML canvases can be imprecise for automated pointers. In **Tab 2**, click a **Quick Preset** button first, then click **`Show raw coordinate fields ▼`** (and expand **`Photo window coordinates`**) to type exact deterministic numbers—then visually verify the live preview canvas before publishing!

### Step-by-Step UI Actions
1. **Open Studio:** Navigate to `https://quickcards.sanity.studio/`. Wait for the sidebar titled `QuickCards CMS`.
2. **Create Document:**
   - Click `All Card Templates` (or `Templates by Category` → target category).
   - Click the top-right **Create new Card Template** button (`+` / pencil icon).
3. **Fill Tab 1 — `1. Design & Artwork`:**
   - Type `Template Title`.
   - Click the **`Generate`** button beside `Template ID (URL slug)` (verify slug matches `^[a-z0-9-]+$` and does not collide with an existing template unless intentionally updating).
   - Click `Category` search dropdown → type the category name (e.g. `Birthday Cards`, `Wedding Invitations`, `Ad Banner Maker`) → click the matching option.
   - Upload the local image file (`PNG`, `JPG`, or `WebP`) into `Template Image (PNG, JPG, or WebP)` using file-input upload. Wait until the thumbnail preview finishes uploading.
   - Select `Card Layout Size` radio (`Portrait (900×1200)`, `Square (1080×1080)`, or `Landscape (1280×720)`).
   - Toggle `Invitation template` ON only for invitation cards. Leave `Premium template` OFF and `Custom Overlay PNG` empty.
4. **Fill Tab 2 — `2. Text & Photo Layout`:**
   - Click the `2. Text & Photo Layout` tab.
   - Click the matching Quick Preset button:
     - `+ Classic Card` (standard greeting card)
     - `+ Photo Frame Card` (card with photo cutout)
     - `+ Invitation Card` (venue/date/RSVP invitation)
     - `+ Minimal Quote` (2-line art/quote card)
   - Inspect the live card preview on the left to check where text sits relative to borders/illustrations.
   - **To adjust precisely without dragging:**
     - Click each layer pill (`title`, `name`, `message`, `date`, `venue`, `rsvp`) in the right inspector to edit `Default text`, `Font`, `Font size`, `Text colour` (hex input), and `Align` (`Center X` button sets `x = 50`).
     - For exact `x`/`y` coordinates, click **`Show raw coordinate fields ▼`** and edit the numeric `X position %` and `Y position %` directly.
     - For a photo frame, check `Enable Photo Window (auto-cutout from PNG)`, pick `Shape`, and expand **`Photo window coordinates`** below to enter exact `X %`, `Y %`, `Width %`, `Height %`, and `Corner radius %` so the green dashed frame aligns cleanly inside the artwork's photo box.
   - **Visual QA check (screenshot/inspect preview):** Confirm text has high contrast against the background, zero text-on-text overlap, zero clipping near edges, and zero overlap with the green Photo Frame box.
5. **Fill Tab 3 — `3. SEO, Description & Tags`:**
   - Click the `3. SEO, Description & Tags` tab.
   - Fill `SEO Title` (50–65 chars), `SEO Meta Description` (120–155 chars), `Template Description` (2–3 sentences), and `Image Alt Text`.
   - In `Search & SEO Tags`, type each keyword and press `Enter` (add 5–8 relevant keywords).
   - Leave `Occasion label override` blank unless overriding the category label.
6. **Validate & Publish:**
   - Check the bottom-right **`Publish`** button. If a red validation badge (`!`) appears, click it to jump to the invalid field and fix it.
   - Click **`Publish`** and wait until the status changes to `Published` (no pending changes).
7. **Post-Publish Verification (after ~2 minutes):**
   - Publishing triggers a Cloudflare Pages webhook rebuild (~1–2 min).
   - Verify live at `https://quickcards.bytellia.com/<category-slug>/<template-slug>/` and `https://quickcards.bytellia.com/editor/<template-slug>/`.

---

## 3. Category Slug & Ad Banner Quick Reference

- **Greeting Cards:** `birthday-cards`, `anniversary-cards`, `wedding-cards`, `engagement-cards`, `valentines-day-cards`, `mothers-day-cards`, `fathers-day-cards`, `eid-cards`, `ramadan-cards`, `christmas-cards`, `diwali-cards`, `new-year-cards`, `thanksgiving-cards`, `easter-cards`, `halloween-cards`, `freedom-day-cards`, `graduation-cards`, `congratulations-cards`, `new-baby-cards`, `baby-shower-cards`, `retirement-cards`, `thank-you-cards`, `thinking-of-you-cards`, `get-well-cards`, `sympathy-cards`.
- **Event Invitations (`isInvitation: true`):** `wedding-invitations`, `dholki-invitations`, `mehndi-invitations`, `birthday-invitations`, `engagement-invitations`, `baby-shower-invitations`, `eid-iftar-invitations`, `party-invitations`.
- **Business & Product Ads (`ad-banner-maker`):**
  - Map `texts[]` as: `title` = headline (`MEGA SALE`), `name` = offer/brand (`UP TO 50% OFF`), `message` = supporting copy, `date` = CTA/contact (`Order on WhatsApp`).
  - Include commercial tags: `product ad`, `sale banner`, `promo`, `instagram post`, `ecommerce`.

---

## 4. Copy-Paste Prompt for Any Browser AI Agent

Paste this prompt into an AI browser agent and fill in the bracketed brief:

```text
Task: Upload a new card template to QuickCards Sanity Studio (https://quickcards.sanity.studio/).

Template brief:
- Image file path: [LOCAL_PATH_TO_BLANK_PNG]
- Title: [TEMPLATE_TITLE]
- Category: [CATEGORY_NAME, e.g. Birthday Cards / Ad Banner Maker]
- Layout: [portrait | square | landscape]
- Is Invitation: [true | false]
- Has Photo Window: [true | false] (shape if true: [rounded-rect | arch | circle | oval | heart])
- Default texts: [title / name / message / date / venue / rsvp]
- SEO Title / Description / Tags: [PROVIDE OR GENERATE FOLLOWING RULES BELOW]

Rules:
1. Open https://quickcards.sanity.studio/ (if login is required, pause and ask me to log in).
2. Create a new Card Template under "All Card Templates".
3. Tab 1 (1. Design & Artwork): fill Title, click Generate for slug (must match ^[a-z0-9-]+$), pick Category, upload the PNG into Template Image, set Layout and Invitation toggle. Leave Custom Overlay PNG empty.
4. Tab 2 (2. Text & Photo Layout): click a Quick Preset, then use the right inspector and "Show raw coordinate fields" (plus "Photo window coordinates" if Has Photo Window is true) to position every text line cleanly without overlapping borders or the photo box. Verify high text contrast against the image in the live preview.
5. Tab 3 (3. SEO, Description & Tags): fill SEO Title (50–65 chars), SEO Meta Description (120–155 chars), Template Description (2–3 sentences), 5–8 Search & SEO Tags (press Enter after each), and Image Alt Text.
6. Ensure zero validation errors, click Publish, wait until Published, and report the final template slug, category, and live URL (https://quickcards.bytellia.com/<category-slug>/<slug>/).
```

---

## 5. For CLI / Batch-Upload Coding Agents (No Browser Needed)

If you have local repo access and an authenticated Sanity CLI session (`cd studio && npx sanity login`), you can batch-upload multiple PNGs programmatically via `npx sanity exec <script> --with-user-token` using `getCliClient({ apiVersion: "2024-10-01" })` (see [studio/scripts/seed-with-cli.mjs](file:///f:/celebration-card-maker/studio/scripts/seed-with-cli.mjs) for the exact document structure and image asset upload pattern).

### Minimum Valid Document JSON Shape
```json
{
  "_id": "template-birthday-gold-balloons-21",
  "_type": "template",
  "slug": { "_type": "slug", "current": "birthday-gold-balloons-21" },
  "title": "Gold Balloons Birthday Card",
  "category": { "_type": "reference", "_ref": "category-birthday-cards" },
  "layout": "portrait",
  "isPremium": false,
  "isInvitation": false,
  "background": { "_type": "image", "asset": { "_type": "reference", "_ref": "<uploaded-image-asset-id>" } },
  "texts": [
    { "_key": "t0", "_type": "cardText", "key": "title", "default": "Happy Birthday!", "x": 50, "y": 14, "font": "Playfair Display", "size": 54, "color": "#1B2622", "align": "center" },
    { "_key": "t1", "_type": "cardText", "key": "name", "default": "Dear Sarah", "x": 50, "y": 76, "font": "Playfair Display", "size": 38, "color": "#781E34", "align": "center" },
    { "_key": "t2", "_type": "cardText", "key": "message", "default": "Wishing you endless joy and laughter!", "x": 50, "y": 85, "font": "Inter", "size": 24, "color": "#2B1D14", "align": "center" }
  ],
  "photoWindow": { "x": 18, "y": 22, "width": 64, "height": 48, "radius": 6, "shape": "rounded-rect" },
  "seoTitle": "Gold Balloons Birthday Card — Free Editable Template",
  "seoDescription": "Personalise this gold balloons birthday card online for free. Add name, message & photo, then download in HD with no watermark.",
  "description": "Modern festive birthday card with gold balloons and a framed photo slot. Edit text, fonts, and photo right in your browser and download free in HD.",
  "tags": ["gold balloons", "birthday card", "kids birthday", "photo card", "whatsapp"],
  "alt": "White birthday greeting card template decorated with gold balloons and photo frame"
}
```
