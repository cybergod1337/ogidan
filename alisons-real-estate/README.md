# ALI & SONS LTD — "Akure After Dark"

A full redesign of the ALI & SONS LTD real estate site (Akure, Ondo State).
Static HTML/CSS/JS — no build step, no framework, no dependencies to install.
Live data still comes from Supabase; the sample arrays in `js/data.js` are the
offline fallback so the site never renders empty.

## Run it

```bash
python3 -m http.server 8080     # from this directory
# → http://localhost:8080
```

Any static host works (Netlify, Vercel, GitHub Pages, cPanel). Upload the
folder as-is.

## The design

**Direction:** editorial brutalism × Nigerian earth luxury. The heritage
palette is kept but pushed to full voltage and set on obsidian instead of
paper — laterite red-earth becomes the primary signal colour, new-growth lime
the accent, survey-peg brass the detail.

| Token | Role |
|---|---|
| `--ember` `#FF4D1C` | Akure laterite — primary CTA, links, active state |
| `--lime` `#C9F24E` | new growth — secondary accent |
| `--brass` `#D9AB4F` | survey pegs — refs, small metadata |
| `--jade` `#23D18B` | availability status |
| `--void` → `--slate` | obsidian surface ramp |

**Type:** Bricolage Grotesque (display, variable width/optical size) ·
Instrument Serif italic (editorial counterpoint) · Inter (UI) ·
JetBrains Mono (labels, refs, metadata).

**Both themes ship.** Dark is the default identity; the toggle in the header
swaps a token block and persists to `localStorage` under `as-theme`. An inline
script in each `<head>` applies the stored theme before first paint so there's
no flash.

## What's in the motion system

All of it is hand-rolled — no GSAP, no Lenis, no animation library.

- **Boot sequence** (homepage only) — counter preloader, self-releases after 4.2s no matter what.
- **Scroll reveal** — one `IntersectionObserver`; `revealScan()` re-arms it after any dynamic render.
- **Word-split headlines** — `.split` headings are tokenised into `<span class="w"><i>` at runtime and rise line-by-line.
- **Custom cursor** — dot + lerped ring, `mix-blend-mode: difference`, grows over interactive targets. Pointer-fine devices only.
- **Card spotlight & 3D tilt** — two delegated `pointermove` listeners for the whole page, not one per card.
- **Magnetic buttons** — `[data-magnetic]`.
- **Marquees** — tracks are cloned once at boot so the loop is seamless; pause on hover.
- **Film grain, scroll-progress rail, parallax hero, count-up stats, back-to-top.**

Everything above is disabled under `prefers-reduced-motion: reduce`, which also
force-reveals all content so nothing stays invisible.

## Files

```
index.html            homepage — hero, featured, bento services, process, CTA
properties.html       search + 6-way filtering
property-detail.html  gallery, specs, features, docs, sticky inquiry rail
services.html         10 services as an asymmetric bento
projects.html         completed / ongoing / upcoming
about.html            editorial layout with drop cap
contact.html          form + map + direct lines
admin.html            Supabase-authed dashboard

css/style.css         the whole design system, in one commented file
js/main.js            chrome, motion, card rendering, inquiry form
js/data.js            Supabase queries + sample fallback data  (unchanged)
js/footer.js          shared footer
js/supabase-config.js connection (guards against a blocked CDN)
js/admin.js           dashboard logic  (unchanged)
```

## Notes for whoever picks this up

- **Card markup lives in JS**, not HTML — edit `propertyCardHTML`,
  `projectCardHTML` and `serviceCardHTML` in `js/main.js`. All interpolated
  values run through `esc()`.
- **Add a section** and it animates for free: put `data-reveal` on it
  (`left` / `right` / `scale` / `clip` variants), and `--d:120ms` inline to
  stagger. Add `class="split"` to a heading for the word-rise.
- **Testimonials are still placeholders.** They're labelled as such on
  purpose — replace them with real quotes, don't invent any.
- The hero is always a dark photograph, so `body.has-hero` forces the header
  to light-on-dark until it sticks. Keep that class on any page that opens
  with a full-bleed photo hero.
