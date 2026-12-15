-- Reports hold no personal data, so a row can be shown publicly as it is.
create table if not exists reports (
  id text primary key,
  result jsonb not null,
  monthly_savings numeric not null,
  pricing_version text not null,
  created_at timestamptz not null default now()
);

-- Contact details live apart from reports and are never read by a public page.
create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id) on delete cascade,
  kind text not null check (kind in ('report', 'call', 'price_alert')),
  email text not null,
  company text,
  role text,
  spend_band text,
  created_at timestamptz not null default now(),
  unique (report_id, email, kind)
);

create table if not exists rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (key, window_start)
);

-- Money spent on the intake model per UTC day, in millionths of a dollar.
create table if not exists llm_spend (
  day date primary key,
  micros bigint not null default 0
);
