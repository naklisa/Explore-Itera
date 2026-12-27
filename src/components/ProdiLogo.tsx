"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/data/config";

interface ProdiLogoProps {
  name: string;
  logoSrc?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-10 w-10 rounded-xl p-1", px: 36 },
  md: { box: "h-11 w-11 rounded-xl p-1.5", px: 40 },
  lg: { box: "h-12 w-12 rounded-2xl p-1.5", px: 44 },
} as const;

/**
 * Menampilkan logo resmi program studi (jika tersedia di `logoSrc`),
 * dengan fallback otomatis ke Logo Resmi ITERA (Fallback B).
 */
export function ProdiLogo({
  name,
  logoSrc,
  size = "md",
  className = "",
}: ProdiLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const activeSrc =
    logoSrc && failedSrc !== logoSrc ? logoSrc : SITE_CONFIG.logoPath;
  const { box, px } = SIZE_MAP[size];

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-2xs ring-1 ring-slate-200/90 dark:ring-white/15 ${box} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={activeSrc}
        alt={
          activeSrc === SITE_CONFIG.logoPath
            ? `Logo ITERA — Program Studi ${name}`
            : `Logo Program Studi ${name} ITERA`
        }
        width={px}
        height={px}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (logoSrc && activeSrc === logoSrc) {
            setFailedSrc(logoSrc);
          }
        }}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
