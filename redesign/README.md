# Commit AI — template redesign (static proposal)

A standalone one-page proposal for commitai.dev, inspired by the layout and effects of the
Webild "web agency" template: a scroll-to-dive tunnel of app pictures, a particle "C" logo,
service cards whose dots form icons, a 3D projects showcase, a draggable pricing carousel
and a contact section.

- Plain HTML/CSS/JS in `index.html`, no build step and no dependency on the React app.
- Not part of the Vite build: the live site is unchanged.
- Tunnel pictures in `assets/tunnel/` are free-license photos from Unsplash.
- Project screenshots, logo and Space Grotesk font are copied from this repo's `public/`.

Preview locally:

    python3 -m http.server 5178 --directory redesign
