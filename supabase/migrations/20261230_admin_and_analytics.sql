-- ============================================================================
-- Migrasi Sistem Super Admin, Kontrol Cepat Expo & Analytics Pengunjung
-- Tanggal: 2026-12-30
-- Cara pakai: Jalankan seluruh skrip ini di SQL Editor Supabase (idempotent).
-- ============================================================================

-- 1. Tabel Daftar Co-Admin / Moderator Panitia (dikelola eksklusif Super Admin)
create table if not exists public.admin_users (
  email text primary key,
  role text not null default 'moderator',
  notes text,
  added_by text,
  created_at timestamptz not null default now(),
  constraint admin_users_email_lowercase_itera_check
    check (email = lower(trim(email)) and email like '%@student.itera.ac.id'),
  constraint admin_users_role_check
    check (role in ('admin', 'moderator'))
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

-- 2. Tabel Kontrol Cepat Expo (1 baris konfigurasi tunggal: id = 'main')
create table if not exists public.site_settings (
  id text primary key default 'main',
  maba_group_enabled boolean not null default false,
  maba_group_url text not null default 'https://chat.whatsapp.com/GANTI_DENGAN_LINK_GRUP_MABA',
  maba_group_disabled_label text not null default 'Grup WA Belum Tersedia',
  mading_enabled boolean not null default true,
  kating_registration_enabled boolean not null default true,
  expo_announcement text,
  updated_at timestamptz not null default now(),
  updated_by text,
  constraint site_settings_singleton_check check (id = 'main'),
  constraint site_settings_disabled_label_len_check
    check (char_length(trim(maba_group_disabled_label)) between 3 and 60),
  constraint site_settings_announcement_len_check
    check (expo_announcement is null or char_length(trim(expo_announcement)) <= 180)
);

insert into public.site_settings (id)
values ('main')
on conflict (id) do nothing;

alter table public.site_settings enable row level security;
grant usage on schema public to anon, authenticated;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

-- 3. Tabel Analytics Ringan & Ramah Privasi (Online Sekarang + 1H / 7H / 30H)
create table if not exists public.active_sessions (
  visitor_id text primary key,
  last_path text not null default '/',
  last_seen_at timestamptz not null default now()
);

create index if not exists active_sessions_last_seen_idx
  on public.active_sessions (last_seen_at desc);

create table if not exists public.daily_visitors (
  visit_date date not null,
  visitor_id text not null,
  hits integer not null default 1,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (visit_date, visitor_id)
);

create index if not exists daily_visitors_visit_date_idx
  on public.daily_visitors (visit_date desc);

create table if not exists public.daily_stats (
  visit_date date primary key,
  page_views integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.active_sessions enable row level security;
alter table public.daily_visitors enable row level security;
alter table public.daily_stats enable row level security;

revoke all on public.active_sessions from anon, authenticated;
revoke all on public.daily_visitors from anon, authenticated;
revoke all on public.daily_stats from anon, authenticated;

-- 4. Fungsi RPC Atomik untuk mencatat kunjungan (dipanggil server via service_role)
create or replace function public.record_site_visit(
  p_visitor_id text,
  p_path text,
  p_visit_date date,
  p_count_view boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Catat sesi aktif (untuk counter "Sedang Online")
  insert into public.active_sessions (visitor_id, last_path, last_seen_at)
  values (p_visitor_id, left(coalesce(p_path, '/'), 80), now())
  on conflict (visitor_id) do update
    set last_path = excluded.last_path,
        last_seen_at = now();

  -- Catat pengunjung unik harian
  insert into public.daily_visitors (visit_date, visitor_id, hits, first_seen_at, last_seen_at)
  values (p_visit_date, p_visitor_id, case when p_count_view then 1 else 0 end, now(), now())
  on conflict (visit_date, visitor_id) do update
    set hits = public.daily_visitors.hits + case when p_count_view then 1 else 0 end,
        last_seen_at = now();

  -- Tambah total kunjungan halaman (page views) jika bukan sekadar heartbeat
  if p_count_view then
    insert into public.daily_stats (visit_date, page_views, updated_at)
    values (p_visit_date, 1, now())
    on conflict (visit_date) do update
      set page_views = public.daily_stats.page_views + 1,
          updated_at = now();
  end if;

  -- Bersihkan sesi lama (> 15 menit) agar tabel active_sessions tetap super ringan
  delete from public.active_sessions
  where last_seen_at < now() - interval '15 minutes';
end;
$$;

revoke all on function public.record_site_visit(text, text, date, boolean) from public, anon, authenticated;
grant execute on function public.record_site_visit(text, text, date, boolean) to service_role;
