"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, Target } from "lucide-react";

interface ArcheryOverlayProps {
  arrowsLeft: number;
  score: number;
  lastHitText: string | null;
  isArrowFlying: boolean;
  onShoot: (aimOffsetX: number, power: number) => void;
  onExit: () => void;
}

export function ArcheryOverlay({
  arrowsLeft,
  score,
  lastHitText,
  isArrowFlying,
  onShoot,
  onExit,
}: ArcheryOverlayProps) {
  const [aimOffsetX, setAimOffsetX] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const [power, setPower] = useState(0.69);
  const powerRef = useRef(0.69);
  const dirRef = useRef(1);

  // Oscillate power meter smoothly while player holds the shoot button
  useEffect(() => {
    if (!isCharging) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      let next = powerRef.current + dirRef.current * dt * 1.15;
      if (next >= 1.0) {
        next = 1.0;
        dirRef.current = -1;
      } else if (next <= 0.35) {
        next = 0.35;
        dirRef.current = 1;
      }
      powerRef.current = next;
      setPower(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isCharging]);

  const handleStartCharge = () => {
    if (isArrowFlying || arrowsLeft <= 0) return;
    powerRef.current = 0.38;
    dirRef.current = 1;
    setPower(0.38);
    setIsCharging(true);
  };

  const handleRelease = () => {
    if (!isCharging) return;
    setIsCharging(false);
    // Tap singkat (<0.42) diarahkan ke sweet-spot default agar tetap nyaman di HP
    const releasePower = powerRef.current < 0.42 ? 0.69 : powerRef.current;
    onShoot(aimOffsetX, releasePower);
  };

  const powerPct = Math.round(((power - 0.35) / 0.65) * 100);
  const inSweetSpot = power >= 0.62 && power <= 0.76;

  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2.5 z-30 flex justify-center sm:inset-x-4 sm:bottom-4">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-lime-400/45 bg-[#0F172A]/94 p-3 text-white shadow-2xl backdrop-blur-md sm:p-4">
        {/* Top Stats */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-lime-400 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
              <Target className="h-3 w-3" />
              Panah: {arrowsLeft}/5
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FDE68A]">
              Skor: {score}
            </span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-[10px] font-bold text-slate-400 transition hover:text-white"
          >
            Selesai
          </button>
        </div>

        {/* Last Shot Feedback */}
        {lastHitText && (
          <p className="mt-2 rounded-xl bg-white/8 px-3 py-1 text-center text-[11px] font-extrabold text-[#FDE68A]">
            {lastHitText}
          </p>
        )}

        {/* Aim Slider */}
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-300">
            <span>Geser Bidikan Horizontal</span>
            <span className="text-lime-300">
              {aimOffsetX < -1.2
                ? "Target Kiri"
                : aimOffsetX > 1.2
                  ? "Target Kanan"
                  : "Target Tengah"}
            </span>
          </div>
          <input
            type="range"
            min={-5.2}
            max={5.2}
            step={0.1}
            value={aimOffsetX}
            onChange={(e) => setAimOffsetX(Number(e.target.value))}
            aria-label="Geser arah bidikan anak panah"
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-lime-400"
          />
          <div className="mt-0.5 flex justify-between text-[9px] font-semibold text-slate-400">
            <span>Kiri</span>
            <span>Tengah</span>
            <span>Kanan</span>
          </div>
        </div>

        {/* Power Bar */}
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-300">
            <span>Tarikan Busur (Zona Hijau = Bullseye!)</span>
            <span className={inSweetSpot ? "text-emerald-300" : "text-slate-300"}>
              {inSweetSpot ? "PAS!" : `${powerPct}%`}
            </span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            {/* Zona Sweet Spot Bullseye (41%..63%) */}
            <div
              className="absolute inset-y-0 bg-emerald-500/45"
              style={{ left: "41%", width: "22%" }}
            />
            <div
              className={`h-full rounded-full transition-colors ${
                inSweetSpot ? "bg-emerald-400" : "bg-[#F59E0B]"
              }`}
              style={{ width: `${Math.max(4, Math.min(100, powerPct))}%` }}
            />
          </div>
        </div>

        {/* Shoot Button */}
        <button
          type="button"
          disabled={isArrowFlying || arrowsLeft <= 0}
          onPointerDown={handleStartCharge}
          onPointerUp={handleRelease}
          onPointerLeave={handleRelease}
          onPointerCancel={handleRelease}
          className={`mt-3 inline-flex min-h-[44px] w-full select-none touch-none items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition active:scale-[0.98] sm:text-sm ${
            isArrowFlying || arrowsLeft <= 0
              ? "cursor-not-allowed bg-slate-700 text-slate-400"
              : isCharging
                ? "bg-emerald-400 text-[#0F172A] shadow-lg"
                : "bg-[#F59E0B] text-[#0F172A] shadow-md hover:bg-amber-400"
          }`}
        >
          <Crosshair className="h-4 w-4" />
          {isArrowFlying
            ? "Anak Panah Meluncur..."
            : isCharging
              ? "Lepas untuk Memanah!"
              : "Tahan & Lepas untuk Memanah"}
        </button>
      </div>
    </div>
  );
}
