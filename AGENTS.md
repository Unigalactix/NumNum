# AGENTS.md — NumNum

A small, personal "little world of love" web app (a gift). Treat all copy with care and keep the tone soft, playful, and romantic.

## Stack
- Vite + React 18 + Zustand + Tailwind CSS + Framer Motion + Lucide React.
- Emoji are rendered site-wide as **Twemoji** images (loaded in `index.html`, parsed in `App.jsx`) so they look identical on every device.
- Display headings use **Newsreader** (`font-display`); UI/body copy uses **Manrope** (`font-sans`). Reserve **Dancing Script** (`font-script`) for letter signoffs and rare handwritten moments.

## Visual direction
- The product is a **modern editorial keepsake**: porcelain surfaces, ink text, muted wine and sage accents, quiet borders, restrained shadows, and paper-like letter surfaces.
- Keep hierarchy editorial and content-led. Avoid rainbow gradients, heavy glassmorphism, oversized emoji, pill-heavy UI, excessive rounded cards, decorative tilt, floating hearts, and page-wide blur effects.
- Use Lucide icons for navigation and controls. Use Twemoji only where an emoji carries personal meaning, memory, or game content.
- Prefer `8–16px` radii, stable card dimensions, generous whitespace, and readable serif typography over decorative effects.
- Motion should orient or reveal meaning. Keep page transitions quiet, timeline reveals viewport-based, and confetti limited to meaningful first-time completions.

## Commands
- Dev server: `npm run dev` (served under base path `/NumNum/`, e.g. http://localhost:5173/NumNum/).
- Build: `npm run build` — always run this to verify changes compile before finishing.
- Deploy (ONLY when explicitly asked): `npm run deploy` (vite build + gh-pages to the `gh-pages` branch).

## Git / deployment rules
- ONLY commit, push, or deploy when the user explicitly asks.
- Commit AND push as **Unigalactix**:
  `git -c user.name="Unigalactix" -c user.email="Unigalactix@users.noreply.github.com" commit ...`
- Repo: `Unigalactix/NumNum`. Source work happens on `main`. Pages serves from `gh-pages`.
- To verify work, build/run locally — do NOT push or deploy just to verify.

## Content lives in `src/content.js`
All personal copy is edited here. Key sections:

### Entry gate (`gate`)
- `question`, `answers` (array — any match unlocks, case/space/punctuation-insensitive), `answer` (display string for the reveal), `almost` (soft nudge for a partial guess), `hint`, `success`.

### Love letters
- **Previous Letters** (`previousLetters`): an array of past letters. Each object is:
  ```js
  { date: 'August 7, 2026 · 10:30 AM', title: 'My Love,', body: `...`, signoff: '...' }
  ```
  - `date` is a free-form string shown as the timestamp. **Always add a date + time when a letter is created.**
  - Add a new letter at the **top** of the list so the newest shows first.
  - Each letter opens with an envelope + typewriter animation (shared `components/TypedLetter.jsx`).

- **The Love Letter / finale** (`finale`): the featured letter.
  - `awaiting: true` means there is **no new letter** — in this state the finale **opens freely** (no need to finish the games) and shows an "Awaiting a new letter…" message.
  - When a real new letter is written, set `awaiting: false` (or remove it) and fill in `title`/`body`/`signoff` (and optional `date`). The finale then locks again behind completing all 5 core games.

## Key behaviors to preserve
- Finale gating logic lives in `components/Hub.jsx` as `finaleReady = allDone || !!content.finale.awaiting`.
- The store randomly selects exactly 5 required games per daily cycle. Show those 5 first in the hub, and keep every remaining game in the smoothly expandable/collapsible full collection.
- History of Us timeline cards reveal as they enter the viewport with Framer Motion; preserve an instant, non-animated state for reduced-motion users.
- Reduced-motion users get instant text (no typewriter) — keep `useReducedMotion` support in letter components.
- Modals close on Escape and trap focus (`components/Modal.jsx`).
- Keep the editorial design tokens, app navigation, game shell, paper letter treatment, and `:focus-visible` rings intact.

## Standing design decisions (set by Rajesh, Nov 28, 2026)

- **Keep this file current — always.** Whenever Rajesh gives a new standing instruction, or a design/product decision is made while working, record it in this AGENTS.md as part of the same change (he asked for this explicitly on Nov 28: "Always add instructions to AGENTS.md when needed"). Don't let decisions live only in chat.
- **The second companion is Shin-chan & Shiro** (settings value stays `cartoon`; label "Shin-chan & Shiro"). It replaced the old generic "Cartoon corner" TV panel at Rajesh's direction — he had always pictured Shin-chan, in the spirit of the game *Shin chan: Shiro and the Coal Town*. They live at the Nohara house in the screen corner: **Go exploring** = Shin-chan walks after the pointer and Shiro trots behind him on a short path-memory trail; **Shiro, find it!** = Shiro runs off alone, digs, and carries a treasure (star / Chocobi / cotton candy) back to Shin-chan; plus Chocobi time (Shiro gets cotton candy — he is not food), Dance, Nap, and the silly-notes button (the old cartoon notes). Characters are original hand-drawn SVGs in `ShinchanCorner.jsx`; keep the family-friendly tone — no crude gags.
- **Couple-games UI standards** (from Rajesh's Nov 28 audit request): dice are real pip faces and sit **beside the action button** in one action bar under the board — never a bare number across the screen; every couple game shows **player cards** (avatar, name, progress) with the current player's card ringed in their colour; controls are grouped (one board toolbar for zoom/flip/restart, one action bar for the turn action + status log); boards cap at `max-w-3xl` on desktop; setup and card surfaces use the theme-aware `.surface` class, never hard-coded white backgrounds (they glow in dark mode).

- **Use the whole screen on desktop.** This site is mainly used on web/desktop: page containers span the full width (cap `max-w-[1720px]`, wide padding `sm:px-8 xl:px-12`) instead of narrow centered columns with empty sides. Grids gain columns at `xl`/`2xl`. Mobile keeps the same layout, adapted to its ratio — never a separate cramped design.
- **Our Story is a flowing journey, not a straight line.** The History timeline draws a measured SVG curve (wine → gold → sage gradient, soft glow) that weaves side to side between the alternating cards, with a dot on the curve at each card's center. Cards stay capped (`max-w-[34rem]`) and hug their side so the middle band stays free for the curve; on mobile the curve becomes a gentle wave down the left rail. The path is computed from layout offsets (transform-immune) via `ResizeObserver`.
- **Story moments can carry a video** (added Nov 30, 2026, for Neha's Tokyo sumo bout). A history `images` item may add `video: 'assets/<name>.mp4'`; its `image` is the poster frame (a real photo of the moment, which also gets a Keepsake sticker like any other photo). The story modal plays the video in place of the photo (single view and carousel), and the Photos-only gallery shows a "Video" chip on moments containing one. Keep videos web-sized (720p, ~5 MB) — Pages is a static host, not a video platform.
- **Story chapters and views.** Timeline chapters come from `historyChapters` in `content.js` (Prologue + numbered chapters, each with a soft line) and render as centered headers over the path. A view toggle switches between the timeline and a **Photos only** gallery (photo moments as cards; multi-photo moments open the existing carousel modal). Moments without a photo get a **framed pastel tile** with their emoji at the top of the card (tints cycle blush/sage/lavender/peach) so text-only cards never look emptier than photo cards.
- **Home changes daily.** The Home header is followed by a "Today, for you" strip — today's love note via `loveNoteForSlot(epochDay, period)` (morning/afternoon/night), the days-together count, and the On This Day card — plus a **Polaroid of the day**: one Little Photo Keepsakes photo chosen by epoch day modulo the keepsakes count, captioned in Dancing Script, tapping it jumps to that moment in Our Story.
- **Goldie is fully interactive** (six additions, Nov 28): tapping her pets her (hearts + wiggle; five pets = a happy spin); **Tap-to-throw** aim mode fetches the ball from wherever the page is tapped; tricks **Sit / Shake paw / Spin** are poses in the same activity system; a **treat jar** (6 treats, per-day in localStorage) fills with each completed fetch and reveals a note when full; she leaves a fading **paw-print trail** while walking; and **Hide & seek** tucks her into her house (tail wagging out of the door) until the house is tapped and she pops out with a bark.
- **Goldie lives in a house, not a panel.** The companion is a small dog house fixed at the screen corner with Goldie at its door; the activity menu opens above it. She moves like a real dog: slow capped-speed walking with a diagonal leg-step gait and body bob — never teleporting dashes. Fetch (ball/stick) means: walk out to the item, dip her head to pick it up, carry it in her mouth, walk back home. Walkies follow the pointer slowly and she walks herself home when stopped. Poses: eating = head dips into a bowl; belly rub = rolled onto her back, rocking; bath = sitting in a tub with clapping paws and rising bubbles; nap = slow breathing at the door.
- **The map is a real map.** "Places we've been" on Home is Leaflet + OpenStreetMap tiles (Rajesh asked for a real map on Nov 28, replacing the illustrated SVG map). Each place in `content.places` carries real `lat`/`lng` (geocoder-verified); pins are numbered in the order the moments were lived and joined by a dotted route whose longitudes are unwrapped so the Tokyo hop crosses the Pacific. Far places (USC, Tokyo Haneda) get fly-to chips under the map. OSM tile requests are the one sanctioned external call beyond the Twemoji/font CDNs — no other map/analytics/tracking calls. Leaflet stays lazy-loaded (`RealMap.jsx`) so it never weighs down the main bundle.
- **Sky moods.** `sky` settings are `sunny | cloudy | rainy | winter | auto`. `auto` ("Follow the day") resolves by the clock — dawn blush (5–9), bright day (9–17), dusk wine (17–21), starry night (21–5) — recomputed every minute into `data-sky`. `winter` ("Winter in Seattle") is soft snowfall, a pale porcelain wash, fuller clouds, and a deeper wine (`--wine-rgb: 114 37 61`) scoped to light mode only.

## Do / Don't
- Do keep copy lowercase-casual where it already is; match existing voice.
- Do run `npm run build` after edits.
- Don't add analytics, tracking, or external calls beyond the existing Twemoji/font CDNs.
- Don't create markdown docs for changes unless asked.
