# Pasha George · PMC Coaching — portfolio site

Static site: plain HTML, CSS and JavaScript, no build step and no dependencies (Google Fonts only).

- `index.html` — page structure, SEO, social and structured-data metadata
- `css/styles.css` — design system and layout
- `js/main.js` — content lists at the top (journey chapters, HYROX results, journal captions) plus all motion
- `assets/images/` — drop photos here by file name; see `assets/images/README.md`

## Preview locally

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Before launch

- Swap the temporary Instagram placeholder photos for Pasha's full-resolution originals (same file names), with her OK for each.
- Replace `assets/og-image.jpg` with a photo version, and once a domain exists make the `og:image` URL absolute and add `<link rel="canonical">`.
- StrongHER programme details (format, schedule, pricing) are deliberately left out until confirmed.
- Fill in `CONTACT` at the top of `js/main.js`:
  - `whatsapp`: Pasha's real number. `+44 7…`, `+44 (0)7…` and `07…` all work.
  - `booking`: an optional calendar link, e.g. Calendly.
  - Until `whatsapp` is set, no WhatsApp links show. "Book a call" and the floating button then copy the visitor's message and open an Instagram DM instead.
- Bump `?v=10` on the CSS/JS links in `index.html` after edits so browsers pick up changes.
