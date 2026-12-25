# Adv. Mahesh Sanjay Sonawane website

Draft for review: https://godz-onkar.github.io/adv-mahesh-sonawane/

A small static website in Marathi, Hindi and English. There is a homepage and six service pages in each language. The main address opens the Marathi homepage. New visitors to any homepage see a language pop-up; service pages never show it. Add `?choose` to a homepage address to see it again.

## Changing it

| To change | Edit |
| --- | --- |
| Any wording, in all three languages | `src/content.json` (each entry is Marathi, Hindi, English) |
| Phone, WhatsApp, email, map link | `src/site.config.json` |
| Colours, sizes, spacing | `src/style.css` |

Then run `node src/build.mjs`. It rebuilds the site into `docs/`, which GitHub Pages serves. Do not edit `docs/` by hand.

Settings in `src/site.config.json`:

- `preview: true` keeps the site out of search engines and marks it as a draft. Set it to `false` at launch.
- `showReviews: false` removes every client review and quote.

Call, WhatsApp, message, email and direction clicks are pushed to `window.dataLayer` as `contact_click`. No analytics or tracking service is installed.

## Credits

Font: Anek Devanagari by Ek Type, SIL Open Font License. Shaniwar Wada photograph by Kshitij Charania, CC BY-SA 4.0, cropped.
