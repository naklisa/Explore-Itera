-- ============================================================================
-- Migrasi Pengerasan Keamanan & Anti-Spam Tabel `public.student_messages`
-- Tanggal: 2026-12-28
-- Cara pakai: Jalankan seluruh skrip ini di SQL Editor Supabase (idempotent).
-- ============================================================================

-- 1. Pastikan tabel tersedia jika belum dibuat sebelumnya
create table if not exists public.student_messages (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  school_or_target text,
  message text not null,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists student_messages_visible_created_idx
  on public.student_messages (is_visible, created_at desc);

-- 2. Tambahkan CHECK constraint di level database agar tidak bisa di-bypass via REST API
alter table public.student_messages
  drop constraint if exists student_messages_author_name_len_check,
  drop constraint if exists student_messages_school_or_target_len_check,
  drop constraint if exists student_messages_message_len_check,
  drop constraint if exists student_messages_no_url_check;

alter table public.student_messages
  add constraint student_messages_author_name_len_check
    check (char_length(trim(author_name)) between 2 and 40),
  add constraint student_messages_school_or_target_len_check
    check (school_or_target is null or char_length(trim(school_or_target)) <= 60),
  add constraint student_messages_message_len_check
    check (char_length(trim(message)) between 5 and 180),
  add constraint student_messages_no_url_check
    check (message !~* '(https?://|www\.)');

-- 3. Aktifkan Row Level Security (RLS)
alter table public.student_messages enable row level security;

-- 4. Batasi hak akses role publik: hanya SELECT & INSERT (dilarang UPDATE / DELETE)
grant usage on schema public to anon, authenticated;
revoke all on public.student_messages from anon, authenticated;
grant select, insert on public.student_messages to anon, authenticated;

-- 5. Reset & terapkan RLS policy secara ketat
drop policy if exists "Public can read visible student messages" on public.student_messages;
drop policy if exists "Public can insert student messages" on public.student_messages;

create policy "Public can read visible student messages"
  on public.student_messages for select
  to anon, authenticated
  using (is_visible = true);

create policy "Public can insert student messages"
  on public.student_messages for insert
  to anon, authenticated
  with check (
    is_visible = true
    and char_length(trim(author_name)) between 2 and 40
    and (school_or_target is null or char_length(trim(school_or_target)) <= 60)
    and char_length(trim(message)) between 5 and 180
    and message !~* '(https?://|www\.)'
  );
