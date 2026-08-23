# ALI & SONS LTD — Website

Real estate and property development site for ALI & SONS LTD, Akure, Ondo State.
Static HTML/CSS/JS, no build step. Listings, projects and inquiries are stored in
Supabase and managed from `admin.html`.

## Running it

Any static server will do:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Deploy by uploading the folder as-is to any static host.

## Files

```
index.html            Home — hero search console, featured listings, services, process
properties.html       Full listing browser with search + filters (deep-linkable)
property-detail.html  Single listing: gallery, specs, features, documentation, enquiry rail
services.html         All ten service lines
projects.html         Completed / ongoing / upcoming work
about.html            Company, mission, vision, values
contact.html          Contact details, map, inquiry form
admin.html            Supabase-authenticated dashboard (noindex)

css/style.css         The whole design system (see below)
js/supabase-config.js Connection config + offline fallback client
js/data.js            Supabase read/write helpers, sample fallback data, services list
js/main.js            Motion layer + card rendering + inquiry form
js/footer.js          Shared footer, injected on every public page
js/admin.js           Dashboard logic
```

## Design system — "Onyx & Ember"

`css/style.css` is organised in 15 numbered sections, from tokens through to
responsive rules. Everything is driven by custom properties on `:root`, so a
palette change is a token change.

**Dark is the design's home key.** The colours still come from Ondo ground —
laterite red-earth, Idanre stone, brass, forest canopy, harmattan light — but
each is pushed to a luminous, back-lit register: ember rather than clay, brass
rather than ochre, jade rather than moss.

A second skin, **Harmattan (light)**, is a full token override under
`:root[data-theme="light"]`. The header toggle switches between them and stores
the choice in `localStorage` under `as-theme`; a small inline script in each
`<head>` applies it before first paint so there's no flash of the wrong theme.

Signature elements:

| Element | Where it lives |
|---|---|
| Drifting aurora + film grain + survey grid | `.fx-aurora`, `.fx-grain`, `.fx-grid` — fixed, `aria-hidden` |
| Frosted glass surfaces with a top sheen | `.card`, `--glass`, `--sheen-top` |
| Pointer-tracked spotlight on cards | `.card::before` + `--mx/--my` set in `main.js` |
| Specular sweep on hover | `.gloss` |
| Rotating conic rim | `.rim` + a `<span class="rim-edge">` child |
| Gradient-filled display text | `.shine` |
| Kinetic headline (masked line rise) | `.kinetic .line > span` |
| Scroll reveal | `[data-reveal]`, `[data-reveal-group]` |
| Subtle 3D tilt | `.tilt` |
| Magnetic buttons | `.magnetic` |

### Accessibility and resilience

- `prefers-reduced-motion: reduce` disables the aurora, grain, tilt, kinetic
  headline and every reveal — content renders at its final state.
- Pointer effects only bind for `hover: hover` + `pointer: fine`, so touch
  devices never get stuck hover states.
- Scroll-revealed content has a `load` fallback: anything still hidden in the
  first two screens is shown outright, so content can never be stranded at
  opacity 0 if the observer doesn't fire.
- Skip link, visible focus rings, `aria-expanded` on the menu, labelled icon
  buttons, keyboard-operable gallery thumbnails.
- If the Supabase CDN fails to load, `supabase-config.js` falls back to a stub
  client whose calls reject; the public pages then render the bundled sample
  data instead of breaking.
- Every value interpolated into rendered card markup goes through `esc()`.

### Deep links

`properties.html` reads `type`, `purpose`, `max`, `q` and `status` from the
query string, so the homepage search console (and any campaign link) can land
users on a pre-filtered result set:

```
properties.html?type=Land&purpose=Sale&max=10000000
```

`contact.html` reads `intent=inspection&ref=REF-AK-021` or
`intent=service&service=Land+Sales` and pre-fills the message and WhatsApp text.

## Supabase

`js/supabase-config.js` holds the project URL and the publishable key. That key
is designed to be public, and is only safe because Row Level Security policies
are set on every table — keep them in place. Images upload to the
`property-images` storage bucket under a folder named for the property id.
