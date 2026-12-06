# Ayesha & Hamza — Wedding Invitation Suite

A single-page static site (`index.html`) deployed to Cloudflare (Workers static assets) from GitHub.
Live: https://wedding-invitation-website.sdcreativehub.workers.dev/

## Folder structure

```
public/             everything in here is published (and nothing else)
  index.html        the whole site (HTML + Tailwind classes + inline JS + wedding data)
  _headers          Cloudflare security/caching headers
  assets/
    images/         photos, OG preview image (use lowercase-hyphenated names)
wrangler.jsonc      Cloudflare settings (Worker name, publish folder, preview builds)
.gitignore
README.md
```

## Two modes

| Address | What you see |
|---|---|
| `https://…workers.dev/` | **Builder**: toolbar with *Guest Preview* / *Edit Invitation*, the 6-step buyer guide, and the editor tabs. |
| `https://…workers.dev/#h=A` | **Guest**: a family's personal invitation only. No toolbar, no editor. |

## Editing content (no code needed)

1. Open the site's normal address and tap **Edit Invitation**.
2. Use the tabs: *Couple & Family*, *Events*, *Guest List & RSVPs*, *Send on WhatsApp*, *Printable Cards*.
   Edits save automatically **in that browser only** (localStorage draft).
3. Tap **Publish: download website file**. This downloads `index.html` with your changes written into
   the `<script type="application/json" id="wedding-data">` block (and updated link-preview titles).
4. Replace `public/index.html` with the downloaded file, then commit and push. Cloudflare redeploys
   in a minute or two.

Guest links (`#h=…`) always show the published data, never a builder's unsaved draft.

### Data format (if editing by hand)

All data is the JSON block at the top of `<body>`.

- **Events**: `start` / `end` are exact instants as ISO 8601 with an offset, e.g. `"2027-11-13T19:00:00-05:00"`;
  `zone` is the venue's IANA time zone (e.g. `America/Chicago`); `city` is shown next to the time.
  Display text, "your time" and Pakistan time are all worked out from these.
- **Households**: the key (`"A"`, or a random code like `"K7QX2"` for families added in the editor) is the code in
  the personal link. `seats` = people per event. `rsvps` maps event id → number coming (0 = can't come),
  or `true`/`false` for online-only (`isLivestream`) families. `phone` can be typed any way; it's converted to E.164.

## Printing cards

Editor → *Printable Cards* → pick an event → **Print / Save as PDF**. The output page is 5.75 × 7.75 in:
a 5 × 7 in card with 0.125 in bleed and crop marks in the margin. Nothing technical is printed on the card itself.
Use Chrome/Edge, Margins: None, Scale: 100%.

## Images

Put files in `public/assets/images/`, reference them as `assets/images/...`, and include `alt` text and size:

```html
<img src="assets/images/mehndi-stage.jpg" alt="Mehndi stage with marigold garlands"
     width="1200" height="800" loading="lazy" decoding="async" class="w-full h-auto rounded-2xl">
```

Keep photos under ~300 KB. For WhatsApp/social previews, add a 1200×630 `assets/images/og-preview.jpg` and
uncomment the `og:image` block in the `<head>`.

## Deploy

Connected in Cloudflare (Workers & Pages → `wedding-invitation-website`) to this repo. No build step;
`wrangler.jsonc` tells Cloudflare to publish the `public/` folder.

- Push to `main` → deploys the live site.
- Push to any other branch → a preview build (`npx wrangler preview`); the preview link appears at the end of
  the build log in Cloudflare and on the commit's check on GitHub.

## Known limitations

- **RSVPs are not delivered to the hosts.** They're kept in the guest's page only. Real collection needs a
  backend (e.g. a Worker + D1) or a form service.
- The builder is reachable by anyone who opens the site's address without a `#h=` code. It holds no secrets
  (the same data is in the page), but guests could look at the whole guest list that way.
- Personal-link codes are short and guessable for the sample families (`A`–`E`); new families get random codes.
- Tailwind is loaded from the Play CDN (`cdn.tailwindcss.com`), which Tailwind marks as not for production.
