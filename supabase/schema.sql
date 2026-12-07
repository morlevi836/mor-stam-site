-- Database for מכון מור לסת״ם (Supabase / Postgres)
-- Run the whole file once in Supabase → SQL Editor → Run.
-- Safe to run again: it only creates what is missing and refreshes views, functions and policies.

-- =========================================================
-- 1) Requests from the site: orders, inquiries, contact
-- =========================================================
create table if not exists requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('order','inquiry','contact')),
  name text not null,
  phone text not null,
  address text,
  message text,
  summary text,            -- product + chosen options
  amount integer,          -- price shown to the customer (₪)
  status text not null default 'new'
    check (status in ('new','talking','awaiting_payment','paid','in_work','delivered','cancelled')),
  notes text,              -- Mor's internal notes
  payment_link text        -- link sent to the customer (Bit / payment page)
);
alter table requests add column if not exists payment_link text;

-- =========================================================
-- 2) Catalog
-- =========================================================
create table if not exists categories (
  slug text primary key,
  name text not null,
  intro text,
  sort int default 0
);

create table if not exists products (
  id bigint generated always as identity primary key,
  slug text unique not null,
  category text not null,
  title text not null,
  short text,
  description text,
  base_price integer,                         -- null = "לבירורים" (inquiry only)
  price_suffix text,                          -- e.g. "לאות"
  stock_status text not null default 'in'     -- used when no variant matches
    check (stock_status in ('in','low','mto','inquiry')),
  stock_note text,
  options jsonb not null default '[]',        -- [{id,label,defaultId,values:[{id,label,delta}]}]
  checklist jsonb,                            -- {title, items[]}
  includes jsonb not null default '[]',
  faq jsonb not null default '[]',            -- [[question, answer]]
  image_caption text,
  image_url text,
  visible boolean not null default true,
  featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz default now()
);
alter table products drop constraint if exists products_category_fkey;
alter table products drop column if exists price_visible;
alter table products add column if not exists base_price integer;
alter table products add column if not exists price_suffix text;
alter table products add column if not exists stock_status text not null default 'in';
alter table products add column if not exists stock_note text;
alter table products add column if not exists checklist jsonb;
alter table products add column if not exists includes jsonb not null default '[]';
alter table products add column if not exists faq jsonb not null default '[]';
alter table products add column if not exists image_caption text;
alter table products add column if not exists image_url text;
alter table products add column if not exists sort int not null default 0;

-- One row per tracked combination, e.g. {"size":"12","script":"sefaradi","hidur":"mehudar"}
create table if not exists variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references products(id) on delete cascade,
  label text not null,
  selection jsonb not null default '{}',
  cost integer not null default 0,           -- what it cost Mor (₪)
  price integer,                             -- selling price; null = calculated from the options
  stock integer not null default 0,
  low_stock_alert integer not null default 2,
  made_to_order_when_empty boolean not null default true
);

create table if not exists stock_movements (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  variant_id bigint not null references variants(id) on delete cascade,
  change integer not null,                   -- +5 purchase, -1 sale
  unit_cost integer,
  reason text,
  request_id bigint references requests(id) on delete set null
);

create table if not exists payment_links (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  request_id bigint references requests(id),
  amount integer not null,
  description text,
  provider_ref text,
  url text,
  status text not null default 'pending' check (status in ('pending','paid','expired','cash'))
);

create table if not exists articles (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title text not null,
  tag text,
  excerpt text,
  body text,                                 -- lines: "## heading", "> quote", otherwise paragraph
  read_minutes int default 4,
  published boolean default false,
  published_at timestamptz,
  sort int default 0
);
alter table articles add column if not exists read_minutes int default 4;
alter table articles add column if not exists sort int default 0;

-- =========================================================
-- 3) Security (row-level security)
--    anon  = visitors of the site (publishable key)
--    authenticated = Mor, logged into the admin
-- =========================================================
alter table requests enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table variants enable row level security;
alter table stock_movements enable row level security;
alter table payment_links enable row level security;
alter table articles enable row level security;

-- visitors may only ADD new requests
drop policy if exists "site can insert requests" on requests;
create policy "site can insert requests" on requests
  for insert to anon
  with check (status = 'new' and kind in ('order','inquiry','contact'));

-- visitors may read visible products and published articles (variants: only via the safe view below)
drop policy if exists "public reads visible products" on products;
create policy "public reads visible products" on products for select to anon using (visible);
drop policy if exists "public reads published articles" on articles;
create policy "public reads published articles" on articles for select to anon using (published);

-- Who is an admin: only emails listed in the "admins" table (add yours – see the end of the file)
create table if not exists admins (email text primary key);
alter table admins enable row level security;
create or replace function is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'))
$$;

-- the logged-in admin can do everything
do $$
declare t text;
begin
  foreach t in array array['requests','categories','products','variants','stock_movements','payment_links','articles'] loop
    execute format('drop policy if exists "admin full access" on %I', t);
    execute format('create policy "admin full access" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- Views are dropped and rebuilt every run (Postgres can't "replace" a view whose columns changed)
drop view if exists public_variants;
drop view if exists inventory_overview;

-- Public view of variants WITHOUT cost – used by the site for price and stock badge
create view public_variants as
select v.product_id, p.slug, v.selection, v.price,
       case when v.stock > v.low_stock_alert then 'in'
            when v.stock > 0 then 'low'
            when v.made_to_order_when_empty then 'mto'
            else 'out' end as stock_state
from variants v join products p on p.id = v.product_id
where p.visible;
grant select on public_variants to anon, authenticated;

-- Inventory overview for the admin
create view inventory_overview with (security_invoker = on) as
select v.id, v.product_id, p.title, p.category, v.label, v.cost, v.price,
       coalesce(v.price,0) - v.cost as profit, v.stock, v.low_stock_alert,
       v.stock * v.cost as stock_value_cost,
       v.stock * coalesce(v.price,0) as stock_value_price,
       (v.stock <= v.low_stock_alert) as is_low
from variants v join products p on p.id = v.product_id;
grant select on inventory_overview to authenticated;

-- Change stock + write the movement log in one step.
-- When stock is received with a unit cost, the variant cost becomes the weighted average.
create or replace function adjust_stock(p_variant bigint, p_change int, p_unit_cost int default null, p_reason text default null, p_request bigint default null)
returns integer
language plpgsql
security invoker
as $$
declare cur_stock int; cur_cost int; new_stock int;
begin
  select stock, cost into cur_stock, cur_cost from variants where id = p_variant for update;
  if not found then raise exception 'variant not found'; end if;
  new_stock := greatest(cur_stock + p_change, 0);
  if p_change > 0 and p_unit_cost is not null then
    update variants set cost = round(((greatest(cur_stock,0) * cur_cost) + (p_change * p_unit_cost))::numeric / nullif(greatest(cur_stock,0) + p_change, 0))
      where id = p_variant;
  end if;
  update variants set stock = new_stock where id = p_variant;
  insert into stock_movements(variant_id, change, unit_cost, reason, request_id)
    values (p_variant, p_change, p_unit_cost, p_reason, p_request);
  return new_stock;
end $$;
revoke execute on function adjust_stock from anon;

-- =========================================================
-- 4) Storage bucket for product photos (public read, admin write)
-- =========================================================
insert into storage.buckets (id, name, public) values ('images', 'images', true)
  on conflict (id) do nothing;
drop policy if exists "admin uploads images" on storage.objects;
create policy "admin uploads images" on storage.objects for insert to authenticated with check (bucket_id = 'images' and is_admin());
drop policy if exists "admin updates images" on storage.objects;
create policy "admin updates images" on storage.objects for update to authenticated using (bucket_id = 'images' and is_admin());
drop policy if exists "admin deletes images" on storage.objects;
create policy "admin deletes images" on storage.objects for delete to authenticated using (bucket_id = 'images' and is_admin());

-- =========================================================
-- 5) Your admin email – the same email you log in with
-- =========================================================
-- insert into admins(email) values ('your-email@example.com') on conflict do nothing;

-- =========================================================
-- 6) Additions (v3): cart items, settings, testimonials, gallery, tracking
-- =========================================================
alter table requests add column if not exists items jsonb;   -- lines from the request basket

-- Business details shown on the site (one row)
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'
);
insert into site_settings(id) values (1) on conflict do nothing;

-- Customer testimonials (entered by Mor, only real ones)
create table if not exists testimonials (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text not null,
  city text,
  product text,
  text text not null,
  visible boolean not null default true,
  sort int not null default 0
);

-- Photo gallery of Mor's work
create table if not exists gallery (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  image_url text not null,
  caption text,
  category text,
  visible boolean not null default true,
  sort int not null default 0
);

alter table site_settings enable row level security;
alter table testimonials enable row level security;
alter table gallery enable row level security;

drop policy if exists "public reads settings" on site_settings;
create policy "public reads settings" on site_settings for select to anon using (true);
drop policy if exists "public reads testimonials" on testimonials;
create policy "public reads testimonials" on testimonials for select to anon using (visible);
drop policy if exists "public reads gallery" on gallery;
create policy "public reads gallery" on gallery for select to anon using (visible);

do $$
declare t text;
begin
  foreach t in array array['site_settings','testimonials','gallery'] loop
    execute format('drop policy if exists "admin full access" on %I', t);
    execute format('create policy "admin full access" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- The site creates a request through this function and gets back its number
-- (visitors still cannot read any request).
create or replace function create_request(p jsonb)
returns bigint
language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  if coalesce(trim(p->>'name'),'') = '' or coalesce(trim(p->>'phone'),'') = '' then
    raise exception 'missing name or phone';
  end if;
  insert into requests(kind, name, phone, address, message, summary, amount, items, status)
  values (
    case when p->>'kind' in ('order','inquiry','contact') then p->>'kind' else 'contact' end,
    left(p->>'name',120), left(p->>'phone',40), left(p->>'address',300), left(p->>'message',2000),
    left(p->>'summary',1000), nullif(p->>'amount','')::int,
    case when jsonb_typeof(p->'items') = 'array' then p->'items' else null end,
    'new')
  returning id into new_id;
  return new_id;
end $$;
grant execute on function create_request(jsonb) to anon, authenticated;

-- Order tracking: number + phone (last 9 digits) → status only
create or replace function track_request(p_id bigint, p_phone text)
returns table(id bigint, kind text, status text, created_at timestamptz, summary text)
language sql security definer stable set search_path = public as $$
  select r.id, r.kind, r.status, r.created_at, r.summary
  from requests r
  where r.id = p_id
    and right(regexp_replace(r.phone, '\D', '', 'g'), 9) = right(regexp_replace(p_phone, '\D', '', 'g'), 9)
    and length(regexp_replace(p_phone, '\D', '', 'g')) >= 9
$$;
grant execute on function track_request(bigint, text) to anon, authenticated;

-- =========================================================
-- 7) Additions (v4): everything on the site is edited from the admin
-- =========================================================
-- Shop categories: name, intro, filters, picture, order, visibility
alter table categories add column if not exists filters jsonb not null default '[]';
alter table categories add column if not exists image_url text;
alter table categories add column if not exists image_caption text;
alter table categories add column if not exists visible boolean not null default true;
alter table categories add column if not exists show_on_home boolean not null default true;

drop policy if exists "public reads categories" on categories;
create policy "public reads categories" on categories for select to anon using (visible);

-- Frequently asked questions (FAQ page)
create table if not exists faqs (
  id bigint generated always as identity primary key,
  grp text not null default 'כללי',
  question text not null,
  answer text not null,
  visible boolean not null default true,
  sort int not null default 0
);

-- Certificates and approbations (About page)
create table if not exists certificates (
  id bigint generated always as identity primary key,
  title text not null,
  subtitle text,
  image_url text,
  visible boolean not null default true,
  sort int not null default 0
);

alter table faqs enable row level security;
alter table certificates enable row level security;
drop policy if exists "public reads faqs" on faqs;
create policy "public reads faqs" on faqs for select to anon using (visible);
drop policy if exists "public reads certificates" on certificates;
create policy "public reads certificates" on certificates for select to anon using (visible);

do $$
declare t text;
begin
  foreach t in array array['faqs','certificates'] loop
    execute format('drop policy if exists "admin full access" on %I', t);
    execute format('create policy "admin full access" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- =========================================================
-- 8) Additions (v5): article tags, cover picture, featured
-- =========================================================
alter table articles add column if not exists tags text[] not null default '{}';
alter table articles add column if not exists image_url text;
alter table articles add column if not exists featured boolean not null default false;

-- =========================================================
-- 9) Additions (v6): registered customers + managing admins
-- =========================================================

-- ---- admins: emails are stored lower-case; admins can add/remove admins; the last admin can't be removed
update admins set email = lower(trim(email)) where email <> lower(trim(email));
drop policy if exists "admin full access" on admins;
create policy "admin full access" on admins for all to authenticated using (is_admin()) with check (is_admin());

create or replace function admins_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.email := lower(trim(new.email));
    return new;
  end if;
  if (select count(*) from admins) <= 1 then
    raise exception 'לא ניתן להסיר את המנהל האחרון';
  end if;
  return old;
end $$;
drop trigger if exists admins_guard_ins on admins;
create trigger admins_guard_ins before insert on admins for each row execute function admins_guard();
drop trigger if exists admins_guard_del on admins;
create trigger admins_guard_del before delete on admins for each row execute function admins_guard();

-- ---- customer profile (created automatically when someone registers)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  city text,
  address text,
  marketing boolean not null default false,
  created_at timestamptz not null default now()
);
alter table profiles enable row level security;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, email, full_name, phone)
  values (new.id, lower(new.email), left(new.raw_user_meta_data->>'full_name', 120), left(new.raw_user_meta_data->>'phone', 40))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- users that already existed get a profile too
insert into profiles(id, email) select id, lower(email) from auth.users on conflict (id) do nothing;

-- ---- favourites (product slugs) and "my items" (mezuzot / tefillin at home, for check reminders)
create table if not exists favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_slug)
);
create table if not exists my_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'mezuzah' check (kind in ('mezuzah','tefillin','megillah','other')),
  label text not null,
  checked_at date,
  notes text,
  created_at timestamptz not null default now()
);
alter table favorites enable row level security;
alter table my_items enable row level security;

-- ---- requests remember who sent them (when logged in)
alter table requests add column if not exists user_id uuid references auth.users(id) on delete set null;

-- policies: everyone manages only their own rows; the admin sees everything
drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "own favorites" on favorites;
create policy "own favorites" on favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own items" on my_items;
create policy "own items" on my_items for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "member reads own requests" on requests;
create policy "member reads own requests" on requests for select to authenticated using (user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['profiles','favorites','my_items'] loop
    execute format('drop policy if exists "admin full access" on %I', t);
    execute format('create policy "admin full access" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- create_request now also stores the logged-in customer (auth.uid() is null for guests)
create or replace function create_request(p jsonb)
returns bigint
language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  if coalesce(trim(p->>'name'),'') = '' or coalesce(trim(p->>'phone'),'') = '' then
    raise exception 'missing name or phone';
  end if;
  insert into requests(kind, name, phone, address, message, summary, amount, items, status, user_id)
  values (
    case when p->>'kind' in ('order','inquiry','contact') then p->>'kind' else 'contact' end,
    left(p->>'name',120), left(p->>'phone',40), left(p->>'address',300), left(p->>'message',2000),
    left(p->>'summary',1000), nullif(p->>'amount','')::int,
    case when jsonb_typeof(p->'items') = 'array' then p->'items' else null end,
    'new', auth.uid())
  returning id into new_id;
  return new_id;
end $$;
grant execute on function create_request(jsonb) to anon, authenticated;

-- logged-in visitors read the public catalog too (same rules as guests)
do $$
declare r record;
begin
  for r in select * from (values
    ('products', 'visible'), ('articles', 'published'), ('categories', 'visible'),
    ('faqs', 'visible'), ('certificates', 'visible')) as x(t, col)
  loop
    execute format('drop policy if exists "members read %s" on %I', r.t, r.t);
    execute format('create policy "members read %s" on %I for select to authenticated using (%I)', r.t, r.t, r.col);
  end loop;
end $$;

-- =========================================================
-- 10) Additions (v7): display name for admins (shown instead of the email)
-- =========================================================
alter table admins add column if not exists name text;

-- =========================================================
-- 11) Additions (v8): orders Mor enters himself + payment tracking
-- =========================================================
alter table requests add column if not exists source text;          -- site / phone / whatsapp / meeting / referral / other
alter table requests add column if not exists due_date date;        -- promised delivery date
alter table requests add column if not exists paid_amount integer not null default 0;
alter table requests add column if not exists discount integer not null default 0;
alter table requests add column if not exists delivery text;        -- shipping / pickup
alter table requests add column if not exists email text;
update requests set source = 'site' where source is null;
alter table requests alter column source set default 'site';
