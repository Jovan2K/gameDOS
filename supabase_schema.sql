-- ============================================================================
-- DOS: SYSTEM LOCKED // Supabase PostgreSQL Schema
-- Jalankan script ini satu kali di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Tabel Rekap Misi & Penilaian Siswa (Stealth Assessment + Hall of Fame)
create table if not exists public.mission_reports (
  id text primary key,
  callsign text not null,
  division text not null,
  score integer not null check (score >= 0 and score <= 100),
  rank text not null,
  time_sec integer not null check (time_sec >= 0),
  total_errors integer not null default 0,
  hints_used integer not null default 0,
  weak_commands jsonb not null default '{}'::jsonb,
  category_stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_mission_reports_hof
  on public.mission_reports (score desc, time_sec asc);

create index if not exists idx_mission_reports_created
  on public.mission_reports (created_at desc);

-- 2. Tabel Stage Kustom (dari fitur admin --addstage)
create table if not exists public.custom_stages (
  id bigserial primary key,
  judul text not null,
  kategori text not null default 'Navigasi',
  narasi text not null,
  objektif text not null,
  hint text not null,
  start_path text not null default 'C:\',
  expected_commands jsonb not null default '[]'::jsonb,
  initial_fs jsonb not null,
  validation_rule jsonb not null,
  created_at timestamptz not null default now()
);

-- 3. Aktifkan Row Level Security (RLS) tanpa policy publik
-- Akses hanya dilakukan dari server Vercel API menggunakan SUPABASE_SERVICE_ROLE_KEY
alter table public.mission_reports enable row level security;
alter table public.custom_stages enable row level security;

-- 4. Berikan hak akses tabel & sequence secara eksplisit ke role service_role
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.mission_reports to service_role;
grant select, insert, update, delete on table public.custom_stages to service_role;
grant usage, select on all sequences in schema public to service_role;
