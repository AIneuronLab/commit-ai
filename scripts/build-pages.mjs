/**
 * Writes the site's pages besides the home page into redesign/, in the home page's style:
 *   /mentions-legales, /legal-notice, /confidentialite, /privacy, the six service pages (French and English
 *   addresses, /services/backend-api is shared and carries both languages) and 404.html.
 * Text comes from redesign/assets/content.js (shared with the home page) and scripts/pages-content.mjs.
 * Run with `npm run pages`; `npm run build` runs it too. Cloudflare serves /x from x.html.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { LEGAL, PRIVACY, UPDATED, SERVICES, SERVICE_TITLES, SERVICE_TOOLS, UI } from './pages-content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'redesign');

// the home page's content file sets window.SITE and window.COPY
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(OUT, 'assets/content.js'), 'utf8'), sandbox);
const { SITE, COPY } = sandbox.window;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const path = (p, lang) => SITE.paths[p][lang];
const wa = (lang) => `https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(COPY[lang].contact.waText)}`;
const IMG = ['activityconnect-site.webp', 'sikabillet-site.webp', 'agent-cultures.webp', 'lumen-chat.webp']; // same order as work.items
const PACKS = { web: [0, 1], automation: [4, 3], mobile: [2], api: [5], iot: [5], game: [5] }; // pricing.packs shown on each service page

const ICON = {
  mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  spark: '<path d="M12 3.5 13.8 10.2 20.5 12 13.8 13.8 12 20.5 10.2 13.8 3.5 12 10.2 10.2z"/>',
  chart: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5"/><path d="M5 3v4h4M19 21v-4h-4"/>',
};
const FILLED = {
  wa: 'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.82 9.82 0 0 1 15.21-12.13 9.75 9.75 0 0 1 2.88 6.94c0 5.42-4.41 9.8-9.76 9.8zm8.36-18.16A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.6 5.95L0 24l6.3-1.65a11.9 11.9 0 0 0 5.75 1.46c6.55 0 11.89-5.34 11.9-11.9 0-3.18-1.24-6.17-3.54-8.27z',
  li: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  gh: 'M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z',
};
const svg = (k, size = 16) => FILLED[k]
  ? `<svg class="fi" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${FILLED[k]}"/></svg>`
  : `<svg class="fi" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

const CSS = `
:root{--bg:#070b12;--fg:#f4f7fc;--soft:#c9d1dd;--muted:#94a0b2;--line:rgba(255,255,255,.09);--line2:rgba(255,255,255,.18);--brand:#1d63d8;--accent:#8db9ff;--azure:#4a8af0;--navy:#0b1f3f;--mint:#34d399;
--serif:"Instrument Serif",Georgia,serif;--sans:"Inter Tight","Helvetica Neue",Arial,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace}
*{box-sizing:border-box;margin:0;padding:0}html{background:var(--bg);color:var(--fg);-webkit-font-smoothing:antialiased}
body{font-family:var(--sans);font-size:16px;line-height:1.55;overflow-x:clip}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
.wrap{width:min(1100px,calc(100% - 48px));margin:0 auto}
.eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 22px;border-radius:99px;font-size:14px;font-weight:500;transition:transform .25s,background .25s,border-color .25s}
.btn:hover{transform:translateY(-2px)}.btn-light{background:#1d63d8;color:#fff}.btn-light:hover{background:#4a8af0}.btn-ghost{border:1px solid var(--line2)}.btn-ghost:hover{border-color:var(--accent)}
header{position:sticky;top:0;z-index:50;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 32px;background:rgba(7,11,18,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.logo{display:flex;align-items:center;gap:10px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:17px;letter-spacing:-.02em;color:#fff}.logo img{width:30px;height:30px}.logo b{color:#4a8af0}
header nav{display:flex;gap:22px;font-size:13px;color:#d9e1ec}header nav a{opacity:.8}header nav a:hover{opacity:1}
.hd-r{display:flex;gap:10px;align-items:center}.lang{display:inline-flex;align-items:center;font-family:var(--mono);font-size:12px;letter-spacing:.12em;height:36px;padding:0 12px;border:1px solid var(--line2);border-radius:99px}
.hd-r .btn{min-height:36px;padding:0 16px;font-size:13px}
@media(max-width:900px){header nav{display:none}}@media(max-width:620px){header{padding:12px 16px}.hd-r .btn{display:none}.wrap{width:calc(100% - 32px)}}
.back{display:flex;width:max-content;align-items:center;gap:8px;font-size:14px;color:var(--soft);margin-bottom:34px}.back:hover{color:#fff}
h1{font-family:var(--serif);font-weight:400;font-size:clamp(46px,7vw,92px);line-height:.98;letter-spacing:-.03em;margin:14px 0 22px}
h2{font-family:var(--serif);font-weight:400;font-size:clamp(34px,4.6vw,56px);line-height:1;letter-spacing:-.025em;margin:12px 0 14px}
.lead{font-size:18px;color:var(--soft);max-width:660px}
.acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:30px}
.glass{border:1px solid rgba(255,255,255,.1);border-radius:24px;background:rgba(255,255,255,.03)}
.ic{flex:none;width:36px;height:36px;border-radius:10px;background:#f4f7fc;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px;color:#0b1f3f}.ic img{width:22px;height:22px}
section.blk{padding:80px 0;border-top:1px solid var(--line)}
/* projects: side by side and full width, each screenshot shown whole (no crop) */
.cases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:18px}
.cases.one{grid-template-columns:1fr}
.case{display:flex;flex-direction:column;gap:14px;padding:14px 14px 20px}
.cases.one .case{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:center;gap:28px;padding:14px}
.case>div{padding:0 6px}
.case img{width:100%;height:auto;border-radius:12px;display:block;background:#0e1521}
.case .res{display:inline-flex;font-size:12px;color:var(--mint);border:1px solid rgba(52,211,153,.35);border-radius:99px;padding:3px 11px;margin:8px 0 10px}
.case h3{font-family:var(--serif);font-weight:400;font-size:clamp(26px,2.4vw,34px);line-height:1}.case p{color:var(--soft);font-size:14.5px;margin-bottom:14px}.case .who{font-size:13px;color:var(--muted)}
.packs{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:34px}
.pack{border:1px solid var(--line);border-radius:22px;padding:26px;background:linear-gradient(180deg,#0e1521,#0a101a);display:flex;flex-direction:column;gap:12px}
.pack.hot{border-color:rgba(29,99,216,.6);background:linear-gradient(180deg,#0b1f3f,#0a101a)}
.pack .top{display:flex;justify-content:space-between;font-family:var(--mono);font-size:11px;color:var(--muted)}.pack .top em{font-style:normal;color:#0b1f3f;background:var(--mint);padding:2px 10px;border-radius:99px}
.pack h3{font-family:var(--serif);font-weight:400;font-size:30px;line-height:1}.pack .for{color:var(--muted);font-size:13.5px}
.pack .price{font-family:var(--serif);font-size:38px;line-height:1;letter-spacing:-.03em}.pack .price .from{display:block;font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.pack .price small{font-family:var(--sans);font-size:13px;color:var(--muted);letter-spacing:0;margin-left:6px}
.pack ul{list-style:none;display:flex;flex-direction:column;gap:8px;margin-top:auto;padding-top:16px;border-top:1px solid var(--line)}.pack li{font-size:14px;color:var(--soft);padding-left:20px;position:relative}.pack li:before{content:"✓";position:absolute;left:0;color:var(--mint);font-size:12px}
.cta{padding:100px 0;text-align:center;background:radial-gradient(ellipse 60% 60% at 50% 0%,rgba(74,138,240,.18),transparent 70%),linear-gradient(180deg,#070b12,#0b1f3f 60%,#070b12)}
.cta h2{font-size:clamp(42px,6.4vw,84px)}.cta p{color:var(--soft);font-size:18px;max-width:540px;margin:0 auto}.cta .acts{justify-content:center}
.next{display:flex;align-items:center;gap:16px;padding:22px 24px;margin:60px auto 0;text-align:left;max-width:720px}.next span{display:flex;flex-direction:column;flex:1}.next small{font-size:13px;color:var(--muted)}.next b{font-family:var(--serif);font-weight:400;font-size:30px;line-height:1.05}.next:hover{border-color:rgba(141,185,255,.35)}
.doc{padding:80px 0 100px}.doc .upd{display:block;margin-top:18px}
.doc section{display:grid;grid-template-columns:240px 1fr;gap:36px;padding:30px 0;border-top:1px solid var(--line)}
.doc h2{font-family:var(--sans);font-weight:600;font-size:17px;line-height:1.35;letter-spacing:0;margin:0;display:flex;gap:12px}.doc h2 span{font-family:var(--mono);font-weight:400;font-size:12px;color:var(--muted);padding-top:3px}
.doc .body{display:flex;flex-direction:column;gap:14px;color:var(--soft);font-size:16px;line-height:1.7}.doc ul{padding-left:20px;display:flex;flex-direction:column;gap:8px}.doc li::marker{color:var(--accent)}
.doc .body a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.sections{margin-top:56px}
footer{border-top:1px solid var(--line);padding:64px 0 calc(28px + env(safe-area-inset-bottom,0px));color:var(--muted);font-size:14px}
.fgrid{display:grid;grid-template-columns:1.5fr 1fr 1.35fr .75fr;gap:40px}.fgrid p{max-width:340px;margin-top:18px;line-height:1.6}
.fgrid h5{font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.2em;text-transform:uppercase;margin-bottom:16px}
.fgrid ul{list-style:none;display:flex;flex-direction:column;gap:10px}.fgrid a{color:var(--soft)}.fgrid a:hover{color:#fff}
.fico li,.fico a{display:flex;align-items:center;gap:10px}.fico .fi{flex:none;color:var(--accent);opacity:.85}
.fbot{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:50px;padding-top:24px;border-top:1px solid var(--line);font-size:12.5px}.fbot nav{display:flex;gap:20px;flex-wrap:wrap}.fbot a:hover{color:#fff}
@media(max-width:900px){.cases,.cases.one .case{grid-template-columns:1fr}.doc section{grid-template-columns:1fr;gap:12px}.fgrid{grid-template-columns:1fr 1fr;gap:36px 24px}.fgrid>div:first-child{grid-column:1/-1}section.blk{padding:64px 0}}
@media(max-width:620px){.fgrid>div:nth-child(3){grid-column:1/-1;order:5}.fbot{flex-direction:column;gap:14px}.acts .btn{flex:1;padding:0 14px;white-space:nowrap}}
.svc-page h3{font-family:var(--serif);font-weight:400;letter-spacing:-.015em}
.shero{position:relative;padding:64px 0 96px;overflow:hidden;background:radial-gradient(ellipse 55% 70% at 88% 18%,rgba(29,99,216,.32),transparent 70%)}
.shero:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.08) 1px,transparent 1.5px);background-size:24px 24px;-webkit-mask-image:radial-gradient(ellipse 60% 70% at 75% 35%,#000,transparent 75%);mask-image:radial-gradient(ellipse 60% 70% at 75% 35%,#000,transparent 75%)}
.shero .wrap{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:56px;align-items:center}
.tag{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.tag b{font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);border:1px solid rgba(141,185,255,.35);border-radius:99px;padding:5px 12px}
.shero h1{font-size:clamp(40px,5.3vw,72px);max-width:15ch}
/* hero illustrations */
.ill{position:relative;aspect-ratio:5/4;width:100%;max-width:520px;justify-self:end;perspective:1200px}
.ill>*{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
.win{position:absolute;inset:4% 6% 12% 0;border-radius:18px;background:#0e1521;border:1px solid rgba(255,255,255,.1);box-shadow:0 50px 100px -30px rgba(0,0,0,.9);overflow:hidden;transform:rotateY(-10deg) rotateX(4deg);transform-origin:left center}
.wbar{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.03)}.wbar i{width:8px;height:8px;border-radius:50%;background:#2a3445}
.wbar span{margin-left:10px;flex:1;font-family:var(--mono);font-size:10.5px;color:var(--muted);background:rgba(255,255,255,.05);border-radius:99px;padding:4px 10px}
.wbody{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:16px;height:calc(100% - 38px)}
.wimg{border-radius:12px;background:linear-gradient(160deg,#4a8af0 0%,#1d63d8 35%,#0b1f3f 75%),#0b1f3f;position:relative;overflow:hidden}
.wimg:after{content:"";position:absolute;left:-10%;right:-10%;bottom:18%;height:30%;background:radial-gradient(ellipse at 50% 0,rgba(255,255,255,.35),transparent 60%);filter:blur(2px)}
.wcol{display:flex;flex-direction:column;gap:8px;min-width:0}.wcol b{font-family:var(--serif);font-weight:400;font-size:22px;line-height:1}
.wcol s{display:block;height:6px;border-radius:4px;background:rgba(255,255,255,.12)}.wcol s.sh{width:65%}
.wcol small{margin-top:6px;font-size:10.5px;color:var(--muted)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal i{aspect-ratio:1;border-radius:4px;background:rgba(255,255,255,.08)}.cal i.off{background:rgba(255,255,255,.03)}.cal i.on{background:#1d63d8;box-shadow:0 0 0 2px rgba(141,185,255,.5)}
.wbtn{margin-top:auto;align-self:flex-start;font-size:11px;font-weight:600;color:#fff;background:#1d63d8;border-radius:99px;padding:7px 14px}
.toast{position:absolute;right:0;bottom:4%;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:14px;background:rgba(11,20,34,.92);border:1px solid rgba(52,211,153,.35);font-size:13px;font-weight:500;box-shadow:0 20px 40px -12px rgba(0,0,0,.8)}
.toast .fi{color:var(--mint)}
.ill-web .toast{animation:rise .9s .5s cubic-bezier(.2,.7,.2,1) both,bob 4s 1.4s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-6px)}}
.ill-flow{display:flex;flex-direction:column;justify-content:center;align-items:stretch;gap:0;padding:0 6%}
.when{align-self:flex-end;display:inline-flex;align-items:center;gap:8px;margin-bottom:18px;font-family:var(--mono);font-size:11px;letter-spacing:.08em;color:var(--accent);border:1px solid rgba(141,185,255,.3);border-radius:99px;padding:6px 12px}
.node{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:16px;background:linear-gradient(180deg,#0e1521,#0a101a);border:1px solid var(--line)}
.node.ai{border-color:rgba(29,99,216,.6);background:linear-gradient(180deg,#0b1f3f,#0a101a);margin-left:10%}
.node .ico{flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(141,185,255,.1);color:var(--accent)}
.node b{display:block;font-weight:500;font-size:15px}.node small{font-size:12.5px;color:var(--muted)}
.link{position:relative;height:30px;margin-left:38px;width:2px;background:repeating-linear-gradient(180deg,rgba(141,185,255,.35) 0 4px,transparent 4px 8px)}
.link i{position:absolute;left:-3px;top:0;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px var(--accent);animation:flow 1.8s linear infinite}
.link+.node+.link i{animation-delay:.9s}
@keyframes flow{from{top:-4px;opacity:0}20%{opacity:1}80%{opacity:1}to{top:26px;opacity:0}}
.ill-phone{display:flex;align-items:center;justify-content:center}
.phone{position:relative;height:100%;aspect-ratio:9/17;border-radius:36px;padding:10px;background:#111824;border:1px solid rgba(255,255,255,.14);box-shadow:0 50px 100px -30px rgba(0,0,0,.9),inset 0 0 0 4px #0a0f18;transform:rotate(-6deg)}
.notch{position:absolute;left:50%;top:14px;width:30%;height:16px;border-radius:99px;background:#05080d;transform:translateX(-50%);z-index:2}
.pscr{height:100%;border-radius:28px;background:linear-gradient(180deg,#0b1f3f,#0a101a 45%);padding:40px 12px 14px;display:flex;flex-direction:column;gap:8px;overflow:hidden}
.ptop{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px}.ptop b{font-family:var(--serif);font-weight:400;font-size:20px}
.off{font-size:9px;font-weight:600;letter-spacing:.04em;color:#0b1f3f;background:#f7c77e;border-radius:99px;padding:3px 8px;white-space:nowrap}
.row{display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:rgba(255,255,255,.05)}
.row i{flex:none;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#4a8af0,#1d63d8)}.row i.d1{background:linear-gradient(135deg,#34d399,#0f766e)}.row i.d2{background:rgba(255,255,255,.1)}
.row b{display:block;font-size:12px;font-weight:600}.row small{font-size:10.5px;color:var(--muted)}
.sync{margin-top:auto;display:flex;align-items:center;gap:6px;font-size:9.5px;color:var(--muted)}.sync .fi{width:12px;height:12px;color:var(--accent);animation:spin 3s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.ill-code{display:flex;align-items:center}
.cw{width:100%;border-radius:16px;background:rgba(9,14,25,.96);border:1px solid rgba(141,185,255,.22);box-shadow:0 50px 100px -30px rgba(0,0,0,.9);overflow:hidden;transform:rotateY(-10deg) rotateX(4deg)}
.cwb{display:flex;align-items:center;gap:6px;padding:11px 14px;border-bottom:1px solid rgba(141,185,255,.14);background:rgba(255,255,255,.025)}.cwb i{width:9px;height:9px;border-radius:50%;background:#ff5f57}.cwb i:nth-child(2){background:#febc2e}.cwb i:nth-child(3){background:#28c840}
.cwb span{margin-left:10px;font-family:var(--mono);font-size:11px;color:#e6edf6;background:rgba(141,185,255,.1);border-radius:6px;padding:3px 9px}
.cw pre{margin:0;padding:18px 20px 22px;font-family:var(--mono);font-size:clamp(11px,1.05vw,13.5px);line-height:1.75;color:#c9d1dd;white-space:pre-wrap;overflow-wrap:anywhere}
.cw .k{color:#8db9ff}.cw .s{color:#9be7c4}.cw .n{color:#f7c77e}.cw .m{color:#34d399;font-weight:600}.cw .u{color:#e6edf6}
.cw .ok{padding:0 .5em;border-radius:5px;background:rgba(52,211,153,.14);color:#34d399;font-weight:500}
/* IoT: readings and their curve; games: a small platform scene */
.mon{display:flex;flex-direction:column;gap:12px;padding:18px;height:calc(100% - 38px)}.mon>b{font-family:var(--serif);font-weight:400;font-size:24px;line-height:1}
.mvals{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mvals span{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);font-size:20px;font-weight:600;line-height:1.25}.mvals small,.mon>small{display:block;font-size:10.5px;font-weight:400;color:var(--muted)}.mvals span:first-child{color:#f7c77e}
.mon svg{flex:1;min-height:0;width:100%}
.gscene{position:relative;height:calc(100% - 38px);background:linear-gradient(180deg,#0b1f3f,#1d63d8)}.gscene svg{position:absolute;inset:0;width:100%;height:100%}
.ghud{position:absolute;z-index:1;top:12px;left:16px;right:16px;display:flex;justify-content:space-between;font-family:var(--mono);font-size:12px;color:#fff}
.hero-p{animation:hop 2.4s ease-in-out infinite}@keyframes hop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-34px)}}
/* sections */
.svc-page section.blk h2{max-width:22ch}
.pains{list-style:none;counter-reset:p;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:36px}
.pains li{position:relative;padding:26px 24px 24px;border-radius:20px;border:1px solid var(--line);background:rgba(255,255,255,.02)}
.pains li:before{counter-increment:p;content:"0" counter(p);display:block;font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:#f7a07e;margin-bottom:18px}
.pains h3{font-size:26px;line-height:1.05;margin-bottom:10px}.pains p{color:var(--soft);font-size:14.5px}
.bento{list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:36px}
.bento li{position:relative;overflow:hidden;padding:28px;min-height:200px;border-radius:22px;border:1px solid var(--line);background:linear-gradient(180deg,#0e1521,#0a101a);display:flex;flex-direction:column;gap:10px}
.bento li:nth-child(1),.bento li:nth-child(4){background:linear-gradient(180deg,#0b1f3f,#0a101a);border-color:rgba(29,99,216,.45)}
.bento li:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.06) 1px,transparent 1.5px);background-size:20px 20px;-webkit-mask-image:linear-gradient(200deg,#000,transparent 55%);mask-image:linear-gradient(200deg,#000,transparent 55%)}
.bento .n{font-family:var(--serif);font-size:52px;line-height:.85;color:var(--azure)}
.bento h3{margin-top:auto;font-size:clamp(26px,2.4vw,32px);line-height:1}.bento p{color:var(--soft);font-size:15px;max-width:440px}
.toolrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:22px}.toolrow .eyebrow{margin-right:6px}
.tool{display:inline-flex;align-items:center;gap:8px;padding:6px 14px 6px 6px;border-radius:99px;border:1px solid var(--line2);font-size:13.5px;font-weight:500}
.tool .ic{width:28px;height:28px;border-radius:99px;font-size:10px}.tool .ic img{width:16px;height:16px}
.tline{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:40px;position:relative}
.tline:before{content:"";position:absolute;left:22px;right:22px;top:22px;height:1px;background:linear-gradient(90deg,var(--accent),rgba(141,185,255,.15))}
.tline .dot{position:relative;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:var(--bg);border:1px solid rgba(141,185,255,.45);font-family:var(--mono);font-size:12px;color:var(--accent);margin-bottom:20px}
.tline li:first-child .dot{background:#1d63d8;border-color:#1d63d8;color:#fff}
.tline h3{font-size:26px;line-height:1.05;margin-bottom:8px}.tline p{color:var(--soft);font-size:14.5px}
.plead{color:var(--fg);font-family:var(--serif);font-size:clamp(26px,2.8vw,36px);line-height:1.12;letter-spacing:-.015em;max-width:30ch;margin-top:12px}
.faqgrid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:56px;align-items:start}.faqgrid .btn{margin-top:10px}
.qas details{border-top:1px solid var(--line)}.qas details:last-child{border-bottom:1px solid var(--line)}
.qas summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:20px 0;font-family:var(--serif);font-size:clamp(20px,1.8vw,24px);line-height:1.2}
.qas summary::-webkit-details-marker{display:none}
.pm{flex:none;position:relative;width:32px;height:32px;border-radius:50%;border:1px solid var(--line2);transition:transform .4s,background .3s,border-color .3s}
.pm:before,.pm:after{content:"";position:absolute;left:50%;top:50%;width:11px;height:1.5px;background:#fff;transform:translate(-50%,-50%)}.pm:after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .4s}
details[open] .pm{background:#1d63d8;border-color:#1d63d8;transform:rotate(180deg)}details[open] .pm:after{transform:translate(-50%,-50%) rotate(0)}
.qas details p{padding:0 48px 22px 0;color:var(--soft);font-size:16px}
@media(max-width:900px){.shero .wrap{grid-template-columns:1fr;gap:40px}.ill{justify-self:center;max-width:460px}.pains{grid-template-columns:1fr}.bento{grid-template-columns:1fr}.bento li{min-height:0}.tline{grid-template-columns:1fr 1fr;row-gap:34px}.tline:before{display:none}.faqgrid{grid-template-columns:1fr;gap:16px}.qas details p{padding-right:0}}
@media(max-width:560px){.tline{grid-template-columns:1fr}.shero{padding:40px 0 64px}.ill-phone,.ill-web{aspect-ratio:1/1}.wcol b{font-size:18px}.wbody{grid-template-columns:.8fr 1.2fr}.toast{bottom:-3%;padding:10px 14px;font-size:12px}}
@media (prefers-reduced-motion:reduce){.ill *,.ill>*{animation:none!important}}
[data-l]{display:none}html[lang=fr] [data-l=fr],html[lang=en] [data-l=en]{display:contents}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;

function head({ lang, title, desc, canonical, alt }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0b1f3f">
<link rel="canonical" href="${SITE.url}${canonical}">${alt ? `\n<link rel="alternate" hreflang="fr" href="${SITE.url}${alt.fr}">\n<link rel="alternate" hreflang="en" href="${SITE.url}${alt.en}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE.url}${canonical}">
<meta property="og:image" content="${SITE.url}/assets/portrait.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/fonts.css">
<style>${CSS}</style>
</head>
<body id="top">
`;
}

/** Header and footer. `other` is the same page's address in the other language (null when both share one address). */
function header(lang, other) {
  const t = COPY[lang], n = t.nav, o = lang === 'fr' ? 'en' : 'fr';
  const lang_ = other
    ? `<a class="lang" href="${other}" hreflang="${o}" data-set-lang="${o}" aria-label="${esc(t.a11y.switchLang)}">${o.toUpperCase()}</a>`
    : `<button class="lang" type="button" data-toggle-lang aria-label="${esc(t.a11y.switchLang)}">${o.toUpperCase()}</button>`;
  return `<header>
  <a class="logo" href="/" aria-label="Commit AI"><img src="/assets/logo.svg" alt="">Commit <b>AI</b></a>
  <nav aria-label="${esc(t.a11y.menu)}"><a href="/#services">${esc(n.services)}</a><a href="/#work-head">${esc(n.work)}</a><a href="/#process">${esc(n.process)}</a><a href="/#tarifs">${esc(n.pricing)}</a><a href="/#journey">${esc(n.journey)}</a><a href="/#faq">${esc(n.faq)}</a><a href="/#contact">${esc(n.contact)}</a></nav>
  <div class="hd-r">${lang_}<a class="btn btn-light" href="/#contact">${esc(n.cta)}</a></div>
</header>
`;
}

function footer(lang) {
  const t = COPY[lang], f = t.footer;
  return `<footer>
  <div class="wrap">
    <div class="fgrid">
      <div><a class="logo" href="/" aria-label="Commit AI"><img src="/assets/logo.svg" alt="">Commit <b>AI</b></a><p>${esc(f.tagline)}</p></div>
      <div><h5>${esc(t.nav.services)}</h5><ul>${SITE.serviceOrder.map((id) => `<li><a href="${path(id, lang)}">${esc(t.services.items[id].title)}</a></li>`).join('')}</ul></div>
      <div><h5>${esc(t.nav.contact)}</h5><ul class="fico">
        <li><a href="mailto:${SITE.email}">${svg('mail')}<span>${SITE.email}</span></a></li>
        <li><a href="${wa(lang)}" target="_blank" rel="noopener noreferrer">${svg('wa')}<span>${SITE.whatsapp.display}</span></a></li>
        <li>${svg('pin')}<span>${esc(f.location)}</span></li>
      </ul></div>
      <div><h5>Social</h5><ul class="fico">
        <li><a href="${SITE.linkedin.url}" target="_blank" rel="noopener noreferrer">${svg('li')}<span>LinkedIn</span></a></li>
        <li><a href="${SITE.github.url}" target="_blank" rel="noopener noreferrer">${svg('gh')}<span>GitHub</span></a></li>
        <li><a href="${SITE.instagram}" target="_blank" rel="noopener noreferrer">${svg('ig')}<span>Instagram</span></a></li>
      </ul></div>
    </div>
    <div class="fbot">
      <span>${esc(f.copy)} · ${esc(f.photos)}</span>
      <nav><a href="${path('legal', lang)}">${esc(t.legal.notice)}</a><a href="${path('privacy', lang)}">${esc(t.legal.privacy)}</a><a href="#top">${esc(f.top)} ↑</a></nav>
    </div>
  </div>
</footer>
`;
}

// a language link remembers the choice for the home page; a two-language page shows the saved or browser language
const SCRIPT = `<script>
(function(){
  var h=document.documentElement;
  function save(l){try{localStorage.setItem('ca-lang',l)}catch(e){}}
  document.querySelectorAll('[data-set-lang]').forEach(function(a){a.addEventListener('click',function(){save(a.getAttribute('data-set-lang'))})});
  if(document.querySelector('[data-l]')){
    var q=new URLSearchParams(location.search).get('lang'),l=null;try{l=localStorage.getItem('ca-lang')}catch(e){}
    l=q==='fr'||q==='en'?q:l==='fr'||l==='en'?l:/^fr\\b/i.test(navigator.language||'')?'fr':'en';h.lang=l;
    document.querySelectorAll('[data-toggle-lang]').forEach(function(b){b.addEventListener('click',function(){h.lang=h.lang==='fr'?'en':'fr';save(h.lang);sync()})});
    function sync(){var m=document.querySelector('[data-l="'+h.lang+'"] meta-data');if(m){document.title=m.getAttribute('data-title');document.querySelector('meta[name=description]').setAttribute('content',m.getAttribute('data-desc'))}}
    sync();
  }
})();
</script>
`;

// ---------- pages ----------
const text = (s, lang) => {
  const [a, b] = s.split('{privacy}');
  return b === undefined ? esc(s) : `${esc(a)}<a href="${path('privacy', lang)}">${esc(COPY[lang].legal.privacyLink)}</a>${esc(b)}`;
};

function legalMain(doc, lang) {
  const ui = UI[lang];
  return `<main class="doc"><div class="wrap" style="max-width:920px">
  <a class="back" href="/">${svg('back')}${esc(ui.home)}</a>
  <h1>${esc(doc.title)}</h1>
  <p class="lead">${esc(doc.lead)}</p>
  <span class="eyebrow upd">${esc(ui.updated)}${lang === 'fr' ? ' : ' : ': '}${esc(UPDATED[lang])}</span>
  <div class="sections">${doc.sections.map((s, i) => `
    <section><h2><span>0${i + 1}</span>${esc(s.h)}</h2><div class="body">${s.body.map((b) => Array.isArray(b) ? `<ul>${b.map((li) => `<li>${text(li, lang)}</li>`).join('')}</ul>` : `<p>${text(b, lang)}</p>`).join('')}</div></section>`).join('')}
  </div>
</div></main>
`;
}

function pack(p, i, pr) {
  return `<article class="pack${p.hot ? ' hot' : ''}"><div class="top"><span>0${i + 1}</span>${p.hot ? `<em>${esc(pr.hot)}</em>` : `<span>${esc(p.dur)}</span>`}</div><h3>${esc(p.t)}</h3><div class="for">${esc(p.for)}</div><div class="price">${p.price ? `<span class="from">${esc(pr.from)}</span>${p.price}<small>${esc(pr.ht)} · ${esc(p.eur)}</small>` : `${esc(pr.quote)}<small>${esc(pr.afterCall)}</small>`}</div><ul>${p.li.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></article>`;
}

// the hero illustration of each service, drawn in HTML and CSS (the words come from SERVICES[lang][id].mock)
function illustration(id, m) {
  if (id === 'web') {
    const cal = Array.from({ length: 21 }, (_, k) => `<i${k === 10 ? ' class="on"' : k % 7 === 6 || k < 3 ? ' class="off"' : ''}></i>`).join('');
    return `<div class="ill ill-web" aria-hidden="true"><div class="win">
  <div class="wbar"><i></i><i></i><i></i><span>${esc(m.url)}</span></div>
  <div class="wbody"><div class="wimg"></div><div class="wcol"><b>${esc(m.title)}</b><s></s><s class="sh"></s><small>${esc(m.pick)}</small><div class="cal">${cal}</div><span class="wbtn">${esc(m.book)}</span></div></div>
</div><div class="toast">${svg('check')}${esc(m.paid)}</div></div>`;
  }
  if (id === 'automation') {
    const node = (ic, b, s, cls = '') => `<div class="node${cls}"><span class="ico">${ic}</span><span><b>${esc(b)}</b><small>${esc(s)}</small></span></div>`;
    return `<div class="ill ill-flow" aria-hidden="true">
  <span class="when">${svg('clock')}${esc(m.when)}</span>
  ${node(svg('mail'), m.n1, m.n1s)}<div class="link"><i></i></div>${node(svg('spark'), m.n2, m.n2s, ' ai')}<div class="link"><i></i></div>${node(svg('chart'), m.n3, m.n3s)}
</div>`;
  }
  if (id === 'mobile') {
    return `<div class="ill ill-phone" aria-hidden="true"><div class="phone"><div class="notch"></div><div class="pscr">
  <div class="ptop"><b>${esc(m.title)}</b><span class="off">${esc(m.badge)}</span></div>
  ${m.items.map(([a, b], k) => `<div class="row"><i class="d${k}"></i><span><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`).join('')}
  <small class="sync">${svg('sync')}${esc(m.sync)}</small>
</div></div></div>`;
  }
  if (id === 'iot') {
    return `<div class="ill ill-web" aria-hidden="true"><div class="win">
  <div class="wbar"><i></i><i></i><i></i><span>${esc(m.url)}</span></div>
  <div class="mon"><b>${esc(m.title)}</b><div class="mvals">${m.vals.map((v, k) => `<span><small>${esc(m.labels[k])}</small>${esc(v)}</span>`).join('')}</div><small>${esc(m.chart)}</small>
  <svg viewBox="0 0 300 90" preserveAspectRatio="none" fill="none"><path d="M0 34H300" stroke="#f7c77e" stroke-dasharray="4 5" opacity=".7" vector-effect="non-scaling-stroke"/><path d="M0 66C20 60 34 72 54 66S90 58 108 64s36 8 56 0 34-4 50-2 30-12 46-28 24-18 40-20V90H0z" fill="#1d63d8" opacity=".28"/><path d="M0 66C20 60 34 72 54 66S90 58 108 64s36 8 56 0 34-4 50-2 30-12 46-28 24-18 40-20" stroke="#8db9ff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>
</div><div class="toast">${svg('check')}${esc(m.alert)}</div></div>`;
  }
  if (id === 'game') {
    const coin = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#f7c77e"/><circle cx="${x}" cy="${y}" r="3.5" fill="#0b1f3f" opacity=".35"/>`;
    return `<div class="ill ill-web" aria-hidden="true"><div class="win">
  <div class="wbar"><i></i><i></i><i></i><span>${esc(m.url)}</span></div>
  <div class="gscene"><div class="ghud"><span>${esc(m.level)}</span><span>${esc(m.score)}</span></div>
  <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice"><path d="M0 220 70 140l60 60 80-100 90 110 50-50 50 50v70H0z" fill="#0b1f3f" opacity=".45"/><path d="M0 240h170v40H0zM220 240h180v40H220z" fill="#070b12"/><path d="M0 240h170v7H0zM220 240h180v7H220z" fill="#34d399"/><path d="M190 168h84v12h-84zM300 122h70v12h-70z" fill="#8db9ff"/>${coin(212, 148)}${coin(232, 148)}${coin(252, 148)}${coin(335, 100)}<g class="hero-p"><rect x="96" y="204" width="30" height="36" rx="9" fill="#fff"/><circle cx="108" cy="218" r="3" fill="#0b1f3f"/><circle cx="118" cy="218" r="3" fill="#0b1f3f"/></g><path d="m330 240 10-18 10 18zM350 240l10-18 10 18z" fill="#f7a07e"/></svg></div>
</div><div class="toast">${svg('check')}${esc(m.toast)}</div></div>`;
  }
  const [k1, k2, k3, k4] = m.keys.map((k) => `<span class="k">"${esc(k)}"</span>`);
  return `<div class="ill ill-code" aria-hidden="true"><div class="cw">
  <div class="cwb"><i></i><i></i><i></i><span>${esc(m.file)}</span></div>
  <pre><span class="m">GET</span> <span class="u">${esc(m.req)}</span>

<span class="u">HTTP/1.1</span> <span class="ok">200 OK</span>
[
  { ${k1}: <span class="n">1042</span>,
    ${k2}: <span class="s">${esc(m.vals[0])}</span>,
    ${k3}: <span class="n">25000</span>,
    ${k4}: <span class="s">${esc(m.vals[1])}</span> }
]</pre>
</div></div>`;
}

function serviceMain(id, lang) {
  const t = COPY[lang], ui = UI[lang], card = t.services.items[id], txt = SERVICES[lang][id], tt = SERVICE_TITLES[lang][id];
  const i = SITE.serviceOrder.indexOf(id), next = SITE.serviceOrder[(i + 1) % SITE.serviceOrder.length];
  const tools = SERVICE_TOOLS[id].map((name) => SITE.stack.find((s) => s.name === name)).filter(Boolean);
  const initials = (n) => { const w = n.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean), caps = w[0].match(/[A-Z]/g) || []; if (w.length > 1) return (w[0][0] + w[1][0]).toUpperCase(); return (caps.length >= 2 && caps.length < w[0].length ? caps.slice(0, 2).join('') : w[0].slice(0, 2)).toUpperCase(); };
  const cases = t.work.items.map((w, k) => ({ ...w, img: IMG[k] })).filter((w) => w.service === id);
  const pr = t.pricing, n2 = (k) => String(k + 1).padStart(2, '0');
  return `<main class="svc-page">
<section class="shero"><div class="wrap">
  <div>
    <a class="back" href="/#services">${svg('back')}${esc(ui.back)}</a>
    <span class="tag"><b>${esc(ui.kicker)} ${n2(i)}</b><span class="eyebrow">${esc(card.title)}</span></span>
    <h1>${esc(txt.headline)}</h1>
    <p class="lead">${esc(txt.intro)}</p>
    <div class="acts"><a class="btn btn-light" href="/#contact">${esc(t.nav.cta)}${svg('arrow')}</a><a class="btn btn-ghost" href="${wa(lang)}" target="_blank" rel="noopener noreferrer">${svg('wa')}WhatsApp</a></div>
  </div>
  ${illustration(id, txt.mock)}
</div></section>

<section class="blk"><div class="wrap">
  <span class="eyebrow">${esc(ui.painsK)}</span><h2>${esc(tt.pains)}</h2>
  <ol class="pains">${txt.pains.map((p) => `<li><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`).join('')}</ol>
</div></section>

<section class="blk"><div class="wrap">
  <span class="eyebrow">${esc(ui.builds)}</span><h2>${esc(tt.builds)}</h2>
  <ul class="bento">${txt.builds.map((b, k) => `<li><span class="n">${n2(k)}</span><h3>${esc(b.t)}</h3><p>${esc(b.d)}</p></li>`).join('')}</ul>
  <div class="toolrow"><span class="eyebrow">${esc(ui.with)}</span>${tools.map((x) => `<span class="tool"><span class="ic">${x.icon ? `<img src="/assets/stack/${x.icon}.svg" alt="" width="18" height="18" loading="lazy">` : initials(x.name)}</span>${esc(x.name)}</span>`).join('')}</div>
</div></section>

<section class="blk"><div class="wrap">
  <span class="eyebrow">${esc(ui.stepsK)}</span><h2>${esc(tt.steps)}</h2>
  <ol class="tline">${txt.steps.map((s, k) => `<li><span class="dot">${n2(k)}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol>
</div></section>
${cases.length ? `
<section class="blk"><div class="wrap">
  <span class="eyebrow">${esc(ui.examples)}</span>
  <div class="cases${cases.length === 1 ? ' one' : ''}">${cases.map((c) => `<article class="case glass"><img src="/assets/${c.img}" alt="${esc(c.title)}" width="960" height="600" loading="lazy"><div><span class="who">${esc(c.client)} · ${esc(c.year)}</span><h3>${esc(c.title)}</h3><span class="res">${esc(c.result)}</span><p>${esc(c.desc)}</p>${c.url ? `<a class="btn btn-ghost" href="${c.url}" target="_blank" rel="noopener noreferrer"><svg class="fi" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>${esc(ui.visit)}</a>` : ''}</div></article>`).join('')}</div>
</div></section>` : ''}

<section class="blk"><div class="wrap">
  <span class="eyebrow">${esc(pr.kicker)}</span><p class="plead">${esc(tt.price)}</p>
  <div class="packs">${PACKS[id].map((k) => pack(pr.packs[k], k, pr)).join('')}</div>
</div></section>

<section class="blk"><div class="wrap faqgrid">
  <div><span class="eyebrow">${esc(ui.faqK)}</span><h2>${esc(tt.faq)}</h2><a class="btn btn-ghost" href="${wa(lang)}" target="_blank" rel="noopener noreferrer">${svg('wa')}${esc(ui.ask)}</a></div>
  <div class="qas">${txt.faq.map(([q, a]) => `<details><summary>${esc(q)}<span class="pm" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>

<section class="cta"><div class="wrap">
  <h2>${esc(txt.cta.t)}</h2><p>${esc(txt.cta.d)}</p>
  <div class="acts"><a class="btn btn-light" href="/#contact">${esc(t.nav.cta)}${svg('arrow')}</a><a class="btn btn-ghost" href="${wa(lang)}" target="_blank" rel="noopener noreferrer">${svg('wa')}WhatsApp</a></div>
  <a class="next glass" href="${path(next, lang)}"><span><small>${esc(ui.next)}</small><b>${esc(t.services.items[next].title)}</b></span>${svg('arrow', 22)}</a>
</div></section>
</main>
`;
}

function notFoundMain(lang) {
  const ui = UI[lang];
  return `<main class="doc" style="min-height:60vh"><div class="wrap" style="max-width:820px">
  <span class="eyebrow">404</span><h1>${esc(ui.notFound)}</h1><p class="lead">${esc(ui.notFoundLead)}</p>
  <div class="acts"><a class="btn btn-light" href="/">${svg('back')}${esc(ui.home)}</a><a class="btn btn-ghost" href="/#contact">${esc(COPY[lang].nav.contact)}</a></div>
</div></main>
`;
}

// ---------- write ----------
const written = [];
function write(rel, html) {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  written.push(rel);
}
const fileFor = (p) => p.replace(/^\//, '') + '.html';

/** One page per language; when both languages share an address, both bodies go in one page. */
function emit({ key, title, desc, main }) {
  const p = SITE.paths[key] || null;
  const fr = p ? p.fr : null, en = p ? p.en : null;
  if (p && fr !== en) {
    for (const lang of ['fr', 'en']) {
      const other = lang === 'fr' ? en : fr;
      write(fileFor(p[lang]), head({ lang, title: title(lang), desc: desc(lang), canonical: p[lang], alt: p }) + header(lang, other) + main(lang) + footer(lang) + SCRIPT + '</body>\n</html>\n');
    }
  } else {
    const both = ['fr', 'en'].map((lang) => `<div data-l="${lang}"><meta-data data-title="${esc(title(lang))}" data-desc="${esc(desc(lang))}"></meta-data>${header(lang, null)}${main(lang)}${footer(lang)}</div>\n`).join('');
    write(p ? fileFor(fr) : `${key}.html`, head({ lang: 'fr', title: title('fr'), desc: desc('fr'), canonical: p ? fr : '/' }).replace('<link rel="canonical"', p ? '<link rel="canonical"' : '<meta name="robots" content="noindex"><link rel="canonical"') + both + SCRIPT + '</body>\n</html>\n');
  }
}

emit({ key: 'legal', title: (l) => `${LEGAL[l].title} · Commit AI`, desc: (l) => LEGAL[l].lead, main: (l) => legalMain(LEGAL[l], l) });
emit({ key: 'privacy', title: (l) => `${PRIVACY[l].title} · Commit AI`, desc: (l) => PRIVACY[l].lead, main: (l) => legalMain(PRIVACY[l], l) });
for (const id of SITE.serviceOrder) {
  emit({ key: id, title: (l) => `${COPY[l].services.items[id].title} · Commit AI`, desc: (l) => COPY[l].services.items[id].desc, main: (l) => serviceMain(id, l) });
}
emit({ key: '404', title: (l) => `${UI[l].notFound} · Commit AI`, desc: (l) => UI[l].notFoundLead, main: notFoundMain });

console.log(`pages: ${written.length} written\n  ${written.join('\n  ')}`);
