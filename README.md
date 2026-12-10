# Pt. Nandakumar Kurudi website

Astro static site in the maroon and gold "Concert Programme" look, in English, Kannada and Hindi.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the finished site to dist/
```

## Where things live

| What | File |
| --- | --- |
| All visible text, one file per language | `src/i18n/en.json`, `kn.json`, `hi.json` |
| Photos, YouTube, WhatsApp, UPI, form links | `src/data/site.json` |
| Concerts (upcoming and past) | `src/data/concerts.json` |
| Page layout | `src/components/Page.astro` |
| Colours and styles | `src/layouts/Base.astro` |
| Browser script (videos, filters, forms) | `public/site.js` |
| Local images | `public/photos/` |

Text keys are the same in every language file. If a key is missing in Kannada or Hindi, the English text is shown, so add new keys to `en.json` first. Lists (awards, recordings) are one string with items separated by `|`.

Pages are built as `index.html` (English), `kn.html` and `hi.html`.

## Things still to fill in

1. **UPI QR**: put the image in `public/photos/upi-qr.png`, then in `site.json` set `donation.qrImage` to `photos/upi-qr.png` and `donation.upiId` to the trust's UPI ID.
2. **YouTube API key** (for the filterable video grid): create a YouTube Data API v3 key in Google Cloud Console, restrict it to your domain (HTTP referrer), and paste it into `youtube.apiKey`. Without a key the site shows the whole playlist in one embedded player.
3. **Contact form**: get a free endpoint from Web3Forms or Formspree and paste it into `contact.formEndpoint`. Without one, "Send message" opens the visitor's email app.
4. **Newsletter**: paste a signup endpoint (Buttondown, Mailchimp, or a Google Form) into `newsletter.formEndpoint`.
5. **Upcoming concerts**: replace the two rows marked `"sample": true` in `concerts.json`.
6. **Photos**: `site.json` currently links photos straight from the shared Google Photos album. Those links can stop working if the album's sharing changes, so before launch download them into `public/photos/` and point `site.json` at the local files.
7. **Translations**: the Kannada and Hindi text was machine-drafted and should be read by a native speaker.

## Free hosting

Any static host works. Cloudflare Pages or Netlify: connect the GitHub repo, build command `npm run build`, output folder `dist`. Then add the domain once it is decided.
