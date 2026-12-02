-- Database schema for מכון מור לסת״ם (Supabase / Postgres)
-- Run once in Supabase → SQL Editor. Phase 1 uses only the "requests" table;
-- the other tables are used by the admin in phase 2.

-- 1) Requests from the site: orders, inquiries, contact messages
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
  notes text               -- Mor's internal notes
);

-- 2) Catalog
create table if not exists categories (
  slug text primary key,
  name text not null,
  intro text,
  sort int default 0
);

create table if not exists products (
  id bigint generated always as identity primary key,
  slug text unique not null,
  category text not null references categories(slug),
  title text not null,
  short text,
  description text,
  price_visible boolean not null default true,   -- false = "לבירורים"
  visible boolean not null default true,
  featured boolean not null default false,
  options jsonb not null default '[]',            -- option groups shown to the customer
  created_at timestamptz default now()
);

-- One row per sellable combination (e.g. 12 ס״מ · ספרדי · מהודר)
create table if not exists variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references products(id) on delete cascade,
  label text not null,
  selection jsonb not null default '{}',          -- {"size":"12","script":"sefaradi","hidur":"mehudar"}
  cost integer not null default 0,                -- how much it cost Mor (₪)
  price integer,                                  -- selling price (₪)
  stock integer not null default 0,
  low_stock_alert integer not null default 2,
  made_to_order_when_empty boolean not null default true
);

-- Every stock change (purchase, sale, manual count)
create table if not exists stock_movements (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  variant_id bigint not null references variants(id) on delete cascade,
  change integer not null,                        -- +5 purchase, -1 sale
  unit_cost integer,
  reason text,                                    -- 'purchase' | 'sale' | 'count' | free text
  request_id bigint references requests(id)
);

-- Payment links sent to customers (phase 3)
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
  body text,
  published boolean default false,
  published_at timestamptz
);

-- Security: the public site never reads these tables directly.
-- Writes go through the server (service role key), and the admin requires login.
alter table requests enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table variants enable row level security;
alter table stock_movements enable row level security;
alter table payment_links enable row level security;
alter table articles enable row level security;

-- Handy view for the inventory screen
create or replace view inventory_overview as
select v.id, p.title, p.category, v.label, v.cost, v.price,
       coalesce(v.price,0) - v.cost as profit, v.stock, v.low_stock_alert,
       v.stock * v.cost as stock_value_cost,
       (v.stock <= v.low_stock_alert) as is_low
from variants v join products p on p.id = v.product_id;
