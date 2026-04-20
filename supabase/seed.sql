-- =============================================================
-- Optional seed data — useful for local dev / Supabase Studio
-- =============================================================

-- A single recipe with ingredients (no photo row — add one via the app)
insert into public.recipes (id, title, instructions) values (
  '00000000-0000-0000-0000-000000000001',
  'Classic Pancakes',
  E'1. Whisk dry ingredients together.\n2. Add wet ingredients and mix until just combined (lumps are fine).\n3. Cook on a lightly greased griddle over medium heat until bubbles form, then flip.\n4. Serve with maple syrup and butter.'
);

insert into public.ingredients (recipe_id, name, quantity, sort_order) values
  ('00000000-0000-0000-0000-000000000001', 'All-purpose flour', '1 cup',        1),
  ('00000000-0000-0000-0000-000000000001', 'Baking powder',     '2 tsp',        2),
  ('00000000-0000-0000-0000-000000000001', 'Sugar',             '1 tbsp',       3),
  ('00000000-0000-0000-0000-000000000001', 'Salt',              '1/2 tsp',      4),
  ('00000000-0000-0000-0000-000000000001', 'Milk',              '3/4 cup',      5),
  ('00000000-0000-0000-0000-000000000001', 'Egg',               '1 large',      6),
  ('00000000-0000-0000-0000-000000000001', 'Butter, melted',    '2 tbsp',       7);
