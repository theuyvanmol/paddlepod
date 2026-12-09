-- PaddlePod starting data. Run after the migration (SQL Editor: paste and Run).
insert into public.venues (id, name, address) values
  ('killingworth', 'Killingworth', 'Silverbirch Drive, Camperdown Industrial Estate, NE12 5AB'),
  ('shiremoor', 'Shiremoor', 'Algernon Industrial Estate, New York Road, NE27 0NB')
on conflict (id) do update set name = excluded.name, address = excluded.address;

insert into public.stages (key, name, grp, min_months, max_months, sort) values
  ('B&T - 0-9', 'Babies 0–9 months', 'B&T', 0, 9, 1),
  ('B&T - 9-18', 'Babies 9–18 months', 'B&T', 9, 18, 2),
  ('B&T - 18-30', 'Toddlers 18–30 months', 'B&T', 18, 30, 3),
  ('B&T - 30-36', 'Toddlers 30–36 months', 'B&T', 30, 36, 4),
  ('PS - Red', 'Pre-school Red', 'PS', 36, 60, 5),
  ('PS - Orange', 'Pre-school Orange', 'PS', 36, 60, 6),
  ('PS - Yellow', 'Pre-school Yellow', 'PS', 36, 60, 7),
  ('PS - Green', 'Pre-school Green', 'PS', 36, 60, 8),
  ('PS - Blue', 'Pre-school Blue', 'PS', 36, 60, 9),
  ('J - Stage 1', 'Junior Stage 1', 'J', 48, 200, 10),
  ('J - Stage 2', 'Junior Stage 2', 'J', 48, 200, 11),
  ('J - Stage 3', 'Junior Stage 3', 'J', 48, 200, 12),
  ('J - Stage 4', 'Junior Stage 4', 'J', 48, 200, 13),
  ('J - Stage 5', 'Junior Stage 5', 'J', 48, 200, 14),
  ('J - Stage 6', 'Junior Stage 6', 'J', 48, 200, 15),
  ('J+ - Stage 7', 'Junior Stage 7', 'J+', 60, 200, 16),
  ('J+ - Stage 8', 'Junior Stage 8', 'J+', 60, 200, 17),
  ('J+ - Pre-Comp 9', 'Pre-Comp 9', 'J+', 60, 200, 18),
  ('J+ - Pre-Comp 10', 'Pre-Comp 10', 'J+', 60, 200, 19),
  ('J+ - SwimFit', 'Junior SwimFit', 'J+', 60, 200, 20)
on conflict (key) do update set name = excluded.name, grp = excluded.grp, min_months = excluded.min_months, max_months = excluded.max_months, sort = excluded.sort;

-- places and prices per session type (change prices here or in the staff portal later)
insert into public.session_types (kind, capacity, price_pence, per) values
  ('lesson', 8, 1450, 'swimmer'),
  ('open', 40, 375, 'person'),
  ('family', 6, 2200, 'area'),
  ('sensory', 14, 375, 'person'),
  ('play', 30, 0, 'person')
on conflict (kind) do update set capacity = excluded.capacity, price_pence = excluded.price_pence, per = excluded.per;

insert into public.terms (name, starts, ends)
select 'Spring 2027', '2027-01-05', '2027-03-28' where not exists (select 1 from public.terms where name = 'Spring 2027');

insert into public.cr_spaces (name, description, color, everyone)
select 'All teachers', 'Notices, training and resources for the whole team', '#00223a', true
where not exists (select 1 from public.cr_spaces where name = 'All teachers');
