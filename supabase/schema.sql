-- ============================================================================
--  Portfolio Marius Donvide — schéma Supabase
--  À exécuter dans Supabase → SQL Editor → New query → Run.
--  Le script est ré-exécutable sans casser les données existantes.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Table des projets
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id             text primary key,
  category       text not null default 'frontend'
                 check (category in ('frontend', 'backend', 'mobile', 'fullstack')),
  media_type     text not null default 'gradient'
                 check (media_type in ('gradient', 'image', 'video')),
  media_url      text,
  accent         text not null default 'teal'
                 check (accent in ('teal', 'amber')),
  icon           text,
  tags           text[] not null default '{}',
  link           text default '#',
  github         text,
  featured       boolean not null default false,
  sort_order     integer not null default 0,
  title_fr       text not null,
  title_en       text,
  description_fr text,
  description_en text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.projects is 'Projets affichés sur le portfolio (source de vérité du site).';

create index if not exists projects_sort_order_idx
  on public.projects (sort_order, created_at desc);

-- Met à jour updated_at automatiquement
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Sécurité (RLS)
--    Lecture publique, écriture réservée aux utilisateurs connectés.
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;

drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "projects_authenticated_insert" on public.projects;
create policy "projects_authenticated_insert"
  on public.projects for insert
  to authenticated
  with check (true);

drop policy if exists "projects_authenticated_update" on public.projects;
create policy "projects_authenticated_update"
  on public.projects for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "projects_authenticated_delete" on public.projects;
create policy "projects_authenticated_delete"
  on public.projects for delete
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- 3. Stockage des images / vidéos
--    Bucket public en lecture, téléversement réservé aux connectés.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('projects', 'projects', true)
on conflict (id) do update set public = true;

drop policy if exists "project_media_public_read" on storage.objects;
create policy "project_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'projects');

drop policy if exists "project_media_authenticated_insert" on storage.objects;
create policy "project_media_authenticated_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'projects');

drop policy if exists "project_media_authenticated_update" on storage.objects;
create policy "project_media_authenticated_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'projects')
  with check (bucket_id = 'projects');

drop policy if exists "project_media_authenticated_delete" on storage.objects;
create policy "project_media_authenticated_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'projects');

-- ---------------------------------------------------------------------------
-- 4. Projets existants (import des données du site actuel)
-- ---------------------------------------------------------------------------
insert into public.projects
  (id, category, media_type, media_url, accent, icon, tags, link, github,
   featured, sort_order, title_fr, title_en, description_fr, description_en)
values
  (
    'portfolio', 'fullstack', 'image', '/projects/projet-portfolio.jpg',
    'teal', null, array['React', 'Tailwind CSS', 'NodeJS', 'Vite'],
    '#', 'https://github.com/donvide/portefolio', true, 10,
    'Mon portefolio', 'My portfolio',
    'Réalisé avec React, Tailwind CSS et Vite, ce projet met en avant mes compétences en développement web et ma passion pour la création de sites modernes et réactifs.',
    'Built with React, Tailwind CSS and Vite, this project highlights my web development skills and my interest in modern, responsive interfaces.'
  ),
  (
    'landing', 'frontend', 'video', '/projects/projet-landing.webm',
    'amber', null, array['React', 'Tailwind CSS', 'Python'],
    'https://donvide.github.io/landing-page/', 'https://github.com/donvide/portefolio', true, 20,
    'Landing page', 'Landing page',
    'Un projet de landing page réalisé avec React, Tailwind CSS et Python.',
    'A landing page project built with React, Tailwind CSS and Python.'
  ),
  (
    'stock', 'fullstack', 'gradient', null,
    'teal', 'Boxes', array['PHP', 'MySQL', 'Bootstrap'],
    '#', 'https://github.com/donvide', false, 30,
    'Gestion de stock', 'Stock management',
    'Application de gestion d''inventaire avec suivi des entrées/sorties, recherche avancée et exports. Un CRUD complet pensé pour être simple et efficace.',
    'Inventory management app with stock in/out tracking, advanced search and exports. A complete CRUD designed to be simple and efficient.'
  ),
  (
    'shop', 'fullstack', 'gradient', null,
    'amber', 'ShoppingCart', array['React', 'Node.js', 'MySQL'],
    '#', 'https://github.com/donvide', false, 40,
    'Boutique e-commerce', 'E-commerce store',
    'Plateforme de vente en ligne avec catalogue, panier et paiement. Mise en pratique du frontend React et d''une API Node.js reliée à MySQL.',
    'Online store with catalog, cart and checkout. A practical exercise combining a React frontend with a Node.js API connected to MySQL.'
  ),
  (
    'api', 'backend', 'gradient', null,
    'teal', 'Rocket', array['Node.js', 'Express', 'MongoDB'],
    '#', 'https://github.com/donvide', false, 50,
    'API REST Express', 'Express REST API',
    'API REST complète avec authentification JWT, validation des données et documentation des routes. Une exploration des bonnes pratiques backend.',
    'Complete REST API with JWT authentication, input validation and route documentation. An exploration of backend best practices.'
  ),
  (
    'chat', 'backend', 'gradient', null,
    'amber', 'MessagesSquare', array['Node.js', 'Express', 'Socket.IO'],
    '#', 'https://github.com/donvide', false, 60,
    'Chat temps réel', 'Realtime chat',
    'Application de messagerie instantanée avec salons publics et privés. Une introduction au temps réel avec Socket.IO et Node.js.',
    'Instant messaging app with public and private rooms. An introduction to realtime development with Socket.IO and Node.js.'
  ),
  (
    'tasks', 'frontend', 'gradient', null,
    'teal', 'ListTodo', array['React', 'Tailwind CSS'],
    '#', 'https://github.com/donvide', false, 70,
    'Tracker de tâches', 'Task tracker',
    'Application de productivité avec kanban, catégories et suivi de progression. Un focus sur l''expérience utilisateur et les animations.',
    'Productivity app with kanban board, categories and progress tracking. Focus on user experience and animations.'
  ),
  (
    'dashboard', 'frontend', 'gradient', null,
    'amber', 'BarChart3', array['React', 'Tailwind CSS', 'Chart.js'],
    '#', 'https://github.com/donvide', false, 80,
    'Dashboard admin', 'Admin dashboard',
    'Tableau de bord analytique avec graphiques, filtres et vue responsive. Un exercice d''interface dense et lisible.',
    'Analytics dashboard with charts, filters and a responsive layout. An exercise in dense, readable interface design.'
  ),
  (
    'mobileapp', 'mobile', 'gradient', null,
    'teal', 'Smartphone', array['Flutter', 'Dart'],
    '#', 'https://github.com/donvide', false, 90,
    'App mobile Flutter', 'Flutter mobile app',
    'Application mobile multiplateforme avec navigation fluide et thème sombre. Une première production avec Flutter et Dart.',
    'Cross-platform mobile app with smooth navigation and dark theme. A first production built with Flutter and Dart.'
  )
on conflict (id) do nothing;
