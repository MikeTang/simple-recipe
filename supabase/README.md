# Supabase Setup

## 1 — Apply the schema migration

Run the migration against your Supabase project (local or hosted):

```bash
# Hosted project
supabase db push

# Or paste the contents of migrations/20240101000000_initial_schema.sql
# directly into the Supabase Studio → SQL Editor.
```

This creates three tables:

| Table | Purpose |
|-------|---------|
| `recipes` | Top-level recipe record (title + instructions) |
| `ingredients` | Ordered list of ingredients per recipe |
| `photos` | Storage paths for attached photos; one may be marked `is_primary` |

## 2 — Create the Storage bucket

The Supabase CLI does not yet manage Storage buckets in migrations, so run
`storage.sql` once via the SQL Editor:

```bash
# Paste supabase/storage.sql into Studio → SQL Editor → Run
```

This creates the **`recipe-photos`** bucket (public, 5 MB limit, image types
only) and the four RLS policies (select / insert / update / delete).

## 3 — Set env vars

```bash
cp .env.local.example .env.local
# Edit .env.local and fill in NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Both values are in your Supabase project → Settings → API.

## 4 — Smoke-test the upload/retrieve flow

```bash
npm install
npx jest src/lib/__tests__/storage.test.ts
```

The test uploads a 1×1 PNG, asserts the public URL is returned, lists the
object in the bucket, then deletes it. It is automatically skipped when env
vars are absent (safe for CI without credentials).

## 5 — Optional seed data

```bash
supabase db seed   # uses supabase/seed.sql
# or paste seed.sql in the SQL Editor
```

Inserts one sample recipe ("Classic Pancakes") so you have something to look
at in Supabase Studio immediately.

## Regenerating TypeScript types

```bash
npx supabase gen types typescript --project-id <your-project-ref> \
  > src/lib/database.types.ts
```
