# Ayesha & Hamza — Wedding Invitation Suite

A single-page static site (`public/index.html`) deployed to Cloudflare (Workers static assets) from GitHub.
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

## Three ways the page opens

| Address | What you see |
|---|---|
| `https://…workers.dev/#h=A` | **Guest**: that family's invitation only (their events, seats, RSVP). No toolbar, no editor. The builder is removed from the page. Always uses the published data. |
| `https://…workers.dev/#admin` | **Host editor**: toolbar with *Edit Invitation* / *Guest Preview* / *Preview as*, the 6-step guide and the editor tabs. Uses this browser's saved draft. `#host` and `#edit` also work; `#admin&h=A` opens the preview on family A. |
| `https://…workers.dev/` (or an unknown code) | A short welcome card asking the guest to open their personal WhatsApp link, with an "Ask … for my link" WhatsApp button. Events, seats and the RSVP form are hidden. |

Give buyers the `#admin` address (the editor shows it with a **Copy** button so they can bookmark it).

All links (personal guest links, WhatsApp messages, calendar files, the editor address) are built from the address the
page is opened at, with tracking bits like `?fbclid=…` and a trailing `index.html` removed, so nobody types URLs.
If the file is opened from a computer (`file://`) instead of the website, the editor shows a red warning, because links made there won't work for guests.
Mistyped paths (e.g. `/invite`) show the welcome page instead of a 404 (`not_found_handling` in `wrangler.jsonc`),
and the site asks search engines not to index it (`X-Robots-Tag` in `_headers` plus a robots meta tag).

## Editing content (no code needed)

1. Open the site's address with `#admin` at the end.
2. Use the tabs: *Couple & RSVP*, *Events*, *Guest List & RSVPs*, *Send on WhatsApp*, *Printable Cards*, *Save & Publish*.
   Edits save automatically **in that browser only** (localStorage draft).
3. *Save & Publish* → **Download my website file** gives an `index.html` with the changes written into the
   `<script type="application/json" id="wedding-data">` block (and updated link-preview titles).
4. Replace `public/index.html` with it (GitHub: open `public` → *Add file → Upload files* → *Commit changes*).
   Cloudflare redeploys in a minute or two. When the editor's draft matches the published file, it is cleared automatically.

*Save & Publish* also has **Download backup file** / **Open a backup file** (JSON) for moving to another device.

## RSVPs (no backend)

1. The guest picks an answer per event and an optional note, then taps **Review my RSVP**.
2. A summary appears with **Send RSVP via WhatsApp** (a `wa.me` link to `couple.rsvpWhatsApp`, or WhatsApp's chat picker
   when no number is set), **Copy my RSVP** and **Change my answers**. Answers are also kept on the guest's phone
   (`localStorage` key `wedding-rsvp-v1-<CODE>`), so reopening the link shows what they sent.
3. The message ends with a machine-readable line, e.g. `[RSVP A | 1:4 2:2 4:y]` (event id : people coming, `y`/`n` for online-only families).
4. The host pastes the message into *Guest List & RSVPs → Paste an RSVP from WhatsApp*. Answers (capped at the family's seats)
   and the `Note:` line update that family. Then **Copy summary** or **Download headcount for caterer (CSV)**.

Hosts can also set replies by hand per event in each family's card.

### Data format (if editing by hand)

All data is the JSON block at the top of `<body>`. It is cleaned on every load (published file, draft and backups):
unknown fields are dropped, text is length-limited, time zones and colours are checked, bad links are removed.

- **couple**: names (EN + Urdu), parents, `locationLine`, `rsvpWhatsApp` (any format; converted to E.164) and `rsvpContactName`.
- **events**: `start` / `end` are exact instants as ISO 8601 with an offset, e.g. `"2027-11-13T19:00:00-05:00"`;
  `zone` is the venue's IANA time zone (e.g. `America/Chicago`); `city` is shown next to the time.
  `venue`, `address` (optional), `privateAddress` (true = no address stored or shown; guests are told it comes on WhatsApp),
  `dressCode`, `livestreamUrl` (http/https only), `notes`, `rsvpDeadline` (`YYYY-MM-DD`), `accent`.
- **households**: the key (`"A"`, or a random code like `"K7QX2"` for families added in the editor) is the code in
  the personal link. `seats` = people per event; `seatsByEvent` = exceptions, e.g. `{ "2": 2 }`.
  `rsvps` maps event id → number coming (0 = can't come), or `true`/`false` for online-only (`isLivestream`) families.
  `timeZone` (optional) adds a second time line, e.g. `Asia/Karachi`. `phone` can be typed any way; it's converted to E.164.

Guests always see the venue time ("All times are local to each venue"), plus a green line with their phone's own time
and the family's `timeZone` when those differ.

## Printing cards

Editor → *Printable Cards* → pick an event → **Print / Save as PDF**. The output page is 5.75 × 7.75 in:
a 5 × 7 in card with 0.125 in bleed and crop marks in the margin. Nothing technical is printed on the card itself,
and private-home addresses are never printed (venue name and city only). Use Chrome/Edge, Margins: None, Scale: 100%.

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

- Push to `main` → deploys the live site (Deploy command: `npx wrangler deploy`).
- Push to any other branch → a preview build (`npx wrangler preview`); the preview link appears at the end of
  the build log in Cloudflare and on the commit's check on GitHub.

## Known limitations

- **RSVPs travel by WhatsApp.** The guest must press *send* in WhatsApp; the host copies replies into the editor.
  Automatic collection would need a backend (e.g. a Worker + D1) or a form service.
- `#admin` is a convenience, not a password. It holds no secrets beyond what is already in the page's data
  (the whole guest list, incl. phone numbers, is in the published HTML), but anyone who knows the address can open the editor
  view and their own browser draft. Don't put anything in the data you wouldn't want a guest to see.
- Personal-link codes are short and guessable for the sample families (`A`–`E`); new families get random 5-character codes.
- Tailwind is loaded from the Play CDN (`cdn.tailwindcss.com`), which Tailwind marks as not for production.
