create extension if not exists pgcrypto;

create table if not exists revenue_partners (
    id uuid primary key default gen_random_uuid(),
    partner_id text not null unique,
    name text not null,
    status text not null default 'pending',
    fixed_fee numeric(18,2) not null default 0,
    transaction_share_bps integer not null default 0,
    referral_bps integer not null default 0,
    point_unit_price numeric(18,6) not null default 0,
    breakage_rate numeric(10,6) not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists revenue_events (
    id uuid primary key default gen_random_uuid(),
    event_id text not null unique,
    partner_id text not null,
    user_id text,
    event_type text not null,
    gross_amount numeric(18,2) not null default 0,
    recognized_amount numeric(18,2) not null default 0,
    currency text not null,
    verified boolean not null default false,
    consented boolean not null default false,
    source_event_id text,
    created_at timestamptz not null default now()
);

create table if not exists loyalty_points (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    partner_id text,
    points numeric(18,4) not null default 0,
    reason text not null,
    source_event_id text,
    expires_at timestamptz,
    created_at timestamptz not null default now()
);

create index if not exists idx_revenue_events_partner
    on revenue_events(partner_id);

create index if not exists idx_revenue_events_user
    on revenue_events(user_id);

create index if not exists idx_loyalty_points_user
    on loyalty_points(user_id);
