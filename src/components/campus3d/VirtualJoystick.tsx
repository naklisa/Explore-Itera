"use client";

import { useRef, useState } from "react";

interface VirtualJoystickProps {
  /** Callback vector normalisasi: x (-1 kiri .. +1 kanan), y (-1 atas/maju .. +1 bawah/mundur) */
  onChange: (x: number, y: number) => void;
  size?: number;
}

/**
 * Analog Virtual Joystick 360 derajat khusus perangkat layar sentuh (mobile/tablet).
 * Menggunakan pointerId tracking agar tetap mulus dipakai bersamaan dengan
 * gestur geser kamera maupun tombol Lompat di tangan kanan.
 */
export function VirtualJoystick({
  onChange,
  size = 112,
}: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isPressed, setIsPressed] = useState(false);

  const maxRadius = size * 0.34;

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobPos({ x: dx, y: dy });

    const nx = dx / maxRadius;
    const ny = dy / maxRadius;
    const mag = Math.hypot(nx, ny);
    if (mag < 0.08) {
      onChange(0, 0);
    } else {
      onChange(nx, ny);
    }
  };

  const resetStick = () => {
    activePointerIdRef.current = null;
    setIsPressed(false);
    setKnobPos({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Analog kontrol arah 360 derajat"
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (activePointerIdRef.current !== null) return;
        activePointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsPressed(true);
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerId !== activePointerIdRef.current) return;
        e.stopPropagation();
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId !== activePointerIdRef.current) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId !== activePointerIdRef.current) return;
        e.stopPropagation();
        resetStick();
      }}
      className={`relative flex items-center justify-center rounded-full border-2 backdrop-blur-md transition-colors select-none touch-none ${
        isPressed
          ? "border-[#F59E0B] bg-[#0F172A]/80 shadow-lg shadow-amber-500/20"
          : "border-white/25 bg-[#0F172A]/60"
      }`}
    >
      {/* Ring Panduan Dalam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/15"
      />
      {/* Titik Arah Subtle (4 Sisi) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 h-1.5 w-1.5 rounded-full bg-white/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 h-1.5 w-1.5 rounded-full bg-white/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2 h-1.5 w-1.5 rounded-full bg-white/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 h-1.5 w-1.5 rounded-full bg-white/30"
      />

      {/* Knob Analog */}
      <div
        style={{
          transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
        }}
        className={`pointer-events-none h-11 w-11 rounded-full border-2 shadow-lg transition-shadow ${
          isPressed
            ? "border-[#FDE68A] bg-[#F59E0B] shadow-amber-500/40"
            : "border-[#F59E0B]/80 bg-[#F59E0B]/85"
        }`}
      />
    </div>
  );
}
