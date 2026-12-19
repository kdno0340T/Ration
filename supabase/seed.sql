insert into public.enclosures (name, capacity, notes)
values
  ('Main Kennels', 12, 'Adult dogs in stable condition'),
  ('Small Dog Ward', 8, 'Small dogs and quieter residents'),
  ('Recovery Ward', 6, 'Residents needing closer observation'),
  ('Puppy Room', 10, 'Young animals and nursing support')
on conflict (name) do update
set capacity = excluded.capacity,
    notes = excluded.notes;

insert into public.recipes (
  name,
  description,
  grams_per_kg_body_weight,
  meals_per_day,
  ingredients
)
values
  (
    'Ragi mudde with broth',
    'Soft ragi and rice with a light, unsalted broth for healthy adult dogs.',
    32,
    2,
    '[{"name":"Ragi flour","quantity":500,"unit":"g"},{"name":"Cooked rice","quantity":250,"unit":"g"},{"name":"Unsalted broth","quantity":250,"unit":"ml"}]'::jsonb
  ),
  (
    'Rice and curd',
    'A mild rice and curd meal for smaller dogs, puppies, and seniors.',
    35,
    3,
    '[{"name":"Cooked rice","quantity":700,"unit":"g"},{"name":"Plain curd","quantity":250,"unit":"g"},{"name":"Water","quantity":50,"unit":"ml"}]'::jsonb
  ),
  (
    'Soft recovery diet',
    'Example soft meal for recovery records; review ingredients and portions with the shelter veterinarian.',
    30,
    3,
    '[{"name":"Soft cooked rice","quantity":400,"unit":"g"},{"name":"Unsalted broth","quantity":300,"unit":"ml"},{"name":"Boiled egg","quantity":200,"unit":"g"},{"name":"Steamed pumpkin","quantity":100,"unit":"g"}]'::jsonb
  )
on conflict (name) do update
set description = excluded.description,
    grams_per_kg_body_weight = excluded.grams_per_kg_body_weight,
    meals_per_day = excluded.meals_per_day,
    ingredients = excluded.ingredients;

insert into public.animals (
  tag,
  name,
  species,
  age_months,
  weight_kg,
  condition,
  enclosure_id,
  recipe_id,
  portion_override_g,
  dietary_notes
)
values
  ('PFA-001', 'Chinnu', 'Dog', 42, 18.5, 'healthy', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, null),
  ('PFA-002', 'Kaveri', 'Dog', 30, 14.2, 'healthy', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, 'Keep fresh water nearby'),
  ('PFA-003', 'Bhoomi', 'Dog', 60, 21.0, 'senior', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Rice and curd'), null, 'Serve food slightly softened'),
  ('PFA-004', 'Ranga', 'Dog', 24, 16.8, 'healthy', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, null),
  ('PFA-005', 'Malli', 'Dog', 18, 12.4, 'healthy', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, null),
  ('PFA-006', 'Deva', 'Dog', 36, 20.1, 'recovering', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Soft recovery diet'), 100, 'Smaller portions while appetite returns'),
  ('PFA-007', 'Lakshmi', 'Dog', 48, 17.6, 'healthy', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, null),
  ('PFA-008', 'Nandi', 'Dog', 72, 22.3, 'senior', (select id from public.enclosures where name = 'Main Kennels'), (select id from public.recipes where name = 'Rice and curd'), null, 'Check that the full meal is eaten'),
  ('PFA-009', 'Belli', 'Dog', 20, 8.2, 'healthy', (select id from public.enclosures where name = 'Small Dog Ward'), (select id from public.recipes where name = 'Rice and curd'), null, null),
  ('PFA-010', 'Kittu', 'Dog', 16, 7.5, 'healthy', (select id from public.enclosures where name = 'Small Dog Ward'), (select id from public.recipes where name = 'Rice and curd'), null, null),
  ('PFA-011', 'Siri', 'Dog', 28, 8.1, 'healthy', (select id from public.enclosures where name = 'Small Dog Ward'), (select id from public.recipes where name = 'Ragi mudde with broth'), null, 'Feed separately from larger dogs'),
  ('PFA-012', 'Appu', 'Dog', 84, 9.0, 'senior', (select id from public.enclosures where name = 'Small Dog Ward'), (select id from public.recipes where name = 'Rice and curd'), null, 'Offer a shallow bowl'),
  ('PFA-013', 'Surya', 'Dog', 40, 19.3, 'post_surgery', (select id from public.enclosures where name = 'Recovery Ward'), (select id from public.recipes where name = 'Soft recovery diet'), 90, 'Follow veterinary portion note'),
  ('PFA-014', 'Megha', 'Dog', 32, 15.0, 'recovering', (select id from public.enclosures where name = 'Recovery Ward'), (select id from public.recipes where name = 'Soft recovery diet'), null, 'Serve warm, not hot'),
  ('PFA-015', 'Tara', 'Dog', 14, 6.6, 'recovering', (select id from public.enclosures where name = 'Recovery Ward'), (select id from public.recipes where name = 'Soft recovery diet'), 40, 'Feed in a quiet corner'),
  ('PFA-016', 'Gundu', 'Dog', 26, 13.7, 'post_surgery', (select id from public.enclosures where name = 'Recovery Ward'), (select id from public.recipes where name = 'Soft recovery diet'), null, 'Small meals; note appetite'),
  ('PFA-017', 'Muthu', 'Dog', 5, 5.2, 'puppy', (select id from public.enclosures where name = 'Puppy Room'), (select id from public.recipes where name = 'Rice and curd'), null, 'Three small meals'),
  ('PFA-018', 'Radha', 'Dog', 7, 6.4, 'puppy', (select id from public.enclosures where name = 'Puppy Room'), (select id from public.recipes where name = 'Rice and curd'), null, 'Three small meals'),
  ('PFA-019', 'Kari', 'Dog', 4, 4.7, 'puppy', (select id from public.enclosures where name = 'Puppy Room'), (select id from public.recipes where name = 'Rice and curd'), null, 'Soften rice well'),
  ('PFA-020', 'Puttani', 'Dog', 6, 5.8, 'puppy', (select id from public.enclosures where name = 'Puppy Room'), (select id from public.recipes where name = 'Rice and curd'), null, 'Watch for unfinished portions')
on conflict (tag) do update
set name = excluded.name,
    species = excluded.species,
    age_months = excluded.age_months,
    weight_kg = excluded.weight_kg,
    condition = excluded.condition,
    enclosure_id = excluded.enclosure_id,
    recipe_id = excluded.recipe_id,
    portion_override_g = excluded.portion_override_g,
    dietary_notes = excluded.dietary_notes;
