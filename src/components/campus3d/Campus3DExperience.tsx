"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Check,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Gamepad2,
  HelpCircle,
  MapPin,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Share2,
  Sun,
  Sunset,
  Timer,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import {
  CAMPUS_ZONES,
  ENERGY_NODES,
  MABA_SPRINT_CHECKPOINTS,
  MINI_GAMES,
  OVERVIEW_CAMERA,
  PHOTO_HUNT_MISSIONS,
  SCOOTER_RINGS,
  getZoneById,
  type CampusZone,
  type GameMode,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";
import {
  CampusScene,
  type CameraFlyTarget,
  type CampusSceneHandle,
  type ControlInputState,
} from "./CampusScene";

interface Campus3DExperienceProps {
  initialTimeOfDay: TimeOfDay;
  initialGameMode?: GameMode;
  onClose: () => void;
}

interface GeoRound {
  target: CampusZone;
  options: CampusZone[];
}

interface CapturedPhoto {
  missionId: string;
  title: string;
  dataUrl: string;
}

function buildGeoRounds(): GeoRound[] {
  const shuffled = [...CAMPUS_ZONES].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 5);
  return picked.map((target) => {
    const distractors = CAMPUS_ZONES.filter((z) => z.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
    return { target, options };
  });
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function Campus3DExperience({
  initialTimeOfDay,
  initialGameMode = "explore",
  onClose,
}: Campus3DExperienceProps) {
  const sceneRef = useRef<CampusSceneHandle | null>(null);

  // Core UI & 3D states
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTimeOfDay);
  const [gameMode, setGameMode] = useState<GameMode>(initialGameMode);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGamePicker, setShowGamePicker] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId | null>(null);
  const [flyTarget, setFlyTarget] = useState<CameraFlyTarget | null>(null);
  const flyNonceRef = useRef(1);

  // Shared game runtime states
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isGameComplete, setIsGameComplete] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Game 1: Maba Sprint
  const [sprintIndex, setSprintIndex] = useState(0);
  const [isBoosted, setIsBoosted] = useState(false);

  // Game 2: Energy Night
  const [energizedZones, setEnergizedZones] = useState<ZoneId[]>([]);

  // Game 3: Scooter Race
  const [scooterRingIndex, setScooterRingIndex] = useState(0);

  // Game 4: GeoGuessr
  const [geoRounds, setGeoRounds] = useState<GeoRound[]>([]);
  const [geoRoundIdx, setGeoRoundIdx] = useState(0);
  const [geoSelectedId, setGeoSelectedId] = useState<ZoneId | null>(null);
  const [geoCorrectCount, setGeoCorrectCount] = useState(0);
  const [geoShowHint, setGeoShowHint] = useState(false);

  // Game 5: Photo Hunt
  const [photoMissionIdx, setPhotoMissionIdx] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [showPhotoAlbum, setShowPhotoAlbum] = useState(false);

  // Shared 60 FPS input ref (keyboard + mobile touch D-pad)
  const inputRef = useRef<ControlInputState>({
    moveX: 0,
    moveZ: 0,
    jumpQueued: false,
  });
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const touchDirRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });

  const isPlayableMode =
    gameMode === "maba-sprint" ||
    gameMode === "energy-night" ||
    gameMode === "scooter-race";

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const triggerFlyTo = useCallback(
    (position: [number, number, number], target: [number, number, number]) => {
      flyNonceRef.current += 1;
      setFlyTarget({ position, target, nonce: flyNonceRef.current });
    },
    []
  );

  // Lock body scroll when fullscreen overlay is open
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isFullscreen]);

  // Sync keyboard + touch inputs into inputRef
  const syncInputVector = useCallback(() => {
    const keys = pressedKeysRef.current;
    let kx = 0;
    let kz = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) kx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) kx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) kz -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) kz += 1;

    inputRef.current.moveX = kx !== 0 ? kx : touchDirRef.current.x;
    inputRef.current.moveZ = kz !== 0 ? kz : touchDirRef.current.z;
  }, []);

  useEffect(() => {
    if (!isPlayableMode) {
      pressedKeysRef.current.clear();
      touchDirRef.current = { x: 0, z: 0 };
      inputRef.current = { moveX: 0, moveZ: 0, jumpQueued: false };
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Space",
        ].includes(e.code)
      ) {
        e.preventDefault();
      }
      if (e.code === "Space") {
        inputRef.current.jumpQueued = true;
        return;
      }
      pressedKeysRef.current.add(e.code);
      syncInputVector();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code);
      syncInputVector();
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
      touchDirRef.current = { x: 0, z: 0 };
      syncInputVector();
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isPlayableMode, syncInputVector]);

  // Live stopwatch for timed modes
  useEffect(() => {
    const isTimed =
      gameMode === "maba-sprint" ||
      gameMode === "energy-night" ||
      gameMode === "scooter-race";
    if (!isTimed || isGameComplete) return;

    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      setElapsedSec((performance.now() - startedAt) / 1000);
    }, 100);
    return () => window.clearInterval(interval);
  }, [gameMode, isGameComplete]);

  // Start / Switch any mode cleanly
  const startMode = useCallback(
    (nextMode: GameMode) => {
      setShowGamePicker(false);
      setIsGameComplete(false);
      setElapsedSec(0);
      setFinalScore(0);
      setToastMsg(null);
      setShareFeedback(null);
      setSelectedZoneId(null);
      setIsBoosted(false);
      setPhotoError(null);
      setShowPhotoAlbum(false);

      if (nextMode === "explore") {
        setGameMode("explore");
        triggerFlyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
        return;
      }

      if (nextMode === "maba-sprint") {
        setSprintIndex(0);
        setTimeOfDay("day");
        setGameMode("maba-sprint");
        showToast("Misi dimulai! Ambil KTM & jas lab di Asrama TB 1!");
        return;
      }

      if (nextMode === "energy-night") {
        setEnergizedZones([]);
        setTimeOfDay("night");
        setGameMode("energy-night");
        showToast("Kampus blackout! Aktifkan 5 titik energi ITERA!");
        return;
      }

      if (nextMode === "scooter-race") {
        setScooterRingIndex(0);
        setTimeOfDay("sunset");
        setGameMode("scooter-race");
        showToast("Skuter siap! Lewati 8 cincin emas secepat mungkin!");
        return;
      }

      if (nextMode === "geoguessr") {
        const rounds = buildGeoRounds();
        setGeoRounds(rounds);
        setGeoRoundIdx(0);
        setGeoSelectedId(null);
        setGeoCorrectCount(0);
        setGeoShowHint(false);
        setTimeOfDay("day");
        setGameMode("geoguessr");
        if (rounds[0]) {
          triggerFlyTo(rounds[0].target.cameraPos, rounds[0].target.cameraTarget);
        }
        return;
      }

      if (nextMode === "photo-hunt") {
        setPhotoMissionIdx(0);
        setCapturedPhotos([]);
        setGameMode("photo-hunt");
        triggerFlyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
        showToast("Misi 1: Atur suasana ke Senja & arahkan kamera ke Embung!");
      }
    },
    [showToast, triggerFlyTo]
  );

  // Initialize if launched directly into a game
  const didInitRef = useRef(false);
  useEffect(() => {
    if (!didInitRef.current) {
      didInitRef.current = true;
      if (initialGameMode !== "explore") {
        startMode(initialGameMode);
      }
    }
  }, [initialGameMode, startMode]);

  // Explore zone selection + fly-to
  const handleSelectZone = useCallback(
    (zoneId: ZoneId) => {
      const zone = getZoneById(zoneId);
      setSelectedZoneId(zoneId);
      triggerFlyTo(zone.cameraPos, zone.cameraTarget);
    },
    [triggerFlyTo]
  );

  const handleOverview = useCallback(() => {
    setSelectedZoneId(null);
    triggerFlyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
  }, [triggerFlyTo]);

  // Game 1 callback
  const handleSprintCheckpoint = useCallback(
    (nextIndex: number) => {
      setSprintIndex(nextIndex);
      if (nextIndex >= MABA_SPRINT_CHECKPOINTS.length) {
        const score = Math.max(400, Math.round(1500 - elapsedSec * 12));
        setFinalScore(score);
        setIsGameComplete(true);
      } else {
        const nextCp = MABA_SPRINT_CHECKPOINTS[nextIndex];
        showToast(`Lanjut ke ${nextCp.title}!`);
      }
    },
    [elapsedSec, showToast]
  );

  const handleHurdlePenalty = useCallback(() => {
    showToast("Terkena pembatas jalan! Gunakan tombol Lompat untuk meloncati.");
  }, [showToast]);

  // Game 2 callback
  const handleEnergizeZone = useCallback(
    (zoneId: ZoneId) => {
      setEnergizedZones((prev) => {
        if (prev.includes(zoneId)) return prev;
        const updated = [...prev, zoneId];
        const node = ENERGY_NODES.find((n) => n.id === zoneId);
        if (node) {
          showToast(node.factReward);
        }
        if (updated.length >= ENERGY_NODES.length) {
          const score = Math.max(500, Math.round(1800 - elapsedSec * 10));
          setFinalScore(score);
          setIsGameComplete(true);
        }
        return updated;
      });
    },
    [elapsedSec, showToast]
  );

  // Game 3 callback
  const handleScooterRingPass = useCallback(
    (nextIndex: number) => {
      setScooterRingIndex(nextIndex);
      if (nextIndex >= SCOOTER_RINGS.length) {
        const score = Math.max(450, Math.round(1600 - elapsedSec * 15));
        setFinalScore(score);
        setIsGameComplete(true);
      } else {
        showToast(`Ring ${nextIndex}/8 terlewati! Lanjut ke ${SCOOTER_RINGS[nextIndex].label}`);
      }
    },
    [elapsedSec, showToast]
  );

  // Game 4 handlers
  const activeGeoRound = geoRounds[geoRoundIdx] ?? null;

  const handleGeoAnswer = (choiceId: ZoneId) => {
    if (!activeGeoRound || geoSelectedId !== null) return;
    setGeoSelectedId(choiceId);
    if (choiceId === activeGeoRound.target.id) {
      setGeoCorrectCount((prev) => prev + 1);
      showToast(`Benar! Itu ${activeGeoRound.target.name}.`);
    } else {
      showToast(`Kurang tepat — lokasi tersebut adalah ${activeGeoRound.target.name}.`);
    }
  };

  const handleGeoNext = () => {
    if (geoRoundIdx + 1 >= geoRounds.length) {
      setFinalScore(geoCorrectCount * 250);
      setIsGameComplete(true);
      return;
    }
    const nextIdx = geoRoundIdx + 1;
    setGeoRoundIdx(nextIdx);
    setGeoSelectedId(null);
    setGeoShowHint(false);
    const nextRound = geoRounds[nextIdx];
    if (nextRound) {
      triggerFlyTo(nextRound.target.cameraPos, nextRound.target.cameraTarget);
    }
  };

  // Game 5 handlers
  const activePhotoMission = PHOTO_HUNT_MISSIONS[photoMissionIdx] ?? null;

  const handleCapturePhoto = () => {
    if (!activePhotoMission || !sceneRef.current) return;
    setPhotoError(null);
    const result = sceneRef.current.capturePhotoMission(
      activePhotoMission,
      timeOfDay
    );
    if (!result.ok || !result.dataUrl) {
      setPhotoError(result.reason ?? "Gagal memotret, coba atur posisi kamera lagi.");
      return;
    }

    const newPhoto: CapturedPhoto = {
      missionId: activePhotoMission.id,
      title: activePhotoMission.title,
      dataUrl: result.dataUrl,
    };
    const nextPhotos = [...capturedPhotos, newPhoto];
    setCapturedPhotos(nextPhotos);
    showToast(`Foto "${activePhotoMission.title}" tersimpan ke album!`);

    if (photoMissionIdx + 1 >= PHOTO_HUNT_MISSIONS.length) {
      setFinalScore(nextPhotos.length * 300);
      setIsGameComplete(true);
    } else {
      setPhotoMissionIdx((prev) => prev + 1);
    }
  };

  // Share score handler
  const currentGameMeta = useMemo(
    () => MINI_GAMES.find((m) => m.id === gameMode) ?? null,
    [gameMode]
  );

  const playerRank = useMemo(() => {
    if (finalScore >= 1100) return "Master ITERA";
    if (finalScore >= 750) return "Navigator Kampus";
    return "Calon Maba Explorer";
  }, [finalScore]);

  const handleShareScore = async () => {
    const title = currentGameMeta?.title ?? "Peta 3D ITERA";
    const extra =
      gameMode === "geoguessr"
        ? `Akurasi: ${geoCorrectCount}/5`
        : gameMode === "photo-hunt"
          ? `Foto: ${capturedPhotos.length}/5`
          : `Waktu: ${formatTimer(elapsedSec)}`;
    const text = `Aku baru main "${title}" di Peta 3D Kampus ITERA 2027!\nSkor: ${finalScore} (${playerRank}) | ${extra}\n\nCoba kalahkan skorku di halaman Kampus Explore ITERA:`;
    const url = typeof window !== "undefined" ? window.location.href : "";

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: `Skor ${title}`, text, url });
        setShareFeedback("Skor dibagikan.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShareFeedback("Skor disalin ke clipboard.");
      }
    } catch {
      setShareFeedback("Silakan screenshot kartu skor ini.");
    }
    window.setTimeout(() => setShareFeedback(null), 2800);
  };

  // Touch D-Pad helper
  const setTouchDir = (x: number, z: number) => {
    touchDirRef.current = { x, z };
    syncInputVector();
  };

  const selectedZone = selectedZoneId ? getZoneById(selectedZoneId) : null;
  const selectedZoneIdx = selectedZone
    ? CAMPUS_ZONES.findIndex((z) => z.id === selectedZone.id)
    : -1;

  const stageWrapperClass = isFullscreen
    ? "fixed inset-0 z-50 flex flex-col bg-[#020617]"
    : "relative overflow-hidden rounded-3xl border border-slate-200 bg-[#020617] shadow-2xl shadow-slate-900/20 dark:border-slate-800";

  return (
    <div className={stageWrapperClass}>
      {/* ===================================================================== */}
      {/* TOP FLOATING HUD BAR                                                  */}
      {/* ===================================================================== */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        {/* Left: Game Selector + Compass */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGamePicker((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400 active:scale-95"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>
              {gameMode === "explore"
                ? "Pilih Mini-Game (5)"
                : currentGameMeta?.title ?? "Ganti Mode"}
            </span>
          </button>

          {gameMode !== "explore" && (
            <button
              type="button"
              onClick={() => startMode("explore")}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-white/20 bg-[#0F172A]/85 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-[#F59E0B]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span className="hidden sm:inline">Mode Peta</span>
            </button>
          )}

          {/* Indikator Kompas Utara */}
          <span
            title="Utara menghadap ke Jl. Terusan Ryacudu & Gerbang Utama"
            className="hidden items-center gap-1 rounded-xl border border-white/15 bg-[#0F172A]/80 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur-md sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5 text-[#F59E0B]" />
            Utara: Jl. Ryacudu
          </span>
        </div>

        {/* Right: Time of Day Switcher + Fullscreen + Close 3D */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Siang / Senja / Malam */}
          {gameMode !== "energy-night" && (
            <div className="flex items-center rounded-xl border border-white/15 bg-[#0F172A]/85 p-1 backdrop-blur-md">
              {(
                [
                  { id: "day", label: "Siang", Icon: Sun },
                  { id: "sunset", label: "Senja", Icon: Sunset },
                  { id: "night", label: "Malam", Icon: Moon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTimeOfDay(id)}
                  aria-label={`Ubah suasana ke ${label}`}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                    timeOfDay === id
                      ? "bg-[#F59E0B] text-[#0F172A]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? "Keluar layar penuh" : "Mode layar penuh"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#0F172A]/85 text-white backdrop-blur-md transition hover:border-[#F59E0B] hover:text-[#F59E0B]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          {/* Tutup 3D (Unmount WebGL sepenuhnya) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Peta 3D"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-950/80 px-2.5 text-xs font-bold text-rose-200 backdrop-blur-md transition hover:bg-rose-800 hover:text-white"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Tutup</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ACTIVE MISSION TOP-CENTER PILL (For Playable Games)                   */}
      {/* ===================================================================== */}
      {isPlayableMode && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 top-14 z-20 flex justify-center px-3 sm:top-16">
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#F59E0B]/40 bg-[#0F172A]/90 px-3.5 py-2 text-xs text-white shadow-lg backdrop-blur-md">
            <span className="inline-flex items-center gap-1 font-display font-extrabold text-[#F59E0B]">
              <Timer className="h-3.5 w-3.5" />
              {formatTimer(elapsedSec)}
            </span>
            <span className="text-slate-500">|</span>

            {gameMode === "maba-sprint" &&
              MABA_SPRINT_CHECKPOINTS[sprintIndex] && (
                <span className="font-semibold text-slate-100">
                  <strong className="text-[#FDE68A]">
                    {sprintIndex + 1}/5:
                  </strong>{" "}
                  {MABA_SPRINT_CHECKPOINTS[sprintIndex].missionText}
                </span>
              )}

            {gameMode === "energy-night" && (
              <span className="font-semibold text-slate-100">
                <strong className="text-sky-300">
                  {energizedZones.length}/{ENERGY_NODES.length} Zona Nyala
                </strong>{" "}
                — Ikuti panah emas untuk menyalakan listrik kampus!
              </span>
            )}

            {gameMode === "scooter-race" && SCOOTER_RINGS[scooterRingIndex] && (
              <span className="font-semibold text-slate-100">
                <strong className="text-emerald-300">
                  Ring {scooterRingIndex + 1}/{SCOOTER_RINGS.length}:
                </strong>{" "}
                {SCOOTER_RINGS[scooterRingIndex].label}
              </span>
            )}

            {isBoosted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A]">
                <Zap className="h-3 w-3" />
                SPEED BOOST!
              </span>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="pointer-events-none absolute inset-x-0 top-28 z-30 flex justify-center px-4">
          <div className="rounded-xl border border-emerald-400/40 bg-[#0F172A]/95 px-3.5 py-2 text-center text-xs font-bold text-emerald-200 shadow-lg backdrop-blur-md">
            {toastMsg}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* THREE.JS / REACT THREE FIBER CANVAS                                   */}
      {/* ===================================================================== */}
      <div
        className={
          isFullscreen
            ? "relative flex-1 w-full"
            : "relative h-[500px] w-full sm:h-[580px]"
        }
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: OVERVIEW_CAMERA.position,
            fov: 42,
            near: 0.5,
            far: 200,
          }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <CampusScene
            ref={sceneRef}
            timeOfDay={timeOfDay}
            gameMode={gameMode}
            selectedZoneId={selectedZoneId}
            flyTarget={flyTarget}
            inputRef={inputRef}
            sprintIndex={sprintIndex}
            onSprintCheckpoint={handleSprintCheckpoint}
            onBoostChanged={setIsBoosted}
            onHurdlePenalty={handleHurdlePenalty}
            energizedZones={energizedZones}
            onEnergizeZone={handleEnergizeZone}
            scooterRingIndex={scooterRingIndex}
            onScooterRingPass={handleScooterRingPass}
            isGameComplete={isGameComplete}
            onSelectZone={handleSelectZone}
          />
        </Canvas>
      </div>

      {/* ===================================================================== */}
      {/* MODE 1: EXPLORE — INFO CARD + QUICK JUMP BAR                          */}
      {/* ===================================================================== */}
      {gameMode === "explore" && (
        <>
          {/* Zone Detail Overlay Card */}
          {selectedZone && (
            <div className="absolute bottom-16 left-3 right-3 z-20 max-h-[60%] overflow-y-auto rounded-2xl border border-white/15 bg-[#0F172A]/95 text-white shadow-2xl backdrop-blur-md sm:left-auto sm:right-4 sm:w-[370px]">
              {selectedZone.photoSrc && (
                <div className="relative h-32 w-full overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedZone.photoSrc}
                    alt={selectedZone.photoAlt ?? selectedZone.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent" />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {selectedZone.category}
                    </p>
                    <h3 className="font-display text-base font-extrabold text-white">
                      {selectedZone.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedZoneId(null)}
                    aria-label="Tutup info gedung"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {selectedZone.description}
                </p>

                {/* Gedung di Zona Ini */}
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {selectedZone.buildings.map((b) => (
                    <span
                      key={b}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-200"
                    >
                      {b}
                    </span>
                  ))}
                </div>

                <p className="mt-2.5 rounded-xl bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-[#FDE68A]">
                  {selectedZone.funFact}
                </p>

                {/* Bottom Controls: Prev / Next + peta.itera.ac.id */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <a
                    href="https://peta.itera.ac.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F59E0B] hover:underline"
                  >
                    peta.itera.ac.id
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (selectedZoneIdx - 1 + CAMPUS_ZONES.length) %
                          CAMPUS_ZONES.length;
                        handleSelectZone(CAMPUS_ZONES[prevIdx].id);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-bold text-white hover:bg-white/15"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx =
                          (selectedZoneIdx + 1) % CAMPUS_ZONES.length;
                        handleSelectZone(CAMPUS_ZONES[nextIdx].id);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#F59E0B] px-2.5 text-[11px] font-extrabold text-[#0F172A] hover:bg-amber-400"
                    >
                      Next
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Jump Pill Strip (Bottom) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#020617]/95 via-[#020617]/70 to-transparent px-3 pb-3 pt-6">
            <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={handleOverview}
                className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
                  selectedZoneId === null
                    ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                    : "border-white/20 bg-[#0F172A]/85 text-slate-200 hover:border-[#F59E0B]"
                }`}
              >
                Overview
              </button>
              {CAMPUS_ZONES.map((zone) => {
                const isActive = selectedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone.id)}
                    className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
                      isActive
                        ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                        : "border-white/20 bg-[#0F172A]/85 text-slate-200 hover:border-[#F59E0B]"
                    }`}
                  >
                    {zone.shortName}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* PLAYABLE GAMES CONTROLS (D-Pad Mobile + Jump + Desktop Hint)          */}
      {/* ===================================================================== */}
      {isPlayableMode && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-3 sm:p-5">
          {/* Left: Thumb-Friendly D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-[#0F172A]/75 p-2 backdrop-blur-md select-none touch-none">
            <div />
            <button
              type="button"
              aria-label="Maju (Utara)"
              onPointerDown={() => setTouchDir(0, -1)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              onPointerCancel={() => setTouchDir(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white active:bg-[#F59E0B] active:text-[#0F172A]"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Kiri (Barat)"
              onPointerDown={() => setTouchDir(-1, 0)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              onPointerCancel={() => setTouchDir(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white active:bg-[#F59E0B] active:text-[#0F172A]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Mundur (Selatan)"
              onPointerDown={() => setTouchDir(0, 1)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              onPointerCancel={() => setTouchDir(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white active:bg-[#F59E0B] active:text-[#0F172A]"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Kanan (Timur)"
              onPointerDown={() => setTouchDir(1, 0)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              onPointerCancel={() => setTouchDir(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white active:bg-[#F59E0B] active:text-[#0F172A]"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* Center Desktop Keyboard Hint */}
          <div className="hidden rounded-xl border border-white/15 bg-[#0F172A]/75 px-3 py-1.5 text-[11px] font-semibold text-slate-300 backdrop-blur-md md:block">
            Keyboard: <strong className="text-white">WASD / Panah</strong> untuk
            gerak • <strong className="text-[#F59E0B]">Space</strong> untuk
            lompat
          </div>

          {/* Right: Jump Button */}
          <button
            type="button"
            onPointerDown={() => {
              inputRef.current.jumpQueued = true;
            }}
            className="pointer-events-auto flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#FDE68A] bg-[#F59E0B] font-display text-xs font-extrabold text-[#0F172A] shadow-xl active:scale-90 select-none touch-none sm:h-[70px] sm:w-[70px]"
          >
            <ArrowUp className="h-5 w-5" />
            <span>LOMPAT</span>
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME 4: GEOGUESSR MINI ITERA HUD                                      */}
      {/* ===================================================================== */}
      {gameMode === "geoguessr" && activeGeoRound && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4">
          <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#0F172A]/92 p-4 text-white shadow-2xl backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                  GeoGuessr Mini • Ronde {geoRoundIdx + 1} / {geoRounds.length}
                </p>
                <p className="text-xs text-slate-300">
                  Putar kamera untuk mengamati bangunan, lalu tebak lokasinya:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGeoShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] hover:bg-white/15"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {geoShowHint ? "Sembunyikan Petunjuk" : "Petunjuk"}
              </button>
            </div>

            {geoShowHint && (
              <p className="mt-2 rounded-xl bg-amber-500/15 px-3 py-2 text-xs text-[#FDE68A]">
                {activeGeoRound.target.geoHint}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              {activeGeoRound.options.map((opt) => {
                const isPicked = geoSelectedId === opt.id;
                const isRight = opt.id === activeGeoRound.target.id;
                let btnStyle =
                  "border-white/15 bg-white/5 text-white hover:border-[#F59E0B] hover:bg-white/10";
                if (geoSelectedId !== null) {
                  if (isRight) {
                    btnStyle =
                      "border-emerald-400 bg-emerald-600/80 text-white";
                  } else if (isPicked && !isRight) {
                    btnStyle = "border-rose-400 bg-rose-600/80 text-white";
                  } else {
                    btnStyle = "border-white/10 bg-white/5 text-slate-400";
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={geoSelectedId !== null}
                    onClick={() => handleGeoAnswer(opt.id)}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${btnStyle}`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>

            {geoSelectedId !== null && (
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                <p className="text-xs font-semibold text-slate-300">
                  Skor sementara:{" "}
                  <strong className="text-[#F59E0B]">
                    {geoCorrectCount}/{geoRoundIdx + 1} benar
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={handleGeoNext}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-1.5 text-xs font-extrabold text-[#0F172A] hover:bg-amber-400"
                >
                  {geoRoundIdx + 1 >= geoRounds.length
                    ? "Lihat Skor Akhir"
                    : "Ronde Berikutnya"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME 5: ITERA 3D PHOTO HUNT HUD                                       */}
      {/* ===================================================================== */}
      {gameMode === "photo-hunt" && activePhotoMission && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4">
          <div className="pointer-events-auto mx-auto max-w-2xl rounded-2xl border border-white/15 bg-[#0F172A]/92 p-4 text-white shadow-2xl backdrop-blur-md">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                    Misi Foto {photoMissionIdx + 1}/{PHOTO_HUNT_MISSIONS.length}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                    Waktu Wajib: {activePhotoMission.requiredTimeLabel}
                  </span>
                  {capturedPhotos.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPhotoAlbum((p) => !p)}
                      className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                    >
                      Album ({capturedPhotos.length})
                    </button>
                  )}
                </div>
                <h3 className="mt-1 font-display text-sm font-extrabold sm:text-base">
                  {activePhotoMission.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  {activePhotoMission.instruction}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCapturePhoto}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400 active:scale-95 sm:text-sm"
              >
                <Camera className="h-4 w-4" />
                Jepret Foto
              </button>
            </div>

            {photoError && (
              <p className="mt-2 rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200">
                {photoError}
              </p>
            )}

            {/* Quick Fly Helper for Photo Hunt */}
            <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-2">
              <span className="shrink-0 text-[10px] font-bold text-slate-400">
                Arahkan ke:
              </span>
              {CAMPUS_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => triggerFlyTo(z.cameraPos, z.cameraTarget)}
                  className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  {z.shortName}
                </button>
              ))}
            </div>

            {/* Mini Album Preview */}
            {showPhotoAlbum && capturedPhotos.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 sm:grid-cols-3">
                {capturedPhotos.map((p) => (
                  <div
                    key={p.missionId}
                    className="overflow-hidden rounded-xl border border-white/15 bg-slate-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.dataUrl}
                      alt={p.title}
                      className="h-20 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 p-1.5">
                      <span className="truncate text-[10px] font-bold text-slate-200">
                        {p.title}
                      </span>
                      <a
                        href={p.dataUrl}
                        download={`${p.missionId}.png`}
                        className="shrink-0 rounded bg-[#F59E0B] p-1 text-[#0F172A]"
                        aria-label={`Unduh ${p.title}`}
                      >
                        <Download className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL PILIH 5 MINI-GAME                                               */}
      {/* ===================================================================== */}
      {showGamePicker && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-sm">
          <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0F172A] p-5 text-white shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold sm:text-xl">
                  Pilih Mini-Game Kampus 3D ITERA
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Semua permainan memakai peta denah asli ITERA. Pilih yang mau
                  kamu mainkan:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGamePicker(false)}
                aria-label="Tutup daftar permainan"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {MINI_GAMES.map((game) => {
                const isCurrent = gameMode === game.id;
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => startMode(game.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
                      isCurrent
                        ? "border-[#F59E0B] bg-amber-500/10"
                        : "border-white/10 bg-[#131C31] hover:border-[#F59E0B]/70 hover:bg-[#18233C]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${game.accentClass}`}
                        >
                          {game.badge}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {game.durationHint}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-display text-sm font-extrabold text-white sm:text-base">
                        {game.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {game.tagline}
                      </p>
                    </div>
                    <p className="mt-3 border-t border-white/10 pt-2 text-[10px] font-semibold text-[#FDE68A]">
                      {game.controlHint}
                    </p>
                  </button>
                );
              })}

              {/* Return to Free Explore Map */}
              <button
                type="button"
                onClick={() => startMode("explore")}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  gameMode === "explore"
                    ? "border-[#F59E0B] bg-amber-500/10"
                    : "border-white/10 bg-white/5 hover:border-white/30"
                }`}
              >
                <div>
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
                    Eksplorasi Bebas
                  </span>
                  <h4 className="mt-2.5 font-display text-sm font-extrabold text-white sm:text-base">
                    Mode Peta Isometrik
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Putar bebas, zoom, tap gedung 3D, Quick Jump smooth fly-to,
                    dan baca info lengkap 10 zona kampus ITERA.
                  </p>
                </div>
                <p className="mt-3 border-t border-white/10 pt-2 text-[10px] font-semibold text-slate-300">
                  1 Tangan — Orbit, Zoom &amp; Tap
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* KARTU SKOR AKHIR / VICTORY OVERLAY (Bisa Di-Share + Unduh PNG)        */}
      {/* ===================================================================== */}
      {isGameComplete && currentGameMeta && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-sm">
          <div className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-[#D4AF37]/50 bg-[#0F172A] p-6 text-center text-white shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B] ring-1 ring-[#F59E0B]/50">
              <Trophy className="h-7 w-7" />
            </div>
            <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
              Misi Selesai • {currentGameMeta.title}
            </p>
            <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
              {playerRank}
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-[#131C31] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Total Skor
                </p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-[#F59E0B]">
                  {finalScore.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#131C31] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  {gameMode === "geoguessr"
                    ? "Akurasi Tebakan"
                    : gameMode === "photo-hunt"
                      ? "Album Foto"
                      : "Waktu Tempuh"}
                </p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-emerald-400">
                  {gameMode === "geoguessr"
                    ? `${geoCorrectCount} / ${geoRounds.length}`
                    : gameMode === "photo-hunt"
                      ? `${capturedPhotos.length} / ${PHOTO_HUNT_MISSIONS.length}`
                      : formatTimer(elapsedSec)}
                </p>
              </div>
            </div>

            {/* Album Download untuk Photo Hunt */}
            {gameMode === "photo-hunt" && capturedPhotos.length > 0 && (
              <div className="mt-4 space-y-2 text-left">
                <p className="text-xs font-bold text-slate-300">
                  Unduh Hasil Jepretan 3D-mu (PNG):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {capturedPhotos.map((photo) => (
                    <a
                      key={photo.missionId}
                      href={photo.dataUrl}
                      download={`${photo.missionId}.png`}
                      className="group overflow-hidden rounded-xl border border-white/15 bg-slate-900 transition hover:border-[#F59E0B]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.dataUrl}
                        alt={photo.title}
                        className="h-16 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[10px] font-bold text-slate-200 group-hover:text-[#F59E0B]">
                        <span className="truncate">{photo.title}</span>
                        <Download className="h-3 w-3 shrink-0" />
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleShareScore}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-sm font-extrabold text-[#0F172A] transition hover:bg-amber-400"
              >
                <Share2 className="h-4 w-4" />
                Bagikan Skor
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => startMode(gameMode)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Main Lagi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsGameComplete(false);
                    setShowGamePicker(true);
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-[#FDE68A] hover:bg-white/15"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Ganti Game
                </button>
              </div>
            </div>

            {shareFeedback && (
              <p className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                {shareFeedback.includes("disalin") ||
                shareFeedback.includes("dibagikan") ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {shareFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
