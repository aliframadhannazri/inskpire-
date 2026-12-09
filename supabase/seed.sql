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
   '11111111-1111-1111-1111-111111111111', true, true),
  ('merch', 'SIRAT Enamel Pin', 'Gold-tone enamel pin with the SIRAT logo, 2.5 cm.', 1200, '{}', 50, null, false, true),
  ('merch', 'SIRAT T-Shirt', 'Cotton tee with the SIRAT wordmark on the front.', 3500, '{S,M,L,XL}', 40, null, false, false),
  ('merch', 'Inkspire Tote Bag', 'Canvas tote bag for your magazines.', 2500, '{}', 30, null, false, false);

insert into public.submission_themes (title, description, deadline, active) values
  ('Next issue theme: "A Turning Point"',
   'Tell us about a moment, person or decision that changed your path. Personal stories, reflections and short essays are all welcome.',
   current_date + 45, true);
