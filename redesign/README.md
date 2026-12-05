# Commit AI — template redesign (static proposal)

A standalone one-page version of commitai.dev in the style of the Webild "web agency" template, carrying
every section and feature of the live home page (`main`, `src/`):

hero over a scroll-to-dive tunnel of pictures and a particle "C" logo · stats · why work with me (draggable
carousel) · services (cards whose dots form icons) · work (sticky 3D showcase) · method (sticky steps) ·
pricing (draggable carousel) · about (portrait, GitHub count, timeline, dot globe) · stack (drifting band
with filters) · FAQ · contact form · floating WhatsApp button · FR / EN toggle.

- Plain HTML/CSS/JS, no build step and no dependency on the React app. Not part of the Vite build.
- `index.html`: layout, styles and behaviour. `assets/content.js`: all the text in French and English,
  copied from main (`src/i18n`, `src/home/content.ts`, `src/services/content.ts`, `src/data`). Edit text there.
- `assets/config.js`: the Web3Forms access key (the same as main's `VITE_WEB3FORMS_KEY`, public by design).
  Empty, the form opens the visitor's mail app instead.
- Fonts are self-hosted in `assets/fonts/` (`assets/fonts.css`), no request to Google.
- Tunnel pictures in `assets/tunnel/` are free-license photos from Unsplash. Screenshots, portrait, stack
  icons, browser icons and the globe's map (`assets/earth.jpg`, reduced from `public/earth/day.jpg`) come
  from this repo's `public/`.

Preview locally:

    python3 -m http.server 5178 --directory redesign
