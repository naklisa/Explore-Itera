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
  Armchair,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bus,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  Footprints,
  Gamepad2,
  HelpCircle,
  Info,
  MapPin,
  Maximize2,
  Menu,
  MessageSquareHeart,
  Minimize2,
  Moon,
  Orbit,
  PawPrint,
  Rocket,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Smile,
  Sparkles,
  Sun,
  Sunset,
  Target,
  Telescope,
  Timer,
  Trees,
  Trophy,
  Utensils,
  Video,
  Volume2,
  VolumeX,
  Waves,
  X,
  Zap,
} from "lucide-react";
import {
  BUS_DRIVER_MISSIONS,
  BUS_STOPS,
  CAMPUS_CATS,
  CAMPUS_ZONES,
  ENERGY_NODES,
  FOREST_PLANT_SPOTS,
  MABA_SPRINT_CHECKPOINTS,
  MINI_GAMES,
  OVERVIEW_CAMERA,
  PHOTO_HUNT_MISSIONS,
  SCOOTER_RINGS,
  ZONE_GROUP_LABELS,
  getZoneById,
  type AvatarEmote,
  type CampusCatSpec,
  type CampusSeatSpec,
  type CampusZone,
  type ForestPlantSpot,
  type GameMode,
  type QualityTier,
  type TimeOfDay,
  type ZoneGroup,
  type ZoneId,
} from "@/data/campus3d";
import {
  CampusScene,
  type CameraFlyTarget,
  type CameraPov,
  type CampusSceneHandle,
  type ControlInputState,
  type FullInteractTarget,
  type LookState,
  type TeleportTarget,
} from "./CampusScene";
import type { ArcheryShotSpec } from "./CampusFullWorldExtras";
import { VirtualJoystick } from "./VirtualJoystick";
import { CampusAudioEngine, type BgmMood } from "./campusAudio";
import { CampusTutorialModal } from "./CampusTutorialModal";
import { OailTelescopeModal } from "./OailTelescopeModal";
import { KantinRushOverlay } from "./KantinRushOverlay";
import { ArcheryOverlay } from "./ArcheryOverlay";
import { WishingBoardModal } from "./WishingBoardModal";

interface Campus3DExperienceProps {
  initialTimeOfDay: TimeOfDay;
  initialGameMode?: GameMode;
  qualityTier: QualityTier;
  onSwitchQualityTier?: (tier: QualityTier) => void;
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

const POV_ORDER: CameraPov[] = ["third-person", "first-person", "drone"];

const EMOTE_OPTIONS: { id: AvatarEmote; label: string }[] = [
  { id: "none", label: "Normal" },
  { id: "wave", label: "Melambai" },
  { id: "celebrate", label: "Selebrasi" },
  { id: "sit", label: "Duduk" },
  { id: "grad", label: "Wisuda" },
];

const TUTORIAL_STORAGE_KEY = "explore_itera_3d_tutorial_seen";
const CATS_STORAGE_KEY = "explore_itera_petted_cats";
const TREES_STORAGE_KEY = "explore_itera_planted_trees";

function getPovLabel(pov: CameraPov): string {
  switch (pov) {
    case "first-person":
      return "1st Person";
    case "drone":
      return "Drone View";
    default:
      return "3rd Person";
  }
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
  initialGameMode = "free-roam",
  qualityTier,
  onSwitchQualityTier,
  onClose,
}: Campus3DExperienceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CampusSceneHandle | null>(null);
  const audioRef = useRef<CampusAudioEngine | null>(null);

  // Audio Mute/Unmute state (Web Audio API procedural BGM + SFX)
  const [isMuted, setIsMuted] = useState(false);

  // Device & Orientation detection (Analog Joystick hanya muncul di perangkat sentuh/mobile!)
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [showRotateHint, setShowRotateHint] = useState(false);

  // Tutorial 2-Slide Modal (muncul otomatis pertama kali, bisa dibuka lagi lewat tombol ?)
  const [showTutorial, setShowTutorial] = useState(false);

  // Core UI & 3D states
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTimeOfDay);
  const [gameMode, setGameMode] = useState<GameMode>(initialGameMode);
  const [cameraPov, setCameraPov] = useState<CameraPov>("third-person");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGamePicker, setShowGamePicker] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId | null>(null);
  const [flyTarget, setFlyTarget] = useState<CameraFlyTarget | null>(null);
  const flyNonceRef = useRef(1);

  // Free Roam (Jelajah Bebas) + Dropdown HUD Ringkas (Ramah Mobile!)
  const [showTopMenu, setShowTopMenu] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [freeRoamScooter, setFreeRoamScooter] = useState(false);
  const [avatarEmote, setAvatarEmote] = useState<AvatarEmote>("none");
  const [isSelfieMode, setIsSelfieMode] = useState(false);
  const [selfiePreview, setSelfiePreview] = useState<{
    dataUrl: string;
    locationLabel: string;
  } | null>(null);
  const [showTelescope, setShowTelescope] = useState(false);

  // Ride Bus ITERA (Mode Full)
  const [ridingBus, setRidingBus] = useState(false);
  const [nearbyBusStopId, setNearbyBusStopId] = useState<string | null>(null);

  // 10 Kucing Kampus Collector (Mode Full)
  const [pettedCatIds, setPettedCatIds] = useState<string[]>([]);
  const [nearbyCatId, setNearbyCatId] = useState<string | null>(null);
  const [recentPetCatId, setRecentPetCatId] = useState<string | null>(null);

  const [nearbyZoneId, setNearbyZoneId] = useState<ZoneId | null>(null);
  const [visitedZones, setVisitedZones] = useState<ZoneId[]>(["gerbang"]);
  const [teleportTarget, setTeleportTarget] = useState<TeleportTarget | null>(
    null
  );
  const teleportNonceRef = useRef(1);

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

  // Game 6: Bus Driver (Mode Full)
  const [busMissionIndex, setBusMissionIndex] = useState(0);

  // Game 7: Kantin RK Rush (Mode Full)
  const [kantinServedCount, setKantinServedCount] = useState(0);

  // 9 Fitur Eksklusif Mode Full
  const [nearGsgStage, setNearGsgStage] = useState(false);
  const [fullInteractTarget, setFullInteractTarget] =
    useState<FullInteractTarget | null>(null);
  const [activeSeat, setActiveSeat] = useState<CampusSeatSpec | null>(null);
  const [feedEmbungEvent, setFeedEmbungEvent] = useState<{
    embungId: "embung-c" | "embung-e";
    nonce: number;
  } | null>(null);
  const feedNonceRef = useRef(1);
  const [rocketLaunchNonce, setRocketLaunchNonce] = useState(0);
  const [plantedTreeIds, setPlantedTreeIds] = useState<string[]>([]);
  const [showWishingBoard, setShowWishingBoard] = useState(false);
  const [orbitTurbo, setOrbitTurbo] = useState(false);

  // Game 8: Arena Panahan UKM (Mode Full)
  const [archeryArrowsLeft, setArcheryArrowsLeft] = useState(5);
  const archeryArrowsRef = useRef(5);
  const [archeryScore, setArcheryScore] = useState(0);
  const archeryScoreRef = useRef(0);
  const [archeryLastHit, setArcheryLastHit] = useState<string | null>(null);
  const [archeryShot, setArcheryShot] = useState<ArcheryShotSpec | null>(null);
  const archeryShotNonceRef = useRef(1);
  const [isArrowFlying, setIsArrowFlying] = useState(false);
  const [isArcheryScoping, setIsArcheryScoping] = useState(false);
  const isArcheryScopingRef = useRef(false);

  // 60 FPS input & free-look refs
  const inputRef = useRef<ControlInputState>({
    moveX: 0,
    moveZ: 0,
    jumpQueued: false,
    turnInput: 0,
  });
  const lookRef = useRef<LookState>({ yaw: 0, pitch: 0.42 });
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const analogDirRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookPointerRef = useRef<{
    id: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const isPlayableMode =
    gameMode === "free-roam" ||
    gameMode === "maba-sprint" ||
    gameMode === "energy-night" ||
    gameMode === "scooter-race" ||
    gameMode === "bus-driver";

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Baca localStorage Tutorial & 10 Kucing Kampus saat pertama kali muat
  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(TUTORIAL_STORAGE_KEY);
      if (seen !== "1") {
        setShowTutorial(true);
      }
      const savedCats = window.localStorage.getItem(CATS_STORAGE_KEY);
      if (savedCats) {
        const parsed = JSON.parse(savedCats) as unknown;
        if (Array.isArray(parsed)) {
          setPettedCatIds(parsed.filter((x): x is string => typeof x === "string"));
        }
      }
      const savedTrees = window.localStorage.getItem(TREES_STORAGE_KEY);
      if (savedTrees) {
        const parsed = JSON.parse(savedTrees) as unknown;
        if (Array.isArray(parsed)) {
          setPlantedTreeIds(
            parsed.filter((x): x is string => typeof x === "string")
          );
        }
      }
    } catch {
      // Ignore storage error in restricted mode
    }
  }, []);

  const handleCloseTutorial = useCallback(() => {
    setShowTutorial(false);
    try {
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  }, []);

  // Reset fitur khusus Mode Full bila user menurunkan ke Mode Ringan
  useEffect(() => {
    if (qualityTier === "lite") {
      setRidingBus(false);
      setActiveSeat(null);
      setNearbyBusStopId(null);
      setNearbyCatId(null);
      setNearGsgStage(false);
      setFullInteractTarget(null);
      isArcheryScopingRef.current = false;
      setIsArcheryScoping(false);
      setShowWishingBoard(false);
    }
  }, [qualityTier]);

  // Detect touch device & screen orientation responsively
  useEffect(() => {
    const checkDevice = () => {
      const coarse =
        window.matchMedia?.("(pointer: coarse)").matches ||
        navigator.maxTouchPoints > 0;
      setIsTouchDevice(Boolean(coarse));
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    window.addEventListener("orientationchange", checkDevice);
    return () => {
      window.removeEventListener("resize", checkDevice);
      window.removeEventListener("orientationchange", checkDevice);
    };
  }, []);

  const usedNativeFsRef = useRef(false);

  // Sync native fullscreen exit
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        if (usedNativeFsRef.current) {
          usedNativeFsRef.current = false;
          setIsFullscreen(false);
        }
        setShowRotateHint(false);
        try {
          screen.orientation?.unlock?.();
        } catch {
          // Ignore
        }
      }
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 120);
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 350);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, []);

  // Toggle Fullscreen + Auto-Rotate Landscape on Mobile
  const handleToggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
          usedNativeFsRef.current = true;
        }
      } catch {
        usedNativeFsRef.current = false;
      }
      if (isTouchDevice) {
        try {
          const orientation = screen.orientation as ScreenOrientation & {
            lock?: (orientation: string) => Promise<void>;
          };
          if (orientation?.lock) {
            await orientation.lock("landscape");
            setShowRotateHint(false);
          } else {
            setShowRotateHint(true);
          }
        } catch {
          setShowRotateHint(true);
        }
      }
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 180);
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 450);
    } else {
      usedNativeFsRef.current = false;
      setIsFullscreen(false);
      setShowRotateHint(false);
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Ignore
      }
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore
      }
      window.setTimeout(() => window.dispatchEvent(new Event("resize")), 150);
    }
  }, [isFullscreen, isTouchDevice]);

  // Inisialisasi Web Audio API Procedural BGM + SFX
  useEffect(() => {
    const engine = new CampusAudioEngine();
    audioRef.current = engine;
    engine.unlock();

    const handleFirstGesture = () => {
      engine.unlock();
    };
    const handleVisibility = () => {
      engine.setPaused(document.hidden);
    };

    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
      document.removeEventListener("visibilitychange", handleVisibility);
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  // Sinkronkan suasana BGM berdasarkan mode game, jarak Panggung GSG, & waktu
  useEffect(() => {
    const nextMood: BgmMood =
      qualityTier === "full" && gameMode === "free-roam" && nearGsgStage
        ? "stage"
        : gameMode === "maba-sprint" ||
            gameMode === "scooter-race" ||
            gameMode === "bus-driver" ||
            gameMode === "kantin-rush" ||
            gameMode === "archery"
          ? "upbeat"
          : gameMode === "energy-night" || timeOfDay === "night"
            ? "night"
            : "chill";
    audioRef.current?.setMood(nextMood);
  }, [gameMode, timeOfDay, qualityTier, nearGsgStage]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      audioRef.current?.setMuted(nextMuted);
      if (!nextMuted) {
        audioRef.current?.playUiTap();
      }
      return nextMuted;
    });
  }, []);

  const handleJumpSfx = useCallback(() => {
    audioRef.current?.playJump();
  }, []);

  const handleBoostPickupSfx = useCallback(() => {
    audioRef.current?.playBoost();
  }, []);

  const handleCloseExperience = useCallback(async () => {
    audioRef.current?.dispose();
    audioRef.current = null;
    try {
      screen.orientation?.unlock?.();
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore
    }
    onClose();
  }, [onClose]);

  const cycleCameraPov = useCallback(() => {
    setIsSelfieMode(false);
    setCameraPov((prev) => {
      const idx = POV_ORDER.indexOf(prev);
      const next = POV_ORDER[(idx + 1) % POV_ORDER.length];
      if (next === "first-person") {
        lookRef.current.pitch = 0.04;
      } else if (next === "drone") {
        lookRef.current.pitch = 0.88;
      } else {
        lookRef.current.pitch = 0.42;
      }
      showToast(`Kamera: ${getPovLabel(next)}`);
      return next;
    });
  }, [showToast]);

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

  // Sync keyboard + analog joystick inputs into inputRef
  const syncInputVector = useCallback(() => {
    const keys = pressedKeysRef.current;
    let kx = 0;
    let kz = 0;
    let turn = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) kx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) kx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) kz -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) kz += 1;
    if (keys.has("KeyQ")) turn -= 1;
    if (keys.has("KeyE")) turn += 1;

    inputRef.current.moveX = kx !== 0 ? kx : analogDirRef.current.x;
    inputRef.current.moveZ = kz !== 0 ? kz : analogDirRef.current.y;
    inputRef.current.turnInput = turn;
  }, []);

  useEffect(() => {
    if (!isPlayableMode || showTutorial || showTelescope || showWishingBoard) {
      pressedKeysRef.current.clear();
      analogDirRef.current = { x: 0, y: 0 };
      inputRef.current = {
        moveX: 0,
        moveZ: 0,
        jumpQueued: false,
        turnInput: 0,
      };
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "KeyQ",
          "KeyE",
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
        if (gameMode === "bus-driver") {
          audioRef.current?.playBusHorn();
        } else {
          inputRef.current.jumpQueued = true;
        }
        return;
      }
      if (e.code === "KeyV" && !e.repeat) {
        cycleCameraPov();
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
      analogDirRef.current = { x: 0, y: 0 };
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
  }, [
    isPlayableMode,
    showTutorial,
    showTelescope,
    showWishingBoard,
    gameMode,
    syncInputVector,
    cycleCameraPov,
  ]);

  // Live stopwatch for timed modes
  useEffect(() => {
    const isTimed =
      gameMode === "maba-sprint" ||
      gameMode === "energy-night" ||
      gameMode === "scooter-race" ||
      gameMode === "bus-driver";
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
      const meta = MINI_GAMES.find((m) => m.id === nextMode);
      if (meta?.fullOnly && qualityTier === "lite") {
        onSwitchQualityTier?.("full");
      }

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
      setShowTopMenu(false);
      setShowActionMenu(false);
      setIsSelfieMode(false);
      setRidingBus(false);
      setActiveSeat(null);
      setShowTelescope(false);
      setShowWishingBoard(false);
      setNearGsgStage(false);
      setFullInteractTarget(null);
      isArcheryScopingRef.current = false;
      setIsArcheryScoping(false);

      if (nextMode === "explore") {
        setGameMode("explore");
        triggerFlyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
        return;
      }

      if (nextMode === "free-roam") {
        setFreeRoamScooter(false);
        setAvatarEmote("none");
        setNearbyZoneId(null);
        setGameMode("free-roam");
        showToast("Geser layar untuk putar kamera 360 derajat!");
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
        return;
      }

      if (nextMode === "bus-driver") {
        setBusMissionIndex(0);
        setTimeOfDay("day");
        setGameMode("bus-driver");
        audioRef.current?.playBusHorn();
        showToast("Bus ITERA siap jalan! Jemput maba di Halte Gerbang Utama!");
        return;
      }

      if (nextMode === "kantin-rush") {
        setKantinServedCount(0);
        setTimeOfDay("day");
        setGameMode("kantin-rush");
        const rkZone = getZoneById("kantin-rk");
        triggerFlyTo(rkZone.cameraPos, rkZone.cameraTarget);
        showToast("Jam istirahat ramai! Layani pesanan Kantin RK dalam 45 detik!");
        return;
      }

      if (nextMode === "archery") {
        setArcheryArrowsLeft(5);
        archeryArrowsRef.current = 5;
        setArcheryScore(0);
        archeryScoreRef.current = 0;
        setArcheryLastHit(null);
        setIsArrowFlying(false);
        isArcheryScopingRef.current = false;
        setIsArcheryScoping(false);
        lookRef.current = { yaw: 0, pitch: 0 };
        setTimeOfDay("day");
        setGameMode("archery");
        showToast(
          "Geser layar untuk membidik, lalu tahan tombol kanan (atau Space) untuk ngeker & menembak!"
        );
      }
    },
    [onSwitchQualityTier, qualityTier, showToast, triggerFlyTo]
  );

  // Initialize if launched directly into a game
  const didInitRef = useRef(false);
  useEffect(() => {
    if (!didInitRef.current) {
      didInitRef.current = true;
      if (initialGameMode !== "explore" && initialGameMode !== "free-roam") {
        startMode(initialGameMode);
      }
    }
  }, [initialGameMode, startMode]);

  const handleNearbyZoneChange = useCallback((zId: ZoneId | null) => {
    setNearbyZoneId(zId);
    if (zId) {
      setVisitedZones((prev) => (prev.includes(zId) ? prev : [...prev, zId]));
    }
  }, []);

  const handleTeleportToZone = useCallback((zId: ZoneId) => {
    const zone = getZoneById(zId);
    setRidingBus(false);
    setIsSelfieMode(false);
    setShowActionMenu(false);
    teleportNonceRef.current += 1;
    setTeleportTarget({
      position: zone.teleportPos,
      nonce: teleportNonceRef.current,
    });
    setSelectedZoneId(null);
  }, []);

  const handleSelectZone = useCallback(
    (zoneId: ZoneId) => {
      const zone = getZoneById(zoneId);
      setSelectedZoneId(zoneId);
      if (gameMode === "explore") {
        triggerFlyTo(zone.cameraPos, zone.cameraTarget);
      }
    },
    [gameMode, triggerFlyTo]
  );

  const handleOverview = useCallback(() => {
    setSelectedZoneId(null);
    triggerFlyTo(OVERVIEW_CAMERA.position, OVERVIEW_CAMERA.target);
  }, [triggerFlyTo]);

  // Elus Kucing Kampus (Mode Full)
  const handlePetCat = useCallback(
    (cat: CampusCatSpec) => {
      audioRef.current?.playMeow();
      setRecentPetCatId(cat.id);
      window.setTimeout(() => {
        setRecentPetCatId((curr) => (curr === cat.id ? null : curr));
      }, 2400);

      setPettedCatIds((prev) => {
        if (prev.includes(cat.id)) {
          showToast(cat.reactionText);
          return prev;
        }
        const next = [...prev, cat.id];
        try {
          window.localStorage.setItem(CATS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (next.length === CAMPUS_CATS.length) {
          audioRef.current?.playVictory();
          showToast(
            `Lengkap 10/10 Kucing Kampus ITERA! ${cat.name} adalah kucing terakhir!`
          );
        } else {
          showToast(`${cat.reactionText} (${next.length}/${CAMPUS_CATS.length})`);
        }
        return next;
      });
    },
    [showToast]
  );

  // Naik / Turun Bus ITERA (Free-Roam Mode Full)
  const handleToggleRideBus = useCallback(() => {
    setRidingBus((prev) => {
      const next = !prev;
      audioRef.current?.playBusHorn();
      if (next) {
        setFreeRoamScooter(false);
        setIsSelfieMode(false);
        setShowActionMenu(false);
        setAvatarEmote("none");
        showToast(
          "Naik Bus Kampus ITERA! Geser layar untuk menikmati pemandangan kampus."
        );
      } else {
        showToast("Turun dari Bus Kampus ITERA dengan selamat.");
      }
      return next;
    });
  }, [showToast]);

  // Kamera Selfie PNG + Watermark
  const handleToggleSelfie = useCallback(() => {
    setIsSelfieMode((prev) => {
      const next = !prev;
      if (next) {
        setRidingBus(false);
        setFreeRoamScooter(false);
        setSelectedZoneId(null);
        setShowTopMenu(false);
        setShowActionMenu(false);
        if (avatarEmote === "none") {
          setAvatarEmote("wave");
        }
        audioRef.current?.playUiTap();
        showToast("Mode Selfie aktif! Pilih pose lalu tekan Jepret Selfie.");
      }
      return next;
    });
  }, [avatarEmote, showToast]);

  const handleCaptureSelfie = useCallback(() => {
    if (!sceneRef.current) return;
    const locationLabel = nearbyZoneId
      ? getZoneById(nearbyZoneId).shortName
      : "Kampus ITERA";
    const dataUrl = sceneRef.current.captureSelfie(locationLabel);
    if (!dataUrl) {
      showToast("Gagal memotret selfie, coba lagi sebentar.");
      return;
    }
    audioRef.current?.playShutter();
    setSelfiePreview({ dataUrl, locationLabel });
  }, [nearbyZoneId, showToast]);

  // Game callbacks
  const handleSprintCheckpoint = useCallback(
    (nextIndex: number) => {
      setSprintIndex(nextIndex);
      if (nextIndex >= MABA_SPRINT_CHECKPOINTS.length) {
        const score = Math.max(400, Math.round(1500 - elapsedSec * 12));
        setFinalScore(score);
        setIsGameComplete(true);
        audioRef.current?.playVictory();
      } else {
        audioRef.current?.playCheckpoint();
        showToast(`Lanjut ke ${MABA_SPRINT_CHECKPOINTS[nextIndex].title}!`);
      }
    },
    [elapsedSec, showToast]
  );

  const handleHurdlePenalty = useCallback(() => {
    audioRef.current?.playPenalty();
    showToast("Terkena pembatas! Tekan Lompat untuk meloncati.");
  }, [showToast]);

  const handleEnergizeZone = useCallback(
    (zoneId: ZoneId) => {
      if (energizedZones.includes(zoneId)) return;
      const updated = [...energizedZones, zoneId];
      setEnergizedZones(updated);
      const node = ENERGY_NODES.find((n) => n.id === zoneId);
      if (node) showToast(node.factReward);
      if (updated.length >= ENERGY_NODES.length) {
        const score = Math.max(500, Math.round(1800 - elapsedSec * 10));
        setFinalScore(score);
        setIsGameComplete(true);
        audioRef.current?.playVictory();
      } else {
        audioRef.current?.playEnergize();
      }
    },
    [elapsedSec, energizedZones, showToast]
  );

  const handleScooterRingPass = useCallback(
    (nextIndex: number) => {
      setScooterRingIndex(nextIndex);
      if (nextIndex >= SCOOTER_RINGS.length) {
        const score = Math.max(450, Math.round(1600 - elapsedSec * 15));
        setFinalScore(score);
        setIsGameComplete(true);
        audioRef.current?.playVictory();
      } else {
        audioRef.current?.playCheckpoint();
        showToast(
          `Ring ${nextIndex}/8 terlewati! Lanjut ke ${SCOOTER_RINGS[nextIndex].label}`
        );
      }
    },
    [elapsedSec, showToast]
  );

  // Game 6: Bus Driver Callback
  const handleBusMissionHit = useCallback(
    (nextIndex: number) => {
      setBusMissionIndex(nextIndex);
      if (nextIndex >= BUS_DRIVER_MISSIONS.length) {
        const score = Math.max(500, Math.round(1700 - elapsedSec * 12));
        setFinalScore(score);
        setIsGameComplete(true);
        audioRef.current?.playVictory();
      } else {
        audioRef.current?.playBusHorn();
        showToast(BUS_DRIVER_MISSIONS[nextIndex].missionText);
      }
    },
    [elapsedSec, showToast]
  );

  // Game 7: Kantin RK Rush Callbacks
  const handleKantinComplete = useCallback(
    (score: number, servedCount: number) => {
      setKantinServedCount(servedCount);
      setFinalScore(score);
      setIsGameComplete(true);
      audioRef.current?.playVictory();
    },
    []
  );

  const handleKantinServeRight = useCallback(() => {
    audioRef.current?.playKantinBell();
  }, []);

  const handleKantinServeWrong = useCallback(() => {
    audioRef.current?.playPenalty();
  }, []);

  // Handlers 9 Fitur Eksklusif Mode Full
  const handlePlantTree = useCallback(
    (spot: ForestPlantSpot) => {
      if (plantedTreeIds.includes(spot.id)) return;
      audioRef.current?.playTreeGrow();
      setPlantedTreeIds((prev) => {
        if (prev.includes(spot.id)) return prev;
        const next = [...prev, spot.id];
        try {
          window.localStorage.setItem(TREES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (next.length >= FOREST_PLANT_SPOTS.length) {
          audioRef.current?.playVictory();
          showToast(
            `Forest Campus Lengkap! ${next.length}/10 pohon berhasil ditanam di ITERA!`
          );
        } else {
          showToast(
            `Bibit pohon tumbuh di ${spot.label}! (${next.length}/${FOREST_PLANT_SPOTS.length})`
          );
        }
        return next;
      });
    },
    [plantedTreeIds, showToast]
  );

  const handleFeedEmbung = useCallback(
    (embungId: "embung-c" | "embung-e", label: string) => {
      audioRef.current?.playSplash();
      feedNonceRef.current += 1;
      setFeedEmbungEvent({ embungId, nonce: feedNonceRef.current });
      showToast(`Bebek & ikan koi di ${label} berenang mendekati pakan!`);
    },
    [showToast]
  );

  const handleLaunchRocket = useCallback(() => {
    audioRef.current?.playRocketLaunch();
    setRocketLaunchNonce((n) => n + 1);
    showToast(
      "Roket Air UKM meluncur ke langit! Dongakkan kamera ke atas untuk mengikutinya!"
    );
  }, [showToast]);

  const handleToggleOrbitTurbo = useCallback(() => {
    audioRef.current?.playScienceZap();
    setOrbitTurbo((prev) => {
      const next = !prev;
      showToast(
        next
          ? "Orbit Tata Surya Science Park dipercepat 3x!"
          : "Orbit Tata Surya kembali ke kecepatan normal."
      );
      return next;
    });
  }, [showToast]);

  const handleToggleSeat = useCallback(
    (seat: CampusSeatSpec) => {
      audioRef.current?.playUiTap();
      setActiveSeat((prev) => {
        if (prev && prev.id === seat.id) {
          showToast("Berdiri kembali! Siap lanjut jelajah kampus.");
          return null;
        }
        setFreeRoamScooter(false);
        setRidingBus(false);
        showToast(
          `Duduk santai di ${seat.label}. Geser layar buat nikmati view 360 derajat!`
        );
        return seat;
      });
    },
    [showToast]
  );

  const handleStandUpSeat = useCallback(() => {
    setActiveSeat(null);
  }, []);

  // Otomatis berdiri jika naik skuter, naik bus, atau teleport ke gedung lain
  useEffect(() => {
    if (freeRoamScooter || ridingBus) {
      setActiveSeat(null);
    }
  }, [freeRoamScooter, ridingBus]);

  useEffect(() => {
    if (teleportTarget) {
      setActiveSeat(null);
    }
  }, [teleportTarget]);

  // Game 8: Arena Panahan UKM (Direct POV + Scope / Ngeker) Handlers
  const handleArcheryScopeChange = useCallback((scoping: boolean) => {
    isArcheryScopingRef.current = scoping;
    setIsArcheryScoping(scoping);
  }, []);

  const applyArcheryAimDelta = useCallback(
    (dx: number, dy: number, isTouch: boolean) => {
      const baseSens = isTouch ? 0.0046 : 0.0035;
      const sens = isArcheryScopingRef.current ? baseSens * 0.52 : baseSens;
      lookRef.current.yaw = Math.max(
        -0.62,
        Math.min(0.62, lookRef.current.yaw - dx * sens)
      );
      lookRef.current.pitch = Math.max(
        -0.28,
        Math.min(0.36, lookRef.current.pitch - dy * sens * 0.85)
      );
    },
    []
  );

  const handleArcheryShoot = useCallback(
    (power: number) => {
      if (isArrowFlying || archeryArrowsRef.current <= 0 || !sceneRef.current) {
        return;
      }
      const aimPoint = sceneRef.current.getArcheryAimPoint(power);
      audioRef.current?.playArrowShoot();
      archeryArrowsRef.current -= 1;
      setArcheryArrowsLeft(archeryArrowsRef.current);
      setIsArrowFlying(true);
      archeryShotNonceRef.current += 1;
      setArcheryShot({
        nonce: archeryShotNonceRef.current,
        targetX: aimPoint.targetX,
        targetY: aimPoint.targetY,
        power,
      });
    },
    [isArrowFlying]
  );

  const handleArcheryHit = useCallback(
    (points: number, label: string) => {
      setIsArrowFlying(false);
      archeryScoreRef.current += points;
      setArcheryScore(archeryScoreRef.current);
      setArcheryLastHit(label);
      if (points > 0) {
        audioRef.current?.playCheckpoint();
      } else {
        audioRef.current?.playPenalty();
      }
      if (archeryArrowsRef.current <= 0) {
        window.setTimeout(() => {
          setFinalScore(archeryScoreRef.current);
          setIsGameComplete(true);
          audioRef.current?.playVictory();
        }, 650);
      }
    },
    []
  );

  // Game 4 handlers
  const activeGeoRound = geoRounds[geoRoundIdx] ?? null;

  const handleGeoAnswer = (choiceId: ZoneId) => {
    if (!activeGeoRound || geoSelectedId !== null) return;
    setGeoSelectedId(choiceId);
    if (choiceId === activeGeoRound.target.id) {
      setGeoCorrectCount((prev) => prev + 1);
      audioRef.current?.playCheckpoint();
      showToast(`Benar! Itu ${activeGeoRound.target.name}.`);
    } else {
      audioRef.current?.playPenalty();
      showToast(`Lokasi tersebut adalah ${activeGeoRound.target.name}.`);
    }
  };

  const handleGeoNext = () => {
    if (geoRoundIdx + 1 >= geoRounds.length) {
      setFinalScore(geoCorrectCount * 250);
      setIsGameComplete(true);
      audioRef.current?.playVictory();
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
      audioRef.current?.playPenalty();
      setPhotoError(
        result.reason ?? "Gagal memotret, coba atur posisi kamera lagi."
      );
      return;
    }

    audioRef.current?.playShutter();
    const newPhoto: CapturedPhoto = {
      missionId: activePhotoMission.id,
      title: activePhotoMission.title,
      dataUrl: result.dataUrl,
    };
    const nextPhotos = [...capturedPhotos, newPhoto];
    setCapturedPhotos(nextPhotos);
    showToast(`Foto "${activePhotoMission.title}" tersimpan!`);

    if (photoMissionIdx + 1 >= PHOTO_HUNT_MISSIONS.length) {
      setFinalScore(nextPhotos.length * 300);
      setIsGameComplete(true);
      window.setTimeout(() => audioRef.current?.playVictory(), 180);
    } else {
      setPhotoMissionIdx((prev) => prev + 1);
    }
  };

  const currentGameMeta = useMemo(
    () => MINI_GAMES.find((m) => m.id === gameMode) ?? null,
    [gameMode]
  );

  const nearbyBusStop = useMemo(
    () => BUS_STOPS.find((s) => s.id === nearbyBusStopId) ?? null,
    [nearbyBusStopId]
  );

  const nearbyCat = useMemo(
    () => CAMPUS_CATS.find((c) => c.id === nearbyCatId) ?? null,
    [nearbyCatId]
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
          : gameMode === "kantin-rush"
            ? `Pesanan Terlayani: ${kantinServedCount}`
            : gameMode === "archery"
              ? `5 Anak Panah UKM`
              : `Waktu: ${formatTimer(elapsedSec)}`;
    const text = `Aku baru main "${title}" di Peta 3D Kampus ITERA 2027!\nSkor: ${finalScore} (${playerRank}) | ${extra}\n\nCoba kalahkan skorku di halaman Kampus Explore ITERA:`;
    const url = typeof window !== "undefined" ? window.location.href : "";

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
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

  // Analog Joystick callback
  const handleAnalogChange = useCallback(
    (x: number, y: number) => {
      analogDirRef.current = { x, y };
      syncInputVector();
    },
    [syncInputVector]
  );

  // Free-Look 360° Touch & Mouse Drag Handler on Canvas Wrapper (playable modes + archery POV)
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (showTopMenu) setShowTopMenu(false);
    if (showActionMenu) setShowActionMenu(false);
    const canLookDrag = isPlayableMode || gameMode === "archery";
    if (
      !canLookDrag ||
      showGamePicker ||
      isGameComplete ||
      showTutorial ||
      showTelescope ||
      showWishingBoard ||
      isSelfieMode
    ) {
      return;
    }
    if (lookPointerRef.current !== null) return;
    lookPointerRef.current = {
      id: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const lp = lookPointerRef.current;
    const canLookDrag = isPlayableMode || gameMode === "archery";
    if (!lp || e.pointerId !== lp.id || !canLookDrag) return;
    const dx = e.clientX - lp.lastX;
    const dy = e.clientY - lp.lastY;
    lp.lastX = e.clientX;
    lp.lastY = e.clientY;

    if (gameMode === "archery") {
      applyArcheryAimDelta(dx, dy, e.pointerType === "touch");
      return;
    }

    const sens = e.pointerType === "touch" ? 0.0068 : 0.0052;
    lookRef.current.yaw -= dx * sens;
    if (cameraPov === "first-person") {
      lookRef.current.pitch -= dy * sens * 0.8;
    } else {
      lookRef.current.pitch += dy * sens * 0.7;
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerRef.current && e.pointerId === lookPointerRef.current.id) {
      lookPointerRef.current = null;
    }
  };

  const selectedZone = selectedZoneId ? getZoneById(selectedZoneId) : null;
  const selectedZoneIdx = selectedZone
    ? CAMPUS_ZONES.findIndex((z) => z.id === selectedZone.id)
    : -1;

  const unlockedGameCount =
    qualityTier === "full"
      ? MINI_GAMES.length
      : MINI_GAMES.filter((g) => !g.fullOnly).length;

  const stageWrapperClass = isFullscreen
    ? "fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#020617]"
    : "relative overflow-hidden rounded-3xl border border-slate-200 bg-[#020617] shadow-2xl shadow-slate-900/20 dark:border-slate-800";

  return (
    <div ref={containerRef} className={stageWrapperClass}>
      {/* ===================================================================== */}
      {/* TOP ULTRA-CLEAN 1-ROW HUD BAR (Dropdown Menu + Aksi -> Layar HP Lega) */}
      {/* ===================================================================== */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-1.5 p-2 sm:p-3">
        {/* Left: 1 Tombol Dropdown Menu + Status Ringkas */}
        <div className="pointer-events-auto relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowTopMenu((prev) => !prev);
              setShowActionMenu(false);
            }}
            aria-expanded={showTopMenu}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-extrabold shadow-md backdrop-blur-md transition active:scale-95 sm:h-9 sm:px-3 sm:text-xs ${
              showTopMenu
                ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                : "border-white/20 bg-[#0F172A]/88 text-white hover:border-[#F59E0B]/70"
            }`}
          >
            <Menu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Menu</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${showTopMenu ? "rotate-180" : ""}`}
            />
          </button>

          {/* Mini Status Pill (Gedung/Kucing di Free-Roam atau Timer di Mini-Game) */}
          {gameMode === "free-roam" && (
            <div className="flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0F172A]/82 px-2.5 text-[11px] font-extrabold text-[#FDE68A] backdrop-blur-md sm:h-9">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#F59E0B]" />
                {visitedZones.length}/{CAMPUS_ZONES.length}
              </span>
              {qualityTier === "full" && (
                <span className="hidden items-center gap-1 border-l border-white/15 pl-1.5 text-amber-300 sm:inline-flex">
                  <PawPrint className="h-3 w-3 text-[#F59E0B]" />
                  {pettedCatIds.length}/{CAMPUS_CATS.length}
                </span>
              )}
            </div>
          )}

          {isPlayableMode && gameMode !== "free-roam" && !isGameComplete && (
            <div className="flex h-8 items-center gap-1.5 rounded-xl border border-[#F59E0B]/50 bg-[#0F172A]/90 px-2.5 text-[11px] font-extrabold text-[#F59E0B] backdrop-blur-md sm:h-9">
              <Timer className="h-3.5 w-3.5" />
              <span>{formatTimer(elapsedSec)}</span>
              {isBoosted && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] text-[#0F172A]">
                  <Zap className="h-2.5 w-2.5" />
                  BOOST
                </span>
              )}
            </div>
          )}

          {/* DROPDOWN MENU UTAMA (Mode, Mini-Game, Waktu, Audio, Performa, Panduan) */}
          {showTopMenu && (
            <div className="absolute left-0 top-10 z-40 max-h-[74dvh] w-64 overflow-y-auto rounded-2xl border border-white/15 bg-[#0F172A]/96 p-3 text-white shadow-2xl backdrop-blur-md sm:top-11">
              {/* Mode Jelajah / Orbit */}
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Mode Eksplorasi
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => startMode("free-roam")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    gameMode === "free-roam"
                      ? "bg-[#F59E0B] text-[#0F172A]"
                      : "bg-white/8 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  <Footprints className="h-3.5 w-3.5" />
                  Jelajah
                </button>
                <button
                  type="button"
                  onClick={() => startMode("explore")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    gameMode === "explore"
                      ? "bg-[#F59E0B] text-[#0F172A]"
                      : "bg-white/8 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Peta Orbit
                </button>
              </div>

              {/* Pilih Mini-Game */}
              <button
                type="button"
                onClick={() => {
                  setShowTopMenu(false);
                  setShowGamePicker(true);
                }}
                className="mt-2 flex w-full items-center justify-between rounded-xl border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-3 py-2 text-xs font-extrabold text-[#FDE68A] transition hover:bg-[#F59E0B] hover:text-[#0F172A]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Gamepad2 className="h-4 w-4" />
                  Pilih Mini-Game
                </span>
                <span className="rounded-full bg-[#0F172A]/60 px-2 py-0.5 text-[10px] text-[#FDE68A]">
                  {unlockedGameCount} Game
                </span>
              </button>

              {/* Suasana Waktu (Siang / Senja / Malam) */}
              {gameMode !== "energy-night" && (
                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Suasana Waktu
                  </p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1">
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
                        className={`inline-flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-extrabold transition ${
                          timeOfDay === id
                            ? "bg-[#F59E0B] text-[#0F172A]"
                            : "bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mode Performa (Ringan / Full) */}
              {onSwitchQualityTier && (
                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Mode Performa
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSwitchQualityTier("lite")}
                      className={`rounded-xl py-1.5 text-[11px] font-extrabold transition ${
                        qualityTier === "lite"
                          ? "bg-[#F59E0B] text-[#0F172A]"
                          : "bg-white/8 text-slate-300 hover:bg-white/15"
                      }`}
                    >
                      Ringan
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchQualityTier("full")}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-extrabold transition ${
                        qualityTier === "full"
                          ? "bg-[#F59E0B] text-[#0F172A]"
                          : "bg-white/8 text-slate-300 hover:bg-white/15"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      Full
                    </button>
                  </div>
                </div>
              )}

              {/* Audio + Panduan */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold transition ${
                    isMuted
                      ? "bg-white/8 text-slate-400 hover:bg-white/15 hover:text-white"
                      : "bg-[#F59E0B]/15 text-[#FDE68A] ring-1 ring-[#F59E0B]/40"
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  {isMuted ? "Mati" : "Musik"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowTopMenu(false);
                    setShowTutorial(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/8 px-2.5 py-2 text-[11px] font-extrabold text-slate-200 transition hover:bg-white/15 hover:text-white"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Panduan
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Hanya Aksi (Free-Roam) + POV + Fullscreen + Tutup */}
        <div className="pointer-events-auto relative flex items-center gap-1.5">
          {gameMode === "free-roam" && !ridingBus && !isSelfieMode && (
            <button
              type="button"
              onClick={() => {
                setShowActionMenu((prev) => !prev);
                setShowTopMenu(false);
              }}
              aria-expanded={showActionMenu}
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-extrabold shadow-md backdrop-blur-md transition active:scale-95 sm:h-9 sm:px-3 sm:text-xs ${
                showActionMenu || freeRoamScooter || avatarEmote !== "none"
                  ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                  : "border-white/20 bg-[#0F172A]/88 text-[#FDE68A] hover:border-[#F59E0B]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Aksi</span>
            </button>
          )}

          {isPlayableMode && !isSelfieMode && (
            <button
              type="button"
              onClick={cycleCameraPov}
              title="Ganti sudut pandang kamera (Tombol V)"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-sky-400/40 bg-[#0F172A]/88 px-2 text-[10px] font-extrabold text-sky-300 backdrop-blur-md transition hover:border-sky-300 hover:bg-sky-950/80 sm:h-9 sm:px-2.5 sm:text-[11px]"
            >
              {cameraPov === "first-person" ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <Video className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{getPovLabel(cameraPov)}</span>
              <span className="sm:hidden">
                {cameraPov === "first-person"
                  ? "1P"
                  : cameraPov === "drone"
                    ? "DR"
                    : "3P"}
              </span>
            </button>
          )}

          {/* Fullscreen + Auto-Landscape Mobile */}
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? "Keluar layar penuh" : "Mode layar penuh"}
            title={
              isTouchDevice
                ? "Layar penuh otomatis landscape"
                : "Mode layar penuh"
            }
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-[#0F172A]/88 text-white backdrop-blur-md transition hover:border-[#F59E0B] hover:text-[#F59E0B] sm:h-9 sm:w-9"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </button>

          {/* Tutup 3D */}
          <button
            type="button"
            onClick={handleCloseExperience}
            aria-label="Tutup Peta 3D"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/85 text-rose-200 backdrop-blur-md transition hover:bg-rose-800 hover:text-white sm:h-9 sm:w-auto sm:gap-1 sm:px-2.5"
          >
            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden text-xs font-bold sm:inline">Tutup</span>
          </button>

          {/* DROPDOWN AKSI FREE-ROAM (Skuter, Selfie, 4 Pose Emote, Teleport 25 Gedung) */}
          {showActionMenu && gameMode === "free-roam" && !ridingBus && (
            <div className="absolute right-0 top-10 z-40 max-h-[72dvh] w-64 overflow-y-auto rounded-2xl border border-[#F59E0B]/40 bg-[#0F172A]/96 p-3 text-white shadow-2xl backdrop-blur-md sm:top-11">
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold text-slate-300">
                <span>
                  Gedung:{" "}
                  <strong className="text-[#FDE68A]">
                    {visitedZones.length}/{CAMPUS_ZONES.length}
                  </strong>
                </span>
                {qualityTier === "full" && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <PawPrint className="h-3 w-3 text-[#F59E0B]" />
                      <strong className="text-amber-300">
                        {pettedCatIds.length}/{CAMPUS_CATS.length}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Trees className="h-3 w-3 text-emerald-400" />
                      <strong className="text-emerald-300">
                        {plantedTreeIds.length}/{FOREST_PLANT_SPOTS.length}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Skuter & Selfie */}
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsSelfieMode(false);
                    setShowActionMenu(false);
                    setFreeRoamScooter((prev) => {
                      const next = !prev;
                      if (next) {
                        setAvatarEmote("none");
                        audioRef.current?.playBoost();
                      } else {
                        audioRef.current?.playUiTap();
                      }
                      return next;
                    });
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    freeRoamScooter
                      ? "bg-emerald-500 text-[#0F172A]"
                      : "bg-white/10 text-slate-100 hover:bg-white/20"
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {freeRoamScooter ? "Turun Skuter" : "Skuter"}
                </button>
                <button
                  type="button"
                  onClick={handleToggleSelfie}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-2.5 py-2 text-xs font-extrabold text-[#0F172A] transition hover:bg-amber-400"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Selfie PNG
                </button>
              </div>

              {/* 4 Pose Emote */}
              <div className="mt-3 border-t border-white/10 pt-2.5">
                <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <Smile className="h-3 w-3 text-[#F59E0B]" />
                  Pose Avatar
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {EMOTE_OPTIONS.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setFreeRoamScooter(false);
                        setAvatarEmote(em.id);
                        audioRef.current?.playUiTap();
                      }}
                      className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                        avatarEmote === em.id
                          ? "bg-[#F59E0B] text-[#0F172A]"
                          : "bg-white/10 text-slate-200 hover:bg-white/20"
                      }`}
                    >
                      {em.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Teleport 25 Gedung */}
              <div className="mt-3 border-t border-white/10 pt-2.5">
                <label
                  htmlFor="campus-teleport-select"
                  className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400"
                >
                  Teleport Cepat (25 Gedung)
                </label>
                <select
                  id="campus-teleport-select"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleTeleportToZone(e.target.value as ZoneId);
                    }
                  }}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#131C31] px-2.5 py-2 text-xs font-bold text-slate-100 focus:border-[#F59E0B] focus:outline-none"
                >
                  <option value="" className="bg-[#0F172A] text-slate-200">
                    Pilih tujuan gedung...
                  </option>
                  {(
                    [
                      "akademik",
                      "kuliah-lab",
                      "fasilitas",
                      "alam-riset",
                    ] as ZoneGroup[]
                  ).map((groupKey) => (
                    <optgroup
                      key={groupKey}
                      label={ZONE_GROUP_LABELS[groupKey]}
                      className="bg-[#0F172A] text-amber-300"
                    >
                      {CAMPUS_ZONES.filter((z) => z.group === groupKey).map(
                        (z) => (
                          <option
                            key={z.id}
                            value={z.id}
                            className="bg-[#0F172A] text-slate-100"
                          >
                            {z.shortName}
                          </option>
                        )
                      )}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saran Rotate Landscape (khusus iPhone / browser yang memblokir lock rotasi) */}
      {isFullscreen && isTouchDevice && isPortrait && showRotateHint && (
        <div className="pointer-events-auto absolute inset-x-0 top-12 z-30 flex justify-center px-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#0F172A]/95 px-3 py-1.5 text-[11px] font-bold text-[#FDE68A] shadow-lg">
            <Smartphone className="h-3.5 w-3.5 shrink-0 rotate-90 text-[#F59E0B]" />
            <span>Miringkan HP ke landscape agar layar bermain makin lega.</span>
            <button
              type="button"
              onClick={() => setShowRotateHint(false)}
              aria-label="Tutup saran rotasi"
              className="ml-1 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CONTEXTUAL ACTION PILLS (BAWAH-TENGAH — TIDAK MENUTUPI LAYAR ATAS!)   */}
      {/* ===================================================================== */}
      {gameMode === "free-roam" && !isSelfieMode && (
        <div
          className={`pointer-events-none absolute z-20 flex flex-wrap items-center justify-center gap-1.5 px-2 ${
            ridingBus
              ? "inset-x-0 bottom-4"
              : "inset-x-24 bottom-4 sm:inset-x-44 sm:bottom-14"
          }`}
        >
          {ridingBus && (
            <button
              type="button"
              onClick={handleToggleRideBus}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-cyan-400/70 bg-cyan-950/92 px-3.5 py-1.5 text-[11px] font-extrabold text-cyan-200 shadow-lg backdrop-blur-md transition hover:bg-cyan-500 hover:text-[#0F172A]"
            >
              <Bus className="h-3.5 w-3.5" />
              Turun Bus ITERA
            </button>
          )}

          {!ridingBus && qualityTier === "full" && nearbyBusStop && (
            <button
              type="button"
              onClick={handleToggleRideBus}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-cyan-400/70 bg-[#0F172A]/95 px-3 py-1.5 text-[11px] font-extrabold text-cyan-300 shadow-lg backdrop-blur-md transition hover:bg-cyan-400 hover:text-[#0F172A]"
            >
              <Bus className="h-3.5 w-3.5" />
              Naik Bus ({nearbyBusStop.label})
            </button>
          )}

          {!ridingBus && qualityTier === "full" && nearbyCat && (
            <button
              type="button"
              onClick={() => handlePetCat(nearbyCat)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-500 px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] shadow-lg transition hover:bg-amber-400"
            >
              <PawPrint className="h-3.5 w-3.5" />
              Elus {nearbyCat.name}
            </button>
          )}

          {!ridingBus && nearbyZoneId === "oail" && (
            <button
              type="button"
              onClick={() => setShowTelescope(true)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-purple-400/70 bg-purple-950/92 px-3 py-1.5 text-[11px] font-extrabold text-purple-200 shadow-lg backdrop-blur-md transition hover:bg-purple-500 hover:text-white"
            >
              <Telescope className="h-3.5 w-3.5" />
              Teleskop OAIL
            </button>
          )}

          {!ridingBus &&
            qualityTier === "full" &&
            nearbyZoneId === "kantin-rk" && (
              <button
                type="button"
                onClick={() => startMode("kantin-rush")}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-orange-400/70 bg-orange-950/92 px-3 py-1.5 text-[11px] font-extrabold text-orange-200 shadow-lg backdrop-blur-md transition hover:bg-orange-500 hover:text-[#0F172A]"
              >
                <Utensils className="h-3.5 w-3.5" />
                Kantin RK Rush
              </button>
            )}

          {!ridingBus &&
            !freeRoamScooter &&
            qualityTier === "full" &&
            (activeSeat || fullInteractTarget?.kind === "seat") && (
              <button
                type="button"
                onClick={() => {
                  const seatTarget =
                    activeSeat ??
                    (fullInteractTarget?.kind === "seat"
                      ? fullInteractTarget.seat
                      : null);
                  if (seatTarget) handleToggleSeat(seatTarget);
                }}
                className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold shadow-lg backdrop-blur-md transition ${
                  activeSeat
                    ? "border-amber-400/80 bg-[#F59E0B] text-[#0F172A] hover:bg-amber-400"
                    : "border-emerald-400/70 bg-emerald-950/92 text-emerald-200 hover:bg-emerald-500 hover:text-[#0F172A]"
                }`}
              >
                <Armchair className="h-3.5 w-3.5" />
                {activeSeat
                  ? "Berdiri"
                  : `Duduk Santai (${fullInteractTarget?.kind === "seat" ? fullInteractTarget.seat.label : "Bangku"})`}
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "plant" && (
              <button
                type="button"
                onClick={() => handlePlantTree(fullInteractTarget.spot)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-400/70 bg-emerald-500 px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] shadow-lg transition hover:bg-emerald-400"
              >
                <Trees className="h-3.5 w-3.5" />
                Tanam Bibit ({plantedTreeIds.length}/{FOREST_PLANT_SPOTS.length})
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "rocket" && (
              <button
                type="button"
                onClick={handleLaunchRocket}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-rose-400/70 bg-rose-600 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-lg transition hover:bg-rose-500"
              >
                <Rocket className="h-3.5 w-3.5" />
                Luncurkan Roket Air
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "archery" && (
              <button
                type="button"
                onClick={() => startMode("archery")}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-lime-400/70 bg-lime-400 px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] shadow-lg transition hover:bg-lime-300"
              >
                <Target className="h-3.5 w-3.5" />
                Main Panahan UKM
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "wishing" && (
              <button
                type="button"
                onClick={() => setShowWishingBoard(true)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-[#0F172A]/95 px-3 py-1.5 text-[11px] font-extrabold text-[#FDE68A] shadow-lg backdrop-blur-md transition hover:bg-[#F59E0B] hover:text-[#0F172A]"
              >
                <MessageSquareHeart className="h-3.5 w-3.5" />
                Baca Mading Harapan
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "science" && (
              <button
                type="button"
                onClick={handleToggleOrbitTurbo}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-sky-400/70 bg-sky-950/92 px-3 py-1.5 text-[11px] font-extrabold text-sky-200 shadow-lg backdrop-blur-md transition hover:bg-sky-400 hover:text-[#0F172A]"
              >
                <Orbit className="h-3.5 w-3.5" />
                {orbitTurbo ? "Orbit Normal" : "Percepat Orbit (3x)"}
              </button>
            )}

          {!ridingBus &&
            qualityTier === "full" &&
            fullInteractTarget?.kind === "feed" && (
              <button
                type="button"
                onClick={() =>
                  handleFeedEmbung(
                    fullInteractTarget.embungId,
                    fullInteractTarget.label
                  )
                }
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-sky-400/70 bg-sky-500 px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] shadow-lg transition hover:bg-sky-400"
              >
                <Waves className="h-3.5 w-3.5" />
                Kasih Makan Ikan ({fullInteractTarget.label})
              </button>
            )}

          {nearbyZoneId && selectedZoneId !== nearbyZoneId && (
            <button
              type="button"
              onClick={() => setSelectedZoneId(nearbyZoneId)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/70 bg-[#0F172A]/95 px-3 py-1.5 text-[11px] font-extrabold text-[#FDE68A] shadow-lg backdrop-blur-md transition hover:bg-[#F59E0B] hover:text-[#0F172A]"
            >
              <Info className="h-3.5 w-3.5" />
              Info {getZoneById(nearbyZoneId).shortName}
            </button>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* ACTIVE MISSION SLIM PILL (Hanya 1 baris singkat saat Mini-Game aktif) */}
      {/* ===================================================================== */}
      {isPlayableMode && gameMode !== "free-roam" && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 top-12 z-20 flex justify-center px-3 sm:top-14">
          <div className="max-w-md truncate rounded-full border border-[#F59E0B]/40 bg-[#0F172A]/88 px-3 py-1 text-[11px] text-white shadow-lg backdrop-blur-md">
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
                — Ikuti panah emas!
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

            {gameMode === "bus-driver" &&
              BUS_DRIVER_MISSIONS[busMissionIndex] && (
                <span className="font-semibold text-slate-100">
                  <strong className="text-cyan-300">
                    Halte {busMissionIndex + 1}/{BUS_DRIVER_MISSIONS.length}:
                  </strong>{" "}
                  {BUS_DRIVER_MISSIONS[busMissionIndex].missionText}
                </span>
              )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-30 flex justify-center px-4 ${
            gameMode === "archery"
              ? "top-22 sm:top-14"
              : isPlayableMode && gameMode !== "free-roam"
                ? "top-20 sm:top-22"
                : "top-12 sm:top-14"
          }`}
        >
          <div className="rounded-xl border border-emerald-400/40 bg-[#0F172A]/95 px-3 py-1.5 text-center text-[11px] font-bold text-emerald-200 shadow-lg backdrop-blur-md sm:text-xs">
            {toastMsg}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* THREE.JS CANVAS + FREE-LOOK 360° POINTER TRACKING LAYER               */}
      {/* ===================================================================== */}
      <div
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        className={
          isFullscreen
            ? "relative h-full min-h-0 flex-1 w-full overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
            : "relative h-[440px] w-full overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing sm:h-[560px]"
        }
      >
        {/* Minimal First-Person Center Dot */}
        {isPlayableMode &&
          cameraPov === "first-person" &&
          !isSelfieMode &&
          !isGameComplete && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/75 ring-2 ring-[#0F172A]/50" />
            </div>
          )}

        <Canvas
          shadows={qualityTier === "full"}
          dpr={qualityTier === "full" ? [1, 1.5] : 1}
          resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
          camera={{
            position: OVERVIEW_CAMERA.position,
            fov: 46,
            near: 0.2,
            far: 560,
          }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <CampusScene
            ref={sceneRef}
            timeOfDay={timeOfDay}
            qualityTier={qualityTier}
            gameMode={gameMode}
            cameraPov={cameraPov}
            isFullscreen={isFullscreen}
            isArcheryScoping={isArcheryScoping}
            selectedZoneId={selectedZoneId}
            flyTarget={flyTarget}
            inputRef={inputRef}
            lookRef={lookRef}
            freeRoamScooter={freeRoamScooter}
            avatarEmote={avatarEmote}
            isSelfieMode={isSelfieMode}
            ridingBus={ridingBus}
            teleportTarget={teleportTarget}
            onNearbyZoneChange={handleNearbyZoneChange}
            onNearbyBusStopChange={setNearbyBusStopId}
            pettedCatIds={pettedCatIds}
            recentPetCatId={recentPetCatId}
            onNearbyCatChange={setNearbyCatId}
            onPetCat={handlePetCat}
            sprintIndex={sprintIndex}
            onSprintCheckpoint={handleSprintCheckpoint}
            onBoostChanged={setIsBoosted}
            onHurdlePenalty={handleHurdlePenalty}
            energizedZones={energizedZones}
            onEnergizeZone={handleEnergizeZone}
            scooterRingIndex={scooterRingIndex}
            onScooterRingPass={handleScooterRingPass}
            busMissionIndex={busMissionIndex}
            onBusMissionHit={handleBusMissionHit}
            feedEmbungEvent={feedEmbungEvent}
            rocketLaunchNonce={rocketLaunchNonce}
            plantedTreeIds={plantedTreeIds}
            onPlantTree={handlePlantTree}
            onOpenWishingBoard={() => setShowWishingBoard(true)}
            orbitTurbo={orbitTurbo}
            archeryShot={archeryShot}
            onArcheryHit={handleArcheryHit}
            onNearStageChange={setNearGsgStage}
            onFullInteractTargetChange={setFullInteractTarget}
            activeSeat={activeSeat}
            onStandUpSeat={handleStandUpSeat}
            isGameComplete={isGameComplete}
            onSelectZone={handleSelectZone}
            onJump={handleJumpSfx}
            onBoostPickup={handleBoostPickupSfx}
          />
        </Canvas>
      </div>

      {/* ===================================================================== */}
      {/* SELFIE MODE BOTTOM BAR (Pose Quick-Switch + Jepret PNG + Keluar)      */}
      {/* ===================================================================== */}
      {gameMode === "free-roam" && isSelfieMode && !selfiePreview && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-2xl border border-[#F59E0B]/50 bg-[#0F172A]/92 p-3 text-white shadow-2xl backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-center gap-1">
              {EMOTE_OPTIONS.map((em) => (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => {
                    setAvatarEmote(em.id);
                    audioRef.current?.playUiTap();
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                    avatarEmote === em.id
                      ? "bg-[#F59E0B] text-[#0F172A]"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  {em.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCaptureSelfie}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400 active:scale-95"
              >
                <Camera className="h-4 w-4" />
                Jepret Selfie PNG
              </button>
              <button
                type="button"
                onClick={() => setIsSelfieMode(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/20"
              >
                Keluar Selfie
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SELFIE PREVIEW MODAL (1-Klik Unduh PNG Berwatermark)                  */}
      {/* ===================================================================== */}
      {selfiePreview && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#F59E0B]/50 bg-[#0F172A] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <p className="font-display text-sm font-extrabold">
                Hasil Selfie Kampus • {selfiePreview.locationLabel}
              </p>
              <button
                type="button"
                onClick={() => setSelfiePreview(null)}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selfiePreview.dataUrl}
                alt={`Selfie di ${selfiePreview.locationLabel}`}
                className="w-full rounded-xl border border-white/10 object-contain"
              />
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelfiePreview(null)}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/15"
                >
                  Foto Lagi
                </button>
                <a
                  href={selfiePreview.dataUrl}
                  download={`selfie-itera-${selfiePreview.locationLabel.toLowerCase().replace(/\s+/g, "-")}.png`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-amber-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh PNG
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ZONE INFO CARD (Mode Orbit & Mode Jelajah Bebas)                      */}
      {/* ===================================================================== */}
      {(gameMode === "explore" || gameMode === "free-roam") &&
        selectedZone &&
        !isSelfieMode && (
          <div
            className={`absolute right-3 z-20 max-h-[62%] w-[calc(100%-1.5rem)] max-w-[340px] overflow-y-auto rounded-2xl border border-white/15 bg-[#0F172A]/95 text-white shadow-2xl backdrop-blur-md sm:right-4 sm:w-[360px] ${
              gameMode === "free-roam" ? "bottom-24 sm:bottom-20" : "bottom-16"
            }`}
          >
            {selectedZone.photoSrc && (
              <div className="relative h-28 w-full overflow-hidden bg-slate-900 sm:h-32">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedZone.photoSrc}
                  alt={selectedZone.photoAlt ?? selectedZone.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent" />
              </div>
            )}

            <div className="p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                    {selectedZone.category}
                  </p>
                  <h3 className="font-display text-sm font-extrabold text-white sm:text-base">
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

              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {selectedZone.description}
              </p>

              <div className="mt-2 flex flex-wrap gap-1">
                {selectedZone.buildings.map((b) => (
                  <span
                    key={b}
                    className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-200"
                  >
                    {b}
                  </span>
                ))}
              </div>

              <p className="mt-2 rounded-xl bg-amber-500/10 p-2 text-[11px] leading-relaxed text-[#FDE68A]">
                {selectedZone.funFact}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-white/10 pt-2.5">
                {selectedZone.id === "oail" && (
                  <button
                    type="button"
                    onClick={() => setShowTelescope(true)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-purple-400/50 bg-purple-600/30 px-2.5 text-[11px] font-extrabold text-purple-200 hover:bg-purple-600 hover:text-white"
                  >
                    <Telescope className="h-3.5 w-3.5" />
                    Teleskop OAIL
                  </button>
                )}

                {selectedZone.id === "kantin-rk" && qualityTier === "full" && (
                  <button
                    type="button"
                    onClick={() => startMode("kantin-rush")}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-orange-400/50 bg-orange-600/30 px-2.5 text-[11px] font-extrabold text-orange-200 hover:bg-orange-500 hover:text-[#0F172A]"
                  >
                    <Utensils className="h-3.5 w-3.5" />
                    Main Kantin Rush
                  </button>
                )}

                {gameMode === "free-roam" ? (
                  <button
                    type="button"
                    onClick={() => handleTeleportToZone(selectedZone.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#F59E0B] px-3 text-[11px] font-extrabold text-[#0F172A] hover:bg-amber-400"
                  >
                    Teleport ke Sini
                  </button>
                ) : (
                  <>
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
                  </>
                )}
              </div>
            </div>
          </div>
        )}

      {/* MODE ORBIT — QUICK JUMP BAR */}
      {gameMode === "explore" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#020617]/95 via-[#020617]/70 to-transparent px-3 pb-3 pt-6">
          <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={handleOverview}
              className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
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
                  className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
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
      )}

      {/* ===================================================================== */}
      {/* PLAYABLE CONTROLS: ANALOG 360° (MOBILE ONLY) vs KEYBOARD (DESKTOP)    */}
      {/* ===================================================================== */}
      {isPlayableMode && !isGameComplete && !isSelfieMode && !ridingBus && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-3 sm:p-5">
          {/* Mobile: Virtual Analog Joystick 360° */}
          {isTouchDevice ? (
            <div className="pointer-events-auto">
              <VirtualJoystick
                onChange={handleAnalogChange}
                size={isFullscreen ? 114 : 104}
              />
            </div>
          ) : (
            <div />
          )}

          {/* Desktop Keyboard Hint (atau Mobile Look Hint) */}
          {isTouchDevice ? (
            <div className="mb-1 hidden rounded-xl border border-white/10 bg-[#0F172A]/65 px-2.5 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur-xs sm:block">
              Geser sisi kanan layar untuk putar kamera 360°
            </div>
          ) : (
            <div className="rounded-xl border border-white/15 bg-[#0F172A]/80 px-3.5 py-1.5 text-[11px] font-semibold text-slate-300 backdrop-blur-md">
              <strong className="text-white">WASD</strong>{" "}
              {gameMode === "bus-driver" ? "Setir Bus" : "Gerak"} •{" "}
              <strong className="text-white">Drag Mouse / Q-E</strong> Putar
              Kamera •{" "}
              <strong className="text-[#F59E0B]">Space</strong>{" "}
              {gameMode === "bus-driver" ? "Klakson" : "Lompat"} •{" "}
              <strong className="text-sky-300">V</strong> Ganti POV (
              {getPovLabel(cameraPov)})
            </div>
          )}

          {/* Mobile: Tombol Lompat (atau Klakson saat mode Bus Driver!) */}
          {isTouchDevice ? (
            gameMode === "bus-driver" ? (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  audioRef.current?.playBusHorn();
                }}
                className="pointer-events-auto flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-cyan-200 bg-cyan-400 font-display text-[10px] font-extrabold text-[#0F172A] shadow-xl active:scale-90 select-none touch-none"
              >
                <Bus className="h-5 w-5" />
                <span>KLAKSON</span>
              </button>
            ) : (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  inputRef.current.jumpQueued = true;
                }}
                className="pointer-events-auto flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#FDE68A] bg-[#F59E0B] font-display text-[11px] font-extrabold text-[#0F172A] shadow-xl active:scale-90 select-none touch-none"
              >
                <ArrowUp className="h-5 w-5" />
                <span>LOMPAT</span>
              </button>
            )
          ) : (
            <div />
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME 4: GEOGUESSR MINI ITERA HUD                                      */}
      {/* ===================================================================== */}
      {gameMode === "geoguessr" && activeGeoRound && !isGameComplete && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-2.5 sm:p-4">
          <div className="pointer-events-auto mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#0F172A]/92 p-3.5 text-white shadow-2xl backdrop-blur-md sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                  GeoGuessr Mini • Ronde {geoRoundIdx + 1} / {geoRounds.length}
                </p>
                <p className="text-[11px] text-slate-300 sm:text-xs">
                  Putar kamera untuk mengamati bangunan, lalu tebak lokasinya:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGeoShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] hover:bg-white/15"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {geoShowHint ? "Tutup Petunjuk" : "Petunjuk"}
              </button>
            </div>

            {geoShowHint && (
              <p className="mt-2 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs text-[#FDE68A]">
                {activeGeoRound.target.geoHint}
              </p>
            )}

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:gap-2">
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
                    className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-bold transition sm:min-h-[42px] sm:px-3 sm:text-xs ${btnStyle}`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>

            {geoSelectedId !== null && (
              <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                <p className="text-xs font-semibold text-slate-300">
                  Skor:{" "}
                  <strong className="text-[#F59E0B]">
                    {geoCorrectCount}/{geoRoundIdx + 1} benar
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={handleGeoNext}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-extrabold text-[#0F172A] hover:bg-amber-400"
                >
                  {geoRoundIdx + 1 >= geoRounds.length
                    ? "Lihat Skor Akhir"
                    : "Lanjut"}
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-2.5 sm:p-4">
          <div className="pointer-events-auto mx-auto max-w-2xl rounded-2xl border border-white/15 bg-[#0F172A]/92 p-3.5 text-white shadow-2xl backdrop-blur-md sm:p-4">
            <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
                    Misi Foto {photoMissionIdx + 1}/{PHOTO_HUNT_MISSIONS.length}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                    Waktu: {activePhotoMission.requiredTimeLabel}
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
                <h3 className="mt-0.5 font-display text-sm font-extrabold">
                  {activePhotoMission.title}
                </h3>
                <p className="text-[11px] text-slate-300 sm:text-xs">
                  {activePhotoMission.instruction}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCapturePhoto}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400 active:scale-95 sm:text-sm"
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

            <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-2">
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

            {showPhotoAlbum && capturedPhotos.length > 0 && (
              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 sm:grid-cols-3">
                {capturedPhotos.map((p) => (
                  <div
                    key={p.missionId}
                    className="overflow-hidden rounded-xl border border-white/15 bg-slate-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.dataUrl}
                      alt={p.title}
                      className="h-16 w-full object-cover"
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
      {/* GAME 7: KANTIN RUMAH KAYU (RK) RUSH OVERLAY (MODE FULL)               */}
      {/* ===================================================================== */}
      {gameMode === "kantin-rush" && !isGameComplete && (
        <KantinRushOverlay
          onComplete={handleKantinComplete}
          onServeRight={handleKantinServeRight}
          onServeWrong={handleKantinServeWrong}
          onExit={() => startMode("free-roam")}
        />
      )}

      {/* ===================================================================== */}
      {/* GAME 8: ARENA PANAHAN UKM OVERLAY (MODE SCOPE / NGEKER POV)           */}
      {/* ===================================================================== */}
      {gameMode === "archery" && !isGameComplete && (
        <ArcheryOverlay
          arrowsLeft={archeryArrowsLeft}
          score={archeryScore}
          lastHitText={archeryLastHit}
          isArrowFlying={isArrowFlying}
          onScopeChange={handleArcheryScopeChange}
          onAimDelta={applyArcheryAimDelta}
          onShootPower={handleArcheryShoot}
          onExit={() => startMode("free-roam")}
        />
      )}

      {/* ===================================================================== */}
      {/* PAPAN MADING / POHON HARAPAN 3D LIVE MODAL (SUPABASE — MODE FULL)     */}
      {/* ===================================================================== */}
      {showWishingBoard && (
        <WishingBoardModal onClose={() => setShowWishingBoard(false)} />
      )}

      {/* ===================================================================== */}
      {/* SIMULATOR TELESKOP OAIL MODAL                                         */}
      {/* ===================================================================== */}
      {showTelescope && (
        <OailTelescopeModal
          onClose={() => setShowTelescope(false)}
          onLockTarget={() => audioRef.current?.playTelescopeLock()}
        />
      )}

      {/* ===================================================================== */}
      {/* TUTORIAL 2-SLIDE MODAL                                                */}
      {/* ===================================================================== */}
      {showTutorial && (
        <CampusTutorialModal
          isTouchDevice={isTouchDevice}
          qualityTier={qualityTier}
          onClose={handleCloseTutorial}
        />
      )}

      {/* ===================================================================== */}
      {/* MODAL PILIH 8 MINI-GAME + SWITCH MODE RINGAN / FULL                   */}
      {/* ===================================================================== */}
      {showGamePicker && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020617]/80 p-3 backdrop-blur-sm sm:p-4">
          <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0F172A] p-4 text-white shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-extrabold sm:text-xl">
                  Pilih Mini-Game &amp; Mode 3D ITERA
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Pilih salah satu dari 8 mini-game seru atau atur mode performa
                  HP di bawah ini:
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

            {/* Live Switcher Mode Ringan / Mode Full */}
            {onSwitchQualityTier && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <span className="font-semibold text-slate-300">
                  Mode Performa Aktif:
                </span>
                <div className="flex items-center gap-1 rounded-xl bg-slate-950/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => onSwitchQualityTier("lite")}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      qualityTier === "lite"
                        ? "bg-[#F59E0B] text-[#0F172A]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Mode Ringan
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchQualityTier("full")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      qualityTier === "full"
                        ? "bg-[#F59E0B] text-[#0F172A]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    Mode Full
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
              {MINI_GAMES.map((game) => {
                const isCurrent = gameMode === game.id;
                const needsUpgrade = Boolean(game.fullOnly && qualityTier === "lite");
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => startMode(game.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.99] sm:p-4 ${
                      isCurrent
                        ? "border-[#F59E0B] bg-amber-500/10"
                        : needsUpgrade
                          ? "border-white/10 bg-[#131C31]/70 hover:border-[#F59E0B]/60"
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
                      <h4 className="mt-2 font-display text-sm font-extrabold text-white">
                        {game.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {game.tagline}
                      </p>
                      {needsUpgrade && (
                        <p className="mt-2 text-[10px] font-extrabold text-[#FDE68A]">
                          Klik untuk beralih otomatis ke Mode Full &amp; main!
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => startMode("free-roam")}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition sm:p-4 ${
                  gameMode === "free-roam"
                    ? "border-[#F59E0B] bg-amber-500/10"
                    : "border-white/10 bg-white/5 hover:border-[#F59E0B]/60"
                }`}
              >
                <div>
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Jalan, Selfie &amp; Eksplor
                  </span>
                  <h4 className="mt-2 font-display text-sm font-extrabold text-white">
                    Jelajah Bebas (Tanpa Timer)
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Jalan santai, pose wisuda &amp; selfie PNG, teropong OAIL,
                    naik skuter/Bus ITERA, dan cari 10 kucing kampus.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* KARTU SKOR AKHIR / VICTORY OVERLAY                                    */}
      {/* ===================================================================== */}
      {isGameComplete && currentGameMeta && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-sm">
          <div className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-[#D4AF37]/50 bg-[#0F172A] p-5 text-center text-white shadow-2xl sm:p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B] ring-1 ring-[#F59E0B]/50 sm:h-14 sm:w-14">
              <Trophy className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <p className="mt-2.5 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
              Misi Selesai • {currentGameMeta.title}
            </p>
            <h3 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
              {playerRank}
            </h3>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-[#131C31] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Total Skor
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-[#F59E0B] sm:text-xl">
                  {finalScore.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#131C31] p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  {gameMode === "geoguessr"
                    ? "Akurasi Tebakan"
                    : gameMode === "photo-hunt"
                      ? "Album Foto"
                      : gameMode === "kantin-rush"
                        ? "Pesanan Terlayani"
                        : gameMode === "archery"
                          ? "Jumlah Panah"
                          : "Waktu Tempuh"}
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-emerald-400 sm:text-xl">
                  {gameMode === "geoguessr"
                    ? `${geoCorrectCount} / ${geoRounds.length}`
                    : gameMode === "photo-hunt"
                      ? `${capturedPhotos.length} / ${PHOTO_HUNT_MISSIONS.length}`
                      : gameMode === "kantin-rush"
                        ? `${kantinServedCount} porsi`
                        : gameMode === "archery"
                          ? "5 / 5 Panah"
                          : formatTimer(elapsedSec)}
                </p>
              </div>
            </div>

            {gameMode === "photo-hunt" && capturedPhotos.length > 0 && (
              <div className="mt-3.5 space-y-2 text-left">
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

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleShareScore}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-sm font-extrabold text-[#0F172A] transition hover:bg-amber-400"
              >
                <Share2 className="h-4 w-4" />
                Bagikan Skor
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => startMode(gameMode)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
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
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-[#FDE68A] hover:bg-white/15"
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
