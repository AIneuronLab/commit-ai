/**
 * The home page's own copy (French and English) and its list of projects, taken from the service pages' examples.
 */
import { SERVICES_TEXT } from '../services/content';
import { type ServiceId } from '../lib/route';
import { useApp } from '../i18n';

/** New copy variant C needs, kept here until it replaces today's page. */
export const COPY = {
  fr: {
    work: { kicker: 'Réalisations', title: 'Ce que j’ai déjà construit.', lead: 'Des projets réels, pour des entreprises et des organisations au Sénégal.' },
    consent: 'J’accepte que mes coordonnées (nom et e-mail) soient utilisées pour me recontacter au sujet de ma demande. Voir la',
    hero: {
      hello: 'Bonjour, je suis',
      commit: 'livré en production',
      portraitAlt: 'Anthony Mboumba Ikapi, ingénieur IA et développeur, fondateur de Commit·AI',
      place: 'Dakar · GMT',
      github: 'contributions GitHub',
    },
    why: {
      kicker: 'Pourquoi travailler avec moi',
      title: 'Une seule personne, pas une agence. C’est un avantage.',
      lead: 'Pas de chef de projet entre vous et le code : vous parlez à la personne qui construit, du premier message à la mise en production.',
      items: [
        { t: 'Un seul interlocuteur', d: 'La personne avec qui vous parlez est celle qui écrit, déploie et maintient votre outil.' },
        { t: 'Un cadre clair dès le départ', d: 'Le périmètre et le planning sont écrits avant de commencer : vous savez ce qui sera livré, et quand.' },
        { t: 'Vous suivez chaque semaine', d: 'Un point hebdomadaire et un lien de test : vous voyez le projet avancer, pas seulement le résultat.' },
        { t: 'Tout vous appartient', d: 'Le code, les contenus et le nom de domaine sont à votre nom à la livraison. Et je reste joignable ensuite.' },
      ],
    },
  },
  en: {
    work: { kicker: 'Work', title: 'What I have already built.', lead: 'Real projects, for companies and organisations in Senegal.' },
    consent: 'I agree that my contact details (name and email) will be used to get back to me about my request. See the',
    hero: {
      hello: 'Hi, I’m',
      commit: 'shipped to production',
      portraitAlt: 'Anthony Mboumba Ikapi, AI and software engineer, founder of Commit·AI',
      place: 'Dakar · GMT',
      github: 'GitHub contributions',
    },
    why: {
      kicker: 'Why work with me',
      title: 'One person, not an agency. That’s the point.',
      lead: 'No project manager between you and the code: you talk to the person who builds it, from the first message to production.',
      items: [
        { t: 'One point of contact', d: 'The person you talk to is the one who writes, deploys and maintains your tool.' },
        { t: 'A clear plan from day one', d: 'Scope and schedule are written down before we start: you know what will be delivered, and when.' },
        { t: 'You follow every week', d: 'A weekly check-in and a test link: you see the project move, not just the end result.' },
        { t: 'Everything is yours', d: 'The code, content and domain name are in your name at delivery. And I stay reachable afterwards.' },
      ],
    },
  },
} as const;

export type Case = { key: string; service: ServiceId; serviceTitle: string; title: string; client: string; result: string; desc: string; url?: string; image?: string };

/** The real projects described on the service pages, most recent first, keyed `<service>-<index>` (e.g. `web-0` is ActivityConnect). */
export function useCases(): Case[] {
  const { t, lang } = useApp();
  const text = SERVICES_TEXT[lang];
  const title = (id: ServiceId) => t.services.items.find((x) => x.id === id)!.title;
  // most recent first: the year is the last number of `client` (e.g. "Client · ActivityConnect · 2026")
  const year = (c: Case) => Number(c.client.match(/(\d{4})\s*$/)?.[1] ?? 0);
  return (['web', 'automation', 'mobile'] as ServiceId[])
    .flatMap((id) => text[id].examples.map((x, i): Case => ({ key: `${id}-${i}`, service: id, serviceTitle: title(id), ...x })))
    .sort((a, b) => year(b) - year(a));
}
