/**
 * Text of the pages besides the home page (legal notice, privacy policy, the four service pages), French and
 * English. Copied from main (src/legal/content.ts, src/services/content.ts, src/i18n serviceUi / legal), with
 * "Commit·AI" written "Commit AI" and the legal notice's third-party list and the privacy policy's storage
 * paragraph matched to what this site actually uses. The home page's text is in redesign/assets/content.js.
 * After a change, run `npm run pages` (the build runs it too).
 */
const OWNER = 'Anthony Mboumba Ikapi', BRAND = 'Commit AI', EMAIL = 'commit.ai@outlook.com', WA = '+221 78 959 20 97';

export const UPDATED = { fr: '5 décembre 2026', en: '5 December 2026' };

const contact = (lang) => [
  `${lang === 'fr' ? 'E-mail' : 'Email'} : ${EMAIL}`,
  `WhatsApp : ${WA}`,
  lang === 'fr' ? 'Adresse : Dakar, Sénégal' : 'Address: Dakar, Senegal',
];

/** A section body is a list of blocks: a paragraph (string) or a bulleted list (array). `{privacy}` becomes a link. */
export const LEGAL = {
  fr: {
    title: 'Mentions légales',
    lead: 'Qui publie ce site, qui l’héberge et à qui appartient son contenu.',
    sections: [
      { h: 'Éditeur du site', body: [`${BRAND} est le nom commercial d’${OWNER}, entrepreneur individuel établi à Dakar (Sénégal).`, contact('fr')] },
      { h: 'Directeur de la publication', body: [OWNER] },
      { h: 'Hébergement', body: ['Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis — cloudflare.com'] },
      {
        h: 'Propriété intellectuelle',
        body: [
          `Les textes, le code, le logo et le nom ${BRAND} appartiennent à ${OWNER}. Toute reproduction sans accord écrit est interdite. Les captures de projets clients restent la propriété de leurs titulaires.`,
          'Éléments de tiers utilisés sur ce site :',
          [
            'Photos du tunnel d’images en haut de page : Unsplash, licence Unsplash.',
            'Logos des outils : Devicon (licence MIT) et Simple Icons (CC0). Les marques citées appartiennent à leurs propriétaires.',
            'Polices Instrument Serif, Inter Tight, JetBrains Mono et Space Grotesk : SIL Open Font License.',
          ],
        ],
      },
      { h: 'Données personnelles', body: ['Pour savoir quelles données ce site traite et comment exercer vos droits, consultez la {privacy}.'] },
      { h: 'Droit applicable', body: ['Ce site est soumis au droit sénégalais.'] },
    ],
  },
  en: {
    title: 'Legal notice',
    lead: 'Who publishes this site, who hosts it and who owns its content.',
    sections: [
      { h: 'Publisher', body: [`${BRAND} is the trade name of ${OWNER}, a sole trader based in Dakar (Senegal).`, contact('en')] },
      { h: 'Publication director', body: [OWNER] },
      { h: 'Hosting', body: ['Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, United States — cloudflare.com'] },
      {
        h: 'Intellectual property',
        body: [
          `The texts, code, logo and the name ${BRAND} belong to ${OWNER}. Reproduction without written permission is prohibited. Screenshots of client projects remain the property of their owners.`,
          'Third-party elements used on this site:',
          [
            'Photos of the picture tunnel at the top of the home page: Unsplash, Unsplash License.',
            'Tool logos: Devicon (MIT licence) and Simple Icons (CC0). The brands named belong to their owners.',
            'Instrument Serif, Inter Tight, JetBrains Mono and Space Grotesk fonts: SIL Open Font License.',
          ],
        ],
      },
      { h: 'Personal data', body: ['To learn what data this site processes and how to exercise your rights, read the {privacy}.'] },
      { h: 'Governing law', body: ['This site is governed by Senegalese law.'] },
    ],
  },
};

export const PRIVACY = {
  fr: {
    title: 'Politique de confidentialité',
    lead: 'Ce site collecte très peu de données : pas de cookies, pas de mesure d’audience, pas de publicité. Voici le détail.',
    sections: [
      { h: 'Responsable du traitement', body: [`${OWNER} (${BRAND}), Dakar, Sénégal. Contact : ${EMAIL}.`] },
      {
        h: 'Données collectées et pourquoi',
        body: [
          [
            'Formulaire de contact : votre nom, votre e-mail et votre message, uniquement pour vous répondre. Base légale : votre demande (mesures précontractuelles) et notre intérêt légitime à y répondre.',
            'Journaux de l’hébergeur : votre adresse IP et la page demandée, enregistrées par Cloudflare pour la sécurité et le dépannage du site. Base légale : intérêt légitime.',
          ],
          'Si vous nous écrivez sur WhatsApp ou par e-mail, nous recevons les informations que vous choisissez de nous envoyer.',
        ],
      },
      {
        h: 'Cookies et stockage',
        body: [
          'Ce site n’utilise aucun cookie et aucun outil de mesure d’audience. Votre navigateur mémorise seulement une préférence, la langue (français ou anglais), qui ne quitte jamais votre appareil. Aucun consentement n’est donc nécessaire.',
          'Les polices et les images sont servies par ce site lui-même : votre navigateur ne contacte aucun service tiers en affichant la page.',
        ],
      },
      {
        h: 'Destinataires et prestataires',
        body: [
          [
            'Web3Forms (web3forms.com) transmet les messages du formulaire à notre boîte e-mail.',
            'Microsoft (Outlook) héberge cette boîte e-mail.',
            'Cloudflare héberge le site et ses journaux.',
          ],
          'Ces prestataires peuvent traiter les données hors du Sénégal et de l’Union européenne, notamment aux États-Unis. Cloudflare et Microsoft encadrent ces transferts par le Data Privacy Framework UE–États-Unis et des clauses contractuelles types de la Commission européenne. Seules les données nécessaires sont transmises, et vos données ne sont jamais vendues ni utilisées à des fins publicitaires.',
          'Les liens vers WhatsApp, LinkedIn, GitHub et Instagram vous mènent sur ces services, qui appliquent leur propre politique de confidentialité.',
        ],
      },
      {
        h: 'Durée de conservation',
        body: [[
          'Messages de personnes qui ne sont pas devenues clientes : 3 ans après le dernier échange.',
          'Échanges avec les clients : le temps exigé par la comptabilité et le contrat.',
          'Journaux de l’hébergeur : quelques jours.',
        ]],
      },
      {
        h: 'Vos droits',
        body: [
          `Vous pouvez demander l’accès à vos données, leur rectification ou leur suppression, vous opposer à leur traitement, en demander la limitation ou la portabilité. Écrivez à ${EMAIL} : nous répondons sous un mois.`,
          'Vous pouvez aussi saisir la Commission de Protection des Données Personnelles du Sénégal (CDP, cdp.sn) ou, si vous résidez dans l’Union européenne, l’autorité de protection des données de votre pays (en France, la CNIL).',
        ],
      },
      { h: 'Sécurité', body: ['Le site est servi uniquement en HTTPS. L’accès à la boîte e-mail est protégé et réservé à l’éditeur.'] },
      { h: 'Modifications', body: ['Cette politique peut évoluer. La date de dernière mise à jour figure en haut de la page.'] },
    ],
  },
  en: {
    title: 'Privacy policy',
    lead: 'This site collects very little data: no cookies, no analytics, no advertising. Here are the details.',
    sections: [
      { h: 'Data controller', body: [`${OWNER} (${BRAND}), Dakar, Senegal. Contact: ${EMAIL}.`] },
      {
        h: 'Data collected and why',
        body: [
          [
            'Contact form: your name, email and message, only to answer you. Legal basis: your request (pre-contractual steps) and our legitimate interest in answering it.',
            'Host logs: your IP address and the page requested, recorded by Cloudflare for the site’s security and troubleshooting. Legal basis: legitimate interest.',
          ],
          'If you write to us on WhatsApp or by email, we receive the information you choose to send.',
        ],
      },
      {
        h: 'Cookies and storage',
        body: [
          'This site uses no cookies and no analytics. Your browser only remembers one preference, the language (French or English), which never leaves your device. No consent is therefore needed.',
          'Fonts and images are served by this site itself: your browser contacts no third-party service when displaying the page.',
        ],
      },
      {
        h: 'Recipients and service providers',
        body: [
          [
            'Web3Forms (web3forms.com) forwards contact-form messages to our mailbox.',
            'Microsoft (Outlook) hosts that mailbox.',
            'Cloudflare hosts the site and its logs.',
          ],
          'These providers may process data outside Senegal and the European Union, notably in the United States. Cloudflare and Microsoft cover these transfers with the EU–US Data Privacy Framework and the European Commission’s standard contractual clauses. Only the data needed is shared, and your data is never sold or used for advertising.',
          'Links to WhatsApp, LinkedIn, GitHub and Instagram take you to those services, which apply their own privacy policies.',
        ],
      },
      {
        h: 'How long we keep data',
        body: [[
          'Messages from people who did not become clients: 3 years after the last exchange.',
          'Exchanges with clients: as long as accounting and the contract require.',
          'Host logs: a few days.',
        ]],
      },
      {
        h: 'Your rights',
        body: [
          `You can ask to access, correct or delete your data, object to its processing, or ask for it to be restricted or ported. Write to ${EMAIL}: we answer within one month.`,
          'You can also contact Senegal’s data protection authority (CDP, cdp.sn) or, if you live in the European Union, your own country’s data protection authority (in France, the CNIL).',
        ],
      },
      { h: 'Security', body: ['The site is served over HTTPS only. Access to the mailbox is protected and limited to the publisher.'] },
      { h: 'Changes', body: ['This policy may change. The date of the last update is shown at the top of the page.'] },
    ],
  },
};

/** Tools shown on each service page, by their name in the stack list (SITE.stack). */
export const SERVICE_TOOLS = {
  automation: ['n8n', 'Python', 'LLM & RAG', 'LangChain', 'LangGraph', 'Mastra'],
  web: ['React', 'TypeScript', 'Cloudflare', 'Docker'],
  mobile: ['CNN', 'Python', 'FastAPI', 'Docker'],
  api: ['FastAPI', 'Flask', 'NestJS', 'Spring Boot', 'Docker', 'Linux'],
};

export const SERVICES = {
  fr: {
    automation: {
      intro: 'Je supprime les tâches répétitives : collecter des données, les trier, les résumer, les envoyer à la bonne personne. Et je construis des assistants IA qui répondent à partir de vos propres documents, en citant la source pour que chaque réponse puisse être vérifiée.',
      builds: [
        { t: 'Collecte et tri de données', d: 'Portails publics, sites, fichiers et boîtes mail lus automatiquement, dédoublonnés et classés.' },
        { t: 'Workflows planifiés', d: 'Des tâches qui tournent seules chaque matin ou à chaque événement, et vous préviennent par e-mail.' },
        { t: 'Résumés et tri par l’IA', d: 'Les documents longs résumés, les demandes classées par priorité, les informations clés extraites.' },
        { t: 'Chatbots sur vos documents', d: 'Vos équipes posent leurs questions en langage naturel ; l’assistant répond en citant la page source.' },
        { t: 'Service de ticketing', d: 'Les demandes de vos clients arrivent par e-mail ou formulaire, sont classées par l’IA selon le sujet et la priorité, assignées à la bonne équipe et suivies jusqu’à la réponse.' },
      ],
    },
    web: {
      intro: 'Des sites rapides, bien référencés et simples à utiliser, et des applications web qui font gagner du temps : réservation et paiement en ligne, espaces clients, back-offices pour gérer votre activité.',
      builds: [
        { t: 'Sites vitrines', d: 'Rapides sur téléphone, bien référencés sur Google, en français et en anglais si besoin.' },
        { t: 'Réservation et paiement', d: 'Vos clients choisissent une date, réservent et paient en ligne, y compris par Wave.' },
        { t: 'Espaces clients', d: 'Un accès réservé où vos clients suivent leurs commandes, documents ou rendez-vous.' },
        { t: 'Back-offices', d: 'Une interface pour gérer contenus, réservations et données sans toucher au code.' },
      ],
    },
    mobile: {
      intro: 'Des applications iOS et Android pensées pour le terrain : elles restent utiles avec une connexion limitée, peuvent embarquer de l’IA, et sont publiées sur les stores.',
      builds: [
        { t: 'Applications iOS et Android', d: 'Des applications pour iPhone et Android, publiées sur l’App Store et Google Play.' },
        { t: 'Usage hors connexion', d: 'Les fonctions essentielles continuent de marcher sans réseau, puis se synchronisent.' },
        { t: 'IA dans l’application', d: 'Vision par ordinateur, par exemple pour reconnaître une maladie sur la photo d’une feuille.' },
        { t: 'Lien avec vos outils', d: 'L’application parle à votre back-office et à vos API existantes.' },
      ],
    },
    api: {
      intro: 'Des API REST sécurisées et documentées qui relient vos outils entre eux, servent vos applications et vos modèles d’IA, et tiennent la charge en production.',
      builds: [
        { t: 'API REST documentées', d: 'Chaque route décrite (Swagger), pour que vos équipes et vos partenaires s’y branchent facilement.' },
        { t: 'Intégrations', d: 'Vos outils reliés entre eux : paiement, e-mail, tableurs, logiciels métier.' },
        { t: 'Service de modèles d’IA', d: 'Vos modèles exposés derrière une API simple, prête pour vos applications.' },
        { t: 'Mise en production', d: 'Déploiement en conteneurs, accès sécurisés, et une solution qui tient la charge.' },
      ],
    },
  },
  en: {
    automation: {
      intro: 'I remove repetitive tasks: collecting data, sorting it, summarising it, sending it to the right person. And I build AI assistants that answer from your own documents, citing the source so every answer can be checked.',
      builds: [
        { t: 'Data collection and sorting', d: 'Public portals, websites, files and mailboxes read automatically, de-duplicated and classified.' },
        { t: 'Scheduled workflows', d: 'Tasks that run on their own every morning or on every event, and notify you by email.' },
        { t: 'AI summaries and triage', d: 'Long documents summarised, requests ranked by priority, key information extracted.' },
        { t: 'Chatbots on your documents', d: 'Your teams ask questions in plain language; the assistant answers and cites the source page.' },
        { t: 'Ticketing service', d: 'Customer requests come in by email or form, are classified by AI by topic and priority, assigned to the right team and tracked until they are answered.' },
      ],
    },
    web: {
      intro: 'Fast, well-ranked, easy-to-use websites, and web apps that save time: online booking and payment, customer areas, back offices to run your business.',
      builds: [
        { t: 'Showcase websites', d: 'Fast on phones, well ranked on Google, in French and English if needed.' },
        { t: 'Booking and payment', d: 'Your customers pick a date, book and pay online, including with Wave.' },
        { t: 'Customer areas', d: 'A private space where your customers follow their orders, documents or appointments.' },
        { t: 'Back offices', d: 'An interface to manage content, bookings and data without touching the code.' },
      ],
    },
    mobile: {
      intro: 'iOS and Android apps built for the field: they stay useful on a weak connection, can carry AI on board, and are published on the stores.',
      builds: [
        { t: 'iOS and Android apps', d: 'Apps for iPhone and Android, published on the App Store and Google Play.' },
        { t: 'Works offline', d: 'The essential features keep working without a network, then sync.' },
        { t: 'AI in the app', d: 'Computer vision, for example to spot a disease in a photo of a leaf.' },
        { t: 'Connected to your tools', d: 'The app talks to your back office and your existing APIs.' },
      ],
    },
    api: {
      intro: 'Secure, documented REST APIs that connect your tools, serve your apps and your AI models, and hold up in production.',
      builds: [
        { t: 'Documented REST APIs', d: 'Every route described (Swagger), so your teams and partners can plug in easily.' },
        { t: 'Integrations', d: 'Your tools connected: payment, email, spreadsheets, business software.' },
        { t: 'Serving AI models', d: 'Your models behind a simple API, ready for your apps.' },
        { t: 'Going to production', d: 'Container deployment, secured access, and a solution that holds the load.' },
      ],
    },
  },
};

/** Labels of these pages (main's serviceUi, legal and the service page's own labels). */
export const UI = {
  fr: {
    back: 'Tous les services', kicker: 'Service', builds: 'Ce que je construis', buildsTitle: 'Concrètement, je construis :',
    examples: 'Réalisé pour de vrai', examplesTitle: 'Des projets réels, en production ou livrés.', how: 'Comment ça se passe',
    tools: 'Les outils', next: 'Service suivant', visit: 'Voir le site en ligne',
    getItems: ['Un premier échange pour comprendre votre besoin.', 'Un plan écrit sous 48 h : périmètre, étapes et planning.', 'Un point chaque semaine et un lien de test.', 'Le code, les contenus et le nom de domaine à votre nom à la livraison.', 'La maintenance si vous le souhaitez, ou une solution que vous gérez vous-même.'],
    home: 'Retour au site', updated: 'Dernière mise à jour', notFound: 'Page introuvable', notFoundLead: 'Cette adresse ne mène à aucune page du site.',
  },
  en: {
    back: 'All services', kicker: 'Service', builds: 'What I build', buildsTitle: 'In practice, I build:',
    examples: 'Built for real', examplesTitle: 'Real projects, live or delivered.', how: 'How it works',
    tools: 'The tools', next: 'Next service', visit: 'Visit the live site',
    getItems: ['A first conversation to understand your need.', 'A written plan within 48 hours: scope, milestones and schedule.', 'A check-in every week and a test link.', 'The code, content and domain name in your name at delivery.', 'Maintenance if you want it, or a solution you run yourself.'],
    home: 'Back to the site', updated: 'Last updated', notFound: 'Page not found', notFoundLead: 'This address leads to no page of the site.',
  },
};
