# Commit AI — site web

Le site publié est le site statique de `redesign/` : HTML, CSS et JavaScript sans framework ni étape de compilation (tunnel d'images, logo en particules 3D, sections de l'accueil, formulaire de contact, FR / EN).

```bash
npm run build        # chiffre GitHub, pages légales et services, copie redesign/ dans dist/, puis écrit les textes de l’accueil dans le HTML
npm run pages        # régénère seulement les pages légales, services et 404 dans redesign/
npm test             # tests (node --test, sans dépendance)
npm run dev          # aperçu local sur http://localhost:5173 (sert redesign/)
```

Aperçu local : `npm run dev`, puis http://localhost:5173. Les adresses sans `.html` (`/mentions-legales`, `/services/sites-web`) ne marchent qu'avec un serveur qui ajoute `.html`, comme Cloudflare.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Textes FR / EN de l'accueil, contacts, chiffres, outils, projets, tarifs | `redesign/assets/content.js` |
| Mentions légales, confidentialité (mettre à jour `UPDATED`), textes des pages services | `scripts/pages-content.mjs`, puis `npm run pages` |
| Mise en page et animations de l'accueil | `redesign/index.html` |
| Mise en page des pages légales, services et 404 | `scripts/build-pages.mjs`, puis `npm run pages` |
| Photos du tunnel (Unsplash, tech uniquement) | `redesign/assets/tunnel/` et la liste `SKIP` dans `redesign/index.html`, puis `npm run atlas` (macOS) pour refaire `atlas-2048.webp` et `atlas-1024.webp` |
| Clé Web3Forms en local | `redesign/assets/config.js` (en production, la variable de build `VITE_WEB3FORMS_KEY` la remplace) |
| Cache et en-têtes de sécurité | `redesign/_headers` |

Le déploiement Cloudflare ne change pas : même commande de build (`npm run build`), même dossier (`dist/`), même variable `VITE_WEB3FORMS_KEY`. Une adresse inconnue affiche `404.html`.

## Données GitHub

Le nombre de contributions GitHub affiché dans « À propos » est récupéré **au moment du build** par `scripts/github-snapshot.mjs` (lancé automatiquement avant `npm run build`) et enregistré dans `data/github.json`. Les navigateurs des visiteurs ne contactent donc aucun service tiers. Si le service est injoignable, le build garde la dernière valeur.

## Vie privée et conformité

Pas de cookies, pas de mesure d'audience, pas de bannière nécessaire : le navigateur ne garde que le thème et la langue (`localStorage`), et les polices sont servies par le site (`redesign/assets/fonts`, `redesign/assets/fonts.css`), sans appel à Google. Les pages `/mentions-legales` (`/legal-notice`) et `/confidentialite` (`/privacy`) sont liées en bas de page.

À faire quand ce sera le cas :
- **Entreprise immatriculée** : ajouter forme juridique, RCCM et NINEA dans la section « Éditeur » de `scripts/pages-content.mjs` (puis `npm run pages`).
- **Déclaration à la CDP** (Commission de Protection des Données Personnelles du Sénégal) : ajouter le numéro de déclaration dans la politique de confidentialité.
- **Nouvel outil qui collecte des données** (mesure d'audience, chat, etc.) : mettre à jour la politique, et ajouter un consentement s'il dépose des cookies.

## Hébergement : Cloudflare Workers, fichiers statiques (gratuit)

Le site est un Worker `commit-ai` qui ne sert que les fichiers de `dist/` (config dans `wrangler.jsonc`). Les requêtes vers les fichiers statiques sont gratuites et illimitées. Chaque `git push` sur `main` relance le build et le déploiement ; les autres branches reçoivent un aperçu.

| Réglage (Workers Builds) | Valeur |
|---|---|
| Branche de production | `main` |
| Commande de build | `npm run build` |
| Commande de déploiement | `npx wrangler deploy` |
| Variables **de build** | `NODE_VERSION` = `22`, `VITE_WEB3FORMS_KEY` = clé Web3Forms |

Attention : `VITE_WEB3FORMS_KEY` doit être une variable de **build** (section *Build*, *Variables and secrets*), pas une variable du Worker : `scripts/build-site.mjs` l'écrit dans `assets/config.js` pendant la construction du site. Après l'avoir changée, relancer un build.

`redesign/_headers` règle le cache et les en-têtes de sécurité.

Le domaine `commitai.dev` est acheté chez Spaceship mais son DNS est géré par Cloudflare (serveurs de noms `*.ns.cloudflare.com`). Les domaines `commitai.dev` et `www.commitai.dev` sont ajoutés au Worker dans *Settings*, *Domains & Routes*, *Custom domain* ; Cloudflare crée les enregistrements et le certificat HTTPS.

## Formulaire de contact : Web3Forms

Le formulaire envoie un `POST` JSON à `api.web3forms.com` avec la clé `VITE_WEB3FORMS_KEY` (publique par conception : elle ne fait que désigner ton email). Les messages arrivent dans ta boîte `commit.ai@outlook.com`. Le plan gratuit donne 250 messages par mois. Sans clé (développement local, ou clé pas encore ajoutée), le formulaire ouvre la messagerie du visiteur avec le message pré-rempli. Une case cachée `botcheck` sert de piège à robots.
