"use client";

import { useState } from "react";
import {
  Bus,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Keyboard,
  Maximize2,
  PawPrint,
  Smartphone,
  Sparkles,
  Telescope,
  Utensils,
  Video,
  Volume2,
  X,
} from "lucide-react";
import type { QualityTier } from "@/data/campus3d";

interface CampusTutorialModalProps {
  isTouchDevice: boolean;
  qualityTier: QualityTier;
  onClose: () => void;
}

export function CampusTutorialModal({
  isTouchDevice,
  qualityTier,
  onClose,
}: CampusTutorialModalProps) {
  const [slide, setSlide] = useState<0 | 1>(0);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5">
      <div className="relative flex max-h-[92%] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/40 bg-[#0F172A] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FDE68A] ring-1 ring-[#F59E0B]/40">
              Panduan {slide + 1}/2
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-300">
              {qualityTier === "full" ? "Mode Full" : "Mode Ringan"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white"
            aria-label="Tutup panduan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
          {slide === 0 ? (
            <div>
              <h3 className="font-display text-base font-extrabold text-white sm:text-lg">
                Cara Bergerak &amp; Mengatur Kamera 3D
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {isTouchDevice
                  ? "Kamu bermain di perangkat layar sentuh. Gunakan kontrol di bawah ini agar jelajah kampus terasa mulus:"
                  : "Kamu bermain di komputer/laptop. Gunakan keyboard dan mouse berikut untuk menjelajahi ITERA:"}
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {isTouchDevice ? (
                  <>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#FDE68A]">
                        <Smartphone className="h-4 w-4 text-[#F59E0B]" />
                        Analog 360° &amp; Lompat
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                        Seret lingkaran analog di kiri bawah untuk berjalan ke
                        segala arah, dan tekan tombol{" "}
                        <strong className="text-white">Lompat</strong> di kanan
                        bawah.
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#FDE68A]">
                        <Compass className="h-4 w-4 text-[#F59E0B]" />
                        Geser Layar &amp; Landscape
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                        Geser area layar mana saja untuk menoleh 360°. Tekan{" "}
                        <strong className="text-white">Layar Penuh</strong> di
                        pojok kanan atas untuk mode landscape.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#FDE68A]">
                        <Keyboard className="h-4 w-4 text-[#F59E0B]" />
                        Gerak &amp; Lompat
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                        Gunakan{" "}
                        <strong className="text-white">W A S D</strong> atau{" "}
                        <strong className="text-white">Tombol Panah</strong>{" "}
                        untuk berjalan, serta{" "}
                        <strong className="text-white">Spasi</strong> untuk
                        melompat.
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#FDE68A]">
                        <Compass className="h-4 w-4 text-[#F59E0B]" />
                        Putar Kamera 360°
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                        Klik dan seret layar dengan mouse (atau tekan{" "}
                        <strong className="text-white">Q / E</strong>) untuk
                        memutar arah pandang ke seluruh gedung.
                      </p>
                    </div>
                  </>
                )}

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-sky-300">
                    <Video className="h-4 w-4 text-sky-400" />3 Sudut Kamera
                    (POV)
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Tekan tombol POV di bar atas
                    {!isTouchDevice ? " (atau huruf V)" : ""} untuk ganti antara{" "}
                    <strong className="text-white">3rd Person</strong>,{" "}
                    <strong className="text-white">1st Person</strong>, dan{" "}
                    <strong className="text-white">Drone View</strong>.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                    Waktu, Musik &amp; Fullscreen
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Ganti suasana{" "}
                    <strong className="text-white">Siang / Senja / Malam</strong>
                    , atur suara BGM, atau aktifkan{" "}
                    <Maximize2 className="inline h-3 w-3 text-slate-200" />{" "}
                    Layar Penuh lewat bar atas.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-display text-base font-extrabold text-white sm:text-lg">
                Aktivitas Seru &amp; Mini-Game di Kampus ITERA
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Ada 25 gedung asli ITERA yang bisa kamu kunjungi. Ini beberapa
                fitur interaktif yang bisa langsung kamu coba:
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#FDE68A]">
                    <Camera className="h-4 w-4 text-[#F59E0B]" />
                    Emote &amp; Selfie Kampus PNG
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Di mode Jelajah Bebas, pakai tombol{" "}
                    <strong className="text-white">Pose</strong> (Melambai,
                    Selebrasi, Duduk, Topi Wisuda) lalu klik{" "}
                    <strong className="text-white">Selfie</strong> untuk jepret
                    dan unduh foto berwatermark!
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-purple-300">
                    <Telescope className="h-4 w-4 text-purple-400" />
                    Simulator Teleskop OAIL
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Dekati kubah{" "}
                    <strong className="text-white">Observatorium OAIL</strong>{" "}
                    di sudut tenggara untuk meneropong Bulan, Saturnus, Orion,
                    hingga Galaksi Andromeda!
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                    <Bus className="h-4 w-4 text-cyan-400" />
                    Bus Kampus &amp; 10 Kucing
                    {qualityTier === "lite" && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-slate-300">
                        Mode Full
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    {qualityTier === "full"
                      ? "Hampiri salah satu dari 4 Halte untuk naik Bus ITERA keliling kampus, dan temukan serta elus 10 Kucing Kampus yang tersembunyi!"
                      : "Aktifkan Mode Full untuk membuka fitur naik Bus ITERA di 4 Halte, 10 Kucing Kampus, lampu jalan malam, dan lalu lintas hidup."}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-orange-300">
                    <Gamepad2 className="h-4 w-4 text-orange-400" />
                    {qualityTier === "full"
                      ? "7 Mini-Game Interaktif"
                      : "5 Mini-Game Inti"}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    Tekan tombol{" "}
                    <strong className="text-white">Mini-Game</strong> di bar
                    atas untuk main Maba Sprint, Nyalakan Energi, Balap Skuter,
                    GeoGuessr, Photo Hunt
                    {qualityTier === "full"
                      ? ", Driver Bus ITERA, dan Kantin RK Rush!"
                      : "."}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-3 py-2 text-[11px] text-[#FDE68A]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>
                  Tips: Kamu bisa membuka panduan ini, ganti waktu, atau atur
                  musik kapan saja lewat tombol{" "}
                  <strong className="text-white">Menu</strong> di pojok kiri
                  atas, serta Pose/Selfie/Skuter/Teleport di tombol{" "}
                  <strong className="text-white">Aksi</strong> kanan atas.
                  {qualityTier === "full" && (
                    <>
                      {" "}
                      Coba cek dekat{" "}
                      <PawPrint className="inline h-3 w-3 text-amber-300" />{" "}
                      Kantin RK &amp;{" "}
                      <Utensils className="inline h-3 w-3 text-orange-300" />{" "}
                      GKU 2!
                    </>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-slate-950/50 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 rounded-full transition-all ${
                slide === 0 ? "w-5 bg-[#F59E0B]" : "w-2 bg-white/25"
              }`}
            />
            <span
              className={`h-2 rounded-full transition-all ${
                slide === 1 ? "w-5 bg-[#F59E0B]" : "w-2 bg-white/25"
              }`}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-3 py-2 text-xs font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Lewati
            </button>

            {slide === 1 && (
              <button
                type="button"
                onClick={() => setSlide(0)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/10"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Kembali
              </button>
            )}

            {slide === 0 ? (
              <button
                type="button"
                onClick={() => setSlide(1)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#0F172A] transition hover:bg-amber-400"
              >
                Lanjut
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400"
              >
                Mulai Jelajah
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
