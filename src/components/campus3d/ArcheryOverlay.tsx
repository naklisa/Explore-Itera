"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crosshair, Target, X } from "lucide-react";

interface ArcheryOverlayProps {
  arrowsLeft: number;
  score: number;
  lastHitText: string | null;
  isArrowFlying: boolean;
  onScopeChange: (scoping: boolean) => void;
  onAimDelta: (dx: number, dy: number, isTouch: boolean) => void;
  onShootPower: (power: number) => void;
  onExit: () => void;
}

const MIN_POWER = 0.35;
const MAX_POWER = 1.0;
const DRAW_DURATION_SEC = 0.78;
const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ArcheryOverlay({
  arrowsLeft,
  score,
  lastHitText,
  isArrowFlying,
  onScopeChange,
  onAimDelta,
  onShootPower,
  onExit,
}: ArcheryOverlayProps) {
  const [isCharging, setIsCharging] = useState(false);
  const [power, setPower] = useState(MIN_POWER);
  const isChargingRef = useRef(false);
  const powerRef = useRef(MIN_POWER);
  const activePointerRef = useRef<{
    id: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const canShoot = !isArrowFlying && arrowsLeft > 0;

  // Pastikan scope mati saat overlay unmount
  useEffect(() => {
    return () => {
      onScopeChange(false);
    };
  }, [onScopeChange]);

  // Tarikan busur naik halus 0% -> 100% lalu tahan stabil di 100% saat ngeker
  useEffect(() => {
    if (!isCharging) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const next = Math.min(
        MAX_POWER,
        powerRef.current + (dt / DRAW_DURATION_SEC) * (MAX_POWER - MIN_POWER)
      );
      powerRef.current = next;
      setPower(next);
      if (next < MAX_POWER) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isCharging]);

  const startCharge = useCallback(() => {
    if (!canShoot || isChargingRef.current) return;
    isChargingRef.current = true;
    powerRef.current = MIN_POWER;
    setPower(MIN_POWER);
    setIsCharging(true);
    onScopeChange(true);
  }, [canShoot, onScopeChange]);

  const releaseShot = useCallback(() => {
    if (!isChargingRef.current) return;
    isChargingRef.current = false;
    activePointerRef.current = null;
    setIsCharging(false);
    onScopeChange(false);
    onShootPower(powerRef.current);
  }, [onScopeChange, onShootPower]);

  const cancelCharge = useCallback(() => {
    if (!isChargingRef.current) return;
    isChargingRef.current = false;
    activePointerRef.current = null;
    setIsCharging(false);
    onScopeChange(false);
  }, [onScopeChange]);

  // Dukungan Spacebar di desktop: tahan Space untuk ngeker + tarik busur, lepas untuk memanah
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) startCharge();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        releaseShot();
      }
    };
    const handleBlur = () => {
      cancelCharge();
    };
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [startCharge, releaseShot, cancelCharge]);

  const handleBtnPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!canShoot) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture failure on older browsers
    }
    activePointerRef.current = {
      id: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    startCharge();
  };

  const handleBtnPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const ap = activePointerRef.current;
    if (!ap || e.pointerId !== ap.id || !isChargingRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - ap.lastX;
    const dy = e.clientY - ap.lastY;
    ap.lastX = e.clientX;
    ap.lastY = e.clientY;
    if (dx !== 0 || dy !== 0) {
      onAimDelta(dx, dy, e.pointerType === "touch");
    }
  };

  const handleBtnPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const ap = activePointerRef.current;
    if (!ap || e.pointerId !== ap.id) return;
    e.stopPropagation();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    releaseShot();
  };

  const handleBtnPointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    const ap = activePointerRef.current;
    if (!ap || e.pointerId !== ap.id) return;
    e.stopPropagation();
    cancelCharge();
  };

  const chargeNorm = Math.max(
    0,
    Math.min(1, (power - MIN_POWER) / (MAX_POWER - MIN_POWER))
  );
  const powerPct = Math.round(chargeNorm * 100);
  const isFullDraw = isCharging && chargeNorm >= 0.88;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - (isCharging ? chargeNorm : 0));
  const isHitGood =
    lastHitText !== null && !lastHitText.toLowerCase().includes("melenceng");

  return (
    <>
      {/* 1. VIGNETTE SCOPE RINGAN SAAT NGEKER (TIDAK MENGHALANGI TARGET) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
          isCharging ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at center, transparent 42%, rgba(2, 6, 23, 0.52) 100%)",
        }}
      />

      {/* 2. TOP SLIM STATUS PILL (1 BARIS RINGKAS) */}
      <div className="pointer-events-none absolute inset-x-0 top-12 z-20 flex flex-col items-center gap-1.5 px-3 sm:top-3">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-lime-400/45 bg-[#0F172A]/88 px-2.5 py-1 text-white shadow-lg backdrop-blur-md">
          <span className="inline-flex items-center gap-1 rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
            <Target className="h-3 w-3" />
            {arrowsLeft}/5
          </span>
          <span className="text-[11px] font-extrabold text-[#FDE68A]">
            Skor: {score}
          </span>
          <span className="h-3.5 w-px bg-white/15" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onScopeChange(false);
              onExit();
            }}
            className="inline-flex items-center gap-0.5 pr-1 text-[10px] font-bold text-slate-300 transition hover:text-white"
          >
            <X className="h-3 w-3" />
            Selesai
          </button>
        </div>

        {/* Feedback tembakan sebelumnya (ringkas, tidak menutupi tengah layar) */}
        {lastHitText && (
          <p
            className={`rounded-full border px-3 py-0.5 text-[10px] font-extrabold shadow-md backdrop-blur-md sm:text-[11px] ${
              isHitGood
                ? "border-emerald-400/50 bg-[#0F172A]/88 text-emerald-300"
                : "border-amber-400/45 bg-[#0F172A]/88 text-[#FDE68A]"
            }`}
          >
            {lastHitText}
          </p>
        )}
      </div>

      {/* 3. CROSSHAIR SCOPE + CINCIN TARIKAN BUSUR DI TENGAH LAYAR */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center"
      >
        <div
          className={`relative flex items-center justify-center transition-transform duration-150 ${
            isFullDraw
              ? "scale-90"
              : isCharging
                ? "scale-95"
                : "scale-100"
          }`}
        >
          <svg
            width="88"
            height="88"
            viewBox="0 0 88 88"
            className="drop-shadow-[0_1px_4px_rgba(2,6,23,0.9)]"
          >
            {/* Lingkar luar halus */}
            <circle
              cx="44"
              cy="44"
              r={RING_RADIUS}
              fill="none"
              stroke={
                isCharging
                  ? "rgba(255, 255, 255, 0.25)"
                  : "rgba(255, 255, 255, 0.4)"
              }
              strokeWidth={isCharging ? "2.5" : "1.4"}
              strokeDasharray={isCharging ? undefined : "4 4"}
            />

            {/* Progress tarikan busur mengelilingi crosshair */}
            {isCharging && (
              <circle
                cx="44"
                cy="44"
                r={RING_RADIUS}
                fill="none"
                stroke={isFullDraw ? "#4ADE80" : "#F59E0B"}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 44 44)"
              />
            )}

            {/* Garis silang bidikan (4 sisi, tengah terbuka supaya bullseye terlihat jelas) */}
            <line
              x1="44"
              y1="14"
              x2="44"
              y2="34"
              stroke={isFullDraw ? "#4ADE80" : "#FFFFFF"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="44"
              y1="54"
              x2="44"
              y2="74"
              stroke={isFullDraw ? "#4ADE80" : "#FFFFFF"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="14"
              y1="44"
              x2="34"
              y2="44"
              stroke={isFullDraw ? "#4ADE80" : "#FFFFFF"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="54"
              y1="44"
              x2="74"
              y2="44"
              stroke={isFullDraw ? "#4ADE80" : "#FFFFFF"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Titik tengah presisi */}
            <circle
              cx="44"
              cy="44"
              r={isFullDraw ? "2.6" : "2.1"}
              fill={isFullDraw ? "#4ADE80" : "#FACC15"}
            />
          </svg>

          {/* Indikator singkat tepat di bawah crosshair saat sedang tarik busur */}
          {isCharging && (
            <span
              className={`absolute -bottom-5 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wide shadow ${
                isFullDraw
                  ? "bg-emerald-400 text-[#0F172A]"
                  : "bg-[#0F172A]/85 text-[#FDE68A]"
              }`}
            >
              {isFullDraw ? "TARIKAN PENUH" : `TARIK ${powerPct}%`}
            </span>
          )}
        </div>
      </div>

      {/* 4. PETUNJUK RINGKAS POJOK KIRI BAWAH */}
      <div className="pointer-events-none absolute bottom-4 left-3 z-20 max-w-[64%] sm:bottom-6 sm:left-5">
        <div className="rounded-xl border border-white/15 bg-[#0F172A]/75 px-2.5 py-1.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:px-3 sm:text-[11px]">
          <span className="sm:hidden">
            Geser layar untuk bidik • Tahan &amp; geser tombol kanan untuk ngeker
          </span>
          <span className="hidden sm:inline">
            <strong className="text-white">Geser Mouse</strong> Bidik •{" "}
            <strong className="text-[#FDE68A]">Tahan Space / Tombol Kanan</strong>{" "}
            Ngeker &amp; Tarik Busur, lalu Lepas
          </span>
        </div>
      </div>

      {/* 5. SATU TOMBOL BULAT POJOK KANAN BAWAH (TAHAN NGEKER + GESER + LEPAS) */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-30 sm:bottom-6 sm:right-6">
        <button
          type="button"
          disabled={!canShoot}
          onPointerDown={handleBtnPointerDown}
          onPointerMove={handleBtnPointerMove}
          onPointerUp={handleBtnPointerUp}
          onPointerCancel={handleBtnPointerCancel}
          aria-label="Tahan untuk ngeker dan tarik busur, lepas untuk memanah"
          className={`pointer-events-auto flex h-20 w-20 select-none touch-none flex-col items-center justify-center rounded-full border-2 font-display shadow-2xl transition active:scale-95 sm:h-22 sm:w-22 ${
            !canShoot
              ? "cursor-not-allowed border-slate-600 bg-slate-800/85 text-slate-400"
              : isFullDraw
                ? "scale-95 border-emerald-200 bg-emerald-400 text-[#0F172A] shadow-[0_0_28px_rgba(74,222,128,0.65)]"
                : isCharging
                  ? "scale-95 border-amber-200 bg-[#F59E0B] text-[#0F172A] shadow-[0_0_24px_rgba(245,158,11,0.55)]"
                  : "border-[#FDE68A]/85 bg-[#0F172A]/88 text-[#FDE68A] backdrop-blur-md hover:bg-[#F59E0B] hover:text-[#0F172A]"
          }`}
        >
          <Crosshair className="h-5 w-5 sm:h-6 sm:w-6" />
          <span className="mt-0.5 text-[10px] font-extrabold leading-tight">
            {isArrowFlying
              ? "MELUNCUR"
              : isFullDraw
                ? "LEPAS!"
                : isCharging
                  ? `${powerPct}%`
                  : "NGEKER"}
          </span>
          {!isCharging && !isArrowFlying && (
            <span className="text-[8px] font-bold uppercase opacity-80">
              Tahan
            </span>
          )}
        </button>
      </div>
    </>
  );
}
