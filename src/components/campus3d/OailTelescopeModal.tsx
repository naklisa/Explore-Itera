"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Crosshair,
  Sparkles,
  Telescope,
  X,
} from "lucide-react";

interface OailTelescopeModalProps {
  onClose: () => void;
  onLockTarget?: () => void;
}

interface CelestialObject {
  id: string;
  name: string;
  catalog: string;
  /** Posisi di peta langit virtual (x: -380..380, y: -220..220) */
  x: number;
  y: number;
  kind: "moon" | "saturn" | "orion" | "andromeda" | "meteor";
  fact: string;
}

const CELESTIAL_OBJECTS: CelestialObject[] = [
  {
    id: "moon",
    name: "Bulan Purnama",
    catalog: "Luna • 384.400 km",
    x: -170,
    y: -75,
    kind: "moon",
    fact: "Tim OAIL ITERA rutin mengadakan pengamatan fase Bulan, gerhana, dan rukyatul hilal untuk masyarakat Lampung.",
  },
  {
    id: "saturn",
    name: "Planet Saturnus",
    catalog: "Sistem Tata Surya • 1,4 Miliar km",
    x: 185,
    y: -95,
    kind: "saturn",
    fact: "Lewat teleskop reflektor OAIL, struktur cincin es Saturnus dapat diamati langsung saat malam cerah di ITERA.",
  },
  {
    id: "orion",
    name: "Rasi Bintang Orion",
    catalog: "Sabuk Orion & Betelgeuse",
    x: -45,
    y: 120,
    kind: "orion",
    fact: "Rasi bintang paling ikonik di langit ekuator Indonesia dan menjadi objek latihan utama mahasiswa Prodi SAP ITERA.",
  },
  {
    id: "andromeda",
    name: "Galaksi Andromeda (M31)",
    catalog: "Messier 31 • 2,5 Juta Tahun Cahaya",
    x: 210,
    y: 115,
    kind: "andromeda",
    fact: "Galaksi spiral raksasa tetangga Bima Sakti — menjadi inspirasi riset astrofisika dan kosmologi di OAIL ITERA.",
  },
  {
    id: "meteor",
    name: "Bintang Jatuh (Meteor)",
    catalog: "Hujan Meteor Atmosfer Atas",
    x: -220,
    y: 130,
    kind: "meteor",
    fact: "ITERA adalah satu-satunya PTN di Sumatera yang membuka Program Studi Sains Atmosfer dan Keplanetan (SAP).",
  },
];

// Bintang latar deterministik (tanpa random re-render)
const BG_STARS = Array.from({ length: 165 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.5) * 43758.5453;
  const s3 = Math.sin(i * 39.425 + 4.1) * 43758.5453;
  const rx = s1 - Math.floor(s1);
  const ry = s2 - Math.floor(s2);
  const rb = s3 - Math.floor(s3);
  return {
    x: (rx - 0.5) * 900,
    y: (ry - 0.5) * 620,
    r: 0.65 + rb * 1.45,
    phase: rb * Math.PI * 2,
    tint: i % 9 === 0 ? "#FDE68A" : i % 7 === 0 ? "#BAE6FD" : "#FFFFFF",
  };
});

export function OailTelescopeModal({
  onClose,
  onLockTarget,
}: OailTelescopeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const panRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{ id: number; lastX: number; lastY: number } | null>(
    null
  );

  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [aimedTarget, setAimedTarget] = useState<CelestialObject | null>(null);
  const [activeInfo, setActiveInfo] = useState<CelestialObject | null>(null);

  // Render langit malam 60 FPS di dalam lensa teleskop
  useEffect(() => {
    let rafId = 0;

    const draw = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const cx = w / 2;
          const cy = h / 2;
          const t = nowMs * 0.001;
          const px = panRef.current.x;
          const py = panRef.current.y;

          // Deep night sky radial backdrop
          const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.55);
          bgGrad.addColorStop(0, "#0B1530");
          bgGrad.addColorStop(0.65, "#060B1A");
          bgGrad.addColorStop(1, "#020617");
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Faint Milky Way band
          ctx.save();
          ctx.translate(cx - px * 0.4, cy - py * 0.4);
          ctx.rotate(-0.45);
          const mwGrad = ctx.createLinearGradient(0, -80, 0, 80);
          mwGrad.addColorStop(0, "rgba(99,102,241,0)");
          mwGrad.addColorStop(0.5, "rgba(129,140,248,0.08)");
          mwGrad.addColorStop(1, "rgba(99,102,241,0)");
          ctx.fillStyle = mwGrad;
          ctx.fillRect(-420, -80, 840, 160);
          ctx.restore();

          // Twinkling stars
          for (let i = 0; i < BG_STARS.length; i++) {
            const st = BG_STARS[i];
            const sx = cx + st.x - px;
            const sy = cy + st.y - py;
            if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
            const alpha = 0.45 + 0.55 * Math.sin(t * 2.1 + st.phase);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = st.tint;
            ctx.beginPath();
            ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          // Draw 5 Celestial Objects
          let nearestAimed: CelestialObject | null = null;
          let nearestUndiscovered: CelestialObject | null = null;
          let minUndiscoveredDist = Infinity;

          for (const obj of CELESTIAL_OBJECTS) {
            const ox = cx + obj.x - px;
            const oy = cy + obj.y - py;
            const distFromCenter = Math.hypot(ox - cx, oy - cy);
            const isFound = discoveredIds.includes(obj.id);

            if (distFromCenter < 38) {
              nearestAimed = obj;
            }
            if (!isFound && distFromCenter < minUndiscoveredDist) {
              minUndiscoveredDist = distFromCenter;
              nearestUndiscovered = obj;
            }

            if (ox > -60 && ox < w + 60 && oy > -60 && oy < h + 60) {
              ctx.save();
              ctx.translate(ox, oy);

              if (obj.kind === "moon") {
                const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 34);
                glow.addColorStop(0, "rgba(254,243,199,0.45)");
                glow.addColorStop(1, "rgba(254,243,199,0)");
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(0, 0, 34, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#FEF3C7";
                ctx.beginPath();
                ctx.arc(0, 0, 18, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "rgba(148,163,184,0.35)";
                ctx.beginPath();
                ctx.arc(-6, -4, 4.2, 0, Math.PI * 2);
                ctx.arc(5, 5, 3.2, 0, Math.PI * 2);
                ctx.arc(4, -7, 2.2, 0, Math.PI * 2);
                ctx.fill();
              } else if (obj.kind === "saturn") {
                ctx.rotate(-0.32);
                ctx.strokeStyle = "rgba(253,230,138,0.85)";
                ctx.lineWidth = 3.2;
                ctx.beginPath();
                ctx.ellipse(0, 0, 26, 7.5, 0, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = "#F59E0B";
                ctx.beginPath();
                ctx.arc(0, 0, 12, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = "#FDE68A";
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.ellipse(0, 0, 26, 7.5, 0, 0, Math.PI);
                ctx.stroke();
              } else if (obj.kind === "orion") {
                const pts: [number, number][] = [
                  [-16, -22],
                  [14, -18],
                  [-8, 0],
                  [0, 0],
                  [8, 0],
                  [-14, 22],
                  [16, 20],
                ];
                ctx.strokeStyle = "rgba(147,197,253,0.45)";
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(pts[0][0], pts[0][1]);
                ctx.lineTo(pts[2][0], pts[2][1]);
                ctx.lineTo(pts[4][0], pts[4][1]);
                ctx.lineTo(pts[1][0], pts[1][1]);
                ctx.moveTo(pts[2][0], pts[2][1]);
                ctx.lineTo(pts[5][0], pts[5][1]);
                ctx.moveTo(pts[4][0], pts[4][1]);
                ctx.lineTo(pts[6][0], pts[6][1]);
                ctx.stroke();

                pts.forEach(([sx, sy], idx) => {
                  ctx.fillStyle = idx === 0 ? "#FDBA74" : "#E0F2FE";
                  ctx.beginPath();
                  ctx.arc(sx, sy, idx === 0 || idx === 6 ? 3.3 : 2.3, 0, Math.PI * 2);
                  ctx.fill();
                });
              } else if (obj.kind === "andromeda") {
                ctx.rotate(-0.48);
                const gGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
                gGrad.addColorStop(0, "rgba(255,255,255,0.95)");
                gGrad.addColorStop(0.35, "rgba(196,181,253,0.65)");
                gGrad.addColorStop(1, "rgba(139,92,246,0)");
                ctx.fillStyle = gGrad;
                ctx.scale(1.6, 0.62);
                ctx.beginPath();
                ctx.arc(0, 0, 26, 0, Math.PI * 2);
                ctx.fill();
              } else if (obj.kind === "meteor") {
                const pulse = (t * 0.7) % 1;
                const trailGrad = ctx.createLinearGradient(-22, -16, 18, 14);
                trailGrad.addColorStop(0, "rgba(56,189,248,0)");
                trailGrad.addColorStop(0.7, "rgba(186,230,253,0.75)");
                trailGrad.addColorStop(1, "#FFFFFF");
                ctx.strokeStyle = trailGrad;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(-22 + pulse * 4, -16 + pulse * 3);
                ctx.lineTo(16, 12);
                ctx.stroke();

                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.arc(16, 12, 3.2, 0, Math.PI * 2);
                ctx.fill();
              }

              // Ring indikator bila sudah ditemukan
              if (isFound) {
                ctx.strokeStyle = "rgba(16,185,129,0.75)";
                ctx.lineWidth = 1.4;
                ctx.setLineDash([4, 3]);
                ctx.beginPath();
                ctx.arc(0, 0, 28, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
              }

              ctx.restore();
            }
          }

          // Edge radar arrow menuju objek langit terdekat yang belum ditemukan
          if (nearestUndiscovered && minUndiscoveredDist > 42) {
            const angle = Math.atan2(
              cy + nearestUndiscovered.y - py - cy,
              cx + nearestUndiscovered.x - px - cx
            );
            const r = Math.min(cx, cy) - 18;
            const ax = cx + Math.cos(angle) * r;
            const ay = cy + Math.sin(angle) * r;

            ctx.save();
            ctx.translate(ax, ay);
            ctx.rotate(angle);
            ctx.fillStyle = "#F59E0B";
            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.lineTo(-5, -5);
            ctx.lineTo(-5, 5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Reticle / Crosshair Lensa Teleskop
          const locked = nearestAimed !== null;
          ctx.strokeStyle = locked
            ? "rgba(52,211,153,0.9)"
            : "rgba(253,230,138,0.45)";
          ctx.lineWidth = locked ? 2 : 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, locked ? 34 : 30, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(cx - 46, cy);
          ctx.lineTo(cx - 12, cy);
          ctx.moveTo(cx + 12, cy);
          ctx.lineTo(cx + 46, cy);
          ctx.moveTo(cx, cy - 46);
          ctx.lineTo(cx, cy - 12);
          ctx.moveTo(cx, cy + 12);
          ctx.lineTo(cx, cy + 46);
          ctx.stroke();

          setAimedTarget((prev) =>
            prev?.id === nearestAimed?.id ? prev : nearestAimed
          );
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [discoveredIds]);

  const handleLock = () => {
    if (!aimedTarget) return;
    setActiveInfo(aimedTarget);
    if (!discoveredIds.includes(aimedTarget.id)) {
      setDiscoveredIds((prev) => [...prev, aimedTarget.id]);
    }
    onLockTarget?.();
  };

  const handleFocusObject = (obj: CelestialObject) => {
    panRef.current = { x: obj.x, y: obj.y };
    setActiveInfo(obj);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-2.5 backdrop-blur-md sm:p-4">
      <div className="flex max-h-[95%] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-purple-400/35 bg-[#0B1222] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Telescope className="h-4 w-4 text-purple-400" />
            <div>
              <p className="font-display text-xs font-extrabold sm:text-sm">
                Teleskop Observatorium OAIL ITERA
              </p>
              <p className="text-[10px] text-slate-400">
                Geser lensa mengikuti panah emas • Ditemukan{" "}
                <strong className="text-[#FDE68A]">
                  {discoveredIds.length}/{CELESTIAL_OBJECTS.length}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white"
            aria-label="Tutup teleskop"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body (Responsive side-by-side in landscape / desktop) */}
        <div className="grid gap-3 overflow-y-auto p-3 sm:grid-cols-[260px_1fr] sm:items-center sm:p-4">
          {/* Circular Eyepiece */}
          <div className="flex flex-col items-center">
            <div className="relative h-[220px] w-[220px] overflow-hidden rounded-full border-4 border-[#D4AF37]/70 bg-black shadow-[0_0_30px_rgba(168,85,247,0.28)] sm:h-[248px] sm:w-[248px]">
              <canvas
                ref={canvasRef}
                width={260}
                height={260}
                className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    id: e.pointerId,
                    lastX: e.clientX,
                    lastY: e.clientY,
                  };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current || dragRef.current.id !== e.pointerId) {
                    return;
                  }
                  const dx = e.clientX - dragRef.current.lastX;
                  const dy = e.clientY - dragRef.current.lastY;
                  dragRef.current.lastX = e.clientX;
                  dragRef.current.lastY = e.clientY;
                  panRef.current.x = Math.max(
                    -275,
                    Math.min(275, panRef.current.x - dx * 1.15)
                  );
                  panRef.current.y = Math.max(
                    -185,
                    Math.min(185, panRef.current.y - dy * 1.15)
                  );
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
              />
              {aimedTarget && (
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A] shadow">
                  Terdeteksi: {aimedTarget.name}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!aimedTarget}
              onClick={handleLock}
              className={`mt-2.5 inline-flex w-full max-w-[230px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                aimedTarget
                  ? "bg-[#F59E0B] text-[#0F172A] shadow-md hover:bg-amber-400"
                  : "cursor-not-allowed border border-white/15 bg-white/5 text-slate-400"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              {aimedTarget
                ? `Kunci & Amati ${aimedTarget.name}`
                : "Arahkan Bidikan ke Objek Langit"}
            </button>
          </div>

          {/* Info & Log */}
          <div className="flex flex-col gap-2.5">
            {activeInfo ? (
              <div className="rounded-xl border border-purple-400/35 bg-purple-950/35 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-300">
                  {activeInfo.catalog}
                </p>
                <h4 className="mt-0.5 font-display text-sm font-extrabold text-white">
                  {activeInfo.name}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {activeInfo.fact}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-xs font-extrabold text-[#FDE68A]">
                  Cara Meneropong Langit Lampung:
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Seret lingkaran lensa ke arah{" "}
                  <strong className="text-[#F59E0B]">segitiga emas</strong> di
                  tepi teleskop. Saat bidikan berubah hijau di tengah objek,
                  tekan <strong className="text-white">Kunci &amp; Amati</strong>!
                </p>
              </div>
            )}

            {/* Daftar 5 Target */}
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Log Pengamatan Langit ({discoveredIds.length}/5)
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {CELESTIAL_OBJECTS.map((obj) => {
                  const found = discoveredIds.includes(obj.id);
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      disabled={!found}
                      onClick={() => handleFocusObject(obj)}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                        found
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                          : "cursor-default border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      <span className="truncate">
                        {found ? obj.name : "Objek Belum Teridentifikasi"}
                      </span>
                      {found && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {discoveredIds.length === CELESTIAL_OBJECTS.length && (
              <div className="flex items-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-2 text-[11px] font-bold text-[#FDE68A]">
                <Sparkles className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                Semua 5 objek langit berhasil diamati! Cocok banget masuk Prodi
                Sains Atmosfer &amp; Keplanetan (SAP) ITERA.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
