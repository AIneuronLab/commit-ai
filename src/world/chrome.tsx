/**
 * The parts the world design shares across its pages: the message form, the full footer, and the header of the
 * inner pages (services, legal notice, privacy). Every link stays inside the preview by keeping `?design=world`.
 */
import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Check, Mail, MapPin } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from '../components/BrandIcons';
import { useApp } from '../i18n';
import { Logo } from '../brand/Logo';
import { SITE, waLink } from '../data/site';
import { pathFor, servicePath, type ServiceId } from '../lib/route';
import { SERVICE_ORDER } from '../services/content';
import { sendMessage, type Status } from '../sections/Contact';
import './world.css';

/** A link that stays in the world preview. */
export const inWorld = (path: string, hash = '') => `${path}?design=world${hash}`;

export const STOP_NAMES = {
  fr: ['Siège', 'Projets', 'Terrain', 'Atelier', 'Méthode', 'Bureau', 'Toit · contact'],
  en: ['Headquarters', 'Projects', 'In the field', 'Workshop', 'Process', 'Office', 'Rooftop · contact'],
} as const;

const FOOT = {
  fr: { route: 'Le trajet', services: 'Services', contact: 'Contact', legal: 'Informations', made: 'Fait à Dakar, en pixels.', book: 'Réserver un appel', wa: 'Écrire sur WhatsApp' },
  en: { route: 'The route', services: 'Services', contact: 'Contact', legal: 'Information', made: 'Made in Dakar, in pixels.', book: 'Book a call', wa: 'Message on WhatsApp' },
} as const;

/** The message form, in the pixel style. Its id `message` is where the "Leave a message" choice of the sheet lands. */
export function WorldForm() {
  const { t, lang } = useApp();
  const f = t.contact.form;
  const [status, setStatus] = useState<Status>('idle');
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setStatus(await sendMessage(e.currentTarget));
  }
  return (
    <form id="message" onSubmit={onSubmit} className="wp-form">
      <p className="wp-eyebrow">{f.title}</p>
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="wp-form-row">
        <label>{f.name}<input name="name" required autoComplete="name" /></label>
        <label>{f.email}<input name="email" type="email" required autoComplete="email" inputMode="email" /></label>
      </div>
      <label>{f.message}<textarea name="message" required rows={3} placeholder={f.placeholder} /></label>
      <button disabled={status === 'sending'} className="wp-btn self-start disabled:opacity-60">
        {status === 'sending' ? f.sending : f.send}<ArrowRight size={16} />
      </button>
      <p className="text-[12.5px] leading-[1.5] text-[var(--muted)]">{f.notice} <a href={inWorld(pathFor('privacy', lang))} className="wp-link">{t.legal.privacyLink}</a>.</p>
      <p role="status" aria-live="polite" className={`min-h-5 text-[14px] font-semibold ${status === 'error' ? 'text-[#b42318]' : 'text-[var(--mint-ink)]'}`}>
        {status === 'sent' && <span className="inline-flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0" />{f.sent}</span>}
        {status === 'mailto' && f.mailto}
        {status === 'error' && f.error}
      </p>
    </form>
  );
}

/**
 * The footer: the logo and what Commit AI is, the seven stops of the route, the four services, the ways to reach
 * us, then the copyright with the legal notice and the privacy policy. On the world page the stops scroll to
 * their place (`onStop`); elsewhere they lead back to it.
 */
export function WorldFooter({ onStop }: { onStop?: (i: number) => void }) {
  const { t, lang } = useApp();
  const f = t.footer, F = FOOT[lang];
  const item = 'text-[14.5px] text-white/80 hover:text-white';
  const title = (id: string) => t.services.items.find((s) => s.id === id)?.title ?? id;
  return (
    <footer className="wp-foot">
      <div className="wp-wrap grid grid-cols-2 gap-x-6 gap-y-10 pt-14 pb-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col items-start gap-4 lg:col-span-1">
          <a href="/?design=world" aria-label="Commit AI"><Logo size={34} variant="dark" /></a>
          <p className="max-w-[340px] text-[14.5px] leading-[1.6] text-white/70">{f.tagline.replace('Commit·AI', 'Commit AI')}</p>
          <a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className="wp-btn wp-btn-sm"><WhatsAppIcon width={15} height={15} />{F.wa}<ArrowUpRight size={15} /></a>
        </div>
        <nav aria-label={F.route}>
          <p className="wp-foot-h">{F.route}</p>
          <ol className="grid gap-2.5">
            {STOP_NAMES[lang].map((name, i) => (
              <li key={name}>
                {onStop
                  ? <button type="button" onClick={() => onStop(i)} className={`${item} cursor-pointer text-left`}><span className="wp-foot-n">{i + 1}</span>{name}</button>
                  : <a href={inWorld('/', `#stop-${i + 1}`)} className={item}><span className="wp-foot-n">{i + 1}</span>{name}</a>}
              </li>
            ))}
          </ol>
        </nav>
        <nav aria-label={F.services}>
          <p className="wp-foot-h">{F.services}</p>
          <ul className="grid gap-2.5">
            {SERVICE_ORDER.map((id) => <li key={id}><a href={inWorld(servicePath(id as ServiceId, lang))} className={item}>{title(id)}</a></li>)}
          </ul>
        </nav>
        <div className="col-span-2 lg:col-span-1">
          <p className="wp-foot-h">{F.contact}</p>
          <ul className="grid gap-2.5">
            <li><a href={`mailto:${SITE.email}`} className={`${item} wp-foot-c`}><span className="wp-foot-i"><Mail size={16} /></span>{SITE.email}</a></li>
            <li><a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className={`${item} wp-foot-c`}><span className="wp-foot-i !bg-[#25D366]"><WhatsAppIcon width={16} height={16} /></span>WhatsApp · {SITE.whatsapp.display}</a></li>
            <li><a href={SITE.linkedin.url} target="_blank" rel="noreferrer" className={`${item} wp-foot-c`}><span className="wp-foot-i !bg-[#0A66C2]"><LinkedInIcon width={15} height={15} /></span>LinkedIn</a></li>
            <li><a href={SITE.github.url} target="_blank" rel="noreferrer" className={`${item} wp-foot-c`}><span className="wp-foot-i !bg-[#24292f]"><GitHubIcon width={16} height={16} /></span>GitHub</a></li>
            <li className="wp-foot-c text-[14.5px] text-white/55"><span className="wp-foot-i !bg-transparent !shadow-none"><MapPin size={16} /></span>{f.location}</li>
          </ul>
        </div>
      </div>
      <div className="wp-wrap flex flex-col gap-3 border-t border-white/10 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] text-[13px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
        <p>{f.copy.replaceAll('Commit·AI', 'Commit AI')} · {F.made}</p>
        <nav aria-label={F.legal} className="flex flex-wrap gap-x-5 gap-y-2">
          <a href={inWorld(pathFor('legal', lang))} className="hover:text-white">{t.legal.notice}</a>
          <a href={inWorld(pathFor('privacy', lang))} className="hover:text-white">{t.legal.privacy}</a>
          <button type="button" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} className="cursor-pointer hover:text-white">{f.top} ↑</button>
        </nav>
      </div>
    </footer>
  );
}

/** The header of the inner pages: the logo back to the world, the language, and the call to action. */
export function WorldTopBar({ onStart }: { onStart: () => void }) {
  const { t, lang, toggleLang } = useApp();
  return (
    <header className="wp-header">
      <div className="wp-wrap flex h-16 items-center justify-between gap-4">
        <a href="/?design=world" aria-label="Commit AI"><Logo size={30} variant="light" /></a>
        <div className="flex items-center gap-1">
          <button type="button" onClick={toggleLang} className="h-10 cursor-pointer px-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--night)]" aria-label={t.a11y.switchLang}>{lang === 'fr' ? 'EN' : 'FR'}</button>
          <button type="button" onClick={onStart} className="wp-btn wp-btn-sm ml-2">{FOOT[lang].book}</button>
        </div>
      </div>
    </header>
  );
}
