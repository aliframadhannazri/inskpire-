-- Inkspire / SIRAT companion app: database schema, access rules and storage.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

-- ---------------------------------------------------------------------------
-- Profiles and roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Stops readers from making themselves admin.
create or replace function public.protect_admin_flag()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null for the SQL editor and server functions, which may change it.
  if new.is_admin is distinct from old.is_admin and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admins can change admin access';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_admin before update on public.profiles
  for each row execute function public.protect_admin_flag();

-- ---------------------------------------------------------------------------
-- Store settings (one row). Change prices/fees/pickup here, not in the app.
-- ---------------------------------------------------------------------------
create table public.store_settings (
  id int primary key default 1 check (id = 1),
  delivery_enabled boolean not null default true,
  delivery_fee_cents int not null default 800,
  pickup_enabled boolean not null default true,
  pickup_location text not null default 'Inkspire booth, Faculty building (placeholder)',
  submission_min_words int not null default 300,
  submission_max_words int not null default 1000
);
insert into public.store_settings (id) values (1);

-- ---------------------------------------------------------------------------
-- Magazine issues (print + paid online edition)
-- ---------------------------------------------------------------------------
create table public.issues (
  id uuid primary key default gen_random_uuid(),
  issue_number int not null,
  title text not null,
  description text not null default '',
  cover_url text,
  digital_price_cents int not null default 900,
  preview_pages int not null default 3,
  digital_release_date date,          -- online edition opens this day (after print launch)
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.issue_pages (
  issue_id uuid not null references public.issues (id) on delete cascade,
  page_number int not null,
  storage_path text not null unique,  -- path inside the private "issue-pages" bucket
  primary key (issue_id, page_number)
);

-- ---------------------------------------------------------------------------
-- Shop: hardcopies and merchandise
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('hardcopy', 'merch')),
  name text not null,
  description text not null default '',
  price_cents int not null check (price_cents >= 0),
  image_url text,
  variants text[] not null default '{}',   -- e.g. {S,M,L,XL}; empty = no choice
  stock int not null default 0 check (stock >= 0),
  issue_id uuid references public.issues (id) on delete set null,
  includes_digital boolean not null default false, -- bundle: unlocks the online issue too
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending_payment' check (status in
    ('pending_payment', 'paid', 'packed', 'shipped', 'ready_for_pickup', 'delivered', 'cancelled')),
  fulfilment text not null check (fulfilment in ('delivery', 'pickup')),
  contact_name text not null,
  contact_phone text not null,
  address text,
  subtotal_cents int not null,
  delivery_fee_cents int not null default 0,
  total_cents int not null,
  bill_code text,
  payment_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  product_name text not null,
  variant text,
  quantity int not null check (quantity > 0),
  unit_price_cents int not null
);

-- Online edition purchases
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  issue_id uuid not null references public.issues (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  amount_cents int not null,
  source text not null default 'digital' check (source in ('digital', 'bundle')),
  bill_code text,
  payment_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index purchases_one_paid on public.purchases (user_id, issue_id) where status = 'paid';

create or replace function public.owns_issue(p_issue uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.purchases
                 where user_id = auth.uid() and issue_id = p_issue and status = 'paid');
$$;

-- ---------------------------------------------------------------------------
-- Reader submissions
-- ---------------------------------------------------------------------------
create table public.submission_themes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  deadline date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  theme_id uuid references public.submission_themes (id) on delete set null,
  title text not null,
  body text not null,
  photo_path text,
  credit_as text not null check (credit_as in ('full_name', 'pen_name', 'anonymous')),
  pen_name text,
  consent_publish boolean not null check (consent_publish),
  consent_original boolean not null check (consent_original),
  status text not null default 'received' check (status in
    ('received', 'in_review', 'shortlisted', 'selected', 'not_selected', 'withdrawn')),
  message_to_writer text,          -- shown to the writer (e.g. a kind decline note)
  selected_for_issue int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Internal editor notes, never visible to writers.
create table public.submission_notes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  note text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.issues enable row level security;
alter table public.issue_pages enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.purchases enable row level security;
alter table public.submission_themes enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_notes enable row level security;

create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_admin());

create policy "settings read" on public.store_settings for select using (true);
create policy "settings admin" on public.store_settings for update using (public.is_admin());

create policy "issues read" on public.issues for select using (published or public.is_admin());
create policy "issues admin" on public.issues for all using (public.is_admin()) with check (public.is_admin());

-- Page list: preview pages for everyone, all pages for buyers and admins.
create policy "pages read" on public.issue_pages for select using (
  public.is_admin()
  or public.owns_issue(issue_id)
  or page_number <= (select preview_pages from public.issues i where i.id = issue_id and i.published)
);
create policy "pages admin" on public.issue_pages for all using (public.is_admin()) with check (public.is_admin());

create policy "products read" on public.products for select using (active or public.is_admin());
create policy "products admin" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Orders are created only through place_order() and paid only by the server.
create policy "orders read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "orders admin" on public.orders for update using (public.is_admin());
create policy "items read" on public.order_items for select using (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "purchases read" on public.purchases for select using (user_id = auth.uid() or public.is_admin());

create policy "themes read" on public.submission_themes for select using (active or public.is_admin());
create policy "themes admin" on public.submission_themes for all using (public.is_admin()) with check (public.is_admin());

create policy "subs read" on public.submissions for select using (user_id = auth.uid() or public.is_admin());
create policy "subs insert" on public.submissions for insert with check (user_id = auth.uid() and status = 'received');
create policy "subs admin" on public.submissions for update using (public.is_admin());

create policy "notes admin" on public.submission_notes for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Server-side actions (prices and payment status can't be faked from the app)
-- ---------------------------------------------------------------------------

-- items: [{"product_id": "...", "variant": "M", "quantity": 2}, ...]
create or replace function public.place_order(
  items jsonb, fulfilment text, contact_name text, contact_phone text, address text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  s public.store_settings;
  v_order uuid;
  v_sub int := 0;
  v_fee int := 0;
  it jsonb;
  p public.products;
  q int;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if jsonb_array_length(items) = 0 then raise exception 'Your cart is empty'; end if;
  select * into s from public.store_settings where id = 1;
  if fulfilment = 'delivery' then
    if not s.delivery_enabled then raise exception 'Delivery is not available right now'; end if;
    if coalesce(trim(address), '') = '' then raise exception 'Please enter a delivery address'; end if;
    v_fee := s.delivery_fee_cents;
  elsif fulfilment = 'pickup' then
    if not s.pickup_enabled then raise exception 'Pickup is not available right now'; end if;
  else
    raise exception 'Choose delivery or pickup';
  end if;

  insert into public.orders (user_id, fulfilment, contact_name, contact_phone, address,
                             subtotal_cents, delivery_fee_cents, total_cents)
  values (auth.uid(), fulfilment, contact_name, contact_phone,
          case when fulfilment = 'delivery' then address end, 0, 0, 0)
  returning id into v_order;

  for it in select * from jsonb_array_elements(items) loop
    select * into p from public.products where id = (it ->> 'product_id')::uuid and active;
    if not found then raise exception 'A product in your cart is no longer available'; end if;
    q := (it ->> 'quantity')::int;
    if q < 1 then raise exception 'Invalid quantity'; end if;
    if p.stock < q then raise exception '% has only % left', p.name, p.stock; end if;
    if cardinality(p.variants) > 0 and not coalesce((it ->> 'variant') = any (p.variants), false) then
      raise exception 'Please choose an option for %', p.name;
    end if;
    insert into public.order_items (order_id, product_id, product_name, variant, quantity, unit_price_cents)
    values (v_order, p.id, p.name, nullif(it ->> 'variant', ''), q, p.price_cents);
    v_sub := v_sub + p.price_cents * q;
  end loop;

  update public.orders set subtotal_cents = v_sub, delivery_fee_cents = v_fee,
         total_cents = v_sub + v_fee where id = v_order;
  return v_order;
end;
$$;

create or replace function public.start_issue_purchase(p_issue uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  i public.issues;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into i from public.issues where id = p_issue and published;
  if not found then raise exception 'Issue not found'; end if;
  if i.digital_release_date is not null and i.digital_release_date > current_date then
    raise exception 'The online edition opens on %', to_char(i.digital_release_date, 'DD Mon YYYY');
  end if;
  if public.owns_issue(p_issue) then raise exception 'You already own this issue'; end if;
  insert into public.purchases (user_id, issue_id, amount_cents)
  values (auth.uid(), p_issue, i.digital_price_cents) returning id into v_id;
  return v_id;
end;
$$;

-- Called only by the payment server function (service role).
create or replace function public.mark_paid(p_kind text, p_id uuid, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
declare
  o public.orders;
  it record;
  pr public.products;
begin
  if p_kind = 'order' then
    select * into o from public.orders where id = p_id for update;
    if not found or o.status <> 'pending_payment' then return; end if;
    update public.orders set status = 'paid', paid_at = now(), payment_ref = p_ref where id = p_id;
    for it in select * from public.order_items where order_id = p_id loop
      update public.products set stock = greatest(stock - it.quantity, 0) where id = it.product_id
        returning * into pr;
      if pr.includes_digital and pr.issue_id is not null
         and not exists (select 1 from public.purchases where user_id = o.user_id
                         and issue_id = pr.issue_id and status = 'paid') then
        insert into public.purchases (user_id, issue_id, status, amount_cents, source, payment_ref, paid_at)
        values (o.user_id, pr.issue_id, 'paid', 0, 'bundle', p_ref, now());
      end if;
    end loop;
  elsif p_kind = 'issue' then
    update public.purchases set status = 'paid', paid_at = now(), payment_ref = p_ref
      where id = p_id and status = 'pending';
  end if;
end;
$$;
revoke execute on function public.mark_paid(text, uuid, text) from public, anon, authenticated;

create or replace function public.withdraw_submission(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.submissions set status = 'withdrawn', updated_at = now()
   where id = p_id and user_id = auth.uid() and status in ('received', 'in_review', 'shortlisted');
  if not found then raise exception 'This submission can no longer be withdrawn'; end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('product-images', 'product-images', true),
  ('issue-pages', 'issue-pages', false),
  ('submission-photos', 'submission-photos', false)
on conflict (id) do nothing;

create policy "product images admin write" on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin change" on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- Magazine pages: a page file can be opened only if its issue_pages row is visible
-- to this reader (preview page, bought issue, or admin).
create policy "issue pages read" on storage.objects for select using (
  bucket_id = 'issue-pages' and (
    public.is_admin() or exists (select 1 from public.issue_pages ip where ip.storage_path = name)));
create policy "issue pages admin write" on storage.objects for insert
  with check (bucket_id = 'issue-pages' and public.is_admin());
create policy "issue pages admin delete" on storage.objects for delete
  using (bucket_id = 'issue-pages' and public.is_admin());

-- Story photos: writers upload into their own folder; only they and editors can see them.
create policy "story photos write own" on storage.objects for insert with check (
  bucket_id = 'submission-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "story photos read" on storage.objects for select using (
  bucket_id = 'submission-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
