-- ============================================================================
-- Migrasi Tabel Filter Kata Terlarang Mading Harapan (Live tanpa Redeploy)
-- Tanggal: 2026-12-30
-- Cara pakai: Jalankan skrip ini di SQL Editor Supabase (aman & terpisah dari migrasi sebelumnya).
-- ============================================================================

create table if not exists public.mading_blocked_words (
  word text primary key,
  added_by text,
  created_at timestamptz not null default now(),
  constraint mading_blocked_words_word_check
    check (word = lower(trim(word)) and char_length(word) between 2 and 40)
);

alter table public.mading_blocked_words enable row level security;

-- Tutup total dari akses publik agar daftar kata tidak bisa diintip lewat API anon/authenticated
revoke all on public.mading_blocked_words from anon, authenticated;
