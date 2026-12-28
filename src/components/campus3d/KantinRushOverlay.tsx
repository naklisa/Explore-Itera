"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Coffee,
  Flame,
  Timer,
  Utensils,
  XCircle,
} from "lucide-react";

interface KantinRushOverlayProps {
  onComplete: (score: number, servedCount: number) => void;
  onServeRight: () => void;
  onServeWrong: () => void;
  onExit: () => void;
}

const FOOD_MENU = [
  { id: "nasgor", label: "Nasi Goreng" },
  { id: "geprek", label: "Ayam Geprek" },
  { id: "mie", label: "Mie Ayam" },
  { id: "soto", label: "Soto Ayam" },
] as const;

const DRINK_MENU = [
  { id: "esteh", label: "Es Teh Manis" },
  { id: "jeruk", label: "Jus Jeruk" },
  { id: "kopi", label: "Es Kopi" },
  { id: "mineral", label: "Air Mineral" },
] as const;

const CUSTOMERS = [
  "Maba TPB",
  "Anak Labtek",
  "Panitia UKM",
  "Pejuang Praktikum",
  "Anak Himpunan",
  "Tim Riset OAIL",
];

interface KantinOrder {
  customer: string;
  foodId: (typeof FOOD_MENU)[number]["id"];
  foodLabel: string;
  drinkId: (typeof DRINK_MENU)[number]["id"];
  drinkLabel: string;
}

function generateOrder(): KantinOrder {
  const food = FOOD_MENU[Math.floor(Math.random() * FOOD_MENU.length)];
  const drink = DRINK_MENU[Math.floor(Math.random() * DRINK_MENU.length)];
  const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
  return {
    customer,
    foodId: food.id,
    foodLabel: food.label,
    drinkId: drink.id,
    drinkLabel: drink.label,
  };
}

export function KantinRushOverlay({
  onComplete,
  onServeRight,
  onServeWrong,
  onExit,
}: KantinRushOverlayProps) {
  const [remainingSec, setRemainingSec] = useState(45);
  const [score, setScore] = useState(0);
  const [served, setServed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [order, setOrder] = useState<KantinOrder>(() => generateOrder());
  const [pickedFood, setPickedFood] = useState<string | null>(null);
  const [pickedDrink, setPickedDrink] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"ok" | "wrong" | null>(null);

  const scoreRef = useRef(0);
  const servedRef = useRef(0);
  const finishedRef = useRef(false);

  // Countdown 45 detik
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!finishedRef.current) {
            finishedRef.current = true;
            window.setTimeout(() => {
              onComplete(scoreRef.current, servedRef.current);
            }, 60);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [onComplete]);

  // Evaluasi otomatis begitu 1 makanan + 1 minuman terpilih
  const evaluateSelection = (foodId: string | null, drinkId: string | null) => {
    if (!foodId || !drinkId || finishedRef.current) return;

    if (foodId === order.foodId && drinkId === order.drinkId) {
      const nextStreak = streak + 1;
      const gained = 100 + Math.min(nextStreak, 5) * 25;
      scoreRef.current += gained;
      servedRef.current += 1;
      setScore(scoreRef.current);
      setServed(servedRef.current);
      setStreak(nextStreak);
      setFeedback("ok");
      onServeRight();

      window.setTimeout(() => {
        setPickedFood(null);
        setPickedDrink(null);
        setFeedback(null);
        setOrder(generateOrder());
      }, 240);
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 20);
      setScore(scoreRef.current);
      setStreak(0);
      setFeedback("wrong");
      onServeWrong();

      window.setTimeout(() => {
        setPickedFood(null);
        setPickedDrink(null);
        setFeedback(null);
      }, 320);
    }
  };

  const handlePickFood = (foodId: string) => {
    setPickedFood(foodId);
    evaluateSelection(foodId, pickedDrink);
  };

  const handlePickDrink = (drinkId: string) => {
    setPickedDrink(drinkId);
    evaluateSelection(pickedFood, drinkId);
  };

  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2.5 z-30 flex justify-center sm:inset-x-4 sm:bottom-4">
      <div
        className={`pointer-events-auto w-full max-w-lg rounded-2xl border p-3 text-white shadow-2xl backdrop-blur-md transition sm:p-4 ${
          feedback === "ok"
            ? "border-emerald-400 bg-emerald-950/92"
            : feedback === "wrong"
              ? "border-rose-400 bg-rose-950/92"
              : "border-[#F59E0B]/45 bg-[#0F172A]/94"
        }`}
      >
        {/* Top Stats Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
              <Timer className="h-3 w-3" />
              {remainingSec}d
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FDE68A]">
              Skor: {score}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
              Terlayani: {served}
            </span>
            {streak >= 2 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/25 px-2 py-0.5 text-[10px] font-extrabold text-orange-300 ring-1 ring-orange-400/50">
                <Flame className="h-3 w-3" />
                Streak x{streak}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-[10px] font-bold text-slate-400 transition hover:text-white"
          >
            Selesai
          </button>
        </div>

        {/* Active Order Box */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/8 px-3 py-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              Pesanan {order.customer}:
            </p>
            <p className="mt-0.5 font-display text-xs font-extrabold text-white sm:text-sm">
              {order.foodLabel}{" "}
              <span className="text-[#F59E0B]">+</span> {order.drinkLabel}
            </p>
          </div>
          {feedback === "ok" && (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          )}
          {feedback === "wrong" && (
            <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
          )}
        </div>

        {/* Quick Tap Menu Rows */}
        <div className="mt-2.5 space-y-2">
          <div>
            <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-slate-300">
              <Utensils className="h-3 w-3 text-[#F59E0B]" />
              Pilih Makanan:
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {FOOD_MENU.map((item) => {
                const active = pickedFood === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickFood(item.id)}
                    className={`rounded-xl border px-1.5 py-2 text-[10px] font-extrabold transition active:scale-95 sm:text-[11px] ${
                      active
                        ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                        : "border-white/15 bg-white/8 text-white hover:border-[#F59E0B]/60 hover:bg-white/15"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-slate-300">
              <Coffee className="h-3 w-3 text-sky-400" />
              Pilih Minuman:
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {DRINK_MENU.map((item) => {
                const active = pickedDrink === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickDrink(item.id)}
                    className={`rounded-xl border px-1.5 py-2 text-[10px] font-extrabold transition active:scale-95 sm:text-[11px] ${
                      active
                        ? "border-sky-400 bg-sky-400 text-[#0F172A]"
                        : "border-white/15 bg-white/8 text-white hover:border-sky-400/60 hover:bg-white/15"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
