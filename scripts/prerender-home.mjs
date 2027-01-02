/**
 * Writes the home page's text into its HTML at build time, so visitors read it as soon as the HTML arrives instead of
 * waiting for content.js (empty buttons on slow connections), and still read it if a script fails.
 * French goes into the HTML. English visitors get the header and the hero switched by a small inline script, before
 * content.js loads; applyLang() in redesign/index.html does the rest of the page.
 * The text itself still lives only in redesign/assets/content.js.
 */
import vm from 'node:vm';

const MARK = '<!-- prerender:early-lang -->'; // right after the hero in redesign/index.html
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const get = (copy, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), copy);

export function readContent(source) {
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox);
  return sandbox.window;
}

/** The hero title, its highlighted words in italics (same result as heroTitle() in redesign/index.html). */
export function heroTitle({ titleA, highlight }) {
  const i = titleA.indexOf(highlight);
  return i < 0 ? esc(titleA) : `${esc(titleA.slice(0, i))}<i>${esc(highlight)}</i>${esc(titleA.slice(i + highlight.length))}`;
}

export function prerenderHome(html, { SITE, COPY }) {
  const fr = COPY.fr, en = COPY.en;
  const need = (copy, path) => {
    const v = get(copy, path);
    if (v == null) throw new Error(`prerender: no text for "${path}" in content.js`);
    return v;
  };
  const parts = html.split(MARK);
  if (parts.length !== 2) throw new Error(`prerender: "${MARK}" must appear exactly once in index.html`);

  // English for everything above the mark (header, menu, hero)
  const early = {};
  for (const [, path] of parts[0].matchAll(/\sdata-t="([^"]+)"/g)) early[path] = need(en, path);
  const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  const script = `<script>if(document.documentElement.lang==='en'){(function(t){document.querySelectorAll('[data-t]').forEach(function(e){var v=t[e.dataset.t];if(v!=null)e.textContent=v});document.getElementById('heroH1').innerHTML=${json(heroTitle(en.hero))};document.getElementById('langBtn').textContent='FR'})(${json(early)})}</script>`;

  // only the markup is filled: the page's own script builds more data-t elements from strings
  const end = parts[1].indexOf('<script');
  const fill = (s) => s
    .replace(/(<(\w+)\b[^>]*\sdata-t="([^"]+)"[^>]*>)(?=<\/\2>)/g, (_, tag, _n, path) => tag + esc(need(fr, path)))
    .replace(/(<(\w+)\b[^>]*\sdata-th="([^"]+)"[^>]*>)(?=<\/\2>)/g, (_, tag, _n, path) => tag + need(fr, path))
    .replace(/\sdata-ta="([^"]+)"/g, (m, pairs) => m + pairs.split(';').map((p) => {
      const [attr, path] = p.split(':');
      return ` ${attr}="${esc(need(fr, path))}"`;
    }).join(''))
    .replace(/\sdata-path="([^"]+)"/g, (m, p) => `${m} href="${SITE.paths[p].fr}"`)
    .replace(/\sdata-wa(?=[\s>])/g, (m) => `${m} href="${esc(`https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(fr.contact.waText)}`)}"`)
    .replace(/(<h1 id="heroH1">)(?=<\/h1>)/, (_, tag) => tag + heroTitle(fr.hero))
    .replace(/(<button\b[^>]*id="langBtn"[^>]*)(>)(?=<\/button>)/, (_, tag, gt) => `${tag} aria-label="${esc(fr.a11y.switchLang)}"${gt}EN`);

  return fill(parts[0]) + script + fill(parts[1].slice(0, end)) + parts[1].slice(end);
}
