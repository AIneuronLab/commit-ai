/**
 * Pixel proposal for the home page, shown at /?design=pixel next to the current page (which stays untouched).
 * The page plays like a game you scroll through: the hero is the title screen (Commit AI: what it does, what it is,
 * what it strives for), then five levels in order (projects, services, process, about, contact). An XP bar under the
 * header fills as you go, the menu marks the level you are on, and each new level is announced once.
 * The pixel font is kept for the big titles and numbers; everything you read is in Inter.
 * Optional 8-bit sounds (off by default) and the logo's squares as physical blocks at the end.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MessageCircle, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../i18n';
import { CORE_BOX, LOGO_DARK } from '../brand/logoData';
import { LogoMark } from '../brand/Logo';
import { SITE, waLink } from '../data/site';
import { STACK } from '../data/stack';
import github from '../data/github.json';
import { SITE_ACTIVITY } from '../data/projects';
import { servicePath, type ServiceId } from '../lib/route';
import { useCases } from './content';
import { PixelPlayground } from './PixelPlayground';
import { PixelCoder } from './PixelCoder';
import { onSoundChange, setSound, sfx, soundOn } from './sfx';
import './pixel.css';

/** The labels this layout adds. */
const UI = {
  fr: {
    levels: ['Projets', 'Services', 'Méthode', 'À propos', 'Contact'],
    level: 'Niveau',
    unlocked: 'débloqué',
    book: 'Réserver un appel',
    seeWork: 'Voir les projets',
    sound: { on: 'Couper le son', off: 'Activer les sons 8-bit' },
    hud: 'Commit AI · Ingénierie IA & logicielle · Dakar',
    lead: 'Nous concevons et livrons des logiciels sur mesure : automatisation, sites web, applications mobiles, API et IA. Du premier message à la mise en production.',
    speaker: 'Commit AI',
    title: 'Nous concevons et livrons vos logiciels sur mesure',
    place: 'Dakar · Sénégal',
    creed: [
      { icon: 'automation', t: 'Ce que nous faisons', d: 'Des outils sur mesure qui retirent le travail répétitif : automatisations, web, mobile, API et IA.' },
      { icon: 'flag', t: 'Ce que nous sommes', d: 'Un studio d’ingénierie IA et logicielle basé à Dakar, qui écrit, déploie et maintient son propre code.' },
      { icon: 'star', t: 'Ce que nous visons', d: 'Des logiciels réellement utilisés, mis en production, et du temps gagné que l’on mesure.' },
    ],
    scores: ['Projets livrés', 'Contributions GitHub', 'Pays d’expérience', 'Services, 1 contact'],
    work: { title: 'Des projets réels, en production.', lead: 'Pas une liste d’outils : ce qui a été construit, pour qui, et ce que ça a changé.' },
    project: 'Projet',
    done: 'Livré',
    need: 'Le besoin',
    result: 'Résultat',
    tools: 'Outils',
    live: 'Voir le site',
    gh: { title: 'Le code, en public', desc: 'Chaque jour de travail laisse une trace : API, agents IA, automatisations et prototypes.', cta: 'Profil GitHub', label: 'contributions en 12 mois' },
    services: { title: 'Quatre métiers, un seul interlocuteur.' },
    process: { title: 'Trois étapes, aucune surprise.' },
    about: { title: 'Derrière Commit AI.', p1: 'Joueur 1', role: 'Fondateur · ingénieur IA & logiciel', online: 'Disponible pour de nouveaux projets', saves: 'Parcours' },
    end: { hud: 'Continuer ?', title: 'Parlons de votre projet.', lead: 'Un premier échange suffit pour savoir si nous pouvons vous aider. Réponse personnelle, en général le jour même.', wa: 'WhatsApp' },
    play: { drop: 'Faire tomber', rebuild: 'Reconstruire le logo', hint: 'Attrapez un bloc et lancez-le.', hintTouch: 'Touchez les blocs pour les faire sauter.' },
  },
  en: {
    levels: ['Projects', 'Services', 'Process', 'About', 'Contact'],
    level: 'Level',
    unlocked: 'unlocked',
    book: 'Book a call',
    seeWork: 'View projects',
    sound: { on: 'Mute sounds', off: 'Turn on 8-bit sounds' },
    hud: 'Commit AI · AI & software engineering · Dakar',
    lead: 'We design and ship custom software: automation, websites, mobile apps, APIs and AI. From the first message to production.',
    speaker: 'Commit AI',
    title: 'We design and ship your custom software',
    place: 'Dakar · Senegal',
    creed: [
      { icon: 'automation', t: 'What we do', d: 'Custom tools that remove repetitive work: automation, web, mobile, APIs and AI.' },
      { icon: 'flag', t: 'What we are', d: 'An AI and software engineering studio based in Dakar that writes, ships and maintains its own code.' },
      { icon: 'star', t: 'What we strive for', d: 'Software people actually use, running in production, and time saved that we measure.' },
    ],
    scores: ['Projects shipped', 'GitHub contributions', 'Countries of experience', 'Services, 1 contact'],
    work: { title: 'Real projects, in production.', lead: 'Not a list of tools: what was built, for whom, and what it changed.' },
    project: 'Project',
    done: 'Shipped',
    need: 'The need',
    result: 'Result',
    tools: 'Tools',
    live: 'Visit the site',
    gh: { title: 'The code, in public', desc: 'Every working day leaves a trace: APIs, AI agents, automations and prototypes.', cta: 'GitHub profile', label: 'contributions in 12 months' },
    services: { title: 'Four crafts, one point of contact.' },
    process: { title: 'Three steps, no surprises.' },
    about: { title: 'Behind Commit AI.', p1: 'Player 1', role: 'Founder · AI & software engineer', online: 'Taking on new projects', saves: 'Experience' },
    end: { hud: 'Continue?', title: 'Let’s talk about your project.', lead: 'One conversation is enough to know whether we can help. A personal reply, usually the same day.', wa: 'WhatsApp' },
    play: { drop: 'Drop the blocks', rebuild: 'Rebuild the logo', hint: 'Grab a block and throw it.', hintTouch: 'Tap the blocks to make them jump.' },
  },
} as const;
const LEVEL_IDS = ['work', 'services', 'process', 'about', 'contact'] as const;

/* ---- pixel icons: '#' = current colour, 'o' = night blue, '+' = white ---- */
const ICON = {
  star: ['....#....', '...###...', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '##.....##'],
  coin: ['..####..', '.######.', '###oo###', '##o#####', '##o#####', '###oo###', '.######.', '..####..'],
  flag: ['#.......', '######..', '#######.', '######..', '#.......', '#.......', '#.......', '###.....'],
  heart: ['.##...##.', '####.####', '#+#######', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  automation: ['.....##...', '....##....', '...##.....', '..######..', '.....##...', '....##....', '...##.....', '..##......'],
  web: ['##########', '#+#+#+####', '##########', '#........#', '#.###....#', '#........#', '#.#####..#', '#........#', '##########'],
  mobile: ['.######.', '.#oooo#.', '.#oooo#.', '.#oooo#.', '.#oooo#.', '.#oooo#.', '.######.', '.###+##.', '.######.'],
  api: ['##########', '#+#......#', '##########', '..........', '##########', '#+#......#', '##########', '..........', '##########', '#+#......#', '##########'],
  check: ['.......##', '......##.', '##...##..', '.##.##...', '..###....', '...#.....'],
} as const;
type IconName = keyof typeof ICON;

function Pix({ name, size = 24, className = '' }: { name: IconName; size?: number; className?: string }) {
  const rows = ICON[name];
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  return (
    <svg width={size} height={(size * h) / w} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={className} aria-hidden="true">
      {rows.flatMap((r, y) => [...r].map((ch, x) => (ch === '.' ? null : (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={ch === 'o' ? '#0b1f3f' : ch === '+' ? '#ffffff' : 'currentColor'} />
      ))))}
    </svg>
  );
}

const SERVICE_ICON: Record<ServiceId, IconName> = { automation: 'automation', web: 'web', mobile: 'mobile', api: 'api' };
const TOOLS: Record<string, string[]> = { 'web-0': ['React', 'TypeScript', 'Wave', 'Cloudflare'], 'mobile-0': ['Python', 'CNN', 'FastAPI', 'Docker'] };
const nf = (n: number, lang: string) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');

/** Pixel stars, placed the same way on every visit. */
function starField(n: number, seed: number, w = 1600, h = 760) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => `${Math.round(r() * w / 4) * 4}px ${Math.round(r() * h / 4) * 4}px 0 0 ${r() > 0.7 ? '#8DB9FF' : 'rgb(255 255 255 / 0.55)'}`).join(',');
}
const STARS_SMALL = starField(70, 7);
const STARS_BIG = starField(16, 31);

function GithubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.8 18.3 5 18.3 5c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.2.9 2.3v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

/** The C of the logo redrawn as flat square pixels, popping in ring by ring. */
function PixelMark({ className = '' }: { className?: string }) {
  const fill = ['#1D63D8', '#4A8AF0', '#8DB9FF'];
  const snap = (v: number) => Math.round(v / 4) * 4;
  const [cx, cy, cs] = CORE_BOX;
  return (
    <svg viewBox="0 0 200 200" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {LOGO_DARK.blocks.map(([x, y, s, , , , band], i) => (
        <rect key={i} className="px-pop" x={snap(x)} y={snap(y)} width={Math.max(4, snap(s))} height={Math.max(4, snap(s))} fill={fill[band]}
          style={{ animationDelay: `${band * 0.25 + (i % 15) * 0.03}s` }} />
      ))}
      <rect className="px-core" x={snap(cx) - 8} y={snap(cy) - 8} width={snap(cs) + 16} height={snap(cs) + 16} fill="#8DB9FF" opacity={0.25} />
      <rect className="px-pop" x={snap(cx)} y={snap(cy)} width={snap(cs)} height={snap(cs)} fill="#FFFFFF" style={{ animationDelay: '0.9s' }} />
      <rect x={snap(cx) + 4} y={snap(cy) + 4} width={8} height={8} fill="#8DB9FF" />
    </svg>
  );
}

/** The portrait drawn at 48 px and scaled up: a sprite. The real photo appears on hover or focus. */
function PixelPortrait({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image();
    img.src = '/portrait.jpg';
    img.onload = () => {
      const c = ref.current;
      if (!c) return;
      const n = 48;
      c.width = n; c.height = n;
      const g = c.getContext('2d')!;
      const r = n / img.width;
      g.drawImage(img, 0, -img.height * r * 0.06, n, img.height * r);
    };
  }, []);
  return (
    <div className="px-portrait" tabIndex={0}>
      <canvas ref={ref} aria-hidden="true" />
      <img src="/portrait.jpg" alt={alt} loading="lazy" style={{ objectPosition: '50% 12%' }} />
    </div>
  );
}

function Bar({ value }: { value: number }) {
  const on = Math.round(value * 2);
  return <span className="px-bar" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < on ? 'on' : ''} />)}</span>;
}

const avg = (g: string) => { const l = STACK.filter((s) => s.group === g).map((s) => s.level); return l.reduce((a, b) => a + b, 0) / l.length; };

/**
 * Where the reader is: the level (section) crossing the upper part of the screen, and how far through it they are.
 * -1 while still on the title screen.
 */
function useLevel() {
  const [state, setState] = useState({ level: -1, progress: 0 });
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = innerHeight * 0.4;
      let level = -1, progress = 0;
      LEVEL_IDS.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= line) { level = i; progress = Math.min(1, Math.max(0, (line - r.top) / r.height)); }
      });
      // the last level is short: it is complete once the page bottom is reached
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { level = LEVEL_IDS.length - 1; progress = 1; }
      setState((s) => (s.level === level && Math.abs(s.progress - progress) < 0.02 ? s : { level, progress }));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return state;
}

/** Blocks marked .px-reveal step in the first time they come into view. */
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.px-reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Kicker({ n, label, of }: { n: number; label: string; of: string }) {
  return <p className="px-kicker"><Pix name="star" size={14} className="text-[var(--mint)]" />{of} {n} · {label}</p>;
}

export function HomePixel({ onStart }: { onStart: () => void }) {
  const { t, lang, toggleLang } = useApp();
  const u = UI[lang];
  const cases = useCases();
  const { level, progress } = useLevel();
  useReveal();

  // sound switch, and a hover blip and click beep on every link and button
  const [sound, setSoundState] = useState(soundOn);
  useEffect(() => onSoundChange(setSoundState), []);
  const lastHover = useRef<Element | null>(null);
  const onOver = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = (e.target as Element).closest('a, button');
    if (el && el !== lastHover.current) sfx.hover();
    lastHover.current = el;
  };
  const onClick = (e: React.MouseEvent) => { if ((e.target as Element).closest('a, button')) sfx.click(); };

  // a new level is announced once, with a short jingle
  const best = useRef(-1);
  const [toast, setToast] = useState<{ n: number; key: number } | null>(null);
  useEffect(() => {
    if (level <= best.current) return;
    best.current = level;
    if (level < 0) return;
    setToast({ n: level, key: Date.now() });
    sfx.level();
    const id = setTimeout(() => setToast(null), 1900);
    return () => clearTimeout(id);
  }, [level]);

  const skills = (['ai', 'backend', 'automation', 'web'] as const).map((g) => ({ g, label: t.stack.groups[g], v: avg(g) }));
  const scores: { icon: IconName; value: string; label: string; color: string }[] = [
    { icon: 'star', value: t.metrics[0].value, label: u.scores[0], color: 'var(--light)' },
    { icon: 'coin', value: nf(github.contributions, lang), label: u.scores[1], color: 'var(--mint)' },
    { icon: 'flag', value: t.metrics[2].value, label: u.scores[2], color: 'var(--mid)' },
    { icon: 'heart', value: t.metrics[1].value, label: u.scores[3], color: 'var(--light)' },
  ];

  return (
    <div className="px min-h-screen" onPointerOver={onOver} onClickCapture={onClick}>
      {/* header: menu = the levels, an XP bar that fills as you scroll */}
      <header className="px-header sticky top-0 z-40">
        <div className="px-wrap flex h-16 items-center justify-between gap-4">
          <a href="/?design=pixel" aria-label="Commit AI" className="flex shrink-0 items-center gap-3">
            <LogoMark size={30} variant="dark" />
            <span className="px-p text-[12px] leading-none">COMMIT <span className="text-[var(--mid)]">AI</span></span>
          </a>
          <nav className="px-nav hidden items-center gap-7 lg:flex" aria-label={t.a11y.menu}>
            {LEVEL_IDS.slice(0, 4).map((id, i) => <a key={id} href={`#${id}`} aria-current={level === i ? 'true' : undefined}>{u.levels[i]}</a>)}
          </nav>
          <div className="flex items-center gap-1.5">
            <span className="px-hud mr-2 text-[11px] text-[var(--light)] lg:hidden" aria-live="polite">{level >= 0 ? `${u.level} ${level + 1}/5` : ''}</span>
            <button type="button" onClick={() => { setSound(!sound); if (!sound) sfx.coin(); }} className="grid h-10 w-10 cursor-pointer place-items-center text-[var(--muted)] hover:text-white" aria-pressed={sound} aria-label={sound ? u.sound.on : u.sound.off} title={sound ? u.sound.on : u.sound.off}>
              {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button type="button" onClick={toggleLang} className="px-hud h-10 cursor-pointer px-2 hover:text-white" aria-label={t.a11y.switchLang}>{lang === 'fr' ? 'EN' : 'FR'}</button>
            <button type="button" onClick={onStart} className="px-btn px-btn-sm px-hide-sm ml-2">{u.book}</button>
          </div>
        </div>
        <div className="px-wrap pb-2">
          <div className="px-xp" role="progressbar" aria-label={u.level} aria-valuemin={0} aria-valuemax={5} aria-valuenow={Math.max(0, level + progress)}>
            {LEVEL_IDS.map((id, i) => <i key={id}><b style={{ width: `${i < level ? 100 : i === level ? Math.round(progress * 100) : 0}%` }} /></i>)}
          </div>
        </div>
      </header>
      {toast && <div key={toast.key} className="px-toast" role="status">{u.level} {toast.n + 1} · {u.levels[toast.n]}<br /><span className="text-[var(--mint)]">{u.unlocked}</span></div>}

      <main id="main">
        {/* title screen: Commit AI, what it does, what it is, what it strives for */}
        <section className="relative isolate overflow-hidden">
          <span className="px-stars" style={{ boxShadow: STARS_SMALL }} aria-hidden="true" />
          <span className="px-stars px-stars-b" style={{ boxShadow: STARS_BIG }} aria-hidden="true" />
          <div className="px-wrap relative grid items-center gap-14 pt-14 pb-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:pt-20 lg:pb-20">
            <div>
              <p className="px-hud flex items-center gap-3 text-[var(--light)]"><span className="px-dot px-blink" />{u.hud}</p>
              <h1 className="mt-7">{u.title}<span className="px-caret" aria-hidden="true" /></h1>
              <div className="px-frame px-frame-light px-dialog mt-10 max-w-[600px]">
                <span className="px-dialog-name">{u.speaker}</span>
                <p className="text-[16.5px] leading-relaxed text-[#0b1f3f]">{u.lead}</p>
                <span className="px-dialog-next" aria-hidden="true">▼</span>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4">
                <button type="button" onClick={onStart} className="px-btn px-btn-lg">{u.book}</button>
                <a href="#work" className="px-btn px-btn-ghost px-btn-lg">{u.seeWork}</a>
                <a href={SITE.github.url} target="_blank" rel="noreferrer" className="px-link"><GithubMark size={15} />GitHub</a>
              </div>
            </div>

            {/* the studio card: the logo and its creed */}
            <aside className="px-frame mx-auto w-full max-w-[440px] p-5 sm:p-6" aria-label="Commit AI">
              <div className="flex items-center gap-5">
                <PixelMark className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
                <div>
                  <p className="px-p text-[18px] leading-[1.4]">COMMIT <span className="text-[var(--mid)]">AI</span></p>
                  <p className="px-hud mt-2">{u.place}</p>
                </div>
              </div>
              <dl className="mt-6 grid gap-5 border-t-4 border-dotted border-[var(--edge)] pt-6">
                {u.creed.map((c) => (
                  <div key={c.t} className="grid grid-cols-[28px_1fr] gap-4">
                    <span className="pt-1 text-[var(--mint)]"><Pix name={c.icon as IconName} size={22} /></span>
                    <div>
                      <dt className="px-hud text-[var(--light)]">{c.t}</dt>
                      <dd className="mt-1 text-[15.5px] leading-[1.55] text-[var(--soft)]">{c.d}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          {/* scores */}
          <div className="px-wrap relative pb-14">
            <dl className="px-scores">
              {scores.map((s) => (
                <div key={s.label} className="px-frame flex items-center gap-4 px-3 py-3">
                  <span style={{ color: s.color }}><Pix name={s.icon} size={28} /></span>
                  <div className="flex min-w-0 flex-col-reverse">
                    <dt className="mt-2 text-[13px] leading-[1.35] text-[var(--muted)]">{s.label}</dt>
                    <dd className="px-p text-[clamp(15px,1.8vw,22px)] leading-none tabular-nums">{s.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="px-ground" aria-hidden="true" />
        </section>

        {/* level 1: projects */}
        <section id="work" className="px-section px-deep">
          <div className="px-wrap">
            <div className="px-reveal">
              <Kicker n={1} of={u.level} label={u.levels[0]} />
              <h2 className="px-h2">{u.work.title}</h2>
              <p className="px-lead">{u.work.lead}</p>
            </div>

            <div className="mt-14 grid gap-8 lg:grid-cols-2">
              {cases.map((c, i) => (
                <article key={c.key} className="px-reveal px-frame px-frame-hover flex flex-col p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="px-hud text-[var(--light)]">{u.project} 0{i + 1} · {c.serviceTitle}</span>
                    <span className="px-stamp"><Pix name="check" size={11} />{u.done}</span>
                  </div>
                  <h3 className="mt-5">{c.title}</h3>
                  <p className="mt-1 text-[14px] text-[var(--muted)]">{c.client}</p>
                  <dl className="mt-6 grid gap-5">
                    <div>
                      <dt className="px-hud text-[var(--light)]">{u.need}</dt>
                      <dd className="mt-1.5 text-[15.5px] text-[var(--soft)]">{c.desc}</dd>
                    </div>
                    <div>
                      <dt className="px-hud text-[var(--light)]">{u.result}</dt>
                      <dd className="mt-2 flex items-center gap-3 text-[16.5px] font-semibold text-white"><span className="text-[var(--mint)]"><Pix name="coin" size={18} /></span>{c.result}</dd>
                    </div>
                    <div>
                      <dt className="px-hud text-[var(--light)]">{u.tools}</dt>
                      <dd className="-mx-0.5 mt-2 flex flex-wrap gap-1">{(TOOLS[c.key] ?? []).map((x) => <span key={x} className="px-tag">{x}</span>)}</dd>
                    </div>
                  </dl>
                  {/* the live site, small, under the words */}
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noreferrer" className="px-screen px-frame mt-7 p-1.5" aria-label={`${u.live}: ${SITE_ACTIVITY.host}`}>
                      <img src="/activityconnect-site.webp" alt="" width={960} height={600} loading="lazy" />
                    </a>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-7">
                    {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="px-btn px-btn-sm">{u.live}<ArrowUpRight size={15} /></a>}
                    <a href={servicePath(c.service, lang)} className="px-link">{t.serviceUi.more}</a>
                  </div>
                </article>
              ))}

              {/* the open code */}
              <article className="px-reveal px-frame px-frame-hover grid items-center gap-8 p-5 sm:p-7 lg:col-span-2 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="flex items-center gap-2 text-[14px] text-[var(--muted)]"><GithubMark size={14} />github.com/{SITE.github.user}</p>
                  <h3 className="mt-3">{u.gh.title}</h3>
                  <p className="mt-3 max-w-[52ch] text-[15.5px] text-[var(--soft)]">{u.gh.desc}</p>
                  <a href={SITE.github.url} target="_blank" rel="noreferrer" className="px-btn px-btn-ghost px-btn-sm mt-6">{u.gh.cta}<ArrowUpRight size={15} /></a>
                </div>
                <div className="flex items-center gap-4 lg:flex-col lg:items-end">
                  <span className="text-[var(--mint)]"><Pix name="coin" size={36} /></span>
                  <div className="lg:text-right">
                    <p className="px-p text-[clamp(26px,3.6vw,44px)] leading-none tabular-nums">{nf(github.contributions, lang)}</p>
                    <p className="mt-3 text-[13.5px] text-[var(--muted)]">{u.gh.label}</p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>
        <div className="px-edge" aria-hidden="true" />

        {/* level 2: services, with the coder at work */}
        <section id="services" className="px-section">
          <div className="px-wrap">
            <div className="px-reveal grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                <Kicker n={2} of={u.level} label={u.levels[1]} />
                <h2 className="px-h2">{u.services.title}</h2>
                <p className="px-lead">{t.services.titleB}</p>
              </div>
              <PixelCoder className="w-[220px] sm:w-[260px] lg:w-[300px]" />
            </div>
            <div className="px-swipe mt-12 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {t.services.items.map((s, i) => (
                <a key={s.id} href={servicePath(s.id as ServiceId, lang)} className="px-reveal px-frame px-frame-hover group flex flex-col p-5" style={{ transitionDelay: `${i * 80}ms` }}>
                  <div className="flex items-start justify-between">
                    <span className="grid h-16 w-16 place-items-center bg-[#0a1a36] text-[var(--light)] group-hover:text-[var(--mint)]"><Pix name={SERVICE_ICON[s.id as ServiceId]} size={34} /></span>
                    <span className="px-hud">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-[19px]">{s.title}</h3>
                  <p className="mt-3 text-[15px] text-[var(--muted)]">{s.desc}</p>
                  <div className="-mx-0.5 mt-5 flex flex-wrap gap-1">{s.tags.map((x) => <span key={x} className="px-tag">{x}</span>)}</div>
                  <span className="mt-auto flex items-center gap-2 pt-7 text-[14.5px] font-semibold text-[var(--soft)] group-hover:text-white"><span className="text-[var(--mint)]">▶</span>{t.serviceUi.more}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <div className="px-edge" aria-hidden="true" />

        {/* level 3: process, as a map */}
        <section id="process" className="px-section px-deep">
          <div className="px-wrap">
            <div className="px-reveal">
              <Kicker n={3} of={u.level} label={u.levels[2]} />
              <h2 className="px-h2">{u.process.title}</h2>
              <p className="px-lead">{t.how.titleB}</p>
            </div>
            <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-6">
              {t.how.steps.map((s, i) => (
                <li key={s.t} className="px-reveal" style={{ transitionDelay: `${i * 120}ms` }}>
                  <div className="flex items-center gap-4">
                    <span className="px-p grid h-14 w-14 shrink-0 place-items-center bg-[var(--brand)] text-[16px] shadow-[0_-4px_0_0_var(--brand),0_4px_0_0_var(--brand),-4px_0_0_0_var(--brand),4px_0_0_0_var(--brand),8px_8px_0_0_var(--shadow)]">{i + 1}</span>
                    {i < 2 ? <span className="px-path hidden flex-1 md:block" aria-hidden="true" /> : <span className="hidden text-[var(--mint)] md:block"><Pix name="flag" size={26} /></span>}
                  </div>
                  <p className="px-hud mt-7 text-[var(--light)]">{s.tag}</p>
                  <h3 className="mt-2">{s.t}</h3>
                  <p className="mt-3 max-w-[36ch] text-[15.5px] text-[var(--muted)]">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <div className="px-edge" aria-hidden="true" />

        {/* level 4: about, with the founder's player card */}
        <section id="about" className="px-section">
          <div className="px-wrap">
            <div className="px-reveal">
              <Kicker n={4} of={u.level} label={u.levels[3]} />
              <h2 className="px-h2">{u.about.title}</h2>
            </div>
            <div className="mt-12 grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
              <aside className="px-reveal px-frame w-full max-w-[340px] self-start p-3" aria-label={SITE.owner}>
                <div className="flex items-center justify-between px-1 pt-1 pb-3">
                  <span className="px-hud text-[var(--mint)]">{u.about.p1}</span>
                  <span className="px-hud">Dakar</span>
                </div>
                <PixelPortrait alt={t.journey.portraitAlt} />
                <div className="px-1 pt-4 pb-1">
                  <p className="text-[18px] font-semibold">{SITE.owner}</p>
                  <p className="mt-0.5 text-[14px] text-[var(--muted)]">{u.about.role}</p>
                  <dl className="mt-4 grid gap-2.5">
                    {skills.map((s) => (
                      <div key={s.g} className="grid grid-cols-[96px_1fr] items-center gap-3">
                        <dt className="text-[12.5px] font-medium text-[var(--soft)]">{s.label}</dt>
                        <dd><Bar value={s.v} /></dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 flex items-center gap-2.5 border-t-4 border-dotted border-[var(--edge)] pt-4 text-[13.5px] text-[var(--soft)]"><span className="px-dot px-blink" />{u.about.online}</p>
                </div>
              </aside>
              <div className="px-reveal">
                <div className="grid gap-4 text-[16.5px] text-[var(--soft)]">
                  {t.journey.about.slice(0, 2).map((p) => <p key={p}>{p}</p>)}
                </div>
                <div className="px-frame mt-8 p-5 sm:p-6">
                  <p className="px-hud text-[var(--light)]">{u.about.saves}</p>
                  <ol className="mt-3">
                    {t.journey.timeline.map(([when, what, where], i) => (
                      <li key={when + what} className="flex gap-4 border-b-4 border-dotted border-[var(--edge)] py-4 last:border-0">
                        <span className={`mt-1.5 h-3 w-3 shrink-0 ${i === 0 ? 'bg-[var(--mint)]' : 'bg-[var(--edge)]'}`} />
                        <span>
                          <span className="block text-[13px] font-medium text-[var(--muted)] tabular-nums">{when}</span>
                          <span className="mt-0.5 block font-semibold">{what}</span>
                          <span className="block text-[14.5px] text-[var(--muted)]">{where}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* level 5: contact, then the logo's blocks to play with */}
        <section id="contact" className="px-section relative isolate overflow-hidden px-deep">
          <span className="px-stars" style={{ boxShadow: STARS_SMALL }} aria-hidden="true" />
          <div className="px-wrap relative flex flex-col items-center text-center">
            <div className="px-reveal flex flex-col items-center">
              <Kicker n={5} of={u.level} label={u.levels[4]} />
              <p className="px-p mt-8 text-[13px] text-[var(--mint)]">{u.end.hud}<span className="px-caret" aria-hidden="true" /></p>
              <h2 className="px-h2 mt-5">{u.end.title}</h2>
              <p className="px-lead mx-auto">{u.end.lead}</p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-4">
                <button type="button" onClick={onStart} className="px-btn px-btn-lg">{u.book}</button>
                <a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className="px-btn px-btn-ghost px-btn-lg"><MessageCircle size={17} />{u.end.wa}</a>
              </div>
              <p className="mt-7 text-[14px] text-[var(--muted)]">{SITE.email}</p>
            </div>
            <div className="mt-16 w-full max-w-[760px]">
              <PixelPlayground label={u.play} />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[var(--bg-deep)]">
        <div className="px-wrap flex flex-col items-start justify-between gap-4 border-t-4 border-[var(--edge)] py-8 sm:flex-row sm:items-center">
          <span className="flex items-center gap-3"><LogoMark size={24} variant="dark" /><span className="px-p text-[11px]">COMMIT <span className="text-[var(--mid)]">AI</span></span></span>
          <p className="text-[13.5px] text-[var(--muted)]">© 2026 Commit AI · {SITE.owner}</p>
        </div>
      </footer>
    </div>
  );
}
