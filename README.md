# Simple Recipe Book

A personal recipe book web app built with **Next.js 14** (App Router), **Supabase**, and **Tailwind CSS**.

## Features

- 📋 Browse all recipes on the home page with photo thumbnails
- 🔍 Click a recipe to see its full details — title, ingredients, instructions, and photo
- ➕ Add new recipes with a title, ingredients, instructions, and an optional photo

## Getting started

### 1. Supabase setup

Create a new Supabase project, then run the following SQL in the **SQL Editor**:

```sql
-- Recipes table
create table public.recipes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  ingredients text not null,
  instructions text not null,
  photo_url   text,
  created_at  timestamptz not null default now()
);

-- Allow public read/write (single-user app, no auth)
alter table public.recipes enable row level security;
create policy "Public access" on public.recipes for all using (true) with check (true);
```

Then create a **Storage bucket** named `recipe-photos` with **public** access:

```sql
insert into storage.buckets (id, name, public)
values ('recipe-photos', 'recipe-photos', true);

create policy "Public upload" on storage.objects
  for insert with check (bucket_id = 'recipe-photos');

create policy "Public read" on storage.objects
  for select using (bucket_id = 'recipe-photos');
```

### 2. Environment variables

Copy the example file and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Both values are in **Supabase → Project Settings → API**.

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1. Push to GitHub and import the repo in Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables.
3. Deploy.

## Project structure

```
src/
  app/
    layout.tsx              # Root layout with header
    page.tsx                # Home page — recipe card grid
    not-found.tsx           # 404 page
    recipes/
      new/page.tsx          # Add-recipe form
      [id]/page.tsx         # ← Recipe detail page (this task)
  lib/
    supabase.ts             # Supabase client + Recipe type
```
