/**
 * JADWAL RESMI SNPMB 2027 (SNBP & UTBK-SNBT)
 * Sumber resmi: Panitia Pusat SNPMB (https://snpmb.id)
 * Catatan resmi: Seluruh tahapan pembukaan & penutupan umumnya pukul 15.00 WIB.
 */

export type SnpmbTrack = "snbp" | "snbt";

export interface SnpmbStage {
  id: string;
  track: SnpmbTrack;
  title: string;
  dateLabel: string;
  /** Waktu mulai tahap (ISO 8601 WIB +07:00) */
  startAt: string;
  /** Waktu berakhir tahap (ISO 8601 WIB +07:00) */
  endAt: string;
  /** Sorotan utama yang paling penting bagi siswa kelas 12 */
  studentHighlight?: boolean;
}

export const SNPMB_OFFICIAL_URL = "https://snpmb.id";

export const SNPMB_2027_STAGES: Record<SnpmbTrack, SnpmbStage[]> = {
  snbp: [
    {
      id: "snbp-kuota",
      track: "snbp",
      title: "Pengumuman Kuota Sekolah",
      dateLabel: "29 Des 2026",
      startAt: "2026-12-29T15:00:00+07:00",
      endAt: "2026-12-29T23:59:59+07:00",
    },
    {
      id: "snbp-sanggah",
      track: "snbp",
      title: "Masa Sanggah Kuota Sekolah",
      dateLabel: "29 Des 2026 – 15 Jan 2027",
      startAt: "2026-12-29T15:00:00+07:00",
      endAt: "2027-01-15T15:00:00+07:00",
    },
    {
      id: "snbp-pdss",
      track: "snbp",
      title: "Registrasi Sekolah & Pengisian PDSS",
      dateLabel: "4 Jan – 1 Feb 2027",
      startAt: "2027-01-04T15:00:00+07:00",
      endAt: "2027-02-01T15:00:00+07:00",
    },
    {
      id: "snbp-akun-siswa",
      track: "snbp",
      title: "Registrasi Akun SNPMB Siswa",
      dateLabel: "13 Jan – 16 Feb 2027",
      startAt: "2027-01-13T15:00:00+07:00",
      endAt: "2027-02-16T15:00:00+07:00",
      studentHighlight: true,
    },
    {
      id: "snbp-daftar",
      track: "snbp",
      title: "Pendaftaran SNBP 2027",
      dateLabel: "2 – 16 Feb 2027",
      startAt: "2027-02-02T15:00:00+07:00",
      endAt: "2027-02-16T15:00:00+07:00",
      studentHighlight: true,
    },
    {
      id: "snbp-kartu",
      track: "snbp",
      title: "Unduh Kartu Peserta SNBP",
      dateLabel: "2 Feb – 30 Apr 2027",
      startAt: "2027-02-02T15:00:00+07:00",
      endAt: "2027-04-30T15:00:00+07:00",
    },
    {
      id: "snbp-pengumuman",
      track: "snbp",
      title: "Pengumuman Hasil SNBP",
      dateLabel: "30 Mar 2027",
      startAt: "2027-03-30T15:00:00+07:00",
      endAt: "2027-03-30T23:59:59+07:00",
      studentHighlight: true,
    },
  ],
  snbt: [
    {
      id: "snbt-akun-siswa",
      track: "snbt",
      title: "Registrasi Akun SNPMB Siswa",
      dateLabel: "13 Jan – 5 Apr 2027",
      startAt: "2027-01-13T15:00:00+07:00",
      endAt: "2027-04-05T15:00:00+07:00",
      studentHighlight: true,
    },
    {
      id: "snbt-daftar",
      track: "snbt",
      title: "Pendaftaran UTBK-SNBT",
      dateLabel: "29 Mar – 5 Apr 2027",
      startAt: "2027-03-29T15:00:00+07:00",
      endAt: "2027-04-05T15:00:00+07:00",
      studentHighlight: true,
    },
    {
      id: "snbt-bayar",
      track: "snbt",
      title: "Pembayaran Biaya UTBK",
      dateLabel: "29 Mar – 6 Apr 2027",
      startAt: "2027-03-29T15:00:00+07:00",
      endAt: "2027-04-06T15:00:00+07:00",
    },
    {
      id: "snbt-kartu",
      track: "snbt",
      title: "Unduh Kartu Peserta UTBK",
      dateLabel: "11 – 14 Apr 2027",
      startAt: "2027-04-11T15:00:00+07:00",
      endAt: "2027-04-14T15:00:00+07:00",
    },
    {
      id: "snbt-ujian",
      track: "snbt",
      title: "Pelaksanaan UTBK 2027",
      dateLabel: "20 – 29 Apr 2027",
      startAt: "2027-04-20T07:00:00+07:00",
      endAt: "2027-04-29T17:00:00+07:00",
      studentHighlight: true,
    },
    {
      id: "snbt-sanggah",
      track: "snbt",
      title: "Sanggah Keikutsertaan UTBK",
      dateLabel: "7 – 11 Mei 2027",
      startAt: "2027-05-07T15:00:00+07:00",
      endAt: "2027-05-11T15:00:00+07:00",
    },
    {
      id: "snbt-pengumuman",
      track: "snbt",
      title: "Pengumuman Hasil SNBT",
      dateLabel: "1 Jun 2027",
      startAt: "2027-06-01T15:00:00+07:00",
      endAt: "2027-06-01T23:59:59+07:00",
      studentHighlight: true,
    },
    {
      id: "snbt-sertifikat",
      track: "snbt",
      title: "Unduh Sertifikat UTBK",
      dateLabel: "1 Jun – 23 Jul 2027",
      startAt: "2027-06-01T15:00:00+07:00",
      endAt: "2027-07-23T15:00:00+07:00",
    },
  ],
};

export const SMMPTN_BARAT_NOTE =
  "Jalur Mandiri SMMPTN-Barat 2027 umumnya dibuka Mei – Juni 2027 melalui smmptnbarat.id.";
