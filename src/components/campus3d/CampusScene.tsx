"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  ARCHERY_ARENA,
  BUILDING_COLLIDERS,
  BUS_DRIVER_MISSIONS,
  BUS_DRIVER_START,
  BUS_STOPS,
  CAMPUS_BUS_LOOP_POINTS,
  CAMPUS_CATS,
  CAMPUS_SEATS,
  CAMPUS_ZONES,
  EMBUNG_FEED_SPOTS,
  ENERGY_NIGHT_START,
  ENERGY_NODES,
  FOREST_PLANT_SPOTS,
  FREE_ROAM_START,
  GSG_STAGE_POS,
  MABA_SPRINT_CHECKPOINTS,
  MABA_SPRINT_START,
  OVERVIEW_CAMERA,
  SCIENCE_PARK_POS,
  SCOOTER_RACE_START,
  SCOOTER_RINGS,
  SPRINT_BOOST_PADS,
  SPRINT_HURDLES,
  WATER_ROCKET_POS,
  WISHING_BOARD_POS,
  WORLD_BOUNDS,
  getEmbungEBridgeHeight,
  getZoneById,
  type AvatarEmote,
  type CampusCatSpec,
  type CampusSeatSpec,
  type ForestPlantSpot,
  type GameMode,
  type PhotoMission,
  type QualityTier,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";
import { CampusBuildings } from "./CampusBuildings";
import { CampusLife } from "./CampusLife";
import { CampusSkyDome } from "./CampusSkyDome";
import { CampusEnvironmentProps } from "./CampusEnvironmentProps";
import { CampusCats } from "./CampusCats";
import {
  CampusFullWorldExtras,
  type ArcheryShotSpec,
} from "./CampusFullWorldExtras";
import { CampusAvatarDust } from "./CampusAvatarDust";
import { CampusFullAtmosphere } from "./CampusFullAtmosphere";
import { getBusSideDecalTexture } from "./campusTextures";

export type FullInteractTarget =
  | { kind: "seat"; seat: CampusSeatSpec }
  | { kind: "feed"; embungId: "embung-c" | "embung-e"; label: string }
  | { kind: "rocket" }
  | { kind: "archery" }
  | { kind: "plant"; spot: ForestPlantSpot }
  | { kind: "wishing" }
  | { kind: "science" };

/** Cek tabrakan AABB avatar/skuter/bus terhadap seluruh dinding bangunan */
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
  captureSelfie: (locationLabel: string) => string | null;
  getArcheryAimPoint: (power: number) => { targetX: number; targetY: number };
}

interface CampusSceneProps {
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  gameMode: GameMode;
  cameraPov: CameraPov;
  isFullscreen: boolean;
  isArcheryScoping: boolean;
  selectedZoneId: ZoneId | null;
  flyTarget: CameraFlyTarget | null;
  inputRef: MutableRefObject<ControlInputState>;
  lookRef: MutableRefObject<LookState>;
  // Free Roam
  freeRoamScooter: boolean;
  avatarEmote: AvatarEmote;
  isSelfieMode: boolean;
  ridingBus: boolean;
  teleportTarget: TeleportTarget | null;
  onNearbyZoneChange: (zoneId: ZoneId | null) => void;
  onNearbyBusStopChange: (stopId: string | null) => void;
  // Cat Collector (Mode Full)
  pettedCatIds: string[];
  recentPetCatId: string | null;
  onNearbyCatChange: (catId: string | null) => void;
  onPetCat: (cat: CampusCatSpec) => void;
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
  // Game 6: Bus Driver (Mode Full)
  busMissionIndex: number;
  onBusMissionHit: (nextIndex: number) => void;
  // 9 Fitur Eksklusif Mode Full
  feedEmbungEvent: { embungId: "embung-c" | "embung-e"; nonce: number } | null;
  rocketLaunchNonce: number;
  plantedTreeIds: string[];
  onPlantTree: (spot: ForestPlantSpot) => void;
  onOpenWishingBoard: () => void;
  orbitTurbo: boolean;
  archeryShot: ArcheryShotSpec | null;
  onArcheryHit: (points: number, label: string) => void;
  onNearStageChange: (near: boolean) => void;
  onFullInteractTargetChange: (target: FullInteractTarget | null) => void;
  // Fitur Duduk Santai di Semua Kursi (Khusus Mode Full)
  activeSeat: CampusSeatSpec | null;
  onStandUpSeat: () => void;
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
        <Html position={[0, baseY + 1.35, 0]} center zIndexRange={[10, 0]}>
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

/** Avatar Mahasiswa ITERA (mendukung Skuter, Bus Kampus, & 4 Pose Emote + Topi Wisuda!) */
function PlayerAvatarMesh({
  isScooter,
  isBus,
  isFull,
  headlightsOn,
  isBoosted,
  emote,
  walkPhaseRef,
}: {
  isScooter: boolean;
  isBus: boolean;
  isFull: boolean;
  headlightsOn: boolean;
  isBoosted: boolean;
  emote: AvatarEmote;
  walkPhaseRef: MutableRefObject<number>;
}) {
  const bodyRootRef = useRef<THREE.Group | null>(null);
  const leftLegRef = useRef<THREE.Mesh | null>(null);
  const rightLegRef = useRef<THREE.Mesh | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const busWheelRefs = useRef<(THREE.Group | null)[]>([]);
  const busDecalMap = useMemo(
    () => (isFull && isBus ? getBusSideDecalTexture() : null),
    [isFull, isBus]
  );

  useFrame(({ clock }) => {
    if (isBus) {
      if (isFull) {
        const spin = walkPhaseRef.current * 2.4;
        for (let i = 0; i < busWheelRefs.current.length; i++) {
          const w = busWheelRefs.current[i];
          if (w) w.rotation.x = spin;
        }
      }
      return;
    }
    const t = clock.getElapsedTime();
    const walkSwing = isScooter ? 0 : Math.sin(walkPhaseRef.current) * 0.55;
    const idleBreath = isFull ? Math.sin(t * 2.6) * 0.02 : 0;

    if (bodyRootRef.current) {
      const baseY = isScooter ? 0.32 : 0;
      if (emote === "sit" && !isScooter) {
        bodyRootRef.current.position.y = baseY - 0.24;
      } else if (emote === "celebrate" && !isScooter) {
        bodyRootRef.current.position.y = baseY + Math.abs(Math.sin(t * 7.5)) * 0.26;
      } else {
        bodyRootRef.current.position.y = baseY + idleBreath;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (emote === "sit" && !isScooter) {
        leftLegRef.current.rotation.x = -1.32;
        rightLegRef.current.rotation.x = -1.32;
      } else {
        leftLegRef.current.rotation.x = walkSwing;
        rightLegRef.current.rotation.x = -walkSwing;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (emote === "wave") {
        leftArmRef.current.rotation.set(0.1, 0, 0.12);
        rightArmRef.current.rotation.set(
          -0.25,
          0,
          -2.55 + Math.sin(t * 9.5) * 0.38
        );
      } else if (emote === "celebrate") {
        leftArmRef.current.rotation.set(
          -0.15,
          0,
          2.65 + Math.sin(t * 8.5) * 0.22
        );
        rightArmRef.current.rotation.set(
          -0.15,
          0,
          -2.65 - Math.sin(t * 8.5) * 0.22
        );
      } else if (emote === "grad") {
        leftArmRef.current.rotation.set(0.15, 0, 0.14);
        rightArmRef.current.rotation.set(-0.45, 0, -2.35);
      } else if (emote === "sit") {
        leftArmRef.current.rotation.set(-0.65, 0, 0.12);
        rightArmRef.current.rotation.set(-0.65, 0, -0.12);
      } else if (isScooter) {
        leftArmRef.current.rotation.set(-0.85, 0, 0.08);
        rightArmRef.current.rotation.set(-0.85, 0, -0.08);
      } else {
        leftArmRef.current.rotation.set(-walkSwing * 0.7, 0, 0.08);
        rightArmRef.current.rotation.set(walkSwing * 0.7, 0, -0.08);
      }
    }
  });

  // Mode Bus Kampus ITERA (Naik Bus atau Mini-Game Driver Bus!)
  if (isBus) {
    return (
      <group frustumCulled={false}>
        <mesh position={[0, 0.92, 0]} castShadow frustumCulled={false}>
          <boxGeometry args={[1.65, 1.4, 4.0]} />
          <meshStandardMaterial color="#0F172A" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.7, 0]} frustumCulled={false}>
          <boxGeometry args={[1.69, 0.28, 3.88]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {isFull && busDecalMap && (
          <>
            <mesh position={[0.855, 0.7, 0]} rotation={[0, Math.PI / 2, 0]} frustumCulled={false}>
              <planeGeometry args={[3.3, 0.48]} />
              <meshStandardMaterial map={busDecalMap} roughness={0.35} />
            </mesh>
            <mesh position={[-0.855, 0.7, 0]} rotation={[0, -Math.PI / 2, 0]} frustumCulled={false}>
              <planeGeometry args={[3.3, 0.48]} />
              <meshStandardMaterial map={busDecalMap} roughness={0.35} />
            </mesh>
          </>
        )}
        <mesh position={[0, 1.2, 0]} frustumCulled={false}>
          <boxGeometry args={[1.68, 0.5, 3.45]} />
          <meshStandardMaterial
            color={headlightsOn ? "#FDE68A" : "#38BDF8"}
            emissive={headlightsOn ? "#F59E0B" : "#000000"}
            emissiveIntensity={headlightsOn ? 0.65 : 0}
            roughness={isFull ? 0.14 : 0.35}
            metalness={isFull ? 0.45 : 0.1}
          />
        </mesh>
        {isFull &&
          [-0.94, 0.94].map((mx, i) => (
            <mesh key={`pmir-${i}`} position={[mx, 1.22, 1.72]} frustumCulled={false}>
              <boxGeometry args={[0.16, 0.28, 0.12]} />
              <meshStandardMaterial color="#1E293B" metalness={0.5} />
            </mesh>
          ))}
        <mesh position={[0, 1.72, 1.25]} frustumCulled={false}>
          <boxGeometry args={[1.05, 0.24, 0.4]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#F59E0B"
            emissiveIntensity={0.45}
          />
        </mesh>
        {[-0.54, 0.54].map((lx, i) => (
          <mesh key={i} position={[lx, 0.48, 2.02]} frustumCulled={false}>
            <boxGeometry args={[0.28, 0.18, 0.06]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive="#FDE68A"
              emissiveIntensity={headlightsOn ? 2.4 : 0.35}
            />
          </mesh>
        ))}
        {isFull &&
          [-0.54, 0.54].map((lx, i) => (
            <mesh key={`ptail-${i}`} position={[lx, 0.52, -2.02]} frustumCulled={false}>
              <boxGeometry args={[0.28, 0.15, 0.06]} />
              <meshStandardMaterial
                color="#DC2626"
                emissive="#EF4444"
                emissiveIntensity={headlightsOn ? 2.1 : 0.4}
              />
            </mesh>
          ))}
        {[
          [-0.82, 1.28],
          [0.82, 1.28],
          [-0.82, -1.28],
          [0.82, -1.28],
        ].map(([wx, wz], i) => (
          <group
            key={i}
            ref={(el) => {
              busWheelRefs.current[i] = el;
            }}
            position={[wx, 0.3, wz]}
            frustumCulled={false}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} frustumCulled={false}>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 10]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            {isFull && (
              <>
                <mesh rotation={[0, 0, Math.PI / 2]} frustumCulled={false}>
                  <cylinderGeometry args={[0.17, 0.17, 0.22, 8]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.68} roughness={0.25} />
                </mesh>
                <mesh frustumCulled={false}>
                  <boxGeometry args={[0.23, 0.32, 0.07]} />
                  <meshStandardMaterial color="#475569" metalness={0.55} />
                </mesh>
              </>
            )}
          </group>
        ))}
      </group>
    );
  }

  return (
    <group frustumCulled={false}>
      {/* Bayangan Kontak Halus di Bawah Kaki Avatar (Khusus Mode Full) */}
      {isFull && !isScooter && (
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
          <circleGeometry args={[0.4, 14]} />
          <meshBasicMaterial color="#0F172A" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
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
      <group
        ref={bodyRootRef}
        position={[0, isScooter ? 0.32 : 0, 0]}
        frustumCulled={false}
      >
        <mesh
          ref={leftLegRef}
          position={[-0.14, 0.28, 0]}
          castShadow
          frustumCulled={false}
        >
          {isFull ? (
            <capsuleGeometry args={[0.095, 0.34, 4, 8]} />
          ) : (
            <boxGeometry args={[0.18, 0.52, 0.2]} />
          )}
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>
        <mesh
          ref={rightLegRef}
          position={[0.14, 0.28, 0]}
          castShadow
          frustumCulled={false}
        >
          {isFull ? (
            <capsuleGeometry args={[0.095, 0.34, 4, 8]} />
          ) : (
            <boxGeometry args={[0.18, 0.52, 0.2]} />
          )}
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>

        {/* Jaket Almamater Navy-Gold */}
        <mesh position={[0, 0.85, 0]} castShadow frustumCulled={false}>
          {isFull ? (
            <capsuleGeometry args={[0.255, 0.28, 6, 12]} />
          ) : (
            <boxGeometry args={[0.56, 0.68, 0.36]} />
          )}
          <meshStandardMaterial
            color="#0F172A"
            roughness={0.72}
            emissive={isBoosted ? "#F59E0B" : "#000000"}
            emissiveIntensity={isBoosted ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[0, 0.86, isFull ? 0.22 : 0.19]} frustumCulled={false}>
          <boxGeometry args={[0.16, 0.5, 0.05]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.88, -0.25]} castShadow frustumCulled={false}>
          <boxGeometry args={[0.38, 0.46, 0.18]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.65} />
        </mesh>

        {/* Lengan Kiri (Artikulasi Emote & Jalan) */}
        <group
          ref={leftArmRef}
          position={[-0.35, 1.08, 0]}
          frustumCulled={false}
        >
          <mesh position={[0, -0.22, 0]} castShadow frustumCulled={false}>
            {isFull ? (
              <capsuleGeometry args={[0.075, 0.32, 4, 8]} />
            ) : (
              <boxGeometry args={[0.15, 0.46, 0.18]} />
            )}
            <meshStandardMaterial color="#0F172A" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.46, 0]} frustumCulled={false}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#FDBA74" />
          </mesh>
        </group>

        {/* Lengan Kanan (Artikulasi Emote & Jalan) */}
        <group
          ref={rightArmRef}
          position={[0.35, 1.08, 0]}
          frustumCulled={false}
        >
          <mesh position={[0, -0.22, 0]} castShadow frustumCulled={false}>
            {isFull ? (
              <capsuleGeometry args={[0.075, 0.32, 4, 8]} />
            ) : (
              <boxGeometry args={[0.15, 0.46, 0.18]} />
            )}
            <meshStandardMaterial color="#0F172A" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.46, 0]} frustumCulled={false}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#FDBA74" />
          </mesh>
          {/* Tabung Ijazah Wisuda saat emote "grad" */}
          {emote === "grad" && (
            <mesh
              position={[0.02, -0.52, 0.08]}
              rotation={[0.4, 0, 0.6]}
              frustumCulled={false}
            >
              <cylinderGeometry args={[0.055, 0.055, 0.42, 8]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          )}
        </group>

        {/* Kepala + Mata Ekspresif (Mode Full) */}
        <mesh position={[0, 1.44, 0]} castShadow frustumCulled={false}>
          <sphereGeometry args={[0.28, 14, 14]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.65} />
        </mesh>
        {isFull && (
          <>
            {[-0.09, 0.09].map((ex, i) => (
              <mesh
                key={`eye-${i}`}
                position={[ex, 1.46, 0.25]}
                frustumCulled={false}
              >
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color="#0F172A" roughness={0.18} />
              </mesh>
            ))}
            {/* Kerah Putih Kemeja & Emblem Emas Almamater */}
            <mesh position={[0, 1.15, 0.04]} frustumCulled={false}>
              <cylinderGeometry args={[0.14, 0.18, 0.1, 10]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
            </mesh>
            <mesh position={[-0.14, 0.96, 0.24]} frustumCulled={false}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.25} />
            </mesh>
          </>
        )}

        {/* Topi Mahasiswa / Topi Toga Wisuda */}
        {emote === "grad" ? (
          <group position={[0, 1.66, 0]} frustumCulled={false}>
            <mesh position={[0, 0, 0]} frustumCulled={false}>
              <cylinderGeometry args={[0.26, 0.27, 0.15, 10]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh
              position={[0, 0.1, 0]}
              rotation={[0, Math.PI / 4, 0]}
              frustumCulled={false}
            >
              <boxGeometry args={[0.62, 0.05, 0.62]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0.28, -0.02, 0.12]} frustumCulled={false}>
              <cylinderGeometry args={[0.025, 0.04, 0.24, 6]} />
              <meshStandardMaterial
                color="#F59E0B"
                emissive="#F59E0B"
                emissiveIntensity={0.4}
              />
            </mesh>
          </group>
        ) : (
          <>
            <mesh position={[0, 1.62, 0]} frustumCulled={false}>
              <cylinderGeometry args={[0.28, 0.29, 0.16, 10]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0, 1.56, 0.2]} frustumCulled={false}>
              <boxGeometry args={[0.34, 0.06, 0.22]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

/** Beacon / Checkpoint Berputar untuk Maba Sprint, Energy Night, & Bus Driver */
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
      qualityTier,
      gameMode,
      cameraPov,
      isFullscreen,
      isArcheryScoping,
      selectedZoneId,
      flyTarget,
      inputRef,
      lookRef,
      freeRoamScooter,
      avatarEmote,
      isSelfieMode,
      ridingBus,
      teleportTarget,
      onNearbyZoneChange,
      onNearbyBusStopChange,
      pettedCatIds,
      recentPetCatId,
      onNearbyCatChange,
      onPetCat,
      sprintIndex,
      onSprintCheckpoint,
      onBoostChanged,
      onHurdlePenalty,
      energizedZones,
      onEnergizeZone,
      scooterRingIndex,
      onScooterRingPass,
      busMissionIndex,
      onBusMissionHit,
      feedEmbungEvent,
      rocketLaunchNonce,
      plantedTreeIds,
      onPlantTree,
      onOpenWishingBoard,
      orbitTurbo,
      archeryShot,
      onArcheryHit,
      onNearStageChange,
      onFullInteractTargetChange,
      activeSeat,
      onStandUpSeat,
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

    // Precompute segmen rute keliling Bus Kampus ITERA untuk fitur "Naik Bus ITERA"
    const busLoop = useMemo(() => {
      const segs: {
        x1: number;
        z1: number;
        x2: number;
        z2: number;
        len: number;
        cumStart: number;
      }[] = [];
      let total = 0;
      for (let i = 0; i < CAMPUS_BUS_LOOP_POINTS.length; i++) {
        const a = CAMPUS_BUS_LOOP_POINTS[i];
        const b =
          CAMPUS_BUS_LOOP_POINTS[(i + 1) % CAMPUS_BUS_LOOP_POINTS.length];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        segs.push({
          x1: a[0],
          z1: a[1],
          x2: b[0],
          z2: b[1],
          len,
          cumStart: total,
        });
        total += len;
      }
      return { segs, total: Math.max(total, 1) };
    }, []);

    // FIX MOBILE LANDSCAPE FULLSCREEN: sinkronkan ukuran WebGL & camera.aspect setelah rotasi!
    useEffect(() => {
      const maxDpr = qualityTier === "full" ? 1.5 : 1;
      const syncViewport = () => {
        const parent = gl.domElement.parentElement;
        if (!parent) return;
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        if (w <= 0 || h <= 0) return;

        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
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
    }, [camera, gl, isFullscreen, qualityTier]);

    // Smooth camera fly-to refs (Orbit / GeoGuessr / Photo Hunt / Kantin Rush)
    const isFlyingRef = useRef(false);
    const goalPosRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
    const goalTargetRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));

    // Character physics refs (zero React re-renders per frame!)
    const isPlayableMode =
      gameMode === "free-roam" ||
      gameMode === "maba-sprint" ||
      gameMode === "energy-night" ||
      gameMode === "scooter-race" ||
      gameMode === "bus-driver";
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
    const lastNearbyStopRef = useRef<string | null>(null);
    const lastNearbyCatRef = useRef<string | null>(null);
    const lastNearStageRef = useRef(false);
    const lastFullTargetKeyRef = useRef("");
    const isMovingRef = useRef(false);
    const landedNonceRef = useRef(0);
    const busLoopProgressRef = useRef(0);
    const prevRidingBusRef = useRef(false);
    const prevActiveSeatRef = useRef<CampusSeatSpec | null>(null);

    // Sync Duduk Santai / Berdiri di Bangku Taman & Halte Bus (Khusus Mode Full)
    useEffect(() => {
      if (activeSeat && qualityTier === "full") {
        avatarPosRef.current.set(...activeSeat.seatPos);
        avatarYawRef.current = activeSeat.rotY;
        avatarVelYRef.current = 0;
      } else if (!activeSeat && prevActiveSeatRef.current) {
        avatarPosRef.current.set(...prevActiveSeatRef.current.standPos);
        avatarVelYRef.current = 0;
      }
      prevActiveSeatRef.current = activeSeat;
    }, [activeSeat, qualityTier]);

    // Sync Naik / Turun Bus ITERA (snap ke titik terdekat rute bus & turun aman di trotoar)
    useEffect(() => {
      if (ridingBus && !prevRidingBusRef.current) {
        const px = avatarPosRef.current.x;
        const pz = avatarPosRef.current.z;
        let bestProg = 0;
        let bestDist = Infinity;
        for (const seg of busLoop.segs) {
          const dx = seg.x2 - seg.x1;
          const dz = seg.z2 - seg.z1;
          const lenSq = dx * dx + dz * dz;
          const t =
            lenSq > 0.0001
              ? THREE.MathUtils.clamp(
                  ((px - seg.x1) * dx + (pz - seg.z1) * dz) / lenSq,
                  0,
                  1
                )
              : 0;
          const cx = seg.x1 + dx * t;
          const cz = seg.z1 + dz * t;
          const d = Math.hypot(px - cx, pz - cz);
          if (d < bestDist) {
            bestDist = d;
            bestProg = seg.cumStart + seg.len * t;
          }
        }
        busLoopProgressRef.current = bestProg;
      } else if (!ridingBus && prevRidingBusRef.current) {
        // Turun ke titik terdekat yang bebas gedung
        const px = avatarPosRef.current.x;
        const pz = avatarPosRef.current.z;
        let nearestStop = BUS_STOPS[0];
        let minD = Infinity;
        for (const st of BUS_STOPS) {
          const d = Math.hypot(px - st.position[0], pz - st.position[2]);
          if (d < minD) {
            minD = d;
            nearestStop = st;
          }
        }
        if (minD < 14) {
          avatarPosRef.current.set(...nearestStop.dropPos);
        } else {
          // Geser 2.2 unit ke samping bus jika aman
          const sideX = px + Math.cos(avatarYawRef.current) * 2.2;
          const sideZ = pz - Math.sin(avatarYawRef.current) * 2.2;
          if (!collidesWithBuildings(sideX, sideZ, 0.6)) {
            avatarPosRef.current.set(sideX, 0, sideZ);
          }
        }
      }
      prevRidingBusRef.current = ridingBus;
    }, [ridingBus, busLoop]);

    // Reset avatar spawn & camera yaw when switching playable modes
    useEffect(() => {
      if (lastModeRef.current !== gameMode) {
        lastModeRef.current = gameMode;
        if (gameMode === "free-roam") {
          avatarPosRef.current.set(...FREE_ROAM_START);
          lookRef.current.yaw = 0;
        } else if (gameMode === "maba-sprint") {
          avatarPosRef.current.set(...MABA_SPRINT_START);
          lookRef.current.yaw = -0.8;
        } else if (gameMode === "energy-night") {
          avatarPosRef.current.set(...ENERGY_NIGHT_START);
          lookRef.current.yaw = 0;
        } else if (gameMode === "scooter-race") {
          avatarPosRef.current.set(...SCOOTER_RACE_START);
          lookRef.current.yaw = 0;
        } else if (gameMode === "bus-driver") {
          avatarPosRef.current.set(...BUS_DRIVER_START);
          lookRef.current.yaw = 0;
        } else if (gameMode === "archery") {
          lookRef.current.yaw = 0;
          lookRef.current.pitch = 0;
          isFlyingRef.current = false;
          snapCameraRef.current = true;
        }
        avatarVelYRef.current = 0;
        avatarYawRef.current = lookRef.current.yaw;
        boostUntilRef.current = 0;
        slowUntilRef.current = 0;
        lastNearbyZoneRef.current = null;
        lastNearbyStopRef.current = null;
        lastNearbyCatRef.current = null;
        lastNearStageRef.current = false;
        lastFullTargetKeyRef.current = "";
        onNearbyZoneChange(null);
        onNearbyBusStopChange(null);
        onNearbyCatChange(null);
        onNearStageChange(false);
        onFullInteractTargetChange(null);
        if (boostStateRef.current) {
          boostStateRef.current = false;
          onBoostChanged(false);
        }
      }
    }, [
      gameMode,
      lookRef,
      onBoostChanged,
      onFullInteractTargetChange,
      onNearStageChange,
      onNearbyBusStopChange,
      onNearbyCatChange,
      onNearbyZoneChange,
    ]);

    // Teleport avatar saat user pilih Quick Teleport di mode Jelajah Bebas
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

    // Imperative Photo Hunt + Selfie PNG Watermark Capture API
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

        captureSelfie(locationLabel: string): string | null {
          try {
            gl.render(scene, camera);
            const src = gl.domElement;
            const out = document.createElement("canvas");
            const scale = Math.min(1, 1280 / Math.max(src.width, 1));
            out.width = Math.max(320, Math.round(src.width * scale));
            out.height = Math.max(240, Math.round(src.height * scale));
            const ctx = out.getContext("2d");
            if (!ctx) return src.toDataURL("image/png");

            ctx.drawImage(src, 0, 0, out.width, out.height);

            // Watermark Navy-Gold elegan di sisi bawah foto selfie
            const barH = Math.max(42, Math.round(out.height * 0.11));
            ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
            ctx.fillRect(0, out.height - barH, out.width, barH);
            ctx.fillStyle = "#F59E0B";
            ctx.fillRect(0, out.height - barH, out.width, 3);

            const padX = Math.max(14, Math.round(out.width * 0.025));
            const titleSize = Math.max(12, Math.round(barH * 0.34));
            const subSize = Math.max(10, Math.round(barH * 0.25));

            ctx.fillStyle = "#F59E0B";
            ctx.font = `800 ${titleSize}px sans-serif`;
            ctx.textBaseline = "middle";
            ctx.textAlign = "left";
            ctx.fillText(
              "EXPLORE ITERA 2027",
              padX,
              out.height - barH * 0.62
            );

            ctx.fillStyle = "#E2E8F0";
            ctx.font = `600 ${subSize}px sans-serif`;
            ctx.fillText(
              "Peta 3D Kampus Institut Teknologi Sumatera",
              padX,
              out.height - barH * 0.28
            );

            ctx.fillStyle = "#FFFFFF";
            ctx.font = `700 ${titleSize}px sans-serif`;
            ctx.textAlign = "right";
            ctx.fillText(
              locationLabel,
              out.width - padX,
              out.height - barH * 0.48
            );

            return out.toDataURL("image/png");
          } catch {
            return null;
          }
        },

        getArcheryAimPoint(power: number): { targetX: number; targetY: number } {
          const eyeX = ARCHERY_ARENA.standPos[0];
          const eyeY = 2.22;
          const eyeZ = ARCHERY_ARENA.standPos[2] + 0.55;
          const yaw = THREE.MathUtils.clamp(lookRef.current.yaw, -0.62, 0.62);
          const pitch = THREE.MathUtils.clamp(lookRef.current.pitch, -0.28, 0.36);
          const cosP = Math.cos(pitch);
          const dirX = Math.sin(yaw) * cosP;
          const dirY = Math.sin(pitch);
          const dirZ = Math.cos(yaw) * cosP;
          const planeZ = ARCHERY_ARENA.targetZ - 0.16;
          const tPlane = (planeZ - eyeZ) / Math.max(dirZ, 0.2);
          const normPow = THREE.MathUtils.clamp((power - 0.35) / 0.65, 0, 1);
          const gravityDrop =
            normPow >= 0.88 ? 0 : Math.pow(1 - normPow, 1.4) * 1.45;
          return {
            targetX: eyeX + dirX * tPlane,
            targetY: Math.max(0.35, eyeY + dirY * tPlane - gravityDrop),
          };
        },
      }),
      [camera, gl, lookRef, scene]
    );

    // Main 60 FPS loop: Scope FOV + Archery POV + Orbit Fly-To + Playable Character + Selfie Camera
    useFrame((state, rawDelta) => {
      const delta = Math.min(rawDelta, 0.05);
      const elapsed = state.clock.getElapsedTime();

      // 0. Smooth Camera FOV Zoom (Scope / Ngeker Panahan UKM <-> FOV normal 46°)
      if (camera instanceof THREE.PerspectiveCamera) {
        const targetFov =
          gameMode === "archery" && isArcheryScoping ? 26 : 46;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov += (targetFov - camera.fov) * Math.min(1, delta * 11);
          camera.updateProjectionMatrix();
        }
      }

      // 1. Archery Mode: Direct POV Pemanah (geser layar untuk membidik + tahan tombol kanan untuk ngeker)
      if (gameMode === "archery") {
        const look = lookRef.current;
        look.yaw = THREE.MathUtils.clamp(look.yaw, -0.62, 0.62);
        look.pitch = THREE.MathUtils.clamp(look.pitch, -0.28, 0.36);
        const eyeX = ARCHERY_ARENA.standPos[0];
        const eyeY = 2.22;
        const eyeZ = ARCHERY_ARENA.standPos[2] + 0.55;
        const cosP = Math.cos(look.pitch);
        const dirX = Math.sin(look.yaw) * cosP;
        const dirY = Math.sin(look.pitch);
        const dirZ = Math.cos(look.yaw) * cosP;
        camera.position.set(eyeX, eyeY, eyeZ);
        camera.lookAt(eyeX + dirX * 14, eyeY + dirY * 14, eyeZ + dirZ * 14);
        return;
      }

      // 2. Non-Playable Mode: Smooth Orbit Fly-To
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

      // 2. Playable Mode
      if (isPlayableMode && avatarGroupRef.current) {
        const input = inputRef.current;
        const look = lookRef.current;

        if (input.turnInput !== 0) {
          look.yaw -= input.turnInput * 2.1 * delta;
        }

        if (cameraPov === "first-person") {
          look.pitch = THREE.MathUtils.clamp(look.pitch, -1.05, 1.28);
        } else if (cameraPov === "drone") {
          look.pitch = THREE.MathUtils.clamp(look.pitch, 0.25, 1.25);
        } else {
          // Negatif = mendongak melihat ke atas (atap gedung, langit senja, & bintang)
          look.pitch = THREE.MathUtils.clamp(look.pitch, -0.95, 1.15);
        }

        const sinY = Math.sin(look.yaw);
        const cosY = Math.cos(look.yaw);
        const pos = avatarPosRef.current;

        const isDrivingBus = gameMode === "bus-driver";
        const isAutoRidingBus = gameMode === "free-roam" && ridingBus;
        const ridingScooter =
          !isDrivingBus &&
          !isAutoRidingBus &&
          (gameMode === "scooter-race" ||
            (gameMode === "free-roam" && freeRoamScooter));
        const isSittingOnBench =
          qualityTier === "full" &&
          gameMode === "free-roam" &&
          Boolean(activeSeat) &&
          !isAutoRidingBus &&
          !ridingScooter;

        if (isAutoRidingBus) {
          // Gerak otomatis mengikuti loop Bus Kampus ITERA
          busLoopProgressRef.current =
            (busLoopProgressRef.current + 12.2 * delta) % busLoop.total;
          walkPhaseRef.current += delta * 5.6;
          let rem = busLoopProgressRef.current;
          for (const seg of busLoop.segs) {
            if (rem <= seg.len) {
              const f = seg.len > 0 ? rem / seg.len : 0;
              pos.x = seg.x1 + (seg.x2 - seg.x1) * f;
              pos.z = seg.z1 + (seg.z2 - seg.z1) * f;
              pos.y = 0;
              avatarYawRef.current = Math.atan2(
                seg.x2 - seg.x1,
                seg.z2 - seg.z1
              );
              break;
            }
            rem -= seg.len;
          }
          avatarVelYRef.current = 0;
          input.jumpQueued = false;
          isMovingRef.current = false;
        } else if (isSittingOnBench && activeSeat) {
          const moveMag = Math.hypot(input.moveX, input.moveZ);
          if (moveMag > 0.16 || input.jumpQueued) {
            input.jumpQueued = false;
            pos.set(...activeSeat.standPos);
            avatarVelYRef.current = 0;
            onStandUpSeat();
          } else {
            pos.set(...activeSeat.seatPos);
            avatarYawRef.current = activeSeat.rotY;
            avatarVelYRef.current = 0;
            isMovingRef.current = false;
          }
        } else {
          let rawRight = input.moveX;
          let rawForward = -input.moveZ;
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
          const baseSpeed = isDrivingBus ? 22.5 : ridingScooter ? 24.5 : 14.5;
          const speed =
            baseSpeed * (isBoosted ? 1.65 : 1) * (isSlowed ? 0.45 : 1);

          if (mag > 0.06 && !isGameComplete && !isSelfieMode) {
            const playerRadius = isDrivingBus
              ? 0.95
              : ridingScooter
                ? 0.72
                : 0.55;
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
            walkPhaseRef.current +=
              delta * (isBoosted ? 16 : 11) * Math.min(1, mag);
          } else if (cameraPov === "first-person" && !isSelfieMode) {
            avatarYawRef.current = look.yaw;
          }

          // Ketinggian pijakan (mengikuti lengkungan Jembatan Kayu Embung E di Mode Full!)
          const groundY =
            qualityTier === "full" && !isDrivingBus
              ? getEmbungEBridgeHeight(pos.x, pos.z)
              : 0;

          // Jump physics (dimatikan saat nyetir Bus atau pose Selfie)
          if (input.jumpQueued) {
            input.jumpQueued = false;
            if (
              pos.y <= groundY + 0.08 &&
              !isGameComplete &&
              !isDrivingBus &&
              !isSelfieMode
            ) {
              avatarVelYRef.current = ridingScooter ? 8.2 : 9.0;
              onJump?.();
            }
          }
          avatarVelYRef.current -= 22 * delta;
          pos.y += avatarVelYRef.current * delta;
          if (pos.y < groundY) {
            if (avatarVelYRef.current < -3.2) {
              landedNonceRef.current += 1;
            }
            pos.y = groundY;
            avatarVelYRef.current = 0;
          }

          isMovingRef.current =
            mag > 0.15 &&
            pos.y <= groundY + 0.12 &&
            !isDrivingBus &&
            !isSelfieMode &&
            !isGameComplete;
        }

        avatarGroupRef.current.position.copy(pos);
        avatarGroupRef.current.rotation.y = avatarYawRef.current;
        avatarGroupRef.current.visible =
          isSelfieMode || cameraPov !== "first-person";

        // =================================================================
        // KAMERA SELFIE (DEPAN WAJAH AVATAR + LATAR GEDUNG) / 3 POV KAMERA
        // =================================================================
        if (isSelfieMode && gameMode === "free-roam" && !isAutoRidingBus) {
          const avSin = Math.sin(avatarYawRef.current);
          const avCos = Math.cos(avatarYawRef.current);
          // Kamera berdiri 3.9 unit tepat di depan avatar + sedikit geser samping agar gedung di belakang terlihat!
          const desiredCam = new THREE.Vector3(
            pos.x + avSin * 3.85 + avCos * 0.65,
            pos.y + 1.85,
            pos.z + avCos * 3.85 - avSin * 0.65
          );
          const desiredLook = new THREE.Vector3(
            pos.x,
            pos.y + 1.18,
            pos.z
          );
          const camLerp = 1 - Math.exp(-8.5 * delta);
          camera.position.lerp(desiredCam, camLerp);
          camera.lookAt(desiredLook);
        } else if (cameraPov === "first-person") {
          const eyeY =
            pos.y +
            (isDrivingBus || isAutoRidingBus ? 1.85 : ridingScooter ? 1.9 : 1.62);
          camera.position.set(pos.x, eyeY, pos.z);
          const cosP = Math.cos(look.pitch);
          const lookAtX = pos.x + sinY * cosP * 14;
          const lookAtY = eyeY + Math.sin(look.pitch) * 14;
          const lookAtZ = pos.z + cosY * cosP * 14;
          camera.lookAt(lookAtX, lookAtY, lookAtZ);
        } else {
          const isDrone = cameraPov === "drone";
          const baseDist = isDrone
            ? 34.0
            : isDrivingBus || isAutoRidingBus
              ? 12.2
              : 9.2;
          const baseHeight = isDrone ? 2.4 : 1.5;
          const upAngle = !isDrone && look.pitch < 0 ? -look.pitch : 0;
          const dist =
            upAngle > 0 ? baseDist * (1 - upAngle * 0.34) : baseDist;
          const cosP = Math.cos(Math.max(0, look.pitch));
          const desiredCamY =
            upAngle > 0
              ? Math.max(0.75, pos.y + baseHeight - Math.sin(upAngle) * 1.15)
              : Math.max(1.25, pos.y + baseHeight + Math.sin(look.pitch) * dist);
          const desiredCam = new THREE.Vector3(
            pos.x - sinY * cosP * dist,
            desiredCamY,
            pos.z - cosY * cosP * dist
          );
          const lookAhead = isDrone
            ? 0.4
            : 0.65 + (upAngle > 0 ? Math.sin(upAngle) * 6.0 : 0);
          const lookTargetY =
            pos.y +
            (isDrone ? 0.9 : 1.15) +
            (upAngle > 0 ? Math.tan(upAngle) * 10.5 : 0);
          const desiredLook = new THREE.Vector3(
            pos.x + sinY * lookAhead,
            lookTargetY,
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

        // Determine active objective target for Radar Arrow & Proximity Checks
        let objectiveVec: THREE.Vector3 | null = null;

        if (gameMode === "free-roam") {
          // Cek gedung terdekat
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

          // Cek Halte Bus & Kucing Kampus (hanya aktif di Mode Full)
          if (qualityTier === "full") {
            let closestStopId: string | null = null;
            let stopDist = 8.5;
            for (const st of BUS_STOPS) {
              const d = Math.hypot(
                pos.x - st.position[0],
                pos.z - st.position[2]
              );
              if (d < stopDist) {
                stopDist = d;
                closestStopId = st.id;
              }
            }
            if (closestStopId !== lastNearbyStopRef.current) {
              lastNearbyStopRef.current = closestStopId;
              onNearbyBusStopChange(closestStopId);
            }

            let closestCatId: string | null = null;
            let catDist = 6.8;
            if (!isAutoRidingBus) {
              for (const cat of CAMPUS_CATS) {
                const d = Math.hypot(
                  pos.x - cat.position[0],
                  pos.z - cat.position[2]
                );
                if (d < catDist) {
                  catDist = d;
                  closestCatId = cat.id;
                }
              }
            }
            if (closestCatId !== lastNearbyCatRef.current) {
              lastNearbyCatRef.current = closestCatId;
              onNearbyCatChange(closestCatId);
            }

            // 1. Panggung Konser Mini GSG (musik otomatis berubah saat dekat!)
            const isNearStage =
              Math.hypot(pos.x - GSG_STAGE_POS[0], pos.z - GSG_STAGE_POS[2]) <
              16.5;
            if (isNearStage !== lastNearStageRef.current) {
              lastNearStageRef.current = isNearStage;
              onNearStageChange(isNearStage);
            }

            // 2. Deteksi 1 Target Interaksi Mode Full terdekat (tetap rapi 1 tombol!)
            let nextFullTarget: FullInteractTarget | null = null;
            if (!isAutoRidingBus) {
              // Prioritas 0: Kursi / Bangku Taman / Halte Bus saat sangat dekat (khusus jalan kaki!)
              let closestSeat: CampusSeatSpec | null = null;
              if (!ridingScooter) {
                if (activeSeat) {
                  closestSeat = activeSeat;
                } else {
                  let seatDist = 2.65;
                  for (const seat of CAMPUS_SEATS) {
                    const d = Math.hypot(
                      pos.x - seat.seatPos[0],
                      pos.z - seat.seatPos[2]
                    );
                    if (d < seatDist) {
                      seatDist = d;
                      closestSeat = seat;
                    }
                  }
                }
              }

              // Prioritas 1: Petak Tanam Pohon Forest Campus yang belum ditanam
              let closestSpot: ForestPlantSpot | null = null;
              let spotDist = 5.6;
              for (const sp of FOREST_PLANT_SPOTS) {
                if (plantedTreeIds.includes(sp.id)) continue;
                const d = Math.hypot(
                  pos.x - sp.position[0],
                  pos.z - sp.position[2]
                );
                if (d < spotDist) {
                  spotDist = d;
                  closestSpot = sp;
                }
              }

              if (closestSeat) {
                nextFullTarget = { kind: "seat", seat: closestSeat };
              } else if (closestSpot) {
                nextFullTarget = { kind: "plant", spot: closestSpot };
              } else if (
                Math.hypot(
                  pos.x - WATER_ROCKET_POS[0],
                  pos.z - WATER_ROCKET_POS[2]
                ) < 8.5
              ) {
                nextFullTarget = { kind: "rocket" };
              } else if (
                Math.hypot(
                  pos.x - ARCHERY_ARENA.standPos[0],
                  pos.z - ARCHERY_ARENA.standPos[2]
                ) < 7.5
              ) {
                nextFullTarget = { kind: "archery" };
              } else if (
                Math.hypot(
                  pos.x - WISHING_BOARD_POS[0],
                  pos.z - WISHING_BOARD_POS[2]
                ) < 7.2
              ) {
                nextFullTarget = { kind: "wishing" };
              } else if (
                Math.hypot(
                  pos.x - SCIENCE_PARK_POS[0],
                  pos.z - SCIENCE_PARK_POS[2]
                ) < 9.5
              ) {
                nextFullTarget = { kind: "science" };
              } else {
                for (const feed of EMBUNG_FEED_SPOTS) {
                  const d = Math.hypot(
                    pos.x - feed.waterCenter[0],
                    pos.z - feed.waterCenter[2]
                  );
                  if (d < feed.triggerRadius) {
                    nextFullTarget = {
                      kind: "feed",
                      embungId: feed.id,
                      label: feed.label,
                    };
                    break;
                  }
                }
              }
            }

            const nextKey = nextFullTarget
              ? nextFullTarget.kind === "seat"
                ? `seat:${nextFullTarget.seat.id}`
                : nextFullTarget.kind === "plant"
                  ? `plant:${nextFullTarget.spot.id}`
                  : nextFullTarget.kind === "feed"
                    ? `feed:${nextFullTarget.embungId}`
                    : nextFullTarget.kind
              : "";
            if (nextKey !== lastFullTargetKeyRef.current) {
              lastFullTargetKeyRef.current = nextKey;
              onFullInteractTargetChange(nextFullTarget);
            }
          }
        } else if (gameMode === "maba-sprint" && !isGameComplete) {
          const cp = MABA_SPRINT_CHECKPOINTS[sprintIndex];
          if (cp) {
            objectiveVec = new THREE.Vector3(...cp.position);
            if (
              Math.hypot(pos.x - cp.position[0], pos.z - cp.position[2]) < 3.0
            ) {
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
              Math.hypot(pos.x - ring.position[0], pos.z - ring.position[2]) <
              3.4
            ) {
              onScooterRingPass(scooterRingIndex + 1);
            }
          }
        } else if (gameMode === "bus-driver" && !isGameComplete) {
          const mission = BUS_DRIVER_MISSIONS[busMissionIndex];
          if (mission) {
            objectiveVec = new THREE.Vector3(...mission.position);
            if (
              Math.hypot(
                pos.x - mission.position[0],
                pos.z - mission.position[2]
              ) < 4.5
            ) {
              onBusMissionHit(busMissionIndex + 1);
            }
          }
        }

        // Update Directional Radar Arrow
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
              radarRef.current.position.set(
                pos.x,
                pos.y + (isDrivingBus ? 3.2 : 2.75),
                pos.z
              );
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

    // Sky & Lighting presets (Senja kini hangat golden-peach cerah, serasi dengan CampusSkyDome!)
    const skyBg =
      timeOfDay === "sunset"
        ? "#FB923C"
        : timeOfDay === "night"
          ? "#020617"
          : "#BAE6FD";
    const fogColor =
      timeOfDay === "sunset"
        ? "#FED7AA"
        : timeOfDay === "night"
          ? "#090F1E"
          : "#DBEAFE";
    const sunColor =
      timeOfDay === "sunset"
        ? "#FDE68A"
        : timeOfDay === "night"
          ? "#60A5FA"
          : "#FFFBEB";
    const sunIntensity =
      timeOfDay === "night"
        ? gameMode === "energy-night"
          ? 0.25 + energizedZones.length * 0.08
          : 0.45
        : timeOfDay === "sunset"
          ? 1.75
          : 1.85;
    const ambientIntensity =
      timeOfDay === "night"
        ? gameMode === "energy-night"
          ? 0.22 + energizedZones.length * 0.07
          : 0.35
        : timeOfDay === "sunset"
          ? 0.84
          : 0.85;

    const headlightsOn = timeOfDay === "night" || timeOfDay === "sunset";

    return (
      <>
        <color attach="background" args={[skyBg]} />
        <fog attach="fog" args={[fogColor, 175, 420]} />

        {/* Kubah Langit Gradasi Estetik (Siang / Senja Indigo-Peach-Gold / Malam) + Awan */}
        <CampusSkyDome timeOfDay={timeOfDay} qualityTier={qualityTier} />

        {/* Pencahayaan Siang / Senja / Malam */}
        <ambientLight intensity={ambientIntensity} />
        <hemisphereLight
          args={[
            timeOfDay === "sunset"
              ? "#FDE68A"
              : timeOfDay === "night"
                ? "#1E3A8A"
                : "#E0F2FE",
            timeOfDay === "sunset" ? "#7C2D12" : "#14532D",
            timeOfDay === "night" ? 0.35 : 0.72,
          ]}
        />
        <directionalLight
          position={
            timeOfDay === "sunset"
              ? [-115, 28, -16]
              : timeOfDay === "night"
                ? [55, 76, -48]
                : [75, 105, 65]
          }
          intensity={sunIntensity}
          color={sunColor}
          castShadow={qualityTier === "full"}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0003}
          shadow-normalBias={0.04}
          shadow-camera-left={-110}
          shadow-camera-right={110}
          shadow-camera-top={90}
          shadow-camera-bottom={-90}
        />

        {/* Langit Berbintang saat Malam */}
        {timeOfDay === "night" && (
          <Stars
            radius={195}
            depth={55}
            count={qualityTier === "full" ? 1200 : 480}
            factor={4.0}
            saturation={0.2}
            fade
            speed={0.6}
          />
        )}

        {/* OrbitControls hanya aktif di Mode Peta Orbit / GeoGuessr / Photo Hunt / Kantin Rush */}
        {!isPlayableMode && gameMode !== "archery" && (
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.08}
            minDistance={12}
            maxDistance={215}
            minPolarAngle={0.18}
            maxPolarAngle={Math.PI / 2.02}
            onStart={() => {
              isFlyingRef.current = false;
            }}
          />
        )}

        {/* Dunia 3D Super Besar Seluruh Gedung ITERA (204x154) */}
        <CampusBuildings
          timeOfDay={timeOfDay}
          qualityTier={qualityTier}
          gameMode={gameMode}
          selectedZoneId={selectedZoneId}
          energizedZones={energizedZones}
          onSelectZone={(zId) => {
            if (gameMode === "explore" || gameMode === "free-roam") {
              onSelectZone(zId);
            }
          }}
        />

        {/* Detail Lingkungan Ekstra, Atmosfer PMREM/Rumput Angin, Lalu Lintas, NPC, 10 Kucing & 9 Fitur Mode Full! */}
        {qualityTier === "full" && (
          <>
            <CampusFullAtmosphere timeOfDay={timeOfDay} />
            <CampusEnvironmentProps timeOfDay={timeOfDay} />
            <CampusLife
              timeOfDay={timeOfDay}
              gameMode={gameMode}
              hideMainBus={gameMode === "bus-driver" || ridingBus}
            />
            <CampusCats
              gameMode={gameMode}
              pettedCatIds={pettedCatIds}
              recentPetCatId={recentPetCatId}
              onPetCat={onPetCat}
            />
            <CampusFullWorldExtras
              timeOfDay={timeOfDay}
              gameMode={gameMode}
              feedEmbungEvent={feedEmbungEvent}
              rocketLaunchNonce={rocketLaunchNonce}
              plantedTreeIds={plantedTreeIds}
              onPlantTree={onPlantTree}
              onOpenWishingBoard={onOpenWishingBoard}
              orbitTurbo={orbitTurbo}
              archeryShot={archeryShot}
              onArcheryHit={onArcheryHit}
            />
          </>
        )}

        {/* Partikel Debu Lari & Mendarat Avatar (Khusus Mode Full) */}
        {isPlayableMode && qualityTier === "full" && (
          <CampusAvatarDust
            avatarPosRef={avatarPosRef}
            isMovingRef={isMovingRef}
            landedNonceRef={landedNonceRef}
          />
        )}

        {/* Pin 25 Gedung Mandiri (Disembunyikan di GeoGuessr, Photo Hunt, Kantin Rush, & Selfie) */}
        {(gameMode === "explore" || gameMode === "free-roam") &&
          !isSelfieMode &&
          CAMPUS_ZONES.map((zone) => (
            <FloatingZonePin
              key={zone.id}
              zone={zone}
              isSelected={selectedZoneId === zone.id}
              isFreeRoam={gameMode === "free-roam"}
              onSelect={() => onSelectZone(zone.id)}
            />
          ))}

        {/* Avatar / Skuter / Bus ITERA & Radar */}
        {isPlayableMode && (
          <>
            <group ref={avatarGroupRef} frustumCulled={false}>
              <PlayerAvatarMesh
                isScooter={
                  gameMode === "scooter-race" ||
                  (gameMode === "free-roam" && freeRoamScooter && !ridingBus)
                }
                isBus={
                  gameMode === "bus-driver" ||
                  (gameMode === "free-roam" && ridingBus)
                }
                headlightsOn={headlightsOn}
                isBoosted={boostStateRef.current}
                emote={
                  activeSeat
                    ? "sit"
                    : gameMode === "free-roam"
                      ? avatarEmote
                      : "none"
                }
                walkPhaseRef={walkPhaseRef}
                isFull={qualityTier === "full"}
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
                <mesh position={[0, 0.32, 0]} castShadow={qualityTier === "full"}>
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

        {/* GAME 6: DRIVER BUS ITERA! (MODE FULL) */}
        {gameMode === "bus-driver" &&
          BUS_DRIVER_MISSIONS[busMissionIndex] &&
          !isGameComplete && (
            <ObjectiveBeacon
              position={BUS_DRIVER_MISSIONS[busMissionIndex].position}
              color="#06B6D4"
              label={`${busMissionIndex + 1}/${BUS_DRIVER_MISSIONS.length}: ${BUS_DRIVER_MISSIONS[busMissionIndex].title}`}
            />
          )}
      </>
    );
  }
);
