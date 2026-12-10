/**
 * Text of the pages besides the home page (legal notice, privacy policy, the four service pages), French and
 * English. Originally copied from the v1 React app (legal, services and i18n texts), with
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

/**
 * The four service pages, French and English. Each page says each thing once: the hero gives the outcome, the
 * situations say who it is for, the cards say what gets built, the steps how this kind of project runs, the
 * questions what the pack cards do not already answer. Facts only from the rest of the site (content.js): no new
 * clients, numbers or results. `mock` holds the words shown inside the hero illustration.
 */
export const SERVICES = {
  fr: {
    web: {
      headline: 'Un site que l’on trouve, et qui travaille à votre place.',
      intro: 'Je construis des sites qui vous rendent visible et des applications web qui prennent en charge le travail répétitif, pour que vous passiez votre temps sur votre métier.',
      mock: { url: 'votre-entreprise.com', title: 'Sortie en mer', pick: 'Choisir une date', book: 'Réserver', paid: 'Paiement reçu · Wave' },
      pains: [
        { t: 'Vos clients ne vous trouvent pas en ligne', d: 'Vos clients vous cherchent sur leur téléphone et tombent sur un concurrent, ou sur une page Facebook incomplète.' },
        { t: 'Chaque réservation passe par WhatsApp', d: 'Une demande, une confirmation, un rappel de paiement : le temps file et des clients abandonnent en route.' },
        { t: 'Votre activité vit dans des tableurs', d: 'Commandes, clients et rendez-vous sont éparpillés, et personne n’a la même version.' },
      ],
      builds: [
        { t: 'Site vitrine', d: 'Quelques pages claires à vos couleurs, rapides sur mobile, pensées pour Google, en français et en anglais si besoin.' },
        { t: 'Réservation et paiement', d: 'Le client choisit une date, réserve sa place et paie par Wave ou Orange Money. Vous recevez la confirmation.' },
        { t: 'Espace client', d: 'Un accès personnel où chacun retrouve ses commandes, ses documents ou ses rendez-vous.' },
        { t: 'Back-office', d: 'Votre interface d’administration : vous changez les contenus et suivez l’activité sans toucher au code.' },
      ],
      steps: [
        { t: 'Contenus et structure', d: 'On liste vos pages, vos textes et ce que le visiteur doit pouvoir faire.' },
        { t: 'Maquette', d: 'Vous voyez le site à vos couleurs avant la première ligne de code, et vous le validez.' },
        { t: 'Développement', d: 'Le site prend forme sur un lien de test que vous ouvrez sur votre téléphone.' },
        { t: 'Mise en ligne', d: 'Nom de domaine, HTTPS et référencement : le site est en ligne, et vous savez le faire vivre.' },
      ],
      faq: [
        ['Pourrai-je modifier le site moi-même ?', 'Oui avec le back-office : textes, photos, offres et réservations se gèrent depuis votre espace admin. Pour un site vitrine, je fais les changements pour vous.'],
        ['Mon site actuel peut-il être refait ?', 'Oui. On garde ce qui fonctionne, on reprend vos contenus, et l’ancienne adresse continue de mener au nouveau site.'],
        ['Que se passe-t-il après la première année ?', 'Vous choisissez : je continue de m’occuper de l’hébergement et du domaine, ou je vous transmets tout pour que vous repreniez la main.'],
      ],
      cta: { t: 'Votre site, en ligne dans quelques semaines.', d: 'Dites-moi ce que vos clients doivent pouvoir faire, je vous réponds avec un plan.' },
    },
    automation: {
      headline: 'Les tâches répétitives tournent seules. Vous gardez les décisions.',
      intro: 'Je relie vos sources de données, je confie le tri et les résumés à l’IA, et je mets en place des assistants qui répondent à votre équipe. Ce qu’une machine fait mieux, vous ne le faites plus à la main.',
      mock: { when: 'Chaque matin · 7 h', n1: 'E-mails et fichiers', n1s: '48 nouveaux éléments', n2: 'Tri et résumé par l’IA', n2s: 'Classés par priorité', n3: 'Tableau de bord', n3s: 'Envoyé à l’équipe' },
      pains: [
        { t: 'Une saisie manuelle chaque semaine', d: 'Une personne rassemble des chiffres issus de plusieurs sources pour produire, à chaque fois, le même rapport.' },
        { t: 'L’information est introuvable', d: 'Elle existe dans des PDF, des procédures ou des e-mails, mais la retrouver prend une demi-journée.' },
        { t: 'Des demandes qui se perdent', d: 'Les messages arrivent de partout, sans priorité ni responsable, et certains restent sans réponse.' },
      ],
      builds: [
        { t: 'Collecte automatique', d: 'Portails publics, sites, fichiers et boîtes mail lus sans intervention, dédoublonnés et classés.' },
        { t: 'Workflows planifiés', d: 'Des traitements qui se lancent à heure fixe ou à chaque événement, et vous préviennent par e-mail.' },
        { t: 'Chatbot sur vos documents', d: 'Votre équipe pose sa question en langage naturel ; l’assistant répond en citant la page source, pour que chaque réponse se vérifie.' },
        { t: 'Ticketing avec l’IA', d: 'Chaque demande est classée par sujet et par priorité, assignée à la bonne personne et suivie jusqu’à la réponse.' },
      ],
      steps: [
        { t: 'Analyse de la tâche', d: 'Vous me montrez comment le travail se fait aujourd’hui : sources, étapes, personnes concernées.' },
        { t: 'Essai sur vos données', d: 'Une première version tourne sur de vrais exemples, pour juger le résultat avant d’aller plus loin.' },
        { t: 'Mise en service', d: 'Le workflow est planifié, sécurisé et documenté. Les alertes arrivent là où vous travaillez.' },
        { t: 'Mesure', d: 'On compare avec l’avant, puis on ajuste ce qui peut l’être.' },
      ],
      faq: [
        ['Faut-il changer nos outils actuels ?', 'Non. L’automatisation se branche sur ce que vous utilisez déjà : e-mail, tableurs, portails, logiciels métier.'],
        ['Que se passe-t-il si une étape échoue ?', 'Vous êtes alerté, avec l’étape en cause, pour une correction rapide. Aucune interruption ne passe inaperçue.'],
        ['Peut-on commencer par un périmètre réduit ?', 'Oui, c’est souvent l’approche la plus efficace : une première tâche est automatisée et mesurée, puis les suivantes.'],
      ],
      cta: { t: 'Quelle tâche souhaitez-vous automatiser en premier ?', d: 'Décrivez-la en quelques lignes : je vous propose une approche concrète.' },
    },
    mobile: {
      headline: 'Une application dans la poche de vos équipes et de vos clients.',
      intro: 'Je conçois des applications iOS et Android simples à prendre en main, construites pour les conditions réelles d’utilisation, et je m’occupe de leur arrivée sur les stores.',
      mock: { title: 'Inspections', badge: 'Hors connexion', sync: 'Synchronisation au retour du réseau', items: [['Parcelle 12', 'Photo ajoutée'], ['Parcelle 7', 'Rapport prêt'], ['Parcelle 3', 'À visiter']] },
      pains: [
        { t: 'Le terrain travaille sur papier', d: 'Les relevés sont saisis deux fois, sur une feuille puis au bureau, avec une erreur possible à chaque recopie.' },
        { t: 'Une connexion instable', d: 'Une application qui se bloque dès que la connexion tombe n’est pas utilisée longtemps.' },
        { t: 'Vos clients attendent une application', d: 'Commander, réserver ou suivre une demande doit pouvoir se faire en quelques gestes, sans chercher un site.' },
      ],
      builds: [
        { t: 'Mode hors connexion', d: 'Les fonctions essentielles marchent sans réseau ; les données se synchronisent dès que la connexion revient.' },
        { t: 'L’appareil photo et l’IA', d: 'Photographier, joindre, et laisser la vision par ordinateur reconnaître ce qu’il y a sur l’image quand votre métier le demande.' },
        { t: 'Relié à vos systèmes', d: 'L’application échange avec votre back-office et vos API existantes, sans double saisie.' },
        { t: 'Publication', d: 'Fiches, captures et validation par Apple et Google : je gère la mise en ligne sur l’App Store et Google Play.' },
      ],
      steps: [
        { t: 'Parcours', d: 'On part de ce que l’utilisateur doit accomplir, écran par écran, et on retire le reste.' },
        { t: 'Maquettes', d: 'Vous validez chaque écran clé avant le développement.' },
        { t: 'Versions de test', d: 'Chaque semaine, une version installable que vous essayez en conditions réelles.' },
        { t: 'Sortie', d: 'Soumission aux stores, puis corrections à partir des premiers retours.' },
      ],
      faq: [
        ['Qui paie les comptes développeur des stores ?', 'Vous : Apple demande un abonnement annuel, Google un paiement unique. Les comptes sont à votre nom, puisque l’application vous appartient.'],
        ['J’ai déjà un site ou un back-office. On repart de zéro ?', 'Non. L’application se branche sur ce qui existe ; s’il manque une API, je la construis avec.'],
        ['Qui publie les mises à jour ?', 'Je peux m’en charger après la livraison, ou vous transmettre tout le nécessaire pour les publier vous-même.'],
      ],
      cta: { t: 'Votre application, sur le téléphone de vos utilisateurs.', d: 'Présentez-moi vos utilisateurs et leur contexte d’usage : nous partirons de là.' },
    },
    api: {
      headline: 'Le moteur invisible qui relie vos outils.',
      intro: 'Une API bien conçue fait circuler les données entre vos applications, vos partenaires et vos modèles d’IA, sans ressaisie et sans surprise en production.',
      mock: { file: 'commandes.http', req: '/v1/commandes?statut=payee', keys: ['id', 'client', 'montant', 'statut'], vals: ['"Awa D."', '"payée"'] },
      pains: [
        { t: 'Vos logiciels ne se parlent pas', d: 'Les mêmes informations sont saisies dans trois outils, et elles finissent par ne plus correspondre.' },
        { t: 'Un modèle d’IA qui ne sort pas du notebook', d: 'Il fonctionne sur la machine de son auteur, mais aucune application ne peut s’en servir.' },
        { t: 'Un système existant difficile à faire évoluer', d: 'Il soutient l’activité, mais chaque évolution devient risquée faute de documentation.' },
      ],
      builds: [
        { t: 'API REST documentées', d: 'Chaque route décrite avec Swagger, pour que vos équipes et vos partenaires s’y branchent sans vous appeler.' },
        { t: 'Intégrations', d: 'Paiement, e-mail, tableurs, logiciels métier : vos outils échangent leurs données automatiquement.' },
        { t: 'L’IA en service', d: 'Vos modèles exposés derrière une API simple, prête à être appelée par n’importe quelle application.' },
        { t: 'Une production solide', d: 'Accès authentifiés, journaux et sauvegardes : une API qui tient la charge et que l’on peut suivre.' },
      ],
      steps: [
        { t: 'Cartographie', d: 'Quels systèmes, quelles données, qui appelle quoi : tout est posé par écrit.' },
        { t: 'Contrat d’API', d: 'Routes et formats définis avant d’être codés, pour que chaque équipe puisse s’y préparer.' },
        { t: 'Développement et tests', d: 'Chaque route est testée, sur un environnement que vos équipes peuvent appeler.' },
        { t: 'Mise en production', d: 'Déploiement, puis remise de la documentation et des accès.' },
      ],
      faq: [
        ['Pouvez-vous reprendre une API existante ?', 'Oui : je la documente d’abord, puis je la fais évoluer sans casser les applications qui l’utilisent.'],
        ['Est-ce utile pour une petite structure ?', 'Oui. Relier deux outils peut suffire à supprimer une double saisie quotidienne.'],
        ['Où l’API est-elle hébergée ?', 'Sur votre serveur ou chez l’hébergeur de votre choix. Elle est livrée dans un conteneur Docker, donc facile à déplacer.'],
      ],
      cta: { t: 'Vos outils peuvent enfin travailler ensemble.', d: 'Indiquez-moi ceux que vous utilisez : je vous propose une architecture pour les relier.' },
    },
  },
  en: {
    web: {
      headline: 'A website people find, that does the work for you.',
      intro: 'I build sites that make you visible and web apps that take over the repetitive work, so you can spend your time on your actual business.',
      mock: { url: 'your-business.com', title: 'Boat trip', pick: 'Pick a date', book: 'Book', paid: 'Payment received · Wave' },
      pains: [
        { t: 'Customers can’t find you online', d: 'They search for you on their phone and land on a competitor, or on an incomplete Facebook page.' },
        { t: 'Every booking goes through WhatsApp', d: 'A request, a confirmation, a payment reminder: time slips away and customers drop out along the way.' },
        { t: 'Your business lives in spreadsheets', d: 'Orders, customers and appointments are scattered, and nobody has the same version.' },
      ],
      builds: [
        { t: 'Showcase website', d: 'A few clear pages in your colours, fast on phones, built for Google, in French and English if needed.' },
        { t: 'Booking and payment', d: 'Customers pick a date, book their place and pay with Wave or Orange Money. You get the confirmation.' },
        { t: 'Customer area', d: 'A personal space where each customer finds their orders, documents or appointments.' },
        { t: 'Back office', d: 'Your admin interface: change the content and follow your activity without touching the code.' },
      ],
      steps: [
        { t: 'Content and structure', d: 'We list your pages, your texts and what a visitor must be able to do.' },
        { t: 'Design', d: 'You see the site in your colours before the first line of code, and you approve it.' },
        { t: 'Build', d: 'The site takes shape on a test link you open on your phone.' },
        { t: 'Go-live', d: 'Domain name, HTTPS and search ranking: the site is live, and you know how to keep it up to date.' },
      ],
      faq: [
        ['Can I edit the site myself?', 'Yes, with the back office: texts, photos, offers and bookings are managed from your admin area. For a showcase site, I make the changes for you.'],
        ['Can my current site be rebuilt?', 'Yes. We keep what works, carry over your content, and the old address keeps leading to the new site.'],
        ['What happens after the first year?', 'You choose: I keep looking after the hosting and the domain, or I hand everything over so you take control.'],
      ],
      cta: { t: 'Your site, live within a few weeks.', d: 'Tell me what your customers need to be able to do, and I will reply with a plan.' },
    },
    automation: {
      headline: 'Repetitive tasks run themselves. You keep the decisions.',
      intro: 'I connect your data sources, hand the sorting and summarising to AI, and set up assistants that answer your team. What a machine does better, you stop doing by hand.',
      mock: { when: 'Every morning · 7 am', n1: 'Emails and files', n1s: '48 new items', n2: 'Sorted and summarised by AI', n2s: 'Ranked by priority', n3: 'Dashboard', n3s: 'Sent to the team' },
      pains: [
        { t: 'Manual data entry every week', d: 'Someone gathers figures from several sources to produce the same report, every time.' },
        { t: 'Information you can’t find', d: 'It exists in PDFs, procedures or emails, but finding it takes half a day.' },
        { t: 'Requests that get lost', d: 'Messages arrive from everywhere, with no priority and no owner, and some never get an answer.' },
      ],
      builds: [
        { t: 'Automatic collection', d: 'Public portals, websites, files and mailboxes read without anyone stepping in, de-duplicated and classified.' },
        { t: 'Scheduled workflows', d: 'Jobs that start at a set time or on every event, and let you know by email.' },
        { t: 'Chatbot on your documents', d: 'Your team asks in plain language; the assistant answers and cites the source page, so every answer can be checked.' },
        { t: 'AI ticketing', d: 'Each request is classified by topic and priority, assigned to the right person and tracked until it is answered.' },
      ],
      steps: [
        { t: 'Task analysis', d: 'You show me how the work is done today: sources, steps, the people involved.' },
        { t: 'Trial on your data', d: 'A first version runs on real examples, so you can judge the result before going further.' },
        { t: 'Deployment', d: 'The workflow is scheduled, secured and documented. Alerts arrive where you already work.' },
        { t: 'Measure', d: 'We compare with before, then fine-tune what can be improved.' },
      ],
      faq: [
        ['Do we have to change our current tools?', 'No. The automation plugs into what you already use: email, spreadsheets, portals, business software.'],
        ['What happens if a step fails?', 'You are alerted with the step concerned, so it can be fixed quickly. No interruption goes unnoticed.'],
        ['Can we start with a limited scope?', 'Yes, it is often the most effective approach: a first task is automated and measured, then the next ones follow.'],
      ],
      cta: { t: 'Which task would you like to automate first?', d: 'Describe it in a few lines, and I will propose a concrete approach.' },
    },
    mobile: {
      headline: 'An app in the pocket of your teams and your customers.',
      intro: 'I design iOS and Android apps that are easy to pick up, built for real-world conditions, and I take care of getting them onto the stores.',
      mock: { title: 'Inspections', badge: 'Offline', sync: 'Syncs when the network is back', items: [['Plot 12', 'Photo added'], ['Plot 7', 'Report ready'], ['Plot 3', 'To visit']] },
      pains: [
        { t: 'The field works on paper', d: 'Readings are typed in twice, first on a sheet then at the office, with a chance of error at every copy.' },
        { t: 'An unreliable connection', d: 'An app that freezes as soon as the connection drops doesn’t get used for long.' },
        { t: 'Your customers expect an app', d: 'Ordering, booking or following a request should take a few taps, without searching for a website.' },
      ],
      builds: [
        { t: 'Offline mode', d: 'The essential features work without a network; data syncs as soon as the connection is back.' },
        { t: 'The camera and AI', d: 'Take a photo, attach it, and let computer vision recognise what is in the picture when your work calls for it.' },
        { t: 'Connected to your systems', d: 'The app talks to your back office and existing APIs, with no double entry.' },
        { t: 'Store release', d: 'Listings, screenshots and Apple and Google review: I handle the release on the App Store and Google Play.' },
      ],
      steps: [
        { t: 'User journey', d: 'We start from what the user must get done, screen by screen, and cut the rest.' },
        { t: 'Screen designs', d: 'You approve each key screen before development starts.' },
        { t: 'Test builds', d: 'Every week, an installable version you try in real conditions.' },
        { t: 'Release', d: 'Submission to the stores, then fixes based on the first feedback.' },
      ],
      faq: [
        ['Who pays for the store developer accounts?', 'You do: Apple charges a yearly subscription, Google a one-off fee. The accounts are in your name, since the app belongs to you.'],
        ['I already have a website or a back office. Do we start from scratch?', 'No. The app plugs into what exists; if an API is missing, I build it along the way.'],
        ['Who publishes the updates?', 'I can take care of them after delivery, or hand you everything you need to publish them yourself.'],
      ],
      cta: { t: 'Your app, on your users’ phones.', d: 'Tell me about your users and where they will use it: that is where we start.' },
    },
    api: {
      headline: 'The invisible engine that connects your tools.',
      intro: 'A well-designed API moves data between your apps, your partners and your AI models, with no retyping and no surprises in production.',
      mock: { file: 'orders.http', req: '/v1/orders?status=paid', keys: ['id', 'customer', 'amount', 'status'], vals: ['"Awa D."', '"paid"'] },
      pains: [
        { t: 'Your software does not communicate', d: 'The same information is typed into three tools, and it ends up not matching.' },
        { t: 'An AI model stuck in a notebook', d: 'It works on its author’s machine, but no app can use it.' },
        { t: 'A legacy system that is hard to change', d: 'It supports the business, but every change becomes risky because nothing is documented.' },
      ],
      builds: [
        { t: 'Documented REST APIs', d: 'Every route described with Swagger, so your teams and partners can plug in without calling you.' },
        { t: 'Integrations', d: 'Payment, email, spreadsheets, business software: your tools exchange their data automatically.' },
        { t: 'AI as a service', d: 'Your models behind a simple API, ready to be called by any app.' },
        { t: 'A solid production setup', d: 'Authenticated access, logs and backups: an API that holds the load and can be monitored.' },
      ],
      steps: [
        { t: 'Mapping', d: 'Which systems, which data, who calls what: everything is set down in writing.' },
        { t: 'API contract', d: 'Routes and formats are defined before they are coded, so every team can get ready.' },
        { t: 'Build and test', d: 'Every route is tested, on an environment your teams can call.' },
        { t: 'Production', d: 'Deployment, then hand-over of the documentation and access.' },
      ],
      faq: [
        ['Can you take over an existing API?', 'Yes: I document it first, then evolve it without breaking the apps that use it.'],
        ['Is this worth it for a small organisation?', 'Yes. Connecting two tools can be enough to remove a daily double entry.'],
        ['Where is the API hosted?', 'On your server or with the host of your choice. It ships in a Docker container, so it is easy to move.'],
      ],
      cta: { t: 'Your tools can finally work together.', d: 'Tell me which ones you use, and I will propose an architecture to connect them.' },
    },
  },
};

/** Labels of these pages (the service pages' own labels, the legal pages and the 404). */
export const UI = {
  fr: {
    back: 'Tous les services', kicker: 'Service', painsK: 'Pour qui', builds: 'Ce que je construis', with: 'Avec', stepsK: 'Déroulé', examples: 'Réalisations', examplesTitle: 'En production, ou en cours.', faqK: 'Questions', next: 'Service suivant', visit: 'Voir le site en ligne', ask: 'Poser une question',
    home: 'Retour au site', updated: 'Dernière mise à jour', notFound: 'Page introuvable', notFoundLead: 'Cette adresse ne mène à aucune page du site.',
  },
  en: {
    back: 'All services', kicker: 'Service', painsK: 'Who it is for', builds: 'What I build', with: 'With', stepsK: 'How it runs', examples: 'Case studies', examplesTitle: 'Live, or on the way.', faqK: 'Questions', next: 'Next service', visit: 'Visit the live site', ask: 'Ask a question',
    home: 'Back to the site', updated: 'Last updated', notFound: 'Page not found', notFoundLead: 'This address leads to no page of the site.',
  },
};

/** Per page: the section titles and the line above the pack cards, so no two service pages read the same. */
export const SERVICE_TITLES = {
  fr: {
    web: { pains: 'Votre site devrait vous faire gagner des clients, pas du temps perdu.', builds: 'Du site vitrine à l’outil de gestion.', steps: 'De vos contenus au site en ligne.', faq: 'Avant de lancer votre site.', price: 'Maquette, développement, mise en ligne, premier mois d’hébergement et nom de domaine la première année : tout est compris, à prix ferme après un appel gratuit.' },
    automation: { pains: 'Si votre équipe passe ses journées à recopier, trier ou chercher.', builds: 'Quatre façons de rendre ces heures à votre équipe.', steps: 'D’une tâche manuelle à un workflow qui tourne seul.', faq: 'Avant d’automatiser.', price: 'Le prix est fixé après un appel gratuit, une fois la tâche observée avec vous.' },
    mobile: { pains: 'Quand le travail se fait loin d’un ordinateur.', builds: 'Conçue pour un usage mobile, là où le travail se fait.', steps: 'Du premier écran aux stores.', faq: 'Avant de publier une application.', price: 'Maquettes, développement, tests et publication compris, à prix ferme après un appel gratuit.' },
    api: { pains: 'Quand vos données tournent en rond entre vos outils.', builds: 'Des fondations sur lesquelles vos applications s’appuient.', steps: 'De la carte de vos systèmes à l’API en production.', faq: 'Avant de relier vos systèmes.', price: 'Chaque API est chiffrée sur devis, après un appel gratuit pour cartographier vos systèmes.' },
  },
  en: {
    web: { pains: 'Your website should win you customers, not cost you time.', builds: 'From showcase site to management tool.', steps: 'From your content to a live site.', faq: 'Before you launch your site.', price: 'Design, build, go-live, the first month of hosting and the domain name for the first year: all included, at a fixed price after a free call.' },
    automation: { pains: 'If your team spends its days copying, sorting or searching.', builds: 'Four ways to give those hours back to your team.', steps: 'From a manual task to a workflow that runs itself.', faq: 'Before you automate.', price: 'The price is set after a free call, once we have looked at the task together.' },
    mobile: { pains: 'When the work happens away from a desk.', builds: 'Designed for mobile use, wherever the work happens.', steps: 'From the first screen to the stores.', faq: 'Before you publish an app.', price: 'Screen designs, build, testing and store release included, at a fixed price after a free call.' },
    api: { pains: 'When your data goes round in circles between your tools.', builds: 'Foundations your apps can rely on.', steps: 'From a map of your systems to an API in production.', faq: 'Before you connect your systems.', price: 'Every API is quoted individually, after a free call to map your systems.' },
  },
};
