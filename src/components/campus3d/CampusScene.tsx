"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  BUILDING_COLLIDERS,
  CAMPUS_ZONES,
  ENERGY_NIGHT_START,
  ENERGY_NODES,
  FREE_ROAM_START,
  MABA_SPRINT_CHECKPOINTS,
  MABA_SPRINT_START,
  OVERVIEW_CAMERA,
  SCOOTER_RACE_START,
  SCOOTER_RINGS,
  SPRINT_BOOST_PADS,
  SPRINT_HURDLES,
  WORLD_BOUNDS,
  getZoneById,
  type GameMode,
  type PhotoMission,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";
import { CampusBuildings } from "./CampusBuildings";
import { CampusLife } from "./CampusLife";

/** Cek tabrakan AABB avatar/skuter terhadap seluruh dinding bangunan */
function collidesWithBuildings(x: number, z: number, radius: number): boolean {
  for (let i = 0; i < BUILDING_COLLIDERS.length; i++) {
    const c = BUILDING_COLLIDERS[i];
    if (
      Math.abs(x - c.cx) < c.halfW + radius &&
      Math.abs(z - c.cz) < c.halfD + radius
    ) {
      return true;
    }
  }
  return false;
}

export type CameraPov = "third-person" | "first-person" | "drone";

export interface ControlInputState {
  /** Analog / Keyboard horizontal: -1 (kiri) .. +1 (kanan) relatif terhadap kamera */
  moveX: number;
  /** Analog / Keyboard vertical: -1 (maju/atas) .. +1 (mundur/bawah) relatif terhadap kamera */
  moveZ: number;
  jumpQueued: boolean;
  /** Putaran kamera horizontal dari tombol Q/E (-1..+1) */
  turnInput: number;
}

export interface LookState {
  /** Yaw kamera 360 derajat (0 = menghadap Selatan/+Z ke pusat kampus dari Gerbang) */
  yaw: number;
  /** Pitch kamera vertikal (radian) */
  pitch: number;
}

export interface CameraFlyTarget {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

export interface TeleportTarget {
  position: [number, number, number];
  nonce: number;
}

export interface PhotoCaptureResult {
  ok: boolean;
  reason?: string;
  dataUrl?: string;
}

export interface CampusSceneHandle {
  capturePhotoMission: (
    mission: PhotoMission,
    currentTime: TimeOfDay
  ) => PhotoCaptureResult;
}

interface CampusSceneProps {
  timeOfDay: TimeOfDay;
  gameMode: GameMode;
  cameraPov: CameraPov;
  isFullscreen: boolean;
  selectedZoneId: ZoneId | null;
  flyTarget: CameraFlyTarget | null;
  inputRef: MutableRefObject<ControlInputState>;
  lookRef: MutableRefObject<LookState>;
  // Free Roam
  freeRoamScooter: boolean;
  teleportTarget: TeleportTarget | null;
  onNearbyZoneChange: (zoneId: ZoneId | null) => void;
  // Game 1: Maba Sprint
  sprintIndex: number;
  onSprintCheckpoint: (nextIndex: number) => void;
  onBoostChanged: (active: boolean) => void;
  onHurdlePenalty: () => void;
  // Game 2: Energy Night
  energizedZones: ZoneId[];
  onEnergizeZone: (zoneId: ZoneId) => void;
  // Game 3: Scooter Race
  scooterRingIndex: number;
  onScooterRingPass: (nextIndex: number) => void;
  // Shared
  isGameComplete: boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  // Audio SFX callbacks
  onJump?: () => void;
  onBoostPickup?: () => void;
}

/** Pin 3D mengambang dengan Smart Proximity Label agar 25 gedung tetap bersih di layar HP */
function FloatingZonePin({
  zone,
  isSelected,
  isFreeRoam,
  onSelect,
}: {
  zone: (typeof CAMPUS_ZONES)[number];
  isSelected: boolean;
  isFreeRoam: boolean;
  onSelect: () => void;
}) {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh | null>(null);
  const [showLabel, setShowLabel] = useState(!isFreeRoam || isSelected);
  const lastCheckRef = useRef(0);
  const baseY =
    zone.id === "oail"
      ? 8.8
      : zone.id === "gku-1" || zone.id === "gku-2" || zone.id === "labtek-ozt"
        ? 7.2
        : 6.2;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.position.y =
        baseY + Math.sin(t * 2.4 + zone.position[0]) * 0.28;
      meshRef.current.rotation.y += 0.025;
    }

    if (t - lastCheckRef.current > 0.3) {
      lastCheckRef.current = t;
      if (isSelected) {
        if (!showLabel) setShowLabel(true);
        return;
      }
      const dist = Math.hypot(
        camera.position.x - zone.position[0],
        camera.position.z - zone.position[2]
      );
      const maxDist = isFreeRoam ? 52 : 210;
      const nextShow = dist < maxDist;
      if (nextShow !== showLabel) setShowLabel(nextShow);
    }
  });

  return (
    <group position={[zone.position[0], 0, zone.position[2]]}>
      <mesh
        ref={meshRef}
        position={[0, baseY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <octahedronGeometry args={[isSelected ? 0.85 : 0.6, 0]} />
        <meshStandardMaterial
          color={isSelected ? "#F59E0B" : "#FDE68A"}
          emissive={isSelected ? "#F59E0B" : "#D4AF37"}
          emissiveIntensity={isSelected ? 1.1 : 0.45}
          metalness={0.35}
          roughness={0.25}
        />
      </mesh>
      {showLabel && (
        <Html
          position={[0, baseY + 1.35, 0]}
          center
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={onSelect}
            className={`pointer-events-auto cursor-pointer whitespace-nowrap rounded-full border px-2 py-0.5 text-[9px] font-extrabold shadow-sm transition sm:text-[10px] ${
              isSelected
                ? "scale-105 border-[#F59E0B] bg-[#0F172A] text-[#F59E0B]"
                : "border-white/50 bg-[#0F172A]/82 text-white hover:border-[#F59E0B] hover:text-[#FDE68A]"
            }`}
          >
            {zone.shortName}
          </button>
        </Html>
      )}
    </group>
  );
}

/** Avatar Mahasiswa ITERA (frustumCulled=false agar tak pernah hilang saat rotasi landscape mobile!) */
function PlayerAvatarMesh({
  isScooter,
  isBoosted,
  walkPhaseRef,
}: {
  isScooter: boolean;
  isBoosted: boolean;
  walkPhaseRef: MutableRefObject<number>;
}) {
  const leftLegRef = useRef<THREE.Mesh | null>(null);
  const rightLegRef = useRef<THREE.Mesh | null>(null);

  useFrame(() => {
    const swing = isScooter ? 0 : Math.sin(walkPhaseRef.current) * 0.55;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
  });

  return (
    <group frustumCulled={false}>
      {/* Skuter Listrik ITERA */}
      {isScooter && (
        <group position={[0, 0.2, 0]} frustumCulled={false}>
          <mesh position={[0, 0.06, 0]} castShadow frustumCulled={false}>
            <boxGeometry args={[0.52, 0.12, 1.35]} />
            <meshStandardMaterial color="#0F172A" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.13, 0]} frustumCulled={false}>
            <boxGeometry args={[0.56, 0.05, 1.1]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.9}
            />
          </mesh>
          <mesh
            position={[0, 0.62, 0.52]}
            rotation={[-0.18, 0, 0]}
            castShadow
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.05, 0.05, 1.05, 6]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
          </mesh>
          <mesh
            position={[0, 1.1, 0.45]}
            rotation={[0, 0, Math.PI / 2]}
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.04, 0.04, 0.68, 6]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, 0.96, 0.56]} frustumCulled={false}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FDE68A"
              emissiveIntensity={1.6}
            />
          </mesh>
          <mesh
            position={[0, -0.02, 0.54]}
            rotation={[0, 0, Math.PI / 2]}
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh
            position={[0, -0.02, -0.52]}
            rotation={[0, 0, Math.PI / 2]}
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      )}

      {/* Tubuh Mahasiswa ITERA */}
      <group position={[0, isScooter ? 0.32 : 0, 0]} frustumCulled={false}>
        <mesh
          ref={leftLegRef}
          position={[-0.14, 0.28, 0]}
          castShadow
          frustumCulled={false}
        >
          <boxGeometry args={[0.18, 0.52, 0.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh
          ref={rightLegRef}
          position={[0.14, 0.28, 0]}
          castShadow
          frustumCulled={false}
        >
          <boxGeometry args={[0.18, 0.52, 0.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow frustumCulled={false}>
          <boxGeometry args={[0.56, 0.68, 0.36]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive={isBoosted ? "#F59E0B" : "#000000"}
            emissiveIntensity={isBoosted ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[0, 0.86, 0.19]} frustumCulled={false}>
          <boxGeometry args={[0.16, 0.56, 0.04]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[0, 0.88, -0.24]} castShadow frustumCulled={false}>
          <boxGeometry args={[0.38, 0.46, 0.18]} />
          <meshStandardMaterial color="#D4AF37" />
        </mesh>
        <mesh position={[0, 1.44, 0]} castShadow frustumCulled={false}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.62, 0]} frustumCulled={false}>
          <cylinderGeometry args={[0.28, 0.29, 0.16, 10]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, 1.56, 0.2]} frustumCulled={false}>
          <boxGeometry args={[0.34, 0.06, 0.22]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
      </group>
    </group>
  );
}

/** Beacon / Checkpoint Berputar untuk Maba Sprint & Energy Night */
function ObjectiveBeacon({
  position,
  color = "#F59E0B",
  label,
  completed = false,
}: {
  position: [number, number, number];
  color?: string;
  label?: string;
  completed?: boolean;
}) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const gemRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 4) * 0.12;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (gemRef.current) {
      gemRef.current.rotation.y += 0.04;
      gemRef.current.position.y = 1.65 + Math.sin(t * 3.2) * 0.25;
    }
  });

  const activeColor = completed ? "#10B981" : color;

  return (
    <group position={position}>
      <mesh
        ref={ringRef}
        position={[0, 0.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.15, 1.55, 24]} />
        <meshBasicMaterial color={activeColor} transparent opacity={0.9} />
      </mesh>
      {!completed && (
        <>
          <mesh position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.08, 0.85, 3.6, 12, 1, true]} />
            <meshBasicMaterial
              color={activeColor}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={gemRef} position={[0, 1.65, 0]}>
            <octahedronGeometry args={[0.45, 0]} />
            <meshStandardMaterial
              color={activeColor}
              emissive={activeColor}
              emissiveIntensity={1.2}
            />
          </mesh>
        </>
      )}
      {label && (
        <Html position={[0, 3.1, 0]} center zIndexRange={[8, 0]}>
          <div
            className={`pointer-events-none whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-extrabold shadow-sm ${
              completed
                ? "bg-emerald-600 text-white"
                : "bg-[#0F172A]/90 text-[#FDE68A] ring-1 ring-[#F59E0B]/70"
            }`}
          >
            {completed ? `${label} (Aktif)` : label}
          </div>
        </Html>
      )}
    </group>
  );
}

/** Cincin Balap Emas untuk Game 3: Skuter Keliling ITERA */
function RaceRingGate({
  position,
  rotY,
  isCurrent,
  isPassed,
  indexLabel,
}: {
  position: [number, number, number];
  rotY: number;
  isCurrent: boolean;
  isPassed: boolean;
  indexLabel: string;
}) {
  const torusRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    if (torusRef.current && isCurrent) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 4.5) * 0.08;
      torusRef.current.scale.set(s, s, s);
    }
  });

  if (isPassed) return null;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh ref={torusRef} position={[0, 1.45, 0]}>
        <torusGeometry args={[1.4, 0.16, 10, 24]} />
        <meshStandardMaterial
          color={isCurrent ? "#F59E0B" : "#94A3B8"}
          emissive={isCurrent ? "#F59E0B" : "#000000"}
          emissiveIntensity={isCurrent ? 1.3 : 0}
          transparent
          opacity={isCurrent ? 1 : 0.45}
        />
      </mesh>
      {isCurrent && (
        <Html position={[0, 3.3, 0]} center zIndexRange={[8, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full bg-[#F59E0B] px-2 py-0.5 text-[9px] font-extrabold text-[#0F172A] shadow-sm">
            {indexLabel}
          </span>
        </Html>
      )}
    </group>
  );
}

export const CampusScene = forwardRef<CampusSceneHandle, CampusSceneProps>(
  function CampusScene(
    {
      timeOfDay,
      gameMode,
      cameraPov,
      isFullscreen,
      selectedZoneId,
      flyTarget,
      inputRef,
      lookRef,
      freeRoamScooter,
      teleportTarget,
      onNearbyZoneChange,
      sprintIndex,
      onSprintCheckpoint,
      onBoostChanged,
      onHurdlePenalty,
      energizedZones,
      onEnergizeZone,
      scooterRingIndex,
      onScooterRingPass,
      isGameComplete,
      onSelectZone,
      onJump,
      onBoostPickup,
    },
    ref
  ) {
    const { camera, gl, scene } = useThree();
    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const snapCameraRef = useRef(false);

    // FIX MOBILE LANDSCAPE FULLSCREEN: sinkronkan ukuran WebGL & camera.aspect setelah rotasi!
    useEffect(() => {
      const syncViewport = () => {
        const parent = gl.domElement.parentElement;
        if (!parent) return;
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        if (w <= 0 || h <= 0) return;

        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        gl.setSize(w, h, false);
        gl.domElement.style.width = `${w}px`;
        gl.domElement.style.height = `${h}px`;

        if (camera instanceof THREE.PerspectiveCamera) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        }
        snapCameraRef.current = true;
      };

      const timers: number[] = [];
      const scheduleSync = () => {
        syncViewport();
        timers.push(window.setTimeout(syncViewport, 120));
        timers.push(window.setTimeout(syncViewport, 340));
        timers.push(window.setTimeout(syncViewport, 650));
      };

      scheduleSync();
      window.addEventListener("resize", scheduleSync);
      window.addEventListener("orientationchange", scheduleSync);
      document.addEventListener("fullscreenchange", scheduleSync);
      return () => {
        timers.forEach((id) => window.clearTimeout(id));
        window.removeEventListener("resize", scheduleSync);
        window.removeEventListener("orientationchange", scheduleSync);
        document.removeEventListener("fullscreenchange", scheduleSync);
      };
    }, [camera, gl, isFullscreen]);

    // Smooth camera fly-to refs (Orbit / GeoGuessr / Photo Hunt)
    const isFlyingRef = useRef(false);
    const goalPosRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
    const goalTargetRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));

    // Character physics refs (zero React re-renders per frame!)
    const isPlayableMode =
      gameMode === "free-roam" ||
      gameMode === "maba-sprint" ||
      gameMode === "energy-night" ||
      gameMode === "scooter-race";
    const avatarGroupRef = useRef<THREE.Group | null>(null);
    const radarRef = useRef<THREE.Group | null>(null);
    const avatarPosRef = useRef(new THREE.Vector3(...FREE_ROAM_START));
    const avatarVelYRef = useRef(0);
    const avatarYawRef = useRef(0);
    const walkPhaseRef = useRef(0);
    const boostUntilRef = useRef(0);
    const boostStateRef = useRef(false);
    const slowUntilRef = useRef(0);
    const lastHurdleHitRef = useRef(0);
    const lastBoostSfxRef = useRef(-10);
    const lastModeRef = useRef<GameMode>("explore");
    const lastNearbyZoneRef = useRef<ZoneId | null>(null);

    // Reset avatar spawn & camera yaw when switching playable modes
    useEffect(() => {
      if (lastModeRef.current !== gameMode) {
        lastModeRef.current = gameMode;
        if (gameMode === "free-roam") {
          avatarPosRef.current.set(...FREE_ROAM_START);
          lookRef.current.yaw = 0; // Menghadap Selatan ke dalam kampus
        } else if (gameMode === "maba-sprint") {
          avatarPosRef.current.set(...MABA_SPRINT_START);
          lookRef.current.yaw = -0.8;
        } else if (gameMode === "energy-night") {
          avatarPosRef.current.set(...ENERGY_NIGHT_START);
          lookRef.current.yaw = 0;
        } else if (gameMode === "scooter-race") {
          avatarPosRef.current.set(...SCOOTER_RACE_START);
          lookRef.current.yaw = 0;
        }
        avatarVelYRef.current = 0;
        avatarYawRef.current = lookRef.current.yaw;
        boostUntilRef.current = 0;
        slowUntilRef.current = 0;
        lastNearbyZoneRef.current = null;
        onNearbyZoneChange(null);
        if (boostStateRef.current) {
          boostStateRef.current = false;
          onBoostChanged(false);
        }
      }
    }, [gameMode, lookRef, onBoostChanged, onNearbyZoneChange]);

    // Teleport avatar saat user pilih Quick Teleport di mode Jelajah Bebas (ke titik bebas collider!)
    useEffect(() => {
      if (!teleportTarget || gameMode !== "free-roam") return;
      avatarPosRef.current.set(
        teleportTarget.position[0],
        0.2,
        teleportTarget.position[2]
      );
      avatarVelYRef.current = 0;
    }, [teleportTarget, gameMode]);

    // Trigger camera fly-to whenever flyTarget changes (non-playable modes)
    useEffect(() => {
      if (!flyTarget || isPlayableMode) return;
      goalPosRef.current.set(...flyTarget.position);
      goalTargetRef.current.set(...flyTarget.target);
      isFlyingRef.current = true;
    }, [flyTarget, isPlayableMode]);

    // Imperative Photo Hunt Capture API
    useImperativeHandle(
      ref,
      () => ({
        capturePhotoMission(
          mission: PhotoMission,
          currentTime: TimeOfDay
        ): PhotoCaptureResult {
          if (
            mission.requiredTime !== "any" &&
            currentTime !== mission.requiredTime
          ) {
            return {
              ok: false,
              reason: `Ubah suasana waktu ke "${mission.requiredTimeLabel}" terlebih dahulu sebelum menjepret!`,
            };
          }

          const targetZone = getZoneById(mission.targetZoneId);
          const worldTarget = new THREE.Vector3(
            targetZone.position[0],
            1.6,
            targetZone.position[2]
          );
          const dist = camera.position.distanceTo(worldTarget);
          const ndc = worldTarget.clone().project(camera);
          const isInFrame =
            ndc.z < 1 &&
            ndc.z > -1 &&
            Math.abs(ndc.x) <= 0.82 &&
            Math.abs(ndc.y) <= 0.82;

          if (!isInFrame) {
            return {
              ok: false,
              reason: `${targetZone.shortName} belum masuk di tengah layar kamera. Arahkan kamera (atau tap Quick Jump) ke ${targetZone.shortName}!`,
            };
          }
          if (dist > 135) {
            return {
              ok: false,
              reason: `Kamera masih terlalu jauh dari ${targetZone.shortName}. Dekatkan zoom sedikit lagi lalu jepret!`,
            };
          }

          gl.render(scene, camera);
          const dataUrl = gl.domElement.toDataURL("image/png");
          return { ok: true, dataUrl };
        },
      }),
      [camera, gl, scene]
    );

    // Main 60 FPS loop: Orbit Fly-To + Camera-Relative Playable Character + 3 POV Cameras
    useFrame((state, rawDelta) => {
      const delta = Math.min(rawDelta, 0.05);
      const elapsed = state.clock.getElapsedTime();

      // 1. Non-Playable Mode: Smooth Orbit Fly-To
      if (!isPlayableMode && isFlyingRef.current && controlsRef.current) {
        const lerpFactor = 1 - Math.exp(-5.2 * delta);
        camera.position.lerp(goalPosRef.current, lerpFactor);
        controlsRef.current.target.lerp(goalTargetRef.current, lerpFactor);
        controlsRef.current.update();
        if (
          camera.position.distanceTo(goalPosRef.current) < 0.18 &&
          controlsRef.current.target.distanceTo(goalTargetRef.current) < 0.18
        ) {
          isFlyingRef.current = false;
        }
      }

      // 2. Playable Mode: Free-Look 360° + Camera-Relative Movement + 3 POV Cameras
      if (isPlayableMode && avatarGroupRef.current) {
        const input = inputRef.current;
        const look = lookRef.current;

        // Keyboard Q/E rotation support
        if (input.turnInput !== 0) {
          look.yaw -= input.turnInput * 2.1 * delta;
        }

        // Clamp pitch per POV so camera never clips underground or flips
        if (cameraPov === "first-person") {
          look.pitch = THREE.MathUtils.clamp(look.pitch, -0.5, 0.55);
        } else if (cameraPov === "drone") {
          look.pitch = THREE.MathUtils.clamp(look.pitch, 0.52, 1.25);
        } else {
          look.pitch = THREE.MathUtils.clamp(look.pitch, 0.16, 1.05);
        }

        // Camera-relative horizontal basis vectors:
        // forward = (sin(yaw), cos(yaw)), right = (-cos(yaw), sin(yaw))
        const sinY = Math.sin(look.yaw);
        const cosY = Math.cos(look.yaw);

        let rawRight = input.moveX; // +1 = kanan layar
        let rawForward = -input.moveZ; // +1 = maju ke depan layar (W / analog atas)
        const mag = Math.hypot(rawRight, rawForward);
        if (mag > 1) {
          rawRight /= mag;
          rawForward /= mag;
        }

        const worldMoveX = sinY * rawForward - cosY * rawRight;
        const worldMoveZ = cosY * rawForward + sinY * rawRight;

        const isBoosted = elapsed < boostUntilRef.current;
        if (isBoosted !== boostStateRef.current) {
          boostStateRef.current = isBoosted;
          onBoostChanged(isBoosted);
        }

        const isSlowed = elapsed < slowUntilRef.current;
        const ridingScooter =
          gameMode === "scooter-race" ||
          (gameMode === "free-roam" && freeRoamScooter);
        const baseSpeed = ridingScooter ? 24.5 : 14.5;
        const speed =
          baseSpeed * (isBoosted ? 1.65 : 1) * (isSlowed ? 0.45 : 1);

        const pos = avatarPosRef.current;
        if (mag > 0.06 && !isGameComplete) {
          // Sliding AABB Collision terhadap semua dinding gedung (cek X & Z terpisah agar meluncur halus)
          const playerRadius = ridingScooter ? 0.72 : 0.55;
          const nextX = THREE.MathUtils.clamp(
            pos.x + worldMoveX * speed * delta,
            WORLD_BOUNDS.minX,
            WORLD_BOUNDS.maxX
          );
          if (!collidesWithBuildings(nextX, pos.z, playerRadius)) {
            pos.x = nextX;
          }
          const nextZ = THREE.MathUtils.clamp(
            pos.z + worldMoveZ * speed * delta,
            WORLD_BOUNDS.minZ,
            WORLD_BOUNDS.maxZ
          );
          if (!collidesWithBuildings(pos.x, nextZ, playerRadius)) {
            pos.z = nextZ;
          }

          const targetYaw = Math.atan2(worldMoveX, worldMoveZ);
          let diff = targetYaw - avatarYawRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          avatarYawRef.current += diff * Math.min(1, delta * 12);
          walkPhaseRef.current += delta * (isBoosted ? 16 : 11) * Math.min(1, mag);
        } else if (cameraPov === "first-person") {
          avatarYawRef.current = look.yaw;
        }

        // Jump physics
        if (input.jumpQueued) {
          input.jumpQueued = false;
          if (pos.y <= 0.05 && !isGameComplete) {
            avatarVelYRef.current = ridingScooter ? 8.2 : 9.0;
            onJump?.();
          }
        }
        avatarVelYRef.current -= 22 * delta;
        pos.y += avatarVelYRef.current * delta;
        if (pos.y < 0) {
          pos.y = 0;
          avatarVelYRef.current = 0;
        }

        avatarGroupRef.current.position.copy(pos);
        avatarGroupRef.current.rotation.y = avatarYawRef.current;
        avatarGroupRef.current.visible = cameraPov !== "first-person";

        // =================================================================
        // 3 SUDUT PANDANG KAMERA (Avatar selalu aman di tengah layar landscape!)
        // =================================================================
        if (cameraPov === "first-person") {
          const eyeY = pos.y + (ridingScooter ? 1.9 : 1.62);
          camera.position.set(pos.x, eyeY, pos.z);
          const cosP = Math.cos(look.pitch);
          const lookAtX = pos.x + sinY * cosP * 14;
          const lookAtY = eyeY + Math.sin(look.pitch) * 14;
          const lookAtZ = pos.z + cosY * cosP * 14;
          camera.lookAt(lookAtX, lookAtY, lookAtZ);
        } else {
          const isDrone = cameraPov === "drone";
          const dist = isDrone ? 34.0 : 9.2;
          const baseHeight = isDrone ? 2.4 : 1.45;
          const cosP = Math.cos(look.pitch);
          const desiredCam = new THREE.Vector3(
            pos.x - sinY * cosP * dist,
            Math.max(1.25, pos.y + baseHeight + Math.sin(look.pitch) * dist),
            pos.z - cosY * cosP * dist
          );
          // Fokuskan tepat di sekitar tubuh avatar agar tak pernah terpotong di layar landscape tipis!
          const lookAhead = isDrone ? 0.4 : 0.65;
          const desiredLook = new THREE.Vector3(
            pos.x + sinY * lookAhead,
            pos.y + (isDrone ? 0.9 : 1.1),
            pos.z + cosY * lookAhead
          );
          if (snapCameraRef.current) {
            camera.position.copy(desiredCam);
            snapCameraRef.current = false;
          } else {
            const camLerp = 1 - Math.exp(-9.5 * delta);
            camera.position.lerp(desiredCam, camLerp);
          }
          camera.lookAt(desiredLook);
        }

        // Determine active objective target for Radar Arrow & Collision Check
        let objectiveVec: THREE.Vector3 | null = null;

        if (gameMode === "free-roam") {
          let closestId: ZoneId | null = null;
          let closestDist = 14.5;
          for (const z of CAMPUS_ZONES) {
            const d = Math.hypot(
              pos.x - z.position[0],
              pos.z - z.position[2]
            );
            if (d < closestDist) {
              closestDist = d;
              closestId = z.id;
            }
          }
          if (closestId !== lastNearbyZoneRef.current) {
            lastNearbyZoneRef.current = closestId;
            onNearbyZoneChange(closestId);
          }
        } else if (gameMode === "maba-sprint" && !isGameComplete) {
          const cp = MABA_SPRINT_CHECKPOINTS[sprintIndex];
          if (cp) {
            objectiveVec = new THREE.Vector3(...cp.position);
            if (Math.hypot(pos.x - cp.position[0], pos.z - cp.position[2]) < 3.0) {
              onSprintCheckpoint(sprintIndex + 1);
            }
          }
          for (const [bx, , bz] of SPRINT_BOOST_PADS) {
            if (Math.hypot(pos.x - bx, pos.z - bz) < 2.0) {
              boostUntilRef.current = elapsed + 4.2;
              if (elapsed - lastBoostSfxRef.current > 1.2) {
                lastBoostSfxRef.current = elapsed;
                onBoostPickup?.();
              }
            }
          }
          if (pos.y < 0.65 && elapsed - lastHurdleHitRef.current > 1.2) {
            for (const h of SPRINT_HURDLES) {
              if (Math.hypot(pos.x - h.pos[0], pos.z - h.pos[2]) < 1.35) {
                lastHurdleHitRef.current = elapsed;
                slowUntilRef.current = elapsed + 1.1;
                onHurdlePenalty();
                break;
              }
            }
          }
        } else if (gameMode === "energy-night" && !isGameComplete) {
          let nearestDist = Infinity;
          for (const node of ENERGY_NODES) {
            if (energizedZones.includes(node.id)) continue;
            const d = Math.hypot(
              pos.x - node.position[0],
              pos.z - node.position[2]
            );
            if (d < 3.1) {
              onEnergizeZone(node.id);
              break;
            }
            if (d < nearestDist) {
              nearestDist = d;
              objectiveVec = new THREE.Vector3(...node.position);
            }
          }
        } else if (gameMode === "scooter-race" && !isGameComplete) {
          const ring = SCOOTER_RINGS[scooterRingIndex];
          if (ring) {
            objectiveVec = new THREE.Vector3(...ring.position);
            if (
              Math.hypot(pos.x - ring.position[0], pos.z - ring.position[2]) < 3.4
            ) {
              onScooterRingPass(scooterRingIndex + 1);
            }
          }
        }

        // Update Directional Radar Arrow (floating above avatar or ahead of horizon in 1st-person)
        if (radarRef.current) {
          if (objectiveVec && !isGameComplete) {
            radarRef.current.visible = true;
            if (cameraPov === "first-person") {
              radarRef.current.position.set(
                pos.x + sinY * 2.4,
                pos.y + 2.35,
                pos.z + cosY * 2.4
              );
            } else {
              radarRef.current.position.set(pos.x, pos.y + 2.75, pos.z);
            }
            const ang = Math.atan2(
              objectiveVec.x - pos.x,
              objectiveVec.z - pos.z
            );
            radarRef.current.rotation.y = ang;
          } else {
            radarRef.current.visible = false;
          }
        }
      }
    });

    // Sky & Lighting presets
    const skyBg =
      timeOfDay === "sunset"
        ? "#431407"
        : timeOfDay === "night"
          ? "#020617"
          : "#BAE6FD";
    const fogColor =
      timeOfDay === "sunset"
        ? "#9A3412"
        : timeOfDay === "night"
          ? "#090F1E"
          : "#DBEAFE";
    const sunColor =
      timeOfDay === "sunset"
        ? "#FB923C"
        : timeOfDay === "night"
          ? "#60A5FA"
          : "#FFFBEB";
    const sunIntensity =
      timeOfDay === "night"
        ? gameMode === "energy-night"
          ? 0.25 + energizedZones.length * 0.08
          : 0.45
        : timeOfDay === "sunset"
          ? 1.45
          : 1.85;
    const ambientIntensity =
      timeOfDay === "night"
        ? gameMode === "energy-night"
          ? 0.22 + energizedZones.length * 0.07
          : 0.35
        : timeOfDay === "sunset"
          ? 0.65
          : 0.85;

    return (
      <>
        <color attach="background" args={[skyBg]} />
        <fog attach="fog" args={[fogColor, 155, 380]} />

        {/* Pencahayaan Siang / Senja / Malam */}
        <ambientLight intensity={ambientIntensity} />
        <hemisphereLight
          args={[
            timeOfDay === "sunset"
              ? "#FDBA74"
              : timeOfDay === "night"
                ? "#1E3A8A"
                : "#E0F2FE",
            "#14532D",
            timeOfDay === "night" ? 0.35 : 0.6,
          ]}
        />
        <directionalLight
          position={
            timeOfDay === "sunset"
              ? [-95, 38, 52]
              : timeOfDay === "night"
                ? [55, 76, -48]
                : [75, 105, 65]
          }
          intensity={sunIntensity}
          color={sunColor}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-110}
          shadow-camera-right={110}
          shadow-camera-top={90}
          shadow-camera-bottom={-90}
        />

        {/* Langit Berbintang saat Malam */}
        {timeOfDay === "night" && (
          <Stars
            radius={185}
            depth={55}
            count={1200}
            factor={4.0}
            saturation={0.2}
            fade
            speed={0.6}
          />
        )}

        {/* OrbitControls hanya aktif di Mode Peta Orbit / GeoGuessr / Photo Hunt */}
        {!isPlayableMode && (
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.08}
            minDistance={12}
            maxDistance={215}
            minPolarAngle={0.22}
            maxPolarAngle={Math.PI / 2.25}
            onStart={() => {
              isFlyingRef.current = false;
            }}
          />
        )}

        {/* Dunia 3D Super Besar Seluruh Gedung ITERA (204x154) */}
        <CampusBuildings
          timeOfDay={timeOfDay}
          gameMode={gameMode}
          selectedZoneId={selectedZoneId}
          energizedZones={energizedZones}
          onSelectZone={(zId) => {
            if (gameMode === "explore" || gameMode === "free-roam") {
              onSelectZone(zId);
            }
          }}
        />

        {/* Kehidupan Kampus: 10 NPC Mahasiswa + Balon Chat Melebar & Lalu Lintas Motor/Mobil/Bus ITERA */}
        <CampusLife timeOfDay={timeOfDay} gameMode={gameMode} />

        {/* Pin 25 Gedung Mandiri (Smart Proximity Label — disembunyikan di GeoGuessr & Photo Hunt!) */}
        {(gameMode === "explore" || gameMode === "free-roam") &&
          CAMPUS_ZONES.map((zone) => (
            <FloatingZonePin
              key={zone.id}
              zone={zone}
              isSelected={selectedZoneId === zone.id}
              isFreeRoam={gameMode === "free-roam"}
              onSelect={() => onSelectZone(zone.id)}
            />
          ))}

        {/* Avatar & Radar (Jelajah Bebas & Game 1, 2, 3) */}
        {isPlayableMode && (
          <>
            <group ref={avatarGroupRef} frustumCulled={false}>
              <PlayerAvatarMesh
                isScooter={
                  gameMode === "scooter-race" ||
                  (gameMode === "free-roam" && freeRoamScooter)
                }
                isBoosted={boostStateRef.current}
                walkPhaseRef={walkPhaseRef}
              />
            </group>
            <group ref={radarRef} frustumCulled={false}>
              <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.26, 0.72, 6]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F59E0B"
                  emissiveIntensity={1.1}
                />
              </mesh>
            </group>
          </>
        )}

        {/* GAME 1: MABA TELAT KULIAH! */}
        {gameMode === "maba-sprint" && (
          <>
            {MABA_SPRINT_CHECKPOINTS[sprintIndex] && !isGameComplete && (
              <ObjectiveBeacon
                position={MABA_SPRINT_CHECKPOINTS[sprintIndex].position}
                color="#F59E0B"
                label={`${sprintIndex + 1}/5: ${MABA_SPRINT_CHECKPOINTS[sprintIndex].title}`}
              />
            )}
            {SPRINT_BOOST_PADS.map((p, idx) => (
              <group key={`boost-${idx}`} position={p}>
                <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.95, 16]} />
                  <meshStandardMaterial
                    color="#10B981"
                    emissive="#10B981"
                    emissiveIntensity={1.1}
                  />
                </mesh>
                <mesh position={[0, 0.45, 0]}>
                  <octahedronGeometry args={[0.32, 0]} />
                  <meshStandardMaterial
                    color="#6EE7B7"
                    emissive="#10B981"
                    emissiveIntensity={1.2}
                  />
                </mesh>
              </group>
            ))}
            {SPRINT_HURDLES.map((h, idx) => (
              <group
                key={`hurdle-${idx}`}
                position={h.pos}
                rotation={[0, h.rotY, 0]}
              >
                <mesh position={[0, 0.32, 0]} castShadow>
                  <boxGeometry args={[1.65, 0.52, 0.28]} />
                  <meshStandardMaterial color="#EA580C" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.42, 0]}>
                  <boxGeometry args={[1.68, 0.14, 0.3]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
              </group>
            ))}
          </>
        )}

        {/* GAME 2: NYALAKAN ENERGI KAMPUS! */}
        {gameMode === "energy-night" &&
          ENERGY_NODES.map((node) => (
            <ObjectiveBeacon
              key={node.id}
              position={node.position}
              color="#38BDF8"
              label={node.label}
              completed={energizedZones.includes(node.id)}
            />
          ))}

        {/* GAME 3: SKUTER KELILING ITERA */}
        {gameMode === "scooter-race" &&
          SCOOTER_RINGS.map((ring, idx) => (
            <RaceRingGate
              key={ring.id}
              position={ring.position}
              rotY={ring.rotY}
              isCurrent={idx === scooterRingIndex && !isGameComplete}
              isPassed={idx < scooterRingIndex || isGameComplete}
              indexLabel={`Ring ${idx + 1}/8 • ${ring.label}`}
            />
          ))}
      </>
    );
  }
);
