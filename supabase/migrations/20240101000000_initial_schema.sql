-- =============================================================
-- Simple Recipe Book — Initial Schema
-- =============================================================

-- ---------------------------------------------------------------
-- recipes
-- ---------------------------------------------------------------
create table if not exists public.recipes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  instructions text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table  public.recipes                is 'Top-level recipe records.';
comment on column public.recipes.id             is 'Stable UUID primary key.';
comment on column public.recipes.title          is 'Human-readable recipe title.';
comment on column public.recipes.instructions   is 'Full step-by-step instructions.';
comment on column public.recipes.created_at     is 'Row creation timestamp.';
comment on column public.recipes.updated_at     is 'Row last-update timestamp (kept in sync by trigger).';

-- ---------------------------------------------------------------
-- ingredients
-- ---------------------------------------------------------------
create table if not exists public.ingredients (
  id          uuid primary key default gen_random_uuid(),
  recipe_id   uuid not null references public.recipes (id) on delete cascade,
  name        text not null,
  quantity    text,               -- e.g. "2 cups", "1 tbsp", null = "to taste"
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

comment on table  public.ingredients             is 'Ingredients that belong to a recipe.';
comment on column public.ingredients.recipe_id   is 'Parent recipe.';
comment on column public.ingredients.name        is 'Ingredient name, e.g. "flour".';
comment on column public.ingredients.quantity    is 'Human-readable amount, e.g. "2 cups".';
comment on column public.ingredients.sort_order  is 'Display order within the recipe.';

create index if not exists ingredients_recipe_id_idx
  on public.ingredients (recipe_id, sort_order);

-- ---------------------------------------------------------------
-- photos
-- ---------------------------------------------------------------
create table if not exists public.photos (
  id           uuid primary key default gen_random_uuid(),
  recipe_id    uuid not null references public.recipes (id) on delete cascade,
  storage_path text not null,      -- path inside the "recipe-photos" bucket
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now()
);

comment on table  public.photos                is 'Photos attached to a recipe.';
comment on column public.photos.recipe_id      is 'Parent recipe.';
comment on column public.photos.storage_path   is 'Object path inside the recipe-photos Storage bucket.';
comment on column public.photos.is_primary     is 'True for the thumbnail shown on the browse page.';

create index if not exists photos_recipe_id_idx
  on public.photos (recipe_id);

-- Enforce one primary photo per recipe
create unique index if not exists photos_one_primary_per_recipe
  on public.photos (recipe_id)
  where is_primary = true;

-- ---------------------------------------------------------------
-- updated_at trigger  (recipes only; ingredients/photos are append-only)
-- ---------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute procedure public.set_updated_at();
