"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  CAMPUS_ZONES,
  ENERGY_NIGHT_START,
  ENERGY_NODES,
  MABA_SPRINT_CHECKPOINTS,
  MABA_SPRINT_START,
  OVERVIEW_CAMERA,
  SCOOTER_RACE_START,
  SCOOTER_RINGS,
  SPRINT_BOOST_PADS,
  SPRINT_HURDLES,
  getZoneById,
  type GameMode,
  type PhotoMission,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";
import { CampusBuildings } from "./CampusBuildings";

export interface ControlInputState {
  moveX: number; // -1..1 (Barat..Timur)
  moveZ: number; // -1..1 (Utara..Selatan)
  jumpQueued: boolean;
}

export interface CameraFlyTarget {
  position: [number, number, number];
  target: [number, number, number];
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
  selectedZoneId: ZoneId | null;
  flyTarget: CameraFlyTarget | null;
  inputRef: MutableRefObject<ControlInputState>;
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
}

/** Pin 3D mengambang untuk mode Explore */
function FloatingZonePin({
  zone,
  isSelected,
  onSelect,
}: {
  zone: (typeof CAMPUS_ZONES)[number];
  isSelected: boolean;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const baseY = zone.id === "oail" ? 5.2 : 4.1;

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y =
        baseY + Math.sin(clock.getElapsedTime() * 2.4 + zone.position[0]) * 0.22;
      meshRef.current.rotation.y += 0.025;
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
        <octahedronGeometry args={[isSelected ? 0.55 : 0.4, 0]} />
        <meshStandardMaterial
          color={isSelected ? "#F59E0B" : "#FDE68A"}
          emissive={isSelected ? "#F59E0B" : "#D4AF37"}
          emissiveIntensity={isSelected ? 1.1 : 0.45}
          metalness={0.35}
          roughness={0.25}
        />
      </mesh>
      <Html
        position={[0, baseY + 0.95, 0]}
        center
        distanceFactor={38}
        zIndexRange={[10, 0]}
      >
        <button
          type="button"
          onClick={onSelect}
          className={`pointer-events-auto cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold shadow-md transition ${
            isSelected
              ? "scale-105 border-[#F59E0B] bg-[#0F172A] text-[#F59E0B]"
              : "border-white/60 bg-[#0F172A]/85 text-white hover:border-[#F59E0B] hover:text-[#FDE68A]"
          }`}
        >
          {zone.shortName}
        </button>
      </Html>
    </group>
  );
}

/** Avatar Mahasiswa ITERA (berjaket almamater navy-gold) + Skuter Listrik Opsional */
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
    <group>
      {/* Skuter Listrik ITERA (khusus Game 3: Scooter Race) */}
      {isScooter && (
        <group position={[0, 0.2, 0]}>
          {/* Dek Pijakan */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.52, 0.12, 1.35]} />
            <meshStandardMaterial color="#0F172A" roughness={0.4} />
          </mesh>
          {/* Strip Emas Dek */}
          <mesh position={[0, 0.13, 0]}>
            <boxGeometry args={[0.56, 0.05, 1.1]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.9}
            />
          </mesh>
          {/* Stang Depan */}
          <mesh position={[0, 0.62, 0.52]} rotation={[-0.18, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.05, 6]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.1, 0.45]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.68, 6]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Lampu Depan Skuter */}
          <mesh position={[0, 0.96, 0.56]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FDE68A"
              emissiveIntensity={1.6}
            />
          </mesh>
          {/* Roda Depan & Belakang */}
          <mesh position={[0, -0.02, 0.54]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, -0.02, -0.52]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      )}

      {/* Tubuh Mahasiswa ITERA */}
      <group position={[0, isScooter ? 0.32 : 0, 0]}>
        {/* Kaki Kiri & Kanan */}
        <mesh ref={leftLegRef} position={[-0.14, 0.28, 0]} castShadow>
          <boxGeometry args={[0.18, 0.52, 0.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh ref={rightLegRef} position={[0.14, 0.28, 0]} castShadow>
          <boxGeometry args={[0.18, 0.52, 0.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        {/* Jaket Almamater Navy + Strip Gold */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.56, 0.68, 0.36]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive={isBoosted ? "#F59E0B" : "#000000"}
            emissiveIntensity={isBoosted ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[0, 0.86, 0.19]}>
          <boxGeometry args={[0.16, 0.56, 0.04]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Ransel Kuliah */}
        <mesh position={[0, 0.88, -0.24]} castShadow>
          <boxGeometry args={[0.38, 0.46, 0.18]} />
          <meshStandardMaterial color="#D4AF37" />
        </mesh>
        {/* Kepala */}
        <mesh position={[0, 1.44, 0]} castShadow>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.65} />
        </mesh>
        {/* Topi / Rambut */}
        <mesh position={[0, 1.62, 0]}>
          <cylinderGeometry args={[0.28, 0.29, 0.16, 10]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, 1.56, 0.2]}>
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
        <Html position={[0, 3.1, 0]} center distanceFactor={36}>
          <div
            className={`pointer-events-none whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-md ${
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
        <Html position={[0, 3.3, 0]} center distanceFactor={36}>
          <span className="pointer-events-none whitespace-nowrap rounded-full bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold text-[#0F172A] shadow-sm">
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
      selectedZoneId,
      flyTarget,
      inputRef,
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
    },
    ref
  ) {
    const { camera, gl, scene } = useThree();
    const controlsRef = useRef<OrbitControlsImpl | null>(null);

    // Smooth camera fly-to refs
    const isFlyingRef = useRef(false);
    const goalPosRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
    const goalTargetRef = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));

    // Character physics refs (zero React re-renders per frame!)
    const isPlayableMode =
      gameMode === "maba-sprint" ||
      gameMode === "energy-night" ||
      gameMode === "scooter-race";
    const avatarGroupRef = useRef<THREE.Group | null>(null);
    const radarRef = useRef<THREE.Group | null>(null);
    const avatarPosRef = useRef(new THREE.Vector3(2, 0, -11.5));
    const avatarVelYRef = useRef(0);
    const avatarYawRef = useRef(0);
    const walkPhaseRef = useRef(0);
    const boostUntilRef = useRef(0);
    const boostStateRef = useRef(false);
    const slowUntilRef = useRef(0);
    const lastHurdleHitRef = useRef(0);
    const lastModeRef = useRef<GameMode>("explore");

    // Reset avatar spawn when switching playable modes
    useEffect(() => {
      if (lastModeRef.current !== gameMode) {
        lastModeRef.current = gameMode;
        if (gameMode === "maba-sprint") {
          avatarPosRef.current.set(...MABA_SPRINT_START);
        } else if (gameMode === "energy-night") {
          avatarPosRef.current.set(...ENERGY_NIGHT_START);
        } else if (gameMode === "scooter-race") {
          avatarPosRef.current.set(...SCOOTER_RACE_START);
        }
        avatarVelYRef.current = 0;
        avatarYawRef.current = 0;
        boostUntilRef.current = 0;
        slowUntilRef.current = 0;
        if (boostStateRef.current) {
          boostStateRef.current = false;
          onBoostChanged(false);
        }
      }
    }, [gameMode, onBoostChanged]);

    // Trigger camera fly-to whenever flyTarget changes
    useEffect(() => {
      if (!flyTarget || isPlayableMode) return;
      goalPosRef.current.set(...flyTarget.position);
      goalTargetRef.current.set(...flyTarget.target);
      isFlyingRef.current = true;
    }, [flyTarget, isPlayableMode]);

    // Imperative Photo Hunt Capture API (without preserveDrawingBuffer penalty!)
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
          if (dist > 46) {
            return {
              ok: false,
              reason: `Kamera masih terlalu jauh dari ${targetZone.shortName}. Dekatkan zoom sedikit lagi lalu jepret!`,
            };
          }

          // Render frame sinkron tepat sebelum mengambil PNG
          gl.render(scene, camera);
          const dataUrl = gl.domElement.toDataURL("image/png");
          return { ok: true, dataUrl };
        },
      }),
      [camera, gl, scene]
    );

    // Main 60 FPS loop: Camera Fly-To + Playable Character + Game Objectives
    useFrame((state, rawDelta) => {
      const delta = Math.min(rawDelta, 0.05);
      const elapsed = state.clock.getElapsedTime();

      // 1. Camera Smooth Fly-To (Explore / GeoGuessr / Photo Hunt)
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

      // 2. Playable Mode Physics & Triggers
      if (isPlayableMode && avatarGroupRef.current) {
        const input = inputRef.current;
        let mx = input.moveX;
        let mz = input.moveZ;
        const mag = Math.hypot(mx, mz);
        if (mag > 1) {
          mx /= mag;
          mz /= mag;
        }

        const isBoosted = elapsed < boostUntilRef.current;
        if (isBoosted !== boostStateRef.current) {
          boostStateRef.current = isBoosted;
          onBoostChanged(isBoosted);
        }

        const isSlowed = elapsed < slowUntilRef.current;
        const baseSpeed = gameMode === "scooter-race" ? 13.8 : 8.8;
        const speed =
          baseSpeed * (isBoosted ? 1.65 : 1) * (isSlowed ? 0.45 : 1);

        const pos = avatarPosRef.current;
        if (mag > 0.05 && !isGameComplete) {
          pos.x += mx * speed * delta;
          pos.z += mz * speed * delta;
          // Clamp dalam pulau kampus ITERA
          pos.x = THREE.MathUtils.clamp(pos.x, -28.5, 28.5);
          pos.z = THREE.MathUtils.clamp(pos.z, -16.5, 21.5);

          const targetYaw = Math.atan2(mx, mz);
          let diff = targetYaw - avatarYawRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          avatarYawRef.current += diff * Math.min(1, delta * 12);
          walkPhaseRef.current += delta * (isBoosted ? 16 : 11);
        }

        // Jump physics
        if (input.jumpQueued) {
          input.jumpQueued = false;
          if (pos.y <= 0.05 && !isGameComplete) {
            avatarVelYRef.current = gameMode === "scooter-race" ? 7.8 : 8.6;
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

        // 3rd-Person Isometric Follow Camera
        const desiredCam = new THREE.Vector3(pos.x, pos.y + 13.5, pos.z + 14.5);
        const desiredLook = new THREE.Vector3(pos.x, pos.y + 1.0, pos.z);
        const camLerp = 1 - Math.exp(-6.5 * delta);
        camera.position.lerp(desiredCam, camLerp);
        if (controlsRef.current) {
          controlsRef.current.target.lerp(desiredLook, camLerp);
          controlsRef.current.update();
        }

        // Determine active objective target for Radar Arrow & Collision Check
        let objectiveVec: THREE.Vector3 | null = null;

        if (gameMode === "maba-sprint" && !isGameComplete) {
          const cp = MABA_SPRINT_CHECKPOINTS[sprintIndex];
          if (cp) {
            objectiveVec = new THREE.Vector3(...cp.position);
            if (Math.hypot(pos.x - cp.position[0], pos.z - cp.position[2]) < 2.3) {
              onSprintCheckpoint(sprintIndex + 1);
            }
          }
          // Boost pads
          for (const [bx, , bz] of SPRINT_BOOST_PADS) {
            if (Math.hypot(pos.x - bx, pos.z - bz) < 1.5) {
              boostUntilRef.current = elapsed + 4.0;
            }
          }
          // Jumpable hurdles
          if (pos.y < 0.6 && elapsed - lastHurdleHitRef.current > 1.2) {
            for (const h of SPRINT_HURDLES) {
              if (Math.hypot(pos.x - h.pos[0], pos.z - h.pos[2]) < 1.05) {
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
            if (d < 2.35) {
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
              Math.hypot(pos.x - ring.position[0], pos.z - ring.position[2]) < 2.6
            ) {
              onScooterRingPass(scooterRingIndex + 1);
            }
          }
        }

        // Update Directional Radar Arrow above avatar
        if (radarRef.current) {
          if (objectiveVec && !isGameComplete) {
            radarRef.current.visible = true;
            radarRef.current.position.set(pos.x, pos.y + 2.75, pos.z);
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
        <fog attach="fog" args={[fogColor, 58, 125]} />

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
              ? [-38, 18, 20]
              : timeOfDay === "night"
                ? [20, 32, -18]
                : [28, 42, 24]
          }
          intensity={sunIntensity}
          color={sunColor}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-36}
          shadow-camera-right={36}
          shadow-camera-top={32}
          shadow-camera-bottom={-32}
        />

        {/* Langit Berbintang saat Malam */}
        {timeOfDay === "night" && (
          <Stars
            radius={65}
            depth={25}
            count={900}
            factor={3.2}
            saturation={0.2}
            fade
            speed={0.6}
          />
        )}

        {/* OrbitControls (Terkunci agar tidak pernah tembus bawah tanah) */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableRotate={!isPlayableMode}
          enableZoom={!isPlayableMode}
          enablePan={!isPlayableMode}
          minDistance={9}
          maxDistance={66}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2.25}
          onStart={() => {
            isFlyingRef.current = false;
          }}
        />

        {/* Dunia 3D Seluruh Gedung ITERA */}
        <CampusBuildings
          timeOfDay={timeOfDay}
          gameMode={gameMode}
          selectedZoneId={selectedZoneId}
          energizedZones={energizedZones}
          onSelectZone={(zId) => {
            if (gameMode === "explore") {
              onSelectZone(zId);
            }
          }}
        />

        {/* Pin 10 Zona (Hanya tampil di mode Explore — disembunyikan di GeoGuessr & Photo Hunt!) */}
        {gameMode === "explore" &&
          CAMPUS_ZONES.map((zone) => (
            <FloatingZonePin
              key={zone.id}
              zone={zone}
              isSelected={selectedZoneId === zone.id}
              onSelect={() => onSelectZone(zone.id)}
            />
          ))}

        {/* =================================================================== */}
        {/* OBJEK PERMAINAN AKTIF                                               */}
        {/* =================================================================== */}

        {/* Avatar & Radar (Game 1, 2, 3) */}
        {isPlayableMode && (
          <>
            <group ref={avatarGroupRef} position={[2, 0, -11.5]}>
              <PlayerAvatarMesh
                isScooter={gameMode === "scooter-race"}
                isBoosted={boostStateRef.current}
                walkPhaseRef={walkPhaseRef}
              />
            </group>
            {/* Panah Radar Arah Target di Atas Avatar */}
            <group ref={radarRef} position={[2, 2.75, -11.5]}>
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
            {/* Speed Boost Pads */}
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
            {/* Rintangan Lompat */}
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
