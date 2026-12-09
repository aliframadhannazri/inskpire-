-- Sample data so the app has something to show. All names and prices are
-- PLACEHOLDERS: change them in Supabase > Table Editor, or in the app's Admin area.

insert into public.issues (id, issue_number, title, description, digital_price_cents, preview_pages, digital_release_date, published)
values ('11111111-1111-1111-1111-111111111111', 1, 'SIRAT Issue 1: Beginnings',
        'Our first issue: stories of new starts, campus life and the people behind them.',
        900, 3, current_date, true);

insert into public.products (kind, name, description, price_cents, variants, stock, issue_id, includes_digital, featured) values
  ('hardcopy', 'SIRAT Issue 1 (Print)', 'The full printed magazine, 60 pages, full colour.', 1500, '{}', 100,
   '11111111-1111-1111-1111-111111111111', false, true),
  ('hardcopy', 'SIRAT Issue 1 Print + Online Bundle', 'The printed magazine plus instant access to the online edition in the app.', 1900, '{}', 100,
   '11111111-1111-1111-1111-111111111111', true, true);

-- Merchandise from the "Merch InkSpire" designs. Photos are bundled in assets/merch (see lib/productImages.ts).
-- Prices are placeholders.
insert into public.products (id, kind, name, description, price_cents, variants, stock, featured) values
  ('22222222-0000-0000-0000-000000000001', 'merch', 'Inkspire Scented Candle (Amber)', 'Amber-scented candle in a deep red glass jar with a gold lid and the Inkspire moth label.', 2500, '{}', 30, true),
  ('22222222-0000-0000-0000-000000000002', 'merch', 'SIRAT Journaling Book', 'Hardcover journal in burgundy with the gold SIRAT moth on the cover. For your own stories.', 3000, '{}', 30, true),
  ('22222222-0000-0000-0000-000000000003', 'merch', 'Inkspire Premium Pen', 'Burgundy and gold fountain pen in an Inkspire gift case.', 4500, '{}', 20, true),
  ('22222222-0000-0000-0000-000000000004', 'merch', 'SIRAT Moth Enamel Pin', 'Enamel pin of the SIRAT moth.', 1200, '{}', 50, false);

insert into public.submission_themes (title, description, deadline, active) values
  ('Next issue theme: "A Turning Point"',
   'Tell us about a moment, person or decision that changed your path. Personal stories, reflections and short essays are all welcome.',
   current_date + 45, true);
