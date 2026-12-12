# GEN3RVTO — site officiel

Site officiel de GEN3RVTO, artiste rap/trap béninois basé à Cotonou. Pages accueil, musique, galerie, booking ; contenu bilingue FR (`/`) / EN (`/en`) ; lecteur YouTube flottant, newsletter avec double opt-in et formulaire de booking.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Drizzle ORM + PostgreSQL (optionnel)
- Déploiement : Vercel (Analytics + Speed Insights activés)

## Démarrage

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). La version anglaise est sur [http://localhost:3000/en](http://localhost:3000/en).

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Domaine canonique (metadata, canonical, hreflang, robots, sitemap, e-mails). Défaut : `https://gen3rvto.com`. |
| `DATABASE_URL` | Connexion PostgreSQL. Optionnelle : sans elle, les API de formulaires répondent `503`. |
| `CALLMEBOT_APIKEY` | Clé CallMeBot pour recevoir les demandes de formulaire sur WhatsApp. Voir section Formulaires. |
| `WHATSAPP_NOTIFICATION_NUMBER` | Numéro WhatsApp destinataire (défaut : `22997257629`). |
| `RESEND_API_KEY`, `NOTIFICATION_EMAIL`, `EMAIL_FROM` | E-mails : magic link de connexion admin et confirmation newsletter. Optionnels. |
| `CRON_SECRET` | Protège l'endpoint de purge `/api/cron/purge-analytics`. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting partagé entre instances. Optionnels : repli en mémoire sinon. |

## Scripts

```bash
npm run dev        # serveur de développement
npm run build      # build de production
npm run start      # serveur de production
npm run lint       # ESLint
npm run typecheck  # vérification TypeScript
```

## Base de données

Schéma : `src/db/schema.ts`. Migrations versionnées dans `drizzle/`.

```bash
npx drizzle-kit generate   # créer une migration après modification du schéma
npx drizzle-kit migrate     # appliquer les migrations
```

## Formulaires

- `/api/newsletter` et `/api/inquiries` : limitation de débit (5 req/min/IP), champ piège à bots `website`, validation stricte et taille de body limitée à 16 Ko.
- Newsletter : consentement explicite obligatoire + double opt-in. Le lien de confirmation est envoyé par e-mail (nécessite `RESEND_API_KEY`) et pointe vers `/api/newsletter/confirm?token=...`.
- Booking : chaque demande enregistrée déclenche une notification **WhatsApp** via CallMeBot.

### Configurer CallMeBot (notifications WhatsApp)

1. Ajoute le numéro **+34 623 78 64 49** à tes contacts WhatsApp.
2. Envoie-lui le message : `I allow callmebot to send me messages`.
3. Tu reçois en retour : `API Activated for your phone number. Your APIKEY is 123123`.
4. Mets cette clé dans `CALLMEBOT_APIKEY` sur Vercel (Production + Preview).

La demande reste toujours enregistrée en base même si WhatsApp n'est pas configuré.

Le limiteur de débit est en mémoire par défaut : sur plusieurs instances Vercel, configurer Upstash Redis pour un comptage global.

## SEO

- Métadonnées et hreflang FR/EN par route, sitemap avec variantes de langue.
- JSON-LD : `MusicGroup` (accueil), `MusicRecording` (fiches sortie), `FAQPage` (booking).
- Images Open Graph générées par route (`opengraph-image.tsx`).
- En-têtes de sécurité définis dans `next.config.ts`.

## Monitoring

Vercel Analytics et Speed Insights sont intégrés dans le layout. Pour la disponibilité, brancher un service externe (UptimeRobot, Better Stack...) sur `GET /api/health` — la réponse indique aussi l'état de la connexion PostgreSQL. Pour le suivi des erreurs, ajouter Sentry si besoin.
