/**
 * The inner pages in the world design: one page per service, the legal notice and the privacy policy. Same header,
 * pixel cards, buttons and footer as the world page, on its light grey-blue background, with a night-blue opening
 * band dotted with pixel stars.
 */
import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useApp } from '../i18n';
import { waLink } from '../data/site';
import { STACK, stackInitials } from '../data/stack';
import { SERVICES_TEXT, SERVICE_ORDER, SERVICE_TOOLS } from '../services/content';
import { LEGAL, PRIVACY, UPDATED, type Block } from '../legal/content';
import { pathFor, servicePath, type ServiceId } from '../lib/route';
import { setPageMeta } from '../lib/meta';
import { useCases } from '../home/content';
import { WorldFooter, WorldForm, WorldTopBar, inWorld } from './chrome';
import { UI } from './WorldPage';

const L = {
  fr: { back: 'Retour au trajet', tools: 'Les outils', builds: 'Concrètement, nous construisons', cases: 'Des projets réels', how: 'Comment on travaille', promise: 'Ce que vous gardez', contact: 'Parlons de votre projet', contactLead: 'Un premier échange suffit pour savoir si nous pouvons vous aider.', next: 'Service suivant', live: 'Voir le site en ligne' },
  en: { back: 'Back to the route', tools: 'The tools', builds: 'In practice, we build', cases: 'Real projects', how: 'How we work', promise: 'What you keep', contact: 'Let’s talk about your project', contactLead: 'One conversation is enough to know whether we can help.', next: 'Next service', live: 'Visit the live site' },
} as const;

function Shell({ onStart, children }: { onStart: () => void; children: ReactNode }) {
  return (
    <div className="wp min-h-screen">
      <WorldTopBar onStart={onStart} />
      <main id="main">{children}</main>
      <WorldFooter />
    </div>
  );
}

function Band({ children }: { children: ReactNode }) {
  return (
    <section className="wp-band">
      <div className="wp-wrap relative py-12 sm:py-16">{children}</div>
    </section>
  );
}

export function WorldServicePage({ id, onStart }: { id: ServiceId; onStart: () => void }) {
  const { t, lang } = useApp();
  const l = L[lang], u = UI[lang];
  const card = t.services.items.find((x) => x.id === id)!;
  const text = SERVICES_TEXT[lang][id];
  const i = SERVICE_ORDER.indexOf(id);
  const next = SERVICE_ORDER[(i + 1) % SERVICE_ORDER.length];
  const nextCard = t.services.items.find((x) => x.id === next)!;
  const tools = SERVICE_TOOLS[id].map((name) => STACK.find((s) => s.name === name)).filter((s) => s !== undefined);
  const cases = useCases().filter((c) => c.service === id);
  useEffect(() => setPageMeta({ path: servicePath(id, lang), title: card.title, description: card.desc }), [id, lang, card.title, card.desc]);

  return (
    <Shell onStart={onStart}>
      <Band>
        <a href={inWorld('/', '#stop-4')} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white/75 hover:text-white"><ArrowLeft size={16} />{l.back}</a>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="wp-eyebrow !text-[var(--mint)]">{t.serviceUi.kicker} 0{i + 1}</p>
            <h1 className="mt-4 text-white">{card.title}</h1>
            <p className="mt-4 max-w-[620px] text-[17px] text-white/80">{text.intro}</p>
            <div className="mt-7 flex flex-wrap gap-x-4 gap-y-3">
              <button type="button" onClick={onStart} className="wp-btn">{u.book}<ArrowRight size={16} /></button>
              <a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className="wp-btn wp-btn-ghost">WhatsApp<ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div>
            <p className="wp-eyebrow !text-white/70">{l.tools}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {tools.map((x) => (
                <li key={x.name} className="wp-chip">
                  <span className="grid size-8 shrink-0 place-items-center bg-white">
                    {x.icon ? <img src={`/stack/${x.icon}.svg`} alt="" width={20} height={20} loading="lazy" /> : <b className="text-[11px] text-[var(--night)]">{stackInitials(x.name)}</b>}
                  </span>
                  <span className="truncate">{x.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      <section className="wp-wrap py-12 sm:py-16">
        <h2>{l.builds}</h2>
        <ul className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {text.builds.map((b, k) => (
            <li key={b.t} className="wp-card !max-w-none">
              <span className="wp-step">{k + 1}</span>
              <h3 className="mt-4 text-[17px] font-bold leading-[1.3]">{b.t}</h3>
              <p className="mt-2 text-[15px] text-[var(--soft)]">{b.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {cases.length > 0 && (
        <section className="wp-wrap pb-12 sm:pb-16">
          <h2>{l.cases}</h2>
          <ul className="mt-7 grid gap-5 md:grid-cols-2">
            {cases.map((c) => (
              <li key={c.key} className="wp-card !max-w-none">
                <p className="wp-eyebrow">{c.serviceTitle}</p>
                <h3 className="mt-3 text-[18px] font-bold">{c.title}</h3>
                <p className="mt-1 text-[13.5px] text-[var(--muted)]">{c.client}</p>
                <p className="mt-3 flex items-center gap-2 text-[14.5px] font-semibold text-[var(--mint-ink)]"><span className="wp-dot" />{c.result}</p>
                <p className="mt-3 text-[15px] text-[var(--soft)]">{c.desc}</p>
                {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="wp-btn wp-btn-sm mt-5">{l.live}<ArrowUpRight size={15} /></a>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wp-wrap pb-12 sm:pb-16">
        <h2>{l.how}</h2>
        <ol className="mt-7 grid gap-5 lg:grid-cols-3">
          {u.how.steps.map(([tag, title, body], k) => (
            <li key={tag} className="wp-card !max-w-none">
              <div className="flex items-start gap-4">
                <span className="wp-step">{k + 1}</span>
                <div>
                  <p className="wp-eyebrow">{tag}</p>
                  <h3 className="mt-1 text-[17px] font-bold">{title}</h3>
                  <p className="mt-2 text-[15px] text-[var(--soft)]">{body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="wp-eyebrow mt-10">{l.promise}</p>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {t.serviceUi.getItems.slice(3).map((g) => (
            <li key={g} className="flex items-start gap-2.5 bg-white px-4 py-3 text-[15px] font-medium shadow-[4px_4px_0_0_rgb(11_31_63/0.08)]"><Check size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" />{g}</li>
          ))}
        </ul>
      </section>

      <section className="wp-wrap pb-12 sm:pb-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <h2>{l.contact}</h2>
            <p className="wp-lead max-w-[440px]">{l.contactLead}</p>
            <a href={waLink(t.contact.waText)} target="_blank" rel="noreferrer" className="wp-btn mt-6">{u.roof.wa}<ArrowUpRight size={16} /></a>
          </div>
          <div className="wp-card !max-w-none"><WorldForm /></div>
        </div>
      </section>

      <section className="wp-wrap pb-14">
        <a href={inWorld(servicePath(next, lang))} className="wp-card group !max-w-none flex items-center gap-4">
          <span className="flex-1">
            <span className="wp-eyebrow block">{l.next}</span>
            <span className="mt-2 block font-[family-name:var(--pixel)] text-[15px] leading-[1.5] sm:text-[18px]">{nextCard.title}</span>
          </span>
          <ArrowRight size={22} className="shrink-0 text-[var(--brand)] transition-transform group-hover:translate-x-1" />
        </a>
      </section>
    </Shell>
  );
}

export function WorldLegalPage({ page, onStart }: { page: 'legal' | 'privacy'; onStart: () => void }) {
  const { t, lang } = useApp();
  const doc = (page === 'legal' ? LEGAL : PRIVACY)[lang];
  useEffect(() => setPageMeta({ path: pathFor(page, lang), title: doc.title, description: doc.lead }), [page, lang, doc.title, doc.lead]);
  const text = (raw: string): ReactNode => {
    const s = raw.replaceAll('Commit·AI', 'Commit AI');
    const [before, after] = s.split('{privacy}');
    return after === undefined ? s : <>{before}<a href={inWorld(pathFor('privacy', lang))} className="wp-link">{t.legal.privacyLink}</a>{after}</>;
  };
  const block = (b: Block, k: number) => Array.isArray(b)
    ? <ul key={k} className="flex list-disc flex-col gap-2 pl-5 marker:text-[var(--brand)]">{b.map((li) => <li key={li}>{text(li)}</li>)}</ul>
    : <p key={k}>{text(b)}</p>;
  return (
    <Shell onStart={onStart}>
      <Band>
        <a href="/?design=world" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white/75 hover:text-white"><ArrowLeft size={16} />{t.legal.back}</a>
        <h1 className="mt-6 text-white">{doc.title}</h1>
        <p className="mt-4 max-w-[620px] text-[17px] text-white/80">{doc.lead}</p>
        <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.1em] text-[var(--mint)]">{t.legal.updated}{lang === 'fr' ? ' : ' : ': '}{UPDATED[lang]}</p>
      </Band>
      <section className="wp-wrap max-w-[920px] py-12 sm:py-16">
        <div className="grid gap-5">
          {doc.sections.map((s, i) => (
            <article key={s.h} className="wp-card !max-w-none">
              <h2 className="flex items-start gap-3 !text-[15px]"><span className="wp-step !size-8 !text-[12px]">{i + 1}</span><span className="pt-1">{s.h}</span></h2>
              <div className="mt-4 flex flex-col gap-3 text-[15.5px] leading-[1.7] text-[var(--soft)]">{s.body.map(block)}</div>
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}
