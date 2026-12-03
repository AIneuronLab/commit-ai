/**
 * The home page: a solid navy header, blue for every action and for the key words, flat white cards,
 * sentence-case titles, the Dakar photo and the 3D logo in the hero. Light only for now. On phones the long lists
 * (projects, services, method, stack) become rows you swipe sideways.
 * Colours and the few shared classes (c-btn, c-card, c-swipe…) are in home.css; its own copy in content.ts.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { sendMessage, type Status } from '../sections/Contact';
import { Menu, X, ArrowRight, ArrowUpRight, BadgeCheck, CalendarCheck, Check, ChevronDown, KeyRound, Mail, MapPin, MonitorSmartphone, PhoneCall, ListChecks, Rocket, ServerCog, Smartphone, UserRound, Workflow } from 'lucide-react';
import { Logo } from '../brand/Logo';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from '../components/BrandIcons';
import { SITE, waLink } from '../data/site';
import { SERVICE_ORDER, SERVICES_TEXT } from '../services/content';
import { STACK, stackInitials, type StackGroup } from '../data/stack';
import { pathFor, servicePath, type ServiceId } from '../lib/route';
import { useApp } from '../i18n';
import github from '../data/github.json';
import { COPY, useCases, type Case } from './content';
import './home.css';

type Start = { onStart: () => void };

export const SERVICE_ICON: Record<ServiceId, typeof Check> = { web: MonitorSmartphone, automation: Workflow, mobile: Smartphone, api: ServerCog };
/** The short label of the header button on phones. */
const START = { fr: 'Démarrer', en: 'Start' } as const;

/** Under a row that swipes sideways on phones: tells the visitor there is more to the right. Hidden on wider screens. */
export function SwipeHint() {
  const { lang } = useApp();
  return <p aria-hidden="true" className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted md:hidden">{lang === 'fr' ? 'Faites glisser pour voir la suite' : 'Swipe to see more'}<ArrowRight className="size-3.5" /></p>;
}

/** Section opening: a small blue label, the title, an optional line under it. */
export function Head({ kicker, title, lead }: { kicker: string; title: string; lead?: ReactNode }) {
  return (
    <div className="mb-7 flex max-w-[680px] flex-col gap-2 lg:mb-9">
      <span className="c-kicker">{kicker}</span>
      <h2 className="mt-1 text-[clamp(1.7rem,3vw,2.3rem)] leading-[1.12] tracking-[-0.035em]">{title}</h2>
      {lead && <p className="text-[16.5px] leading-[1.6] text-muted">{lead}</p>}
    </div>
  );
}

/** The chapters of the home page: the links of the section bar and of the phone menu. */
function useChapters(): [string, string, typeof Check][] {
  const { t, lang } = useApp();
  return [
    ['work', COPY[lang].work.kicker, Rocket],
    ['services', t.nav.services, MonitorSmartphone],
    ['journey', t.nav.journey, BadgeCheck],
    ['contact', t.nav.contact, PhoneCall],
  ];
}

/**
 * The header of the home and service pages, after shadcn/ui: one white bar, translucent and blurred, sticky at the
 * top. Logo on the left, the chapters of the home page as quiet links (wide screens), then language, WhatsApp and
 * start a project. Below 1024px the chapters move into a panel opened by the menu button.
 * `base` is '' on the home page and '/' elsewhere, so the logo and the chapter links lead back home (Contact
 * stays on the page: every page that uses this header ends with the contact block).
 */
export function Header({ onStart, base = '' }: Start & { base?: string }) {
  const { t, lang, toggleLang } = useApp();
  const chapters = useChapters();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);
  const close = () => setOpen(false);
  const href = (id: string) => (id === 'contact' ? '#contact' : `${base}#${id}`);
  return (
    <header className={`c-header sticky top-0 z-40 pt-[env(safe-area-inset-top,0px)] transition-shadow ${scrolled || open ? 'shadow-[0_1px_0_var(--ca-line)]' : ''}`}>
      <div className="c-wrap flex h-16 items-center gap-1.5">
        <a href={base || '#top'} aria-label={`Commit·AI · ${SITE.owner}`} onClick={close} className="mr-auto flex shrink-0 items-center gap-3 lg:mr-6">
          <Logo size={28} variant="light" />
        </a>
        <nav aria-label={t.a11y.menu} className="mr-auto max-lg:hidden">
          <ul className="flex items-center">
            {chapters.map(([id, label, Icon]) => (
              <li key={id}>
                <a href={href(id)} className="group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[14px] font-medium whitespace-nowrap text-muted transition-colors hover:bg-card-alt hover:text-fg">
                  <Icon className="size-[17px] transition-colors group-hover:text-[var(--c-primary)]" strokeWidth={1.8} aria-hidden="true" />{label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" onClick={toggleLang} aria-label={t.a11y.switchLang} className="c-btn c-btn-ghost c-btn-sm px-2.5">{lang === 'fr' ? 'EN' : 'FR'}</button>
        <a href={waLink(t.contact.waText)} target="_blank" rel="noopener noreferrer" className="c-btn c-btn-outline c-btn-sm max-md:hidden"><WhatsAppIcon className="size-4" />WhatsApp</a>
        <button type="button" onClick={() => { close(); onStart(); }} className="c-btn c-btn-primary c-btn-sm">
          <span className="sm:hidden">{START[lang]}</span><span className="max-sm:hidden">{t.nav.cta}</span>
        </button>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? t.a11y.close : t.a11y.openMenu} className="c-btn c-btn-ghost c-btn-sm size-9 px-0 lg:hidden">
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </div>
      {/* below 1024px: the chapters in a panel under the bar, opened by the menu button */}
      {open && (
        <nav id="site-menu" aria-label={t.a11y.menu} data-lenis-prevent className="border-t border-line bg-bg lg:hidden">
          <ul className="c-wrap grid grid-cols-2 gap-1 pt-3 sm:grid-cols-4">
            {chapters.map(([id, label, Icon]) => (
              <li key={id}>
                <a href={href(id)} onClick={close} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-medium text-fg hover:bg-card-alt">
                  <Icon className="size-[18px] text-muted" strokeWidth={1.8} aria-hidden="true" />{label}
                </a>
              </li>
            ))}
          </ul>
          <div className="c-wrap pt-2 pb-4 md:hidden">
            <a href={waLink(t.contact.waText)} target="_blank" rel="noopener noreferrer" onClick={close} className="c-btn c-btn-outline c-btn-lg w-full"><WhatsAppIcon className="size-[18px]" />{t.contact.whatsapp}</a>
          </div>
        </nav>
      )}
    </header>
  );
}

/** The words of the hero headline shown in blue, in each language. */
const HIGHLIGHT = { fr: 'sur mesure', en: 'custom software' } as const;

/** `text` with `words` (if it contains them) in the accent colour. */
function Highlight({ text, words }: { text: string; words: string }) {
  const at = text.indexOf(words);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<span className="text-[var(--c-highlight)]">{words}</span>{text.slice(at + words.length)}</>;
}

/**
 * The 3D logo (three/logoScene.ts, the same scene as the live opening) drawn without its background, so it sits
 * over the hero photo. three.js loads only after the page has rendered; without WebGL the 2D logo shows.
 */
function Logo3D({ className = '' }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    import('../three/logoScene')
      .then(({ startLogoScene }) => {
        if (cancelled || !host.current || !canvas.current || !hint.current) return;
        try { stop = startLogoScene(host.current, canvas.current, hint.current, { transparent: true }); } catch { if (!cancelled) setFailed(true); }
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; stop?.(); };
  }, []);
  return (
    <div ref={host} aria-hidden="true" className={`relative cursor-pointer touch-pan-y ${className}`}>
      {failed && <div className="absolute inset-0 grid place-items-center"><Logo size={72} variant="dark" animated /></div>}
      <canvas ref={canvas} className={`absolute inset-0 block size-full ${failed ? 'hidden' : ''}`} />
      <div ref={hint} hidden />
    </div>
  );
}

/**
 * The opening, as on the live site: the Dakar photo under a dark veil, the presentation on the left and the 3D
 * logo on the right (under the buttons on phones), with shadcn's pill badge, tight semibold title and pill buttons.
 */
function Hero({ onStart }: Start) {
  const { t, lang } = useApp();
  const h = t.hero;
  return (
    <section className="relative isolate overflow-hidden bg-[var(--c-nav)] text-white">
      <picture className="absolute inset-0 -z-10 block">
        <source media="(max-width: 767px)" srcSet="/dakar-hero-portrait.webp" />
        <img src="/dakar-hero-1920.webp" alt="" fetchPriority="high" className="size-full object-cover object-[50%_40%]" />
      </picture>
      <div aria-hidden="true" className="c-hero-veil absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_55%_at_78%_45%,rgb(29_99_216/0.28),transparent_70%)]" />
      <div className="c-wrap grid items-center gap-6 pt-12 pb-20 lg:min-h-[640px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pt-16 lg:pb-24">
        <div className="flex flex-col items-start gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-[14px] font-medium text-[var(--c-on-nav-2)]">Commit·AI · {h.eyebrow}</p>
            <h1 className="max-w-[620px] text-[clamp(2.3rem,4.8vw,3.8rem)] leading-[1.05] tracking-[-0.035em] text-white"><Highlight text={h.titleA} words={HIGHLIGHT[lang]} /></h1>
          </div>
          <p className="max-w-[540px] text-[17px] leading-[1.65] text-[var(--c-on-nav-2)]">{h.titleB} {t.statement.b}</p>
          <div className="flex w-full flex-wrap gap-2.5 pt-1">
            <button type="button" onClick={onStart} className="c-btn c-btn-primary c-btn-lg max-sm:flex-1">{h.primary}<ArrowRight className="size-4" aria-hidden="true" /></button>
            <a href="#work" className="c-btn c-btn-onnav c-btn-lg max-sm:flex-1">{h.secondary}</a>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pr-3 pl-2.5 text-[12.5px] font-medium text-white ring-1 ring-white/15 backdrop-blur">
            <span className="relative flex size-2" aria-hidden="true"><span className="absolute inset-0 animate-ping rounded-full bg-[var(--c-status)] opacity-60 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-[var(--c-status)]" /></span>
            {h.availability}
          </span>
        </div>
        <Logo3D className="h-[280px] sm:h-[340px] lg:h-[520px]" />
      </div>
    </section>
  );
}

/** The real figures, in one card that overlaps the bottom of the hero. */
function Metrics() {
  const { t } = useApp();
  return (
    <section aria-label={t.metricsKicker} className="c-wrap relative z-10 -mt-10 lg:-mt-14">
      <dl className="c-card m-0 grid grid-cols-3 overflow-hidden shadow-[var(--c-sh-2)]">
        {t.metrics.map((m, i) => (
          <div key={m.label} className={`flex flex-col gap-1.5 border-line p-4 sm:p-6 lg:px-8 lg:py-7 ${i ? 'border-l' : ''}`}>
            <dd className="m-0 flex flex-col gap-3 text-[clamp(1.8rem,3.2vw,2.6rem)] leading-none font-semibold tracking-[-0.04em] text-fg tabular-nums"><i className="h-1 w-7 rounded-full bg-[var(--c-accent)]" aria-hidden="true" />{m.value}</dd>
            <dt className="order-last text-[13px] leading-snug text-muted sm:text-[14.5px]">{m.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Why work with me: the one-person promise, as four plain cards next to the section's title. */
function Why() {
  const { lang } = useApp();
  const w = COPY[lang].why;
  const icons = [UserRound, ListChecks, CalendarCheck, KeyRound];
  return (
    <section id="why" className="scroll-mt-20 border-y border-line bg-bg-alt">
      <div className="c-wrap grid gap-6 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16 lg:py-24">
        <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-40 lg:self-start">
          <Head kicker={w.kicker} title={w.title} lead={w.lead} />
          <figure className="flex items-center gap-4 max-lg:hidden">
            <img src="/portrait.jpg" alt="" width={703} height={1080} loading="lazy" className="size-14 rounded-full object-cover object-[50%_15%] ring-4 ring-bg-alt" />
            <figcaption className="text-[14.5px] leading-snug text-soft"><b className="block font-semibold text-fg">{SITE.owner}</b>Commit·AI</figcaption>
          </figure>
        </div>
        <div className="min-w-0">
        <ul className="c-swipe md:grid md:grid-cols-2 md:gap-4">
          {w.items.map((x, i) => {
            const Icon = icons[i];
            return (
              <li key={x.t} className="c-card flex flex-col gap-2.5 p-6 transition-shadow duration-200 hover:shadow-[var(--c-sh-2)]">
                <span className="mb-1 flex size-10 items-center justify-center rounded-xl bg-card-alt text-fg"><Icon className="size-5" strokeWidth={1.8} aria-hidden="true" /></span>
                <h3 className="text-[17px] leading-[1.3]">{x.t}</h3>
                <p className="text-[14.5px] leading-[1.6] text-muted">{x.d}</p>
              </li>
            );
          })}
        </ul>
        <SwipeHint />
        </div>
      </div>
    </section>
  );
}

/**
 * One project as a card: its service icon and who it was for, the title, the result in a green
 * badge, what it does, and its links (the service page, the live site). `lead` is the first project, set larger.
 */
export function CaseCard({ c, lead = false, image: given }: { c: Case; lead?: boolean; image?: { src: string; alt: string; width: number; height: number } }) {
  const { t, lang } = useApp();
  // the ActivityConnect card shows the live site it is about
  const image = given ?? (c.url?.includes('activityconnect') ? { src: '/activityconnect-site.webp', alt: t.hero.showcaseAlt, width: 960, height: 600 } : undefined);
  const Icon = SERVICE_ICON[c.service];
  return (
    <article className={`c-card group flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[var(--c-sh-2)] ${image ? 'lg:flex-row' : ''}`}>
      {image && (
        <div className="relative m-1.5 shrink-0 overflow-hidden rounded-[15px] bg-card-alt order-last lg:w-[46%]">
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" className="aspect-[16/10] size-full object-cover object-top transition duration-500 group-hover:scale-[1.02] lg:aspect-auto" />
        </div>
      )}
      <div className={`flex flex-1 flex-col gap-3 p-5 lg:p-6 ${lead ? 'lg:gap-4 lg:p-8' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-card-alt text-fg" title={c.serviceTitle}><Icon className="size-4" strokeWidth={1.8} aria-hidden="true" /></span>
        <span className="text-[13px] font-medium text-muted">{c.client}</span>
      </div>
      <h3 className={`mt-1 leading-[1.15] ${lead ? 'text-[clamp(1.5rem,2.4vw,2rem)] tracking-[-0.035em]' : 'text-[19px]'}`}>{c.title}</h3>
      <span className="c-badge c-badge-ok self-start"><BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />{c.result}</span>
      <p className={`leading-[1.6] text-muted ${lead ? 'max-w-[620px] text-[16px]' : 'text-[14.5px]'}`}>{c.desc}</p>
      <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-2 text-[14px] font-medium">
        <a href={servicePath(c.service, lang)} className="inline-flex items-center gap-1 text-accent hover:underline">{c.serviceTitle}<ArrowRight className="size-4" aria-hidden="true" /></a>
        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-soft hover:text-fg hover:underline">{t.serviceUi.visit}<ArrowUpRight className="size-4" aria-hidden="true" /></a>}
      </p>
      </div>
    </article>
  );
}

/**
 * Work: the projects as cards, each as wide as the section; the first (ActivityConnect, a client's live site) shows its picture.
 * On phones they sit in one row you swipe sideways, so the section stays about a screen long.
 */
function Work() {
  const { lang } = useApp();
  const w = COPY[lang].work;
  const cases = useCases();
  return (
    <section id="work" className="c-wrap scroll-mt-20 py-14 lg:py-24">
      <Head kicker={w.kicker} title={w.title} lead={w.lead} />
      {/* phones: one row you swipe sideways, the next card peeking in; wider screens: a grid */}
      <ul className="c-swipe md:grid md:grid-cols-2 md:gap-4">
        {cases.map((c, i) => (
          <li key={c.key} className="md:col-span-2">
            <CaseCard c={c} lead={i === 0} />
          </li>
        ))}
      </ul>
      <SwipeHint />
    </section>
  );
}

/**
 * Services: what we build, as one ruled list. Each row: the service and its short description on the left, the
 * four kinds of things it covers on the right. No pictures and no project names: those are in Work.
 */
function Services({ onStart }: Start) {
  const { t, lang } = useApp();
  const s = t.services;
  return (
    <section id="services" className="scroll-mt-20">
      <div className="c-wrap py-14 lg:py-24">
        <Head kicker={s.kicker} title={s.title} lead={s.titleB} />
        <ul className="c-swipe md:divide-y md:divide-line md:overflow-hidden md:rounded-[20px] md:bg-bg md:shadow-[var(--c-sh-1)]">
          {SERVICE_ORDER.map((id, i) => {
            const item = s.items.find((x) => x.id === id)!;
            const Icon = SERVICE_ICON[id];
            return (
              <li key={id} className="flex max-md:rounded-[20px] max-md:bg-bg max-md:shadow-[var(--c-sh-1)]">
                <a href={servicePath(id, lang)} className="group flex w-full flex-col gap-3 p-5 transition-colors sm:gap-5 hover:bg-bg-alt lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto] lg:items-center lg:gap-10 lg:p-7">
                  <div className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--c-nav)] text-white"><Icon className="size-5" strokeWidth={1.8} aria-hidden="true" /></span>
                    <div className="flex flex-col gap-1.5">
                      <span className="c-num self-start">0{i + 1}</span>
                      <h3 className="text-[18px] leading-[1.25]">{item.title}</h3>
                      <p className="text-[14.5px] leading-[1.55] text-muted">{item.desc}</p>
                    </div>
                  </div>
                  <ul aria-label={t.serviceUi.builds} className="grid gap-x-6 gap-y-2.5 max-sm:hidden sm:grid-cols-2">
                    {SERVICES_TEXT[lang][id].builds.map((b) => (
                      <li key={b.t} className="flex items-start gap-2 text-[14px] leading-[1.4] text-soft"><Check className="mt-0.5 size-4 shrink-0 text-[var(--c-primary)]" strokeWidth={2.5} aria-hidden="true" />{b.t}</li>
                    ))}
                  </ul>
                  <span className="c-btn c-btn-outline c-btn-sm mt-auto self-start group-hover:bg-card-alt lg:mt-0 lg:self-center">{t.serviceUi.more}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                </a>
              </li>
            );
          })}
        </ul>
        <SwipeHint />
        <p className="mt-6 text-[15px] text-muted">{s.more} <button type="button" onClick={onStart} className="cursor-pointer font-medium text-accent underline-offset-4 hover:underline">{s.moreHint}</button></p>
      </div>
    </section>
  );
}

function Method() {
  const { t } = useApp();
  const h = t.how;
  return (
    <section id="process" className="scroll-mt-20 border-y border-line bg-bg-alt">
      <div className="c-wrap py-14 lg:py-24">
        <Head kicker={h.kicker} title={h.title} lead={h.titleB} />
        <Steps />
      </div>
    </section>
  );
}

/** The three steps of working together, as cards (a row you swipe on phones). */
export function Steps() {
  const { t } = useApp();
  return (
    <>
        <ol className="c-swipe md:grid md:gap-4 lg:grid-cols-3">
          {t.how.steps.map((s, i) => (
            <li key={s.t} className="c-card flex flex-col gap-2.5 p-6">
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-[var(--c-nav)] text-[14px] font-semibold text-white tabular-nums" aria-hidden="true">{i + 1}</span>
                <span className="c-badge c-badge-outline">{s.tag.split(' · ').pop()}</span>
              </div>
              <h3 className="text-[17px] leading-[1.3]">{s.t}</h3>
              <p className="text-[14.5px] leading-[1.6] text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
        <SwipeHint />
    </>
  );
}

/** About: who builds, and the career as a plain list (no globe, so the 3D library is never downloaded). */
function About() {
  const { t, lang } = useApp();
  const j = t.journey;
  return (
    <section id="journey" className="c-wrap scroll-mt-20 py-14 lg:py-24">
      <Head kicker={j.kicker} title={j.title} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <article className="c-card flex flex-col gap-5 p-5 sm:flex-row lg:p-6">
          <img src="/portrait.jpg" alt={j.portraitAlt} width={703} height={1080} loading="lazy" className="aspect-[4/5] w-full max-w-[190px] shrink-0 self-start rounded-xl object-cover object-[50%_15%] max-sm:hidden" />
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex items-center gap-3.5">
              <img src="/portrait.jpg" alt="" width={703} height={1080} loading="lazy" className="size-16 shrink-0 rounded-full object-cover object-[50%_15%] sm:hidden" />
              <div>
                <h3 className="text-[21px] leading-[1.2]">{SITE.owner}</h3>
                <p className="text-[14px] text-muted">{j.role}</p>
              </div>
            </div>
            {j.about.map((p) => <p key={p} className="text-[15px] leading-[1.6] text-soft">{p}</p>)}
            <a href={SITE.github.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 pt-1 text-[14.5px] text-soft hover:text-fg">
              <GitHubIcon className="size-4 shrink-0" /><span><b className="font-semibold text-fg tabular-nums">{github.contributions.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}</b> {j.github}</span>
            </a>
            <a href={SITE.linkedin.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[14.5px] text-soft hover:text-fg">
              <LinkedInIcon className="size-4 shrink-0" /><span>LinkedIn</span>
            </a>
          </div>
        </article>
        <article className="c-card p-5 lg:p-6">
          <h3 className="mb-4 text-[16px]">{j.timelineTitle}</h3>
          <ol className="divide-y divide-line">
            {j.timeline.map(([when, role, place]) => (
              <li key={when + role} className="relative grid grid-cols-[96px_1fr] gap-3 py-3 pl-4 first:pt-0 last:pb-0 before:absolute before:top-[1.15rem] before:left-0 before:size-2 before:rounded-full before:bg-[var(--c-accent)] first:before:top-[0.4rem]">
                <span className="pt-px text-[13.5px] font-medium text-muted tabular-nums">{when}</span>
                <span className="flex flex-col"><b className="text-[15px] font-semibold">{role}</b><span className="text-[14px] text-muted">{place}</span></span>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  );
}

/**
 * The stack: the same tools, category filter and five-step levels as today's page, as flat cards
 * (no tilt and no glow under the pointer). On phones, two rows of small cards (name and level) that swipe sideways.
 */
function Stack() {
  const { t, lang } = useApp();
  const s = t.stack;
  const [group, setGroup] = useState<StackGroup | 'all'>('all');
  const groups = [...new Set(STACK.map((x) => x.group))];
  const shown = STACK.filter((x) => group === 'all' || x.group === group);
  const tab = (id: StackGroup | 'all', label: string) => (
    <li key={id}>
      <button type="button" aria-pressed={group === id} onClick={() => setGroup(id)} className="c-tab">
        {label}
      </button>
    </li>
  );
  return (
    <section id="stack" className="c-wrap scroll-mt-20 pb-14 lg:pb-24">
      <Head kicker={s.title} title={s.lead} />
      <ul aria-label={s.filter} className="c-tabs mb-6">
        {tab('all', s.all)}
        {groups.map((g) => tab(g, s.groups[g]))}
      </ul>
      <ul className="grid gap-2.5 max-sm:-mx-4 max-sm:auto-cols-[44%] max-sm:grid-flow-col max-sm:grid-rows-2 max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:scroll-px-4 max-sm:px-4 max-sm:pb-2 max-sm:[scrollbar-width:none] sm:grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] sm:gap-4">
        {shown.map((x) => {
          const lv = Math.max(1, Math.min(5, x.level));
          return (
            <li key={x.name} className="c-card flex snap-start items-center gap-2.5 p-3 sm:items-stretch sm:gap-3.5 sm:p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card-alt sm:size-11 sm:rounded-xl">
                {x.icon ? <img src={`/stack/${x.icon}.svg`} alt="" width={26} height={26} loading="lazy" className="size-[26px]" /> : <span className="text-[14px] font-bold text-brand-navy">{stackInitials(x.name)}</span>}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="truncate text-[15px] leading-tight sm:text-[16.5px]">{x.name}</h3>
                  <span className="c-badge c-badge-muted shrink-0 max-sm:hidden">{s.groups[x.group]}</span>
                </div>
                <p className="text-[13.5px] leading-[1.5] text-muted max-sm:hidden">{x.use[lang]}</p>
                <div className="mt-auto flex items-center gap-2 pt-1 text-[12.5px] text-muted sm:pt-1.5" aria-label={`${s.level} : ${s.levels[lv]}`}>
                  <span className="flex gap-1" aria-hidden="true">{[1, 2, 3, 4, 5].map((d) => <i key={d} className={`h-1.5 w-4 rounded-full ${d <= lv ? 'bg-[var(--c-primary)]' : 'bg-card-alt'}`} />)}</span>
                  <span aria-hidden="true" className="max-sm:hidden">{s.levels[lv]}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <SwipeHint />
    </section>
  );
}

function Faq() {
  const { t } = useApp();
  const f = t.faq;
  return (
    <section id="faq" className="scroll-mt-20 border-y border-line bg-bg-alt">
      <div className="c-wrap grid gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-14 lg:py-16">
        <div className="flex flex-col gap-2 lg:sticky lg:top-40 lg:self-start">
          <span className="c-kicker">{f.kicker}</span>
          <h2 className="mt-1 text-[clamp(1.7rem,3vw,2.3rem)] leading-[1.12] tracking-[-0.035em]">{f.title}</h2>
          <p className="text-[16px] text-muted">{f.lead} <a href="#contact" className="font-medium text-accent underline-offset-4 hover:underline">{t.nav.contact}</a></p>
        </div>
        <div className="c-card divide-y divide-line overflow-hidden px-6">
          {f.items.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15.5px] font-medium underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                {q}<ChevronDown className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-4 text-[14.5px] leading-[1.65] text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The message form of the contact block. Sending works as on today's page (sendMessage in sections/Contact). */
function MessageForm() {
  const { t, lang } = useApp();
  const f = t.contact.form;
  const [status, setStatus] = useState<Status>('idle');
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setStatus(await sendMessage(e.currentTarget));
  }
  const input = 'c-input';
  const label = 'flex flex-col gap-2 text-[14px] font-medium text-fg';
  return (
    <form id="message" onSubmit={onSubmit} className="flex scroll-mt-24 flex-col gap-4 rounded-[20px] bg-bg p-5 text-fg shadow-[var(--c-sh-3)] sm:p-7">
      <h3 className="text-[18px]">{f.title}</h3>
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>{f.name}<input name="name" required autoComplete="name" className={input} /></label>
        <label className={label}>{f.email}<input name="email" type="email" required autoComplete="email" inputMode="email" className={input} /></label>
      </div>
      <label className={label}>{f.message}<textarea name="message" required rows={4} placeholder={f.placeholder} className={`${input} resize-y py-2.5`} /></label>
      {/* required: the form cannot be sent until the visitor agrees to be contacted back */}
      <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] leading-[1.5] text-soft">
        <input type="checkbox" name="consent" required className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-[var(--c-primary)]" />
        <span>{COPY[lang].consent} <a href={pathFor('privacy', lang)} className="text-accent underline underline-offset-4">{t.legal.privacyLink}</a>.</span>
      </label>
      <button type="submit" disabled={status === 'sending'} className="c-btn c-btn-primary c-btn-lg self-start disabled:opacity-60 max-sm:w-full">{status === 'sending' ? f.sending : f.send}<ArrowRight className="size-4" aria-hidden="true" /></button>
      <p role="status" aria-live="polite" className={`min-h-5 text-[14px] font-medium ${status === 'error' ? 'text-warn' : 'text-ok'}`}>
        {status === 'sent' && <span className="inline-flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{f.sent}</span>}
        {status === 'mailto' && f.mailto}
        {status === 'error' && f.error}
      </p>
    </form>
  );
}

/** The contact block: on navy, the invitation and the direct ways to reach us on the left, the message form on the right. */
export function Cta() {
  const { t } = useApp();
  const row = 'inline-flex items-center gap-2';
  return (
    <section id="contact" className="c-wrap scroll-mt-20 py-14 lg:py-24">
      <div className="relative isolate grid gap-8 overflow-hidden rounded-[28px] bg-[var(--c-nav)] p-5 text-white sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12 lg:p-12">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_0%_0%,rgb(29_99_216/0.35),transparent_70%)]" />
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-3 py-0.5 text-[12.5px] font-medium text-white">{t.nav.contact}</span>
          <h2 className="mt-1 text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.12] tracking-[-0.035em]">{t.cta.title}</h2>
          <p className="text-[16px] text-[var(--c-on-nav-2)]">{t.contact.lead}</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-[15px] text-[var(--c-on-nav-2)]">
            <li><a href={`mailto:${SITE.email}`} className={`${row} hover:text-white`}><Mail className="size-4" aria-hidden="true" />{SITE.email}</a></li>
            <li><a href={waLink(t.contact.waText)} target="_blank" rel="noopener noreferrer" className={`${row} hover:text-white`}><WhatsAppIcon className="size-4" />{SITE.whatsapp.display}</a></li>
            <li className={row}><MapPin className="size-4" aria-hidden="true" />{t.footer.location}</li>
          </ul>
          <a href={waLink(t.contact.waText)} target="_blank" rel="noopener noreferrer" className="c-btn c-btn-onnav c-btn-lg mt-5 self-start max-sm:w-full"><WhatsAppIcon className="size-[18px]" />{t.contact.whatsapp}</a>
        </div>
        <MessageForm />
      </div>
    </section>
  );
}

export function Footer({ base = '' }: { base?: string }) {
  const { t, lang } = useApp();
  const f = t.footer;
  const link = 'text-[14px] text-muted transition-colors hover:text-fg';
  const col = 'flex flex-col gap-2.5';
  const title = 'text-[14px] font-medium text-fg';
  const chapters = ['services', 'process', 'journey', 'faq'] as const;
  return (
    <footer className="border-t border-line bg-bg">
      <div className="c-wrap grid grid-cols-2 gap-8 py-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-12">
        <div className="flex flex-col items-start gap-3 max-sm:col-span-2">
          <Logo size={30} variant="light" />
          <p className="max-w-[320px] text-[14px] text-muted">{f.tagline}</p>
        </div>
        <nav aria-label={f.offer} className={col}>
          <span className={title}>{f.offer}</span>
          {SERVICE_ORDER.map((id) => <a key={id} href={servicePath(id, lang)} className={link}>{t.services.items.find((x) => x.id === id)!.title}</a>)}
        </nav>
        <nav aria-label={f.explore} className={col}>
          <span className={title}>{f.explore}</span>
          <a href={`${base}#work`} className={link}>{COPY[lang].work.kicker}</a>
          {chapters.map((id) => <a key={id} href={`${base}#${id}`} className={link}>{t.nav[id]}</a>)}
        </nav>
        <div className={`${col} max-sm:col-span-2`}>
          <span className={title}>{f.reach}</span>
          <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
          {/* WhatsApp, LinkedIn and GitHub as round icon buttons: easier to spot and to tap than a line of text */}
          <ul className="mt-1 flex gap-2">
            {([
              [waLink(t.contact.waText), 'WhatsApp', WhatsAppIcon],
              [SITE.linkedin.url, 'LinkedIn', LinkedInIcon],
              [SITE.github.url, 'GitHub', GitHubIcon],
            ] as const).map(([href, label, Icon]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                  className="flex size-10 items-center justify-center rounded-full bg-bg text-soft shadow-[var(--c-sh-1)] transition-colors hover:bg-[var(--c-nav)] hover:text-white">
                  <Icon className="size-[18px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="c-wrap">
        <div className="flex flex-col gap-2 border-t border-line pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{f.copy}</p>
          <nav aria-label={`${t.legal.notice} · ${t.legal.privacy}`} className="flex flex-wrap gap-x-5 gap-y-1">
            <a href={pathFor('legal', lang)} className="hover:text-fg hover:underline">{t.legal.notice}</a>
            <a href={pathFor('privacy', lang)} className="hover:text-fg hover:underline">{t.legal.privacy}</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

/**
 * The home and service pages are light only for now: the light theme is on while one is shown (so the contact
 * sheet matches), and the visitor's own choice comes back when they leave it.
 */
export function useLightTheme() {
  useEffect(() => {
    const el = document.documentElement;
    const had = el.classList.contains('light');
    el.classList.add('light');
    return () => { if (!had) el.classList.remove('light'); };
  }, []);
}

export function Home({ onStart }: Start) {
  useLightTheme();
  return (
    <div id="top" className="clean font-sans">
      <Header onStart={onStart} />
      <main id="main">
        <Hero onStart={onStart} />
        <Metrics />
        <Work />
        <Why />
        <Services onStart={onStart} />
        <Method />
        <About />
        <Stack />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
