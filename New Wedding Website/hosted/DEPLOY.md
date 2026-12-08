# Deploy guide (about 15 minutes, $0/month)

You need a free Cloudflare account and Node.js (https://nodejs.org). Run these in a terminal inside this `hosted` folder.
You sign in and approve things yourself; nothing here needs a password in a file.

```powershell
npx wrangler login
npx wrangler d1 create wedding-invites
```
Copy the `database_id` it prints into `wrangler.toml`.

```powershell
npx wrangler r2 bucket create wedding-photos
npx wrangler d1 execute wedding-invites --remote --file=schema.sql
npx wrangler pages project create wedding-invites --production-branch=main
npx wrangler pages deploy public
```

(R2 and D1 free tiers are enough to start. Cloudflare may ask you to enable R2 and add a payment method in the dashboard first; that is Cloudflare's rule, and you stay on the free allowance.)

## Binding check
In the Cloudflare dashboard: Workers & Pages > wedding-invites > Settings > Bindings. You should see `DB` (D1) and `PHOTOS` (R2). If not, add them with exactly those names. Redeploy after.

## Your Etsy access codes
Edit `ACCESS_CODES` in `wrangler.toml` (comma separated), then redeploy. One code per listing is fine. `MAX_SITES_PER_CODE` limits how many weddings one code can create.
To give each buyer their own code, add many: `ACCESS_CODES = "ROSE-4821,ROSE-7730,..."` and set `MAX_SITES_PER_CODE = "1"`. Send one per order in the Etsy message or PDF.

## Test before selling
1. Open your `*.pages.dev` address, enter `DEMO-2027`, type two names. Your 4 links appear.
2. Open link 1 and link 4 on your phone: link 4 must show only one event.
3. Upload a photo, reload, check it is still there.
4. Send an RSVP from a guest link. It must appear in the studio and in the CSV.
5. Open the personal link (`?edit=...`) on a second device and via the passcode. Both must resume.
6. Replace `DEMO-2027` with real codes and remove it.

## What goes in the buyer's PDF
- Your site address
- Their access code
- 3 steps: 1. Open the link and type the code. 2. Fill in the 4 steps (it saves itself). 3. Send your 4 links on WhatsApp.
- "Lost your place? Tap Continue and type your passcode."
