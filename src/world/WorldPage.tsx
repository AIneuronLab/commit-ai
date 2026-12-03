/**
 * The world page (at /?design=world): one isometric pixel diorama of Dakar stays on screen while the text panels
 * scroll beside it (below it on phones). The scroll drives the Commit bot along the street through seven stops:
 * the headquarters, the projects showroom, the field, the workshop, the road of the process, the founder's office
 * and the rooftop on the Corniche. The header shows the route as a mini-map; each stop's name jumps to it.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../i18n';
import { Logo } from '../brand/Logo';
import { SITE, waLink } from '../data/site';
import { SITE_ACTIVITY } from '../data/projects';
import github from '../data/github.json';
import { servicePath, type ServiceId } from '../lib/route';
import { useCases } from '../home/content';
import { onSoundChange, setSound, sfx, soundOn } from '../home/sfx';
import { createWorld, type Pick, type World } from './scene';
import { WorldFooter, WorldForm, inWorld } from './chrome';
import './world.css';

export const UI = {
  fr: {
    stops: ['Siège', 'Projets', 'Terrain', 'Atelier', 'Méthode', 'Bureau', 'Toit'],
    labels: { hq: 'Siège Commit AI', projects: 'Projets', field: 'L’IA sur le terrain', workshop: 'Atelier', process: 'Méthode', office: 'Bureau du fondateur', roof: 'Toit · contact', corniche: 'Corniche', ocean: 'Océan Atlantique', monument: 'Monument de la Renaissance', baobab: 'Baobab', booking: 'Réservation', diagnosis: 'Diagnostic', workflow: 'Workflow', drone: 'Drone', automation: 'Automatisation', web: 'Web', mobile: 'Mobile', api: 'API', listen: 'Écoute', plan: 'Plan', deliver: 'Livraison', founder: 'Fondateur' },
    places: ['Commit AI · Siège', 'Projets · la vitrine', 'Terrain · l’IA au travail', 'Atelier · les services', 'Méthode · trois étapes', 'Bureau · le fondateur', 'Toit · contact'],
    map: 'Le trajet',
    book: 'Réserver un appel',
    seeWork: 'Voir les projets',
    sound: { on: 'Couper le son', off: 'Activer les sons 8-bit' },
    botTip: 'Commit bot · cliquez pour dire bonjour',
    founderLine: 'Bonjour, je suis Anthony ! Bienvenue chez Commit AI.',
    lines: ['Bonjour ! Je suis Commit bot.', 'Voici nos projets en production.', 'Ici, l’IA travaille sur le terrain.', 'Bienvenue à l’atelier !', 'Trois étapes, pas de surprise.', 'Je vous présente le fondateur.', 'Belle vue, non ? Parlons de votre projet.'],
    more: ['Je suis Commit bot.', 'Descendez, je vous fais visiter !'],
    hero: {
      eyebrow: 'Commit AI · Ingénierie IA & logicielle · Dakar',
      title: 'Nous concevons et livrons vos logiciels sur mesure.',
      lead: 'Commit AI est une entreprise d’ingénierie IA et logicielle basée à Dakar. Automatisation, sites web, applications mobiles, API et IA : du premier message à la mise en production.',
    },
    creedTitle: 'Commit AI, en trois phrases.',
    creed: [
      ['Ce que nous faisons', 'Des outils sur mesure qui retirent le travail répétitif : automatisations, web, mobile, API et IA.'],
      ['Ce que nous sommes', 'Une entreprise d’ingénierie IA et logicielle basée à Dakar, qui écrit, déploie et maintient son propre code.'],
      ['Ce que nous visons', 'Des logiciels réellement utilisés, mis en production, et du temps gagné que l’on mesure.'],
    ],
    numbersTitle: 'En chiffres.',
    numbers: ['projets en production', 'contributions GitHub en 12 mois', 'pays d’expérience', 'services, un seul interlocuteur'],
    work: { eyebrow: 'Projets', title: 'Des projets réels, en production.', lead: 'Pas une liste d’outils : ce qui a été construit, pour qui, et ce que cela a changé.', live: 'Voir le site en ligne', more: 'Le service en détail', shot: 'Le site ActivityConnect en ligne' },
    field: {
      eyebrow: 'Terrain',
      title: 'L’IA, là où se fait le travail.',
      lead: 'Nos outils d’IA servent sur le terrain, dans un champ, un entrepôt ou un service client, pas seulement dans une démo.',
      points: [
        ['Voir', 'Reconnaître une maladie sur la photo d’une feuille, lire un document, trier une demande.'],
        ['Fonctionner partout', 'Des applications utiles même avec une connexion limitée.'],
        ['Rester vérifiable', 'Un assistant qui répond à partir de vos documents et cite sa source.'],
      ],
    },
    shop: { eyebrow: 'Atelier', title: 'Quatre services, un seul interlocuteur.', lead: 'Du script qui supprime une tâche répétitive à l’application utilisée chaque jour.', more: 'En savoir plus' },
    how: {
      eyebrow: 'Méthode',
      title: 'Un processus simple et transparent.',
      steps: [
        ['Étape 1 · Écoute', 'Premier échange', 'Vous décrivez, par message ou sur WhatsApp, ce qui vous fait perdre du temps. Nous vous disons franchement si nous pouvons aider, et comment.'],
        ['Étape 2 · sous 48 h', 'Un plan écrit', 'Périmètre, étapes et planning par écrit : chacun sait ce qui sera livré, et quand.'],
        ['Étape 3 · chaque semaine', 'Livraison suivie', 'Un point chaque semaine et un lien de test. À la mise en ligne, nous mesurons avec vous le temps gagné.'],
      ],
    },
    office: {
      eyebrow: 'Le fondateur',
      role: 'Fondateur · ingénieur IA & logiciel',
      alt: 'Portrait d’Anthony Mboumba Ikapi, fondateur de Commit AI',
      about: [
        'Commit AI a été fondée à Dakar par Anthony Mboumba Ikapi, ingénieur IA et backend. Son parcours passe par la mécatronique à Kigali et la data à Libreville, avant les API et les chatbots pour des entreprises sénégalaises.',
        'Il construit lui-même chaque projet. Commit AI prend peu de projets à la fois, pour s’y consacrer vraiment.',
      ],
      path: 'Parcours',
      github: 'contributions GitHub sur 12 mois',
    },
    roof: {
      eyebrow: 'Contact',
      title: 'Parlons de votre projet.',
      lead: 'Un premier échange suffit pour savoir si nous pouvons vous aider. Réponse personnelle, en général le jour même.',
      wa: 'Écrire sur WhatsApp',
    },
  },
  en: {
    stops: ['Headquarters', 'Projects', 'In the field', 'Workshop', 'Process', 'Office', 'Rooftop'],
    labels: { hq: 'Commit AI HQ', projects: 'Projects', field: 'AI in the field', workshop: 'Workshop', process: 'Process', office: 'Founder’s office', roof: 'Rooftop · contact', corniche: 'Corniche', ocean: 'Atlantic Ocean', monument: 'Renaissance Monument', baobab: 'Baobab', booking: 'Booking', diagnosis: 'Diagnosis', workflow: 'Workflow', drone: 'Drone', automation: 'Automation', web: 'Web', mobile: 'Mobile', api: 'API', listen: 'Listen', plan: 'Plan', deliver: 'Deliver', founder: 'Founder' },
    places: ['Commit AI · Headquarters', 'Projects · the showroom', 'In the field · AI at work', 'Workshop · the services', 'Process · three steps', 'Office · the founder', 'Rooftop · contact'],
    map: 'The route',
    book: 'Book a call',
    seeWork: 'View projects',
    sound: { on: 'Mute sounds', off: 'Turn on 8-bit sounds' },
    botTip: 'Commit bot · click to say hello',
    founderLine: 'Hi, I’m Anthony! Welcome to Commit AI.',
    lines: ['Hello! I’m Commit bot.', 'Here are our projects in production.', 'Out here, AI does real work.', 'Welcome to the workshop!', 'Three steps, no surprises.', 'Meet the founder.', 'Nice view, right? Let’s talk about your project.'],
    more: ['I’m Commit bot.', 'Scroll down, I’ll show you around!'],
    hero: {
      eyebrow: 'Commit AI · AI & software engineering · Dakar',
      title: 'We design and ship your custom software.',
      lead: 'Commit AI is an AI and software engineering company based in Dakar. Automation, websites, mobile apps, APIs and AI: from the first message to production.',
    },
    creedTitle: 'Commit AI, in three sentences.',
    creed: [
      ['What we do', 'Custom tools that remove repetitive work: automation, web, mobile, APIs and AI.'],
      ['What we are', 'An AI and software engineering company based in Dakar that writes, ships and maintains its own code.'],
      ['What we strive for', 'Software people actually use, running in production, and time saved that we measure.'],
    ],
    numbersTitle: 'In numbers.',
    numbers: ['projects in production', 'GitHub contributions in 12 months', 'countries of experience', 'services, one point of contact'],
    work: { eyebrow: 'Projects', title: 'Real projects, in production.', lead: 'Not a list of tools: what was built, for whom, and what it changed.', live: 'Visit the live site', more: 'The service in detail', shot: 'The live ActivityConnect site' },
    field: {
      eyebrow: 'In the field',
      title: 'AI where the work happens.',
      lead: 'Our AI tools do their job in the field, in a farm, a warehouse or a support desk, not just in a demo.',
      points: [
        ['See', 'Recognise a disease from a photo of a leaf, read a document, sort a request.'],
        ['Work anywhere', 'Apps that stay useful even with a weak connection.'],
        ['Stay checkable', 'An assistant that answers from your documents and cites its source.'],
      ],
    },
    shop: { eyebrow: 'Workshop', title: 'Four services, one point of contact.', lead: 'From the script that removes a repetitive task to the app used every day.', more: 'Learn more' },
    how: {
      eyebrow: 'Process',
      title: 'A simple, transparent process.',
      steps: [
        ['Step 1 · Listening', 'First conversation', 'You tell us, by message or on WhatsApp, what is wasting your time. We tell you honestly whether we can help, and how.'],
        ['Step 2 · within 48 h', 'A written plan', 'Scope, steps and schedule in writing, so everyone knows what will be delivered, and when.'],
        ['Step 3 · every week', 'Delivery you can follow', 'A weekly check-in and a test link. At launch, we measure the time saved with you.'],
      ],
    },
    office: {
      eyebrow: 'The founder',
      role: 'Founder · AI & software engineer',
      alt: 'Portrait of Anthony Mboumba Ikapi, founder of Commit AI',
      about: [
        'Commit AI was founded in Dakar by Anthony Mboumba Ikapi, an AI and backend engineer. His path runs through mechatronics in Kigali and data in Libreville, then APIs and chatbots for Senegalese companies.',
        'He builds every project himself. Commit AI takes on few projects at a time, to give each one real attention.',
      ],
      path: 'Path',
      github: 'GitHub contributions in 12 months',
    },
    roof: {
      eyebrow: 'Contact',
      title: 'Let’s talk about your project.',
      lead: 'One conversation is enough to know whether we can help. A personal reply, usually the same day.',
      wa: 'Message on WhatsApp',
    },
  },
} as const;

const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
const STOPS = 7;

export function WorldPage({ onStart }: { onStart: () => void }) {
  const { t, lang, toggleLang } = useApp();
  const u = UI[lang];
  const cases = useCases();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const secs = useRef<(HTMLElement | null)[]>([]);
  const world = useRef<World | null>(null);
  const [route, setRoute] = useState(0); // 0..7: the stop, and how far through it
  const [tip, setTip] = useState<{ x: number; y: number; what: Exclude<Pick, null> } | null>(null);
  // the bot's speech bubble: its text, and a key so each one replays the pop
  const [hello, setHello] = useState<{ text: string; key: number } | null>(null);
  // the founder's own bubble: he answers once the bot has introduced him
  const [founderSays, setFounderSays] = useState<{ text: string; key: number } | null>(null);
  const founderBubble = useRef<HTMLDivElement>(null);
  const founderTimer = useRef(0);
  const bubble = useRef<HTMLDivElement>(null);
  const clicks = useRef(0);
  const lastStop = useRef(0);
  const lines = useRef(u);
  lines.current = u;
  const [sound, setSoundState] = useState(soundOn);
  const [webgl] = useState(hasWebGL);
  useEffect(() => onSoundChange(setSoundState), []);

  // the scene, paused when off screen
  useEffect(() => {
    if (!webgl) return;
    const cv = canvas.current!, st = stage.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.hardwareConcurrency ?? 4) <= 2;
    const mobile = () => innerWidth < 768;
    const w = createWorld(cv, { pixel: mobile() ? 2 : 3, still, onStep: () => sfx.step() });
    world.current = w;
    if (import.meta.env.DEV) (window as unknown as { __world?: World }).__world = w; // for checking in dev
    const fit = () => w.resize(st.clientWidth, st.clientHeight, mobile());
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(st);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) w.start(); else w.stop(); });
    io.observe(st);
    w.start();
    dispatchEvent(new Event('scroll'));
    return () => { ro.disconnect(); io.disconnect(); w.dispose(); world.current = null; };
  }, [webgl]);

  const say = (text: string) => { setHello({ text, key: Date.now() }); sfx.hello(); };

  // scroll → where we are on the route: the stop whose text is on screen, and how far through it
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const starts = secs.current.map((s) => (s ? s.getBoundingClientRect().top - top : 0));
      const y = -top; // how far the page has scrolled into the track
      const endY = el.offsetHeight - innerHeight * (innerWidth < 768 ? 0.6 : 1);
      const base = starts[0];
      let s = 0;
      for (let k = 0; k < STOPS; k++) {
        const a = starts[k] - base, b = (k + 1 < STOPS ? starts[k + 1] : endY + base) - base;
        if (y < b || k === STOPS - 1) { s = k + Math.min(1, Math.max(0, (y - a) / Math.max(1, b - a))); break; }
      }
      setRoute(Math.round(s * 100) / 100);
      world.current?.setProgress(s);
      // arriving at a new stop: the bot says what it is
      const k = Math.min(STOPS - 1, Math.floor(s));
      if (k > lastStop.current && k > 0 && s - k > 0.02) {
        say(lines.current.lines[k]);
        clearTimeout(founderTimer.current);
        if (k === 5) founderTimer.current = window.setTimeout(() => { setFounderSays({ text: lines.current.founderLine, key: Date.now() }); sfx.hello(); }, 2500);
      }
      lastStop.current = k;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const goTo = (k: number, behavior: ScrollBehavior = 'smooth') => {
    const el = secs.current[k];
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - (innerWidth < 768 ? innerHeight * 0.5 : 70), behavior });
  };
  // arriving from another page at /?design=world#stop-N: go straight to that stop
  useEffect(() => {
    const m = /^#stop-(\d)$/.exec(location.hash);
    if (!m) return;
    const id = setTimeout(() => goTo(Number(m[1]) - 1, 'auto'), 150);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // hover a building: its name; click it: go to its stop; click the bot: he says hello
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const hit = world.current?.pick(e.clientX, e.clientY) ?? null;
    setTip(hit !== null ? { x: e.clientX, y: e.clientY, what: hit } : null);
    if (hit !== null && (!tip || tip.what !== hit)) sfx.hover();
  };
  const onClick = (e: React.MouseEvent) => {
    const hit = world.current?.pick(e.clientX, e.clientY) ?? null;
    if (hit === 'bot') {
      world.current?.wave();
      const k = Math.min(STOPS - 1, Math.floor(route)), n = clicks.current++;
      say(n % 3 === 0 ? u.lines[k] : u.more[(n - 1) % u.more.length] ?? u.more[0]);
    } else if (hit !== null) { sfx.click(); goTo(hit); }
  };

  // the word labels pinned on the world: placed every frame from the world's own projection
  const labelBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!webgl) return;
    let raf = 0;
    const place = () => {
      const ls = world.current?.labels();
      const box = labelBox.current;
      if (ls && box) {
        if (box.childElementCount !== ls.length) {
          box.replaceChildren(...ls.map((l) => { const e = document.createElement('span'); e.className = 'wp-label'; e.dataset.kind = l.key; return e; }));
        }
        ls.forEach((l, i) => {
          const e = box.children[i] as HTMLElement;
          const text = u.labels[l.key];
          if (e.textContent !== text) e.textContent = text;
          // a label that would spill over the edge of the world stays hidden rather than cut in half
          const half = e.offsetWidth / 2, on = l.on && l.x - half > 6 && l.x + half < box.clientWidth - 6 && l.y > 40;
          e.style.visibility = on ? 'visible' : 'hidden';
          if (on) e.style.transform = `translate(${Math.round(l.x)}px, ${Math.round(l.y)}px)`;
        });
      }
      raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [webgl, u]);

  // the founder's bubble follows his head the same way, and hides his name tag meanwhile
  useEffect(() => {
    if (!founderSays) return;
    let raf = 0;
    const tag = () => labelBox.current?.querySelector<HTMLElement>('[data-kind="founder"]');
    const follow = () => {
      const p = world.current?.anchorScreen('founder');
      if (p && founderBubble.current) founderBubble.current.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
      const t = tag(); if (t) t.style.opacity = '0';
      raf = requestAnimationFrame(follow);
    };
    follow();
    const done = setTimeout(() => setFounderSays(null), 3200);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); const t = tag(); if (t) t.style.opacity = ''; };
  }, [founderSays]);
  useEffect(() => () => clearTimeout(founderTimer.current), []);

  // the bubble follows the bot's head while it is up, then goes away
  useEffect(() => {
    if (!hello) return;
    let raf = 0;
    const follow = () => {
      const p = world.current?.botScreen();
      if (p && bubble.current && stage.current) {
        // keep the bubble below the header: never higher than the top of the free area plus its own height
        const say = bubble.current.firstElementChild as HTMLElement | null;
        const free = innerWidth < 768 ? 8 : (document.querySelector('.wp-header') as HTMLElement | null)?.offsetHeight ?? 0;
        const y = Math.max(p.y, free + (say?.offsetHeight ?? 40) + 22);
        bubble.current.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(y)}px)`;
      }
      raf = requestAnimationFrame(follow);
    };
    follow();
    const done = setTimeout(() => setHello(null), 2600);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
  }, [hello]);

  const fmt = (n: number) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');
  const numbers = [t.metrics[0].value, fmt(github.contributions), t.metrics[2].value, t.metrics[1].value];
  const current = Math.min(STOPS - 1, Math.floor(route));
  const sec = (k: number) => (el: HTMLElement | null) => { secs.current[k] = el; };

  return (
    <div className="wp min-h-screen" onClickCapture={(e) => { if ((e.target as Element).closest('a, button')) sfx.click(); }}>
      <header className="wp-header">
        <div className="wp-wrap flex h-16 items-center justify-between gap-4">
          <a href="/?design=world" aria-label="Commit AI"><Logo size={30} variant="light" /></a>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => { setSound(!sound); if (!sound) sfx.coin(); }} className="grid h-10 w-10 cursor-pointer place-items-center text-[var(--muted)] hover:text-[var(--night)]" aria-pressed={sound} aria-label={sound ? u.sound.on : u.sound.off} title={sound ? u.sound.on : u.sound.off}>
              {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button type="button" onClick={toggleLang} className="h-10 cursor-pointer px-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--night)]" aria-label={t.a11y.switchLang}>{lang === 'fr' ? 'EN' : 'FR'}</button>
            <button type="button" onClick={onStart} className="wp-btn wp-btn-sm wp-hide-sm ml-2">{u.book}</button>
          </div>
        </div>
        <nav className="wp-wrap" aria-label={u.map}>
          <ol className="wp-map">
            {u.stops.map((name, i) => (
              <li key={name}>
                <button type="button" className="wp-stop" data-on={i === current} aria-current={i === current ? 'step' : undefined} onClick={() => goTo(i)}>
                  <span className="wp-stop-bar"><b style={{ width: `${Math.round(Math.min(1, Math.max(0, route - i)) * 100)}%` }} /></span>
                  <span className="wp-stop-name">{i + 1}. {name}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="wp-map-sm" onClick={() => goTo(Math.min(STOPS - 1, current + 1))} aria-label={`${current + 1}/${STOPS} · ${u.stops[current]}`}>
            <span className="wp-map-sm-name"><b key={current}>{current + 1}/{STOPS} · {u.stops[current]}</b></span>
            <span className="wp-stop-bar"><b style={{ width: `${Math.round(Math.min(1, Math.max(0, route - current)) * 100)}%` }} /></span>
          </button>
        </nav>
      </header>

      <main id="main">
        <div ref={track} className="wp-track">
          <div ref={stage} className="wp-stage" onPointerMove={onMove} onPointerLeave={() => setTip(null)} onClick={onClick} style={{ cursor: tip ? 'pointer' : 'default' }}>
            {webgl && <canvas ref={canvas} aria-hidden="true" />}
            <div ref={labelBox} className="wp-labels" aria-hidden="true" />
            <div ref={founderBubble} className="wp-say-anchor" role="status" aria-live="polite">
              {founderSays && <div key={founderSays.key} className="wp-say wp-say-founder">{founderSays.text}</div>}
            </div>
            <div ref={bubble} className="wp-say-anchor" role="status" aria-live="polite">
              {hello && <div key={hello.key} className="wp-say">{hello.text}</div>}
            </div>
          </div>

          <div className="wp-panels">
            {/* 1 · headquarters */}
            <section id="stop-1" ref={sec(0)} aria-label={u.stops[0]}>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <p className="wp-eyebrow">{u.hero.eyebrow}</p>
                  <h1 className="mt-4">{u.hero.title}</h1>
                  <p className="wp-lead">{u.hero.lead}</p>
                  <div className="mt-7 flex flex-wrap gap-x-4 gap-y-3">
                    <button type="button" onClick={onStart} className="wp-btn">{u.book}<ArrowRight size={16} /></button>
                    <button type="button" onClick={() => goTo(1)} className="wp-btn wp-btn-ghost">{u.seeWork}</button>
                  </div>
                </div>
              </div>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <h2>{u.creedTitle}</h2>
                  <dl className="mt-5 grid gap-5">
                    {u.creed.map(([k, v]) => (
                      <div key={k}><dt className="wp-eyebrow">{k}</dt><dd className="mt-1 text-[16px] text-[var(--soft)]">{v}</dd></div>
                    ))}
                  </dl>
                </div>
              </div>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <h2>{u.numbersTitle}</h2>
                  <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
                    {numbers.map((v, i) => (
                      <div key={i} className="flex flex-col-reverse">
                        <dt className="mt-1.5 text-[13.5px] leading-[1.4] text-[var(--muted)]">{u.numbers[i]}</dt>
                        <dd className="wp-num">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>

            {/* 2 · projects */}
            <section id="stop-2" ref={sec(1)} aria-label={u.stops[1]}>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <p className="wp-eyebrow">{u.work.eyebrow}</p>
                  <h2 className="mt-4">{u.work.title}</h2>
                  <p className="wp-lead">{u.work.lead}</p>
                </div>
              </div>
              {cases.map((c) => (
                <div key={c.key} className="wp-panel wp-wrap">
                  <article className="wp-card">
                    <p className="wp-eyebrow">{c.serviceTitle}</p>
                    <h2 className="mt-3">{c.title}</h2>
                    <p className="mt-2 text-[13.5px] text-[var(--muted)]">{c.client}</p>
                    <p className="mt-3 flex items-center gap-2 text-[14.5px] font-semibold text-[var(--mint-ink)]"><span className="wp-dot" />{c.result}</p>
                    <p className="mt-3 text-[15.5px] text-[var(--soft)]">{c.desc}</p>
                    {c.url === SITE_ACTIVITY.url && (
                      <a href={c.url} target="_blank" rel="noreferrer" className="wp-shot mt-5" aria-label={`${u.work.live} : ${SITE_ACTIVITY.host}`}>
                        <img src="/activityconnect-site.webp" alt={u.work.shot} width={960} height={600} loading="lazy" />
                      </a>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                      {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="wp-btn wp-btn-sm">{u.work.live}<ArrowUpRight size={15} /></a>}
                      <a href={inWorld(servicePath(c.service, lang))} className="wp-link">{u.work.more}</a>
                    </div>
                  </article>
                </div>
              ))}
            </section>

            {/* 3 · the field */}
            <section id="stop-3" ref={sec(2)} aria-label={u.stops[2]}>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <p className="wp-eyebrow">{u.field.eyebrow}</p>
                  <h2 className="mt-4">{u.field.title}</h2>
                  <p className="wp-lead">{u.field.lead}</p>
                  <dl className="mt-6 grid gap-4">
                    {u.field.points.map(([k, v]) => (
                      <div key={k}><dt className="wp-eyebrow">{k}</dt><dd className="mt-1 text-[15.5px] text-[var(--soft)]">{v}</dd></div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>

            {/* 4 · the workshop */}
            <section id="stop-4" ref={sec(3)} aria-label={u.stops[3]}>
              {[0, 1].map((half) => (
                <div key={half} className="wp-panel wp-wrap">
                  <div className="wp-card">
                    {half === 0 && <><p className="wp-eyebrow">{u.shop.eyebrow}</p><h2 className="mt-4">{u.shop.title}</h2><p className="wp-lead">{u.shop.lead}</p></>}
                    <ul className={`grid gap-5 ${half === 0 ? 'mt-6' : ''}`}>
                      {t.services.items.slice(half * 2, half * 2 + 2).map((s) => (
                        <li key={s.id}>
                          <h3 className="text-[17px] font-bold">{s.title}</h3>
                          <p className="mt-1 text-[15px] text-[var(--soft)]">{s.desc}</p>
                          <p className="mt-2 flex flex-wrap gap-1.5">{s.tags.map((tag) => <span key={tag} className="wp-tag">{tag}</span>)}</p>
                          <a href={inWorld(servicePath(s.id as ServiceId, lang))} className="wp-link mt-2 inline-block">{u.shop.more}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </section>

            {/* 5 · the process */}
            <section id="stop-5" ref={sec(4)} aria-label={u.stops[4]}>
              {u.how.steps.map(([tag, title, text], i) => (
                <div key={tag} className="wp-panel wp-wrap">
                  <div className="wp-card">
                    {i === 0 && <><p className="wp-eyebrow">{u.how.eyebrow}</p><h2 className="mt-4 mb-6">{u.how.title}</h2></>}
                    <div className="flex items-start gap-4">
                      <span className="wp-step" aria-hidden="true">{i + 1}</span>
                      <div>
                        <p className="wp-eyebrow">{tag}</p>
                        <h3 className="mt-1 text-[19px] font-bold">{title}</h3>
                        <p className="mt-2 text-[15.5px] text-[var(--soft)]">{text}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            {/* 6 · the founder's office */}
            <section id="stop-6" ref={sec(5)} aria-label={u.stops[5]}>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <p className="wp-eyebrow">{u.office.eyebrow}</p>
                  <div className="mt-4 flex items-center gap-4">
                    <img src="/portrait.jpg" alt={u.office.alt} width={84} height={84} loading="lazy" className="wp-portrait" />
                    <div>
                      <h2 className="text-[16px]">{SITE.owner}</h2>
                      <p className="mt-1 text-[14px] text-[var(--muted)]">{u.office.role}</p>
                    </div>
                  </div>
                  {u.office.about.map((p) => <p key={p} className="mt-4 text-[15.5px] text-[var(--soft)]">{p}</p>)}
                </div>
              </div>
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <h2>{u.office.path}</h2>
                  <ol className="mt-5 grid gap-3.5">
                    {t.journey.timeline.map(([when, role, where]) => (
                      <li key={when + role} className="grid grid-cols-[96px_1fr] gap-3">
                        <span className="text-[13px] font-semibold tabular-nums text-[var(--muted)]">{when}</span>
                        <span><b className="block text-[15px] font-semibold">{role}</b><span className="text-[14px] text-[var(--soft)]">{where}</span></span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-6 flex items-baseline gap-3"><span className="wp-num">{fmt(github.contributions)}</span><span className="text-[13.5px] text-[var(--muted)]">{u.office.github}</span></p>
                </div>
              </div>
            </section>

            {/* 7 · the rooftop: contact */}
            <section id="stop-7" ref={sec(6)} aria-label={u.stops[6]} className="wp-last">
              <div className="wp-panel wp-wrap">
                <div className="wp-card">
                  <p className="wp-eyebrow">{u.roof.eyebrow}</p>
                  <h2 className="mt-4">{u.roof.title}</h2>
                  <p className="wp-lead">{u.roof.lead}</p>
                  <div className="mt-7 flex flex-wrap gap-x-4 gap-y-3">
                    <a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className="wp-btn">{u.roof.wa}<ArrowUpRight size={16} /></a>
                  </div>
                  <p className="mt-4 text-[14px] text-[var(--muted)]"><a className="wp-link" href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.whatsapp.display}</p>
                  <div className="wp-sep" />
                  <WorldForm />
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {tip && <div className="wp-tip" style={{ left: tip.x, top: tip.y }}>{tip.what === 'bot' ? u.botTip : u.places[tip.what]}</div>}

      <WorldFooter onStop={(i) => goTo(i)} />
    </div>
  );
}
