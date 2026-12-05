# Ayesha & Hamza — Wedding Celebration Suite

A single-page static site (`index.html`) deployed on Cloudflare Pages from GitHub.

## Folder structure

```
index.html          the whole site (HTML + Tailwind classes + inline JS)
_headers            Cloudflare Pages security/caching headers
.gitignore
README.md
assets/
  images/           photos, OG preview image (use lowercase-hyphenated names)
```

## Editing content

All wedding data lives in one object near the top of the `<script>` in `index.html`: `weddingData`.

- **Events**: each entry needs `localTime` (display text), plus `start` and `end` as ISO 8601 with the
  venue's UTC offset, e.g. `"2027-11-13T19:00:00-05:00"`. Central time is `-05:00` (CDT) until
  Sun 7 Nov 2027 2:00 AM, then `-06:00` (CST). Eastern in mid-November is `-05:00` (EST).
  `start`/`end` drive the countdown, the `.ics` calendar file and the Karachi-time conversion.
- **Households**: the object key (`"A"`, `"B"`, …) is the code in each guest's personal link,
  `https://YOUR-SITE/#h=A`. `eventsInvited` lists event `id`s.

## Images

Put files in `assets/images/`, reference them with a relative path, and include `alt` text and size:

```html
<img src="assets/images/mehndi-stage.jpg" alt="Mehndi stage with marigold garlands"
     width="1200" height="800" loading="lazy" decoding="async" class="w-full h-auto rounded-2xl">
```

Keep photos under ~300 KB (export at 1600 px wide, JPG/WebP quality ~75). For WhatsApp/social
previews, add a 1200×630 `assets/images/og-preview.jpg` and uncomment the `og:image` block in the
`<head>` with your full `https://` URL.

## Deploy

Cloudflare Pages → Create → Pages → Connect to Git → pick this repo.
Framework preset: **None** · Build command: *(empty)* · Build output directory: **/** · Branch: **main**.
Every `git push` to `main` deploys to production; pushes to other branches get preview URLs.

## Known limitations

- RSVPs are stored in page memory only (demo). Nothing reaches the hosts. Real RSVP collection
  needs a backend, e.g. a Cloudflare Pages Function writing to D1, or a form service.
- The "Data & Client Editor" and household simulator are visible to anyone with the link.
  Remove or gate them before using this for a real couple's guests.
- Tailwind is loaded from the Play CDN (`cdn.tailwindcss.com`), which Tailwind marks as not for
  production. For a real launch, compile Tailwind with its CLI to a static CSS file.
