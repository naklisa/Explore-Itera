"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VISITOR_STORAGE_KEY = "explore_itera_vid";
const HEARTBEAT_INTERVAL_MS = 60_000;

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "")
        : `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `tmp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const pathRef = useRef(pathname || "/");

  useEffect(() => {
    pathRef.current = pathname || "/";
  }, [pathname]);

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api") ||
      pathname.startsWith("/auth")
    ) {
      return;
    }

    const visitorId = getOrCreateVisitorId();

    const sendPing = (heartbeat: boolean) => {
      if (document.visibilityState === "hidden") return;
      const currentPath = pathRef.current;
      if (
        currentPath.startsWith("/admin") ||
        currentPath.startsWith("/api") ||
        currentPath.startsWith("/auth")
      ) {
        return;
      }

      void fetch("/api/analytics/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          path: currentPath,
          heartbeat,
        }),
        keepalive: true,
      }).catch(() => {
        // Abaikan error jaringan agar tidak mengganggu pengunjung
      });
    };

    // Catat kunjungan halaman saat masuk / pindah route
    sendPing(false);

    // Heartbeat ringan tiap 60 detik khusus saat tab aktif (untuk counter "Sedang Online")
    const timerId = window.setInterval(() => {
      sendPing(true);
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        sendPing(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname]);

  return null;
}
