# Portfolio — Marius Donvide

Portfolio personnel bilingue (FR/EN) avec thème clair/sombre, construit avec React 19, Vite, Tailwind CSS 4 et React Router.

Les projets affichés sur le site sont stockés dans **Supabase** (Postgres) et peuvent être ajoutés, modifiés ou supprimés depuis une page d'administration protégée : `/admin`.

---

## Stack

- **React 19** + **Vite** (rolldown-vite)
- **Tailwind CSS 4**
- **React Router 7**
- **Motion** (animations) + **lucide-react** (icônes)
- **Supabase** : base de données Postgres, API REST auto-générée, authentification et stockage de fichiers
- Déploiement : **Vercel**

---

## Démarrage local

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs (voir ci-dessous)
npm run dev
```

Sans variables Supabase, le site fonctionne quand même : il affiche les projets de secours définis dans `src/data/projects.js`. C'est pratique pour développer l'interface hors ligne.

Autres commandes :

```bash
npm run build    # build de production
npm run preview  # prévisualiser le build
npm run lint     # ESLint
```

---

## Configuration Supabase (une seule fois)

1. Créer un projet gratuit sur [supabase.com](https://supabase.com).
2. Ouvrir **SQL Editor** → **New query**, coller tout le contenu de [`supabase/schema.sql`](supabase/schema.sql), puis **Run**.
   Ce script crée :
   - la table `projects` (titres/descriptions FR + EN, catégorie, média, tags, liens, ordre d'affichage…) ;
   - les règles de sécurité **RLS** : lecture publique, écriture réservée aux utilisateurs connectés ;
   - le bucket de stockage public `projects` pour les images et vidéos ;
   - l'import des 9 projets déjà présents sur le site.
3. Créer le compte administrateur : **Authentication → Users → Add user** (email + mot de passe).
   Désactiver ensuite les inscriptions publiques : **Authentication → Providers → Email → Allow new users to sign up = off**.
4. Récupérer les clés : **Project Settings → API Keys**.
5. Créer `.env.local` à la racine :

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

> La clé « anon / publishable » est publique par nature : elle est exposée dans le navigateur. La sécurité repose sur les policies RLS, pas sur le secret de cette clé. Ne jamais mettre la clé `service_role` dans le frontend.

6. Redémarrer `npm run dev`, puis ouvrir `http://localhost:5173/admin`.

---

## Gérer les projets

### Depuis la page `/admin` (recommandé)

1. Se connecter avec le compte créé dans Supabase.
2. **Ajouter un projet** :
   - titre FR (le slug est généré automatiquement), titre EN ;
   - descriptions FR/EN ;
   - catégorie : `frontend`, `backend`, `mobile` ou `fullstack` ;
   - média : dégradé + icône, image ou vidéo (téléversement direct vers Supabase Storage) ;
   - technologies, lien du projet, lien GitHub, mise en vedette, ordre d'affichage.
3. Cliquer sur **Ajouter le projet** : il apparaît immédiatement sur le site, sans redéploiement.
4. Les icônes **Modifier** / **Supprimer** agissent directement sur la base.

### Depuis le dashboard Supabase

Possible aussi directement dans **Table Editor → projects** (ajout/modification de lignes). Les images peuvent être téléversées dans **Storage → projects**.

Le site affiche les projets triés par `sort_order` croissant (les 4 premiers sont mis en avant sur la page d'accueil).

---

## Structure du projet

```
portefolio/
├── public/                  # fichiers statiques (images, robots.txt, sitemap…)
├── supabase/
│   └── schema.sql           # table, RLS, storage et données initiales
├── src/
│   ├── components/          # composants réutilisables (cartes, boutons, animations…)
│   ├── data/projects.js     # catégories + projets de secours (sans Supabase)
│   ├── hooks/useProjects.js # chargement des projets depuis Supabase
│   ├── i18n/                # traductions FR/EN et contexte de langue
│   ├── layout/Navbar.jsx
│   ├── lib/
│   │   ├── supabaseClient.js # client Supabase (variables d'environnement)
│   │   ├── adminApi.js       # CRUD admin + upload de médias
│   │   └── projectIcons.js   # registre d'icônes utilisables en base
│   ├── pages/
│   │   ├── ProjectsGallery.jsx
│   │   └── Admin.jsx         # page /admin (connexion + CRUD)
│   ├── sections/            # sections de la page d'accueil
│   ├── theme/               # thème clair/sombre
│   ├── App.jsx              # routes
│   └── main.jsx
└── vercel.json
```

### Ajouter une icône disponible en base

Ajouter l'import et l'entrée correspondante dans `src/lib/projectIcons.js`. Seul le **nom** de l'icône est stocké en base.

---

## Déploiement sur Vercel

1. Pousser le projet sur GitHub, puis l'importer dans Vercel.
2. Dans **Settings → Environment Variables**, ajouter :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Redéployer.

La page `/admin` reste accessible mais inutilisable sans connexion : les écritures sont bloquées par les policies RLS de Supabase. Elle est également exclue de l'indexation via `public/robots.txt`.

---

## Sécurité

- Lecture des projets : publique (nécessaire pour le site).
- Écriture (ajout/modification/suppression) : uniquement avec une session Supabase valide.
- Créer un seul compte administrateur et désactiver les inscriptions publiques.
- Ne jamais exposer la clé `service_role`.
- En cas de fuite du mot de passe admin : le changer dans Supabase → Authentication → Users.
