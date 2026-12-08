# Design and Etsy-market review: SD Creative Hub wedding invitation bundle

Written 2026-12-08. Read-only review: nothing in the site was changed.
How I judged it: I read `invite.html`, `guest.css` and the cards/studio code, and I looked at every screenshot in ETSY-ASSETS. I did NOT open the live demo, so everything about motion (envelope, fades) is judged from the code, not from watching it.
Labels used below: **[Verified in code]**, **[Seen in screenshot]**, **[Search result]** (what a web search snippet said, not something I could confirm on Etsy itself), **[My inference]**.

---

## 1. Verdict in 5 lines

1. The product is a **good, cohesive, premium-looking "dark romantic floral" invitation** with a real functional edge: group links where each group sees only its own events, a reply dashboard, WhatsApp send, print-ready cards. The Canva-site competitors cannot do that.
2. Biggest strengths: the painted burgundy/olive/blush art is lovely and consistent across website, envelope, invitation and Save the Date; the paper-card and polaroid styling is tasteful; the countdown band and RSVP card are clean.
3. Biggest gaps: **(a)** the WhatsApp link preview is probably blank or generic (no preview tags found), which hurts a WhatsApp-first product; **(b)** the RSVP form has real usability flaws (everything pre-ticked "Accepts", unreadable "RSVP" script, small tap targets); **(c)** the default group names ("Distant Relatives") are shown to guests; **(d)** no QR code on the printed card, no travel/FAQ/registry/story blocks, and nothing for Urdu/Arabic or non-Western weddings.
4. Against the Etsy market: you are strong in "dark moody floral + click-to-open + matching suite", but **not served at all** are the biggest-looking listing groups I found (sage/ivory minimal, warm neutral/espresso) and the South Asian/Muslim multi-event niche, which suits your engine better than anything else.
5. Honest note: "burgundy roses on cream" is a crowded look. Your look will not win on art alone. It will win on **function** (groups, replies, no Canva), so the images and listing must show that, and a few polish fixes will make the site feel finished instead of "AI-pretty".

---

## 2. Screen-by-screen critique of OUR product

### 2.1 Envelope intro (`C_envelope-opening.png`, `#intro` in guest.css)
What works: olive envelope with burgundy wax-style monogram seal and two floral clusters is distinctive and on-brand. "Introducing Anna & Chris" in script is a nice touch. [Seen in screenshot]

What is weak:
- **Empty first screen.** Roughly the top third and bottom third of the phone are blank cream. This is the very fault you criticise in the competitor. The envelope sits low and small. [Seen in screenshot]
- **The opening reveals nothing.** The code flips the flap with a flat `scaleY(-1)`, slides a plain card up, and fades the whole screen away. There is no envelope liner (inside lining), no depth, no 3D. The flap simply vanishes (`opacity:0`) instead of opening. It reads as "a fade", not "an envelope". [Verified in code, lines 29-37]
- "Click to open…" should say **"Tap to open"** on phones. The pulse animation is the only hint, and the intro cannot be skipped during the 1.9 second animation. [Verified]
- The envelope is a flat gradient rectangle with a hard drop shadow. It looks like a vector illustration next to the painted flowers, a style mismatch. No paper texture, no edge highlight. [Seen]
- Accessibility: `#intro` is a div with `role=button` (good), but there is no `prefers-reduced-motion` handling for the open animation. Only `.g-rv` and `.i-note` are covered. [Verified, line 132]

### 2.2 Hero: names and date (`D_hero-names-date.png`)
Works: the tilted olive name card + cream date card + burgundy "Details" circle + polaroid collage feels crafted. Script names are legible at this size. [Seen]

Weak:
- **The first event drives everything.** `main = evs[0]` and the countdown also targets `evs[0]`. In the demo, the hero date, time and venue show the **Welcome Dinner** (Friday 7 PM, Olive Courtyard), while the wedding is Saturday. The headline date of most weddings is the ceremony, not the first event. There is no "main event" setting. [Verified in code, lines 39, 62, 104]
- **The couple's photo is below the fold.** On a normal phone the first screen shows florals, the small caption, a group pill, and the two cards. The emotional element (their faces) only starts about 500px down. Top padding is large (128px on mobile). [Seen + guest.css line 155]
- **The group pill** ("FAMILY & CLOSE FRIENDS") prints the internal group name to guests. The studio's default groups are "Family & Close Friends", "Friends", "Colleagues", "Distant Relatives". A buyer who does not rename them sends "DISTANT RELATIVES" to those relatives. Only a blank name is blocked. **This is a real embarrassment risk and a cheap fix.** [Verified: `functions/api/[[path]].js` line 29, `index.html` line 124, `invite.html` line 58]
- "Click for the Details" should be "Tap for the Details". The circle also overlaps the cream card's bottom corner and the photo top, which looks slightly accidental. [Seen]
- Small text: "PLEASE JOIN US FOR THE WEDDING OF" is 10.5px, the time and venue lines are 10px. Too small for older relatives who will open this on WhatsApp. [Verified, lines 54, 62]
- Date format is hard-coded British (`en-GB`). The footer prints "11 . 06 . 2027", which a US reader reads as 6 November. [Verified]

### 2.3 Countdown (`E_countdown.png`)
Works: the deep maroon band gives good rhythm and contrast; lining digits (the CormNum trick) is a smart detail; "See you soon" in pink script is elegant. [Seen]
Weak: it ticks seconds with no animation, so it is visually flat. It uses the guest's device time zone, so a guest abroad sees the wrong hours and the calendar file is also shifted (`new Date(date+'T'+time)`). The label text is 8.5-10.5px. Nothing says what it counts down to. [Verified]

### 2.4 Welcome message
Italic Cormorant at 1.3-1.7rem in grey-brown. Pleasant, but it sits alone in a very large empty gap before "Order of the Day", and it is the same weight as everything else. Fine, but unmemorable. [Seen]

### 2.5 Order of the Day (events) (`F_events-order-of-the-day.png`)
Works: the date medallion, script event names, venue, dress code, Directions and Add to Calendar buttons are clear, practical and attractive. This is one of your best screens. [Seen]
Weak:
- On mobile every event is a tall, identical centred card. With 4 events, it is about 4 screens of scrolling. No timeline feel, no "Day at a Glance" overview, no per-day grouping.
- The date medallions repeat "11 JUN" even though the heading line says "Friday". Two events on the same day get two identical medallions.
- Buttons are 42px tall, under the usual 44px touch-target guideline. The label "ADD TO CALENDAR" downloads an `.ics` file. On many phones that is clumsy. [Verified]
- Dress code is a line of italic text. The competitor uses colour dots, so there is room to do better.
- The green olive grey `#6B7650` for the small caps time label on the cream page gives a contrast ratio of about **4.2:1**, below the 4.5:1 normal-text target (I calculated this). It affects the small labels sitting on the page background ("THE CELEBRATIONS", "OUR MOMENTS", "TOGETHER WITH THEIR FAMILIES"), which are slightly too faint at 11px. The time line inside the event card sits on the whiter paper colour and passes at about 4.6:1. [My calculation from code values]

### 2.5b Divider art
The garland divider is lovely but used 3-4 times with no variation. Repetition makes it feel templated by the third scroll.

### 2.6 Photo wall "Our Story" (`G_photo-wall.png`)
Works: polaroids with soft shadow and tilt are charming and the photos are never cropped (good). [Seen]
Weak:
- **The wide white strip at the bottom of each polaroid is empty.** Real polaroids have a handwritten caption. Here it looks unfinished. No caption field exists in the studio. [Verified]
- Uniform 2-column grid with one orphan photo centred at the end: tidy but static. The "scrapbook" feeling the competitor sells (overlap, tape, florals tucked behind) is missing.
- Lightbox opens one photo at a time, no swipe to next photo. [Verified, line 108]
- Photos have `alt=""`, so they are invisible to screen readers. [Verified]
- The title "Our Story" promises a story, but there is no text, only photos.

### 2.7 RSVP (`H1/H2`)
Works: the card with the wax seal tab is nice. The big burgundy "Send my reply" button is clear. Inputs are 48px tall with 1.05rem text, a good size, much better than the competitor's tiny form. [Seen + verified]
Weak, in order of seriousness:
1. **Every event is pre-set to "Accepts".** A guest who types a name and presses Send has accepted everything, including events they never thought about. That pollutes the host's reply list with accidental yeses. [Verified, line 91]
2. **"RSVP" is set in Pinyon Script at huge size and reads like "RIVP".** The three-line heading "Kindly / RSVP / Here" uses about 300px of the screen before the first field. [Seen]
3. The Accepts/Declines choice is built from `<span>` elements with click handlers. It cannot be used with a keyboard or screen reader, has no radio roles, and the pills are about 30px tall on a phone. The labels have no `for=` link to their inputs. [Verified, lines 90-91, 109]
4. Wording is cold: "Accepts / Declines". "Joyfully accept / Regretfully decline" or "Yes, I'll be there / Sorry, can't make it" is warmer and clearer.
5. One party-size dropdown (max 10) covers all events. No names of additional guests, no meal or transport options, no reply-by date. [Verified]
6. The "Dietary needs or a warm note" label is long and in letter-spaced caps, hard to read at 10.5px.
7. The success state is plain: a seal with a tick and a sentence. A nice moment is missed (and a chance to offer "add to calendar").

### 2.8 Footer
Maroon with the painted floral footer overlapping the top. Looks rich. The date "11 . 06 . 2027" is the ambiguous format noted above. There is no "back to top", no share button, no "made with" credit (fine). [Seen]

### 2.9 Typography, colour, spacing, motion, accessibility (whole guest site)
- **Three fonts, not two.** Pinyon Script, Cormorant Garamond and **Plus Jakarta Sans** (every label, button and the countdown captions). The owner's brief says two fonts; and the competitor weakness you noted was "clashing fonts". Jakarta is a clean sans so it does not clash badly, but it is the most "web app" part of the look. [Verified: invite.html line 9, guest.css line 6]
- Many labels are 9.5-10.5px, letter-spaced caps. On a phone in sunlight, that is hard to read. Minimum should be 12px.
- Colour palette is strong: burgundy `#6B1F2A`, maroon `#3F0F19`, olive `#6B7650`, cream `#F4EEE3`. The only colour issue is olive text on cream (4.2:1).
- Motion: `.g-rv` fade-up on scroll (0.9s) is nice and restrained. Everything else is static. Reduced-motion covers only part.
- No Urdu/Arabic/RTL support: Pinyon Script has no Arabic glyphs, and `text-transform:uppercase` plus wide `letter-spacing` breaks joined scripts. [My inference from code]
- **WhatsApp link preview:** I searched `public/` and `functions/` for Open Graph tags (`og:title`, `og:image`) and found none. The page title is a fixed "You're invited" until JavaScript runs, and WhatsApp does not run JavaScript. So a shared link most likely shows a plain "You're invited" with no picture. For a product whose whole delivery is "send on WhatsApp", this is the single biggest missed trick. [Verified: no tags found. The effect on WhatsApp is my inference, please test by sending a link to yourself]

### 2.10 Studio (buyer editor) (`I0`-`I4`)
Works: calm, clear, 4 steps, "Saved automatically", big readable fields, group cards with ticked-event chips, green **Send on WhatsApp** buttons, reply list with Yes/No chips and the "8 guests attending, 1 declined" summary. This reply dashboard is a real selling point. [Seen]
Weak:
- It does not look like the wedding product. It is charcoal pills, Plus Jakarta Sans, gold edge lines and a **monospace** "Link ready" strip. The guest site is burgundy and olive with script. First impression after purchase = "a generic form". [Seen]
- Says "Fill in 4 simple steps" but the page has 6 numbered sections (5 = printable card, 6 = Save the Date). [Verified, index.html lines 40-88]
- The photo help text is stale and wordy: it says "photos 2 and 3 are the arched portraits", but the guest site uses a cover polaroid and a polaroid wall, no arches. [Verified, index.html line 60]
- There is no "main event" option, no per-photo caption, no theme/colour choice, no time zone, no reply-by date.
- Placeholder names "Ayesha" and "Omar" in the name fields suggest you already think about Muslim couples. The design does not yet follow through. [Verified, line 47-48]

### 2.11 Cards (`A_Invitation-card`, `B_Save-the-Date`)
Works: cohesive with the website; gold double border, burgundy roses, script names. Print-ready with 0.125 in bleed and TrimBox in the PDF, and a **card per group** chooser. [Verified, index.html lines 80-88, 325, 447]
Weak:
- **No QR code.** The invitation says "Kindly reply via your personal invitation" but offers no way to get there. Sources I found say QR codes on printed stationery are becoming standard (see section 3). [Verified: no QR code in the studio code]
- The same two bouquets are mirrored into all four corners of the invitation. Rich, but repetitive and the corner flowers crowd the border line.
- Event lines are small grey italic on cream, which is low contrast once printed. The "&" is a small gold flourish that nearly disappears.
- **The Save the Date prints the Welcome Dinner as "the date".** It shows "FRIDAY 11 JUNE 2027, The Olive Courtyard", which is the first event, not the wedding. The first-event rule therefore hits a printed card too, not just the hero and countdown. The new-site defaults in `functions/api/[[path]].js` also put "Welcome Dinner" first, so every buyer who does not reorder their events gets this. [Verified in screenshot and code]
- On the Save the Date, the names are near-black green but on the invitation they are burgundy: an inconsistency. The polaroid sits half on the floral cluster, a little crowded. The "FRIDAY" caps line is tiny against the 11 JUNE 2027 line.
- All demo photos are AI-generated couples. The listing already discloses this.

---

## 3. Etsy market research

**How strong is this evidence?** Etsy blocks automated reading, so I used web search. I could see listing titles and shop pages through search snippets but not real search volume, rankings or sales per listing. "Demand signal" below therefore means: how many sellers and how much sales history I saw (shop-level sales counts), plus trend articles. It is not hard volume data. Where a point comes from a trend article, I say so.

What I could confirm [Search results]:
- Many Etsy wedding-website listings are **Canva-based** ("free Canva account", "Publish Website"). A few shops show large sales counts, e.g. BrideToBeDesignCo about 25,000 sales (since 2022) and CreativethingStudio about 7,700 (Corjl/Canva). Prices of similar templates were about $6-40.
- Typical feature lists: built-in RSVP, countdown, timeline of events, registry link, sometimes background music and a "private dashboard" for replies (LittleTemplateGift advertises a scroll-animated site with RSVP collection dashboard).
- Palettes that repeat in listing titles: **sage green and ivory, espresso brown and ivory, pink and green floral**.
- A listing titled "Invitation Website, Personal Guest Links, Animated Nikkah Evite Video, 150 Guests, Muslim Wedding" at about $45 offers a private link per guest ("Dear [name]", name pre-filled in the reply), for nikah, walima, engagement, henna night. Many Nikkah/Walima animated evite templates sit at $10-30. Another shop (MarigoldEventsStudio) serves Nikkah/Sangeet/Mehndi designs. I did not find a clear Indian or Arabic best-seller, so I cannot rank that niche.
- Click-to-open envelope sites exist mostly as Framer templates (Blossom Love, Together Vows, Wisteria), not obviously as Etsy best-sellers.
- Trend articles (vendor blogs, so treat as marketing): print is coming back and invitations are becoming **hybrid**: a printed suite with a **QR code to the wedding website and online RSVP** (Paperlust, Paper Culture, StationeryHQ). One article cites a WeddingWire figure that 72% of couples put QR codes on stationery, which I could not verify at source. The Knot's report highlights personal stationery suites, handwritten fonts, coquette motifs. Moody jewel tones with antique gold are mentioned for 2026; another source says floral trends are getting **lighter and more understated**, which cuts against heavy dark florals. Pinterest's 2026 wedding report: "maximum romance, modern individuality", nostalgic/analogue touches; it has no invitation chapter that I could see.

### Category table (score = how well WE match today, /5)

| Category | Demand signal | Who serves it | What buyers expect | Our score |
|---|---|---|---|---|
| Click-to-open envelope website | Medium-high [my inference; many Framer templates, some Etsy shops advertise animated/click-to-open] | Framer sellers, a few Etsy shops | Envelope opens to a reveal, then a scroll site with RSVP | **3/5** (we have it, but the opening is flat) |
| Scrapbook / collage / polaroid | Competitor evidence (yours); I did not find a search to confirm volume | Canva-site sellers such as Rosie Creative Studio | Overlapping paper, tape, captions, tappable objects | **2.5/5** (polaroids yes, overlap and captions no) |
| Minimalist modern / sage-ivory | **Highest listing presence** I saw (sage-ivory, espresso-ivory titles) | Many small Canva shops | Clean type, one accent, few flowers, fast | **1/5** (not served) |
| Boho / warm neutral / earth (Mocha Mousse, terracotta) | Medium [Pantone Mocha Mousse mention, espresso listings; inference for terracotta] | Canva shops | Dried-grass, warm neutrals, arch shapes | **1.5/5** |
| Dark moody floral / jewel tones | Medium: a 2026 stationery preview calls out jewel tones with antique gold; but another source says florals are getting lighter | Many boutique designers | Burgundy, plum, gold foil feel, painterly florals | **4.5/5** (this is our home turf) |
| Classic / formal elegant | Steady, evergreen [inference] | Everyone | Script names, ivory, gold line, formality | **3.5/5** |
| South Asian / Muslim multi-event (Nikah, Mehndi, Walima, Sangeet) | **Clear**: dedicated listings at $10-45, dedicated platforms, per-event RSVP talk | Specialist shops, Framer, platforms | Several events, different guest lists per event, gold/emerald/maroon, Urdu/Arabic text, per-guest greeting | Function **4/5**, design **2/5** (Western florals, no RTL) |
| WhatsApp-first sharing | High for these markets [search: shops say "send via WhatsApp"] | Almost all digital invitation shops mention it | One link that previews nicely in chat | **3/5** (WhatsApp button exists; link preview missing) |
| QR + online RSVP on matching printed suite | Rising, per trend blogs (secondhand stat) | Stationery shops | QR on the card, RSVP online | **2.5/5** (matching suite yes, QR no) |
| Per-guest personal links ("Dear Sana") | Present in the $45 listing I found | Few shops | Name greeting, pre-filled reply | **2/5** (we have per-group links, not per-guest) |
| Animated video evite | Many Nikkah/Walima listings sell video evites | Many shops | A 20-40s video to send | **0/5** (different product, not a gap to chase now) |

---

## 4. Gap analysis

### Where we are AHEAD (verified in our code)
- **Group links with different events per group**, including a card per group (`cardGroup`). Most Canva-site competitors have one page for everyone. [Verified]
- **Reply dashboard** in the studio with attending/declined counts, notes and a CSV download. [Verified, index.html line 299]
- **No Canva, no account**; auto-save; resume by passcode or link. [Verified]
- **Print-ready PDF with bleed and TrimBox**, PNG with/without bleed. [Verified]
- Add to calendar and Directions buttons; RSVP inputs are big and readable. Replies land in the host's dashboard, per event, with counts and a CSV export. (Each guest still types their own name and submits their own reply, the same pattern as the competitor, so do not claim an advantage there.) [Verified]
- Site is `noindex`, so it is kept out of search engines (anyone with a link can still open it). [Verified]

### Where we LAG
| Feature buyers expect | Status |
|---|---|
| Good WhatsApp link preview (names, picture) | Missing [verified no tags] |
| Travel and stay / hotels, FAQ, registry link, love-story text | Missing [verified: invite.html has none] |
| Dress-code colour palette | Text only |
| Per-guest names ("Dear ...") | Missing (group level only) |
| RSVP: reply-by date, extra guest names, meal/transport choice | Missing |
| Background music | Missing (and has licensing risk, see plan) |
| Multi-language / RTL (Urdu, Arabic) | Missing |
| QR on printed card | Missing |
| Sub-pages / tappable objects (competitor pattern) | Single scroll page; only the circle button and polaroids are tappable |
| Theme/colourway choice | Single theme; there is no theme field in the data |
| Main event star, time zone, date format control | Missing |

### Versus the competitor (your analysis, my read)
- We beat them on: first screen (we have names, florals and photo; they have an empty screen), readable form, one font family look, no Canva disclaimers, and the host dashboard with per-event counts and CSV.
- They beat us on: richness (travel, FAQ, love story, dress palette), "every object is a button" playfulness, scrapbook overlap, envelope liner reveal.
- Our own envelope screen is also half empty, so we should not claim the "empty first screen" criticism for ourselves.

---

## 5. Prioritised improvement plan

All items keep the current theme (burgundy / olive / cream, Pinyon + Cormorant). Nothing here switches the theme or redoes the site.

### Quick wins (this week)

| # | Change | Impact | Effort | Exactly what to change | Helps search/category |
|---|---|---|---|---|---|
| Q1 | **WhatsApp link preview** | H | S-M | Add Open Graph tags: `og:title` "Anna & Chris are getting married", `og:description` "You're invited, tap to open", `og:image`. Simple version: one fixed envelope image for all sites (S). Better: the server fills names and the cover photo per site when the page is requested (M, needs a small server change). Test by sending a link to yourself. Decide if you are happy for the cover photo to appear in previews. | WhatsApp-first, online invitation |
| Q2 | **Default group names** | H | S | Replace "Distant Relatives / Colleagues" defaults with neutral ones ("Family", "Friends", "Group 3", "Group 4"). Add a note "Guests see this name at the top of their invitation". Add a studio tick "Show group name to guests" (default OFF). | Trust, fewer bad reviews |
| Q3 | **RSVP honesty** | H | S | Start every event with NO choice selected; require one. Use real buttons or radio inputs with `aria` roles, 44px tall. Wording "Joyfully accept" / "Regretfully decline". Link labels with `for=`. | RSVP tracking, trackable rsvp |
| Q4 | **Fix the "RSVP" heading** | M | S | Replace the three-line script stack with: small script "Kindly reply" (2rem) above **"RSVP"** in Cormorant Garamond 600, 2.2rem, `letter-spacing:.3em`, burgundy. Saves about 150px of scroll. | Conversion |
| Q5 | **Wording and size pass** | M | S | "Click" becomes "Tap" (envelope and Details circle). Minimum text 12px for labels. Olive text on cream becomes `#5B6642` (contrast 5.3:1). Date format "11 June 2027" in the footer. | Accessibility, older guests |
| Q6 | **Hero lift** | M | S | Mobile: reduce hero top padding from 128px to about 88px and shrink the cover polaroid margin, so the top of the photo peeks above the fold. | First-impression conversion |
| Q7 | **Accessibility basics** | M | S | `alt` on photos ("Photo of the couple"), `:focus-visible` outline `2px #6B1F2A`, honour `prefers-reduced-motion` for the envelope (skip straight to open), button min-height 44px. | Quality, trust |
| Q8 | **Card colour consistency** | L | S | Save the Date: names in burgundy `#6B1F2A`, like the invitation. Darken address text on the invitation card from grey to `#4A3F42`. | Matching stationery suites |
| Q9 | **Studio polish** | L | S | Fix "4 steps" vs 6 sections; fix stale arched-portraits text; replace monospace "Link ready" with the main font; tint step circles burgundy instead of charcoal. | Buyer satisfaction |
| Q10 | **"Main event" star** | H | S | In the studio, let the buyer star one event as the main event. It drives the hero date and venue, the countdown, and the Save the Date card (default stays the first event). Fixes the Welcome-Dinner-as-wedding-date problem on the website and on the printed card. | Trust, matching suite |

### Medium (2-6 weeks)

| # | Change | Impact | Effort | Exactly what to change | Helps |
|---|---|---|---|---|---|
| M1 | **Envelope that really opens** | H | M | Add a pocket and an inner liner: liner colour `#EADBD3` with `spray.png` at 10-14% opacity (our own art). Flap uses `perspective:900px; transform:rotateX(0 to -178deg)` over 900ms `cubic-bezier(.2,.7,.2,1)`, with a darker underside `#4F5A38`. Seal splits and falls, 250ms. Card slides up 60%, scales to 1.04, then the page fades. Total 1.5s, tap-anywhere skip. Vertically centre the envelope group (move names above, move "Tap to open" with a small hand/arrow). | Click-to-open envelope |
| M2 | **Time zone (the main-event star is now Q10)** | M | M | Add a time zone dropdown in the studio, and make the countdown and .ics use it. Countdown label: "Until the Wedding Ceremony". | Destination weddings |
| M3 | **Scrapbook upgrade of the photo wall** | M | M | Add tape (CSS pseudo-element 70x22px, `rgba(232,220,200,.75)`, rotate -4deg) on alternate polaroids; stagger vertical offsets (-8px/+16px); caption field per photo (Cormorant italic 15px, `#665A5C`) in the white strip; lightbox with swipe and counter. Reuse `spray.png` tucked behind one polaroid per row. Do not copy competitor artwork. | Scrapbook/collage |
| M3b | **Optional info blocks** | H | M | Show only if filled: "Getting there and where to stay" (text + map link), "Good to know" (FAQ, up to 5 Q&As), "Registry" link button, "Our story" paragraph under the photos. Hidden when empty, so the current site is unchanged. | Competitor parity, multi-day weddings |
| M4 | **Dress-code dots** | L | S-M | Optional palette of up to 5 colour dots (24px circles, 1px border `rgba(0,0,0,.12)`) under the dress-code line. | Boho, classic |
| M5 | **QR code on the printed invitation** | H | M | In the studio, draw a QR to the chosen group's link on the card canvas (bottom, 190px at 300dpi, "SCAN TO RSVP" in Cormorant caps). Optional tick. Because the card is chosen per group, each group gets its own QR. After shipping, re-take the listing image of the card. | QR RSVP, matching suite |
| M6 | **RSVP v2** | M | M | Reply-by date (optional) shown above the form; "who is coming" name fields up to party size; optional transport / meal checkboxes that the host can switch on; success screen with an "Add to calendar" button and a short thank-you. | RSVP tracking |
| M7 | **Per-guest greeting** | M | M-L | Allow an optional guest name on a link ("Dear Sana") by adding `?to=Sana` to a group link, and let the studio build the share message per name. No guest list required. Keeps per-group privacy. | Personal links |
| M8 | **Event timeline view** | M | M | On top of the Order of the Day, a compact "Day at a glance" strip (time, name, icon) before the large cards; merge date medallions per day. | Competitor parity |

### Bigger bets (clearly separate from the current product)

| # | Change | Impact | Effort | Notes |
|---|---|---|---|---|
| B1 | **Theme variants engine** | H | L | Add a `theme` field and a theme stylesheet per colourway, plus an art set (4 images in `/art` and 4 in `/art/print`). Today `guest.css` already centralises colours in CSS variables on `body.guest`, but the art is fixed PNGs and some words are hard-coded in `invite.html`. [Verified] |
| B2 | **Bolder option (clearly optional): "Scrapbook mode"** | M-H | L | An alternative long-scroll layout with overlapping cut-out cards, details opening in bottom sheets (so no sub-pages), hanging florals at card edges drawn from our own art, and every object tappable. This answers the competitor's "every object is a button" idea in our own look. Ship only as a separate listing, not as a replacement. |
| B3 | **Urdu/Arabic/RTL support** | H (for South Asian/Muslim niche) | L | Fonts with Arabic glyphs (Noto Naskh Arabic / Noto Nastaliq Urdu), remove `text-transform` and `letter-spacing` for those languages, mirrored layout. |
| B4 | **Per-guest links and a guest list** | M | L | Real names, plus-ones, reminders. Big jump in scope. |
| B5 | **Optional music** | L-M | M | Autoplay is blocked on phones, copyrighted music is a legal risk. Only allow a short track the buyer supplies or royalty-free pieces you license. Skip for now. |

### Design details a developer can build now
- **Type:** Pinyon Script only for names and event titles (2-3 words, 2rem or bigger). Never for "RSVP" or small text. Cormorant Garamond for everything else, weight 500-600 for small caps. Consider dropping Plus Jakarta Sans from the guest site: labels in Cormorant 600 caps at 12px with `.18em` spacing keep the look and give a true two-font design.
- **Colours:** keep burgundy `#6B1F2A`, maroon `#3F0F19`, cream `#F4EEE3`, paper `#FCFAF5`. Add `--olive-text:#5B6642` for small text. Optional antique gold accent `#B08D57` for hairlines and the "&" on cards (cards already use gold).
- **Spacing:** page sections 64px mobile / 96px desktop (currently large gaps of 120px+ around the welcome message); event cards 16px apart.
- **Motion:** fade-up 0.9s exists. Add a count-up tick on the countdown (digits slide 8px, 200ms) and a gentle 3-degree hover tilt on polaroids on desktop. Everything switched off under reduced-motion.
- **Tap targets:** 44px minimum height for buttons and the Yes/No choice.

---

## 6. "Match the demanding categories" strategy (later, same engine)

Yes: reuse the engine for **separate listings**, never by changing the current product. The engine's strongest feature (groups see different events) is worth most where weddings have many events. Each variant needs: a theme stylesheet (colours, fonts), a new art set (garland, corner, spray, footer, plus print versions), a new envelope colour/liner, card layouts, and its own 19 listing images. [Verified fit: guest.css uses variables, art is isolated in `/art`; no theme field exists yet]

Tested against: demand evidence, fit with the group-events engine, art reuse.

1. **Nikah / Mehndi / Walima (South Asian and Muslim multi-event) edition.** Demand: clear from dedicated listings and platforms [search]. Fit: excellent (Mehndi for close family, Nikah for all, Walima for all). Art reuse: low, needs new art (emerald or deep maroon + antique gold, geometric/floral motifs without faces), RTL/Urdu support (B3), "Dear ..." greeting (M7). Biggest upside but the most work. You already hint at it with the Ayesha/Omar placeholders.
2. **Sage and ivory minimal / "soft botanical".** Demand: the most repeated palette in listing titles I saw. Fit: good. Art reuse: highest (eucalyptus line from your existing garland, soft ivory, one serif + light sans, plain envelope). Cheapest first variant and a clean contrast to the dark one.
3. **Warm neutral "espresso and ivory" (boho earth).** Demand: espresso-ivory listing titles and Pantone Mocha Mousse mention [search]. Fit: good. Art reuse: medium (dried grasses, pampas, terracotta accents). Sits between 1 and 2 in cost.

I would build **2 first (cheapest, proves the engine)**, then **1 (biggest niche)**, then 3. Dark moody jewel is what you already sell, so no new variant is needed there.

---

## 7. Listing-image and video implications (consistent with Etsy's Oct 2026 AI rules)

Rules to respect (from your START_HERE): at least one unaltered real photo of the item, AI-assisted images must show what the buyer actually gets, disclose AI use. I could not read the Etsy policy pages myself, so confirm in your seller account.

What the images should emphasise (from the market and from your real strengths):
1. **Image 1 (thumbnail):** the real phone showing the hero with names and date, plus the burgundy floral. Make the headline about function: "Wedding invitation website + printable card + Save the Date".
2. **"Different events for different guests"** (4 groups, 4 links) as the second or third image: this is what competitors cannot do. Use the real I4 crop. Note: it currently shows "Colleagues" and "Distant Relatives". Better to retake it after Q2 with neutral group names, or crop to avoid them.
3. **"Send on WhatsApp in one tap"** and **"See every reply"** (real studio crops).
4. **Envelope opening**: a real screen recording is more truthful than a still. Use the real recording in the video, not an invented animation.
5. **Matching suite**: card + Save the Date + phone. Do not show a QR code, a "Dear" greeting, travel/FAQ blocks, music, Urdu text or any variant until they ship. After shipping, re-take those images. Don't depict features that do not exist yet.
6. **Real photo (image 17):** printed proof on a real table with a real phone showing your real site. No filters, no AI background.
7. **AI disclosure:** keep the description paragraph and add a tiny line on image 3 or 19: "Demo couple photos are AI-generated samples". The demo photos on every screenshot are AI couples.
8. The AI-drawn "scene" with a blank screen where you paste real screenshots is allowed by your plan, but it is the area where Etsy says it will expand removals. Keep the real file clearly dominant and avoid any AI hand/finger gestures that imply an unreal use. Safest: fewer scenes, more straight real screenshots.

Video (Etsy allows a short listing video; I believe 5-15 seconds, but I could not verify this, please check): one unedited screen recording on a real phone: tap envelope, it opens, scroll to events, tap RSVP, then cut to the studio's group links and reply list. Add burgundy text overlays in Pinyon + Cormorant. No music claims.

---

## 8. Risks and things I could not verify

- **Etsy itself:** blocked. No real search volume, rankings, conversion or sales per listing. All market claims come from search snippets, shop sales counts, and vendor trend blogs (marketing sources). The 72% QR statistic is secondhand. Pinterest invitation-specific data was not found.
- **Motion and live behaviour:** I did not open the live demo. Envelope timing, scroll fades, and phone layout are judged from CSS/JS and the screenshots. Please check the envelope on a real phone.
- **WhatsApp preview:** no Open Graph tags found in the files I searched. How WhatsApp actually shows your link must be tested by you.
- **Studio code:** I read the cards/printing, the group and photo code by search and screenshots, but not every line of `index.html`. "Missing" claims about the studio are based on text searches (no hits for QR, music, travel, FAQ, registry, language, theme) and the screenshots.
- **Version check done:** I downloaded the live demo page and live `guest.css` (read-only GET). They are byte-identical to `hosted/public/invite.html` and `guest.css` (10,088 and 15,187 bytes, no diff). The live page has no `og:` tags and no WhatsApp RSVP button. The git log mentions a "WhatsApp RSVP" (commit cd8c702) that is not in the live guest page, so it lives elsewhere or was removed; worth a look.
- **Contrast:** I calculated only the olive-on-cream and olive-on-paper pairs (4.2:1 and 4.6:1). Other pairs (grey card text, placeholder text) were judged by eye.
- **Etsy rules:** video length limit and exact image rules are from memory or your START_HERE, not from Etsy's own pages. Trend dates for "2026-27" come from articles published in 2025-2026.
- **Legal:** music and any competitor-like artwork carry copyright risk. Do not copy the competitor's swans, painting, wording or logo.

---

## Sources (web search, not Etsy pages I could open)
- Etsy shop and listing pages seen via search: https://www.etsy.com/listing/4607626528 (Nikkah invitation website with personal guest links), https://www.etsy.com/shop/LittleTemplateGift, https://www.etsy.com/shop/BrideToBeDesignCo, https://www.etsy.com/shop/CreativethingStudio, https://www.etsy.com/shop/MarigoldEventsStudio, https://www.etsy.com/shop/Website98, https://etsy.com/shop/DreamVibeGallery
- Trend articles: https://paperlust.co/blog/wedding-trends-2026/ , https://www.paperculture.com/2026-wedding-trends-stationery , https://www.stationeryhq.com/pages/wedding-stationery-trends-2026-what-designers-need-to-know , https://www.theknot.com/content/wedding-invitation-trends , https://newsroom.pinterest.com/news/wedding-trend-report-2026/ , https://junebugweddings.com/wedding-blog/celebrate-your-engagement-preview-2026-trending-digital-stationery-suites-win-2500-toward-your-honeymoon/
- Envelope-site templates: https://www.framer.com/marketplace/templates/blossom-love/ , https://www.framer.com/marketplace/templates/together-vows/ , https://framer.com/templates/wisteria-invitation
- Multi-event platforms: https://www.minted.com/product/wedding-website/MIN-MPG-DWW/regal-mehndi , https://www.evite.com/invites/wedding/wedding-weekend/indian-wedding
