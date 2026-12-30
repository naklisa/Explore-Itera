"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ARCHERY_ARENA,
  EMBUNG_E_BRIDGE,
  EMBUNG_E_FOUNTAINS,
  FOREST_PLANT_SPOTS,
  GSG_STAGE_POS,
  PLTS_TURBINES,
  SCIENCE_PARK_POS,
  WATER_ROCKET_POS,
  WISHING_BOARD_POS,
  getEmbungEBridgeHeight,
  type ForestPlantSpot,
  type GameMode,
  type TimeOfDay,
} from "@/data/campus3d";

export interface ArcheryShotSpec {
  nonce: number;
  /** Titik X dunia tujuan bidikan crosshair pada bidang papan target */
  targetX: number;
  /** Titik Y dunia tujuan bidikan (sudah termasuk drop gravitasi tarikan busur) */
  targetY: number;
  /** Kekuatan tarikan busur (0.35 .. 1.0) untuk kecepatan & lengkungan panah */
  power: number;
}

interface CampusFullWorldExtrasProps {
  timeOfDay: TimeOfDay;
  gameMode: GameMode;
  feedEmbungEvent: { embungId: "embung-c" | "embung-e"; nonce: number } | null;
  rocketLaunchNonce: number;
  plantedTreeIds: string[];
  onPlantTree: (spot: ForestPlantSpot) => void;
  onOpenWishingBoard: () => void;
  orbitTurbo: boolean;
  archeryShot: ArcheryShotSpec | null;
  onArcheryHit: (points: number, label: string) => void;
}

// ============================================================================
// 1. PANGGUNG KONSER MINI UKM DI DEPAN GSG (LAMPU SOROT + NPC GOYANG)
// ============================================================================
function GsgMiniConcertStage({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const beamLeftRef = useRef<THREE.Group | null>(null);
  const beamRightRef = useRef<THREE.Group | null>(null);
  const speakerLeftRef = useRef<THREE.Mesh | null>(null);
  const speakerRightRef = useRef<THREE.Mesh | null>(null);
  const crowdRefs = useRef<(THREE.Group | null)[]>([]);

  const lightsBright = timeOfDay === "night" || timeOfDay === "sunset";

  const crowdSpecs = useMemo(
    () => [
      { x: -1.8, z: 3.1, shirt: "#F59E0B", phase: 0.0 },
      { x: -0.9, z: 3.6, shirt: "#38BDF8", phase: 1.1 },
      { x: 0.0, z: 3.2, shirt: "#EC4899", phase: 2.2 },
      { x: 1.0, z: 3.7, shirt: "#10B981", phase: 3.4 },
      { x: 1.9, z: 3.1, shirt: "#8B5CF6", phase: 4.5 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const beat = Math.abs(Math.sin(t * 7.2));
    if (speakerLeftRef.current) {
      const s = 1 + beat * 0.08;
      speakerLeftRef.current.scale.set(s, s, s);
    }
    if (speakerRightRef.current) {
      const s = 1 + beat * 0.08;
      speakerRightRef.current.scale.set(s, s, s);
    }
    // Sorot kompak ke bawah panggung (tidak pernah mencuat melewati atap truss!)
    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = 0.28 + Math.sin(t * 1.8) * 0.22;
      beamLeftRef.current.rotation.x = -0.26 + Math.cos(t * 1.3) * 0.14;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = -0.28 - Math.sin(t * 2.0 + 1.0) * 0.22;
      beamRightRef.current.rotation.x = -0.26 + Math.sin(t * 1.5) * 0.14;
    }
    crowdRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const ph = crowdSpecs[idx]?.phase ?? 0;
      grp.position.y = Math.abs(Math.sin(t * 6.4 + ph)) * 0.26;
    });
  });

  return (
    <group position={GSG_STAGE_POS} rotation={[0, -Math.PI / 2, 0]}>
      {/* Dek Panggung Utama */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.7, 3.8]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[6.5, 0.08, 3.9]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>

      {/* Backdrop & Truss Atap */}
      <mesh position={[0, 2.35, -1.75]} castShadow>
        <boxGeometry args={[5.8, 3.2, 0.2]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.65, -1.62]}>
        <boxGeometry args={[4.4, 1.35, 0.08]} />
        <meshStandardMaterial
          color="#0284C7"
          emissive="#38BDF8"
          emissiveIntensity={lightsBright ? 1.05 : 0.35}
        />
      </mesh>
      {[-2.9, 2.9].map((px, i) => (
        <mesh key={i} position={[px, 2.4, 1.45]}>
          <boxGeometry args={[0.18, 3.4, 0.18]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 4.1, 0]}>
        <boxGeometry args={[6.2, 0.24, 3.6]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      <mesh position={[0, 4.1, 1.82]}>
        <boxGeometry args={[5.2, 0.26, 0.08]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#F59E0B"
          emissiveIntensity={lightsBright ? 1.4 : 0.4}
        />
      </mesh>

      {/* 2 Speaker Berdenyut */}
      <mesh ref={speakerLeftRef} position={[-2.4, 1.35, 0.8]} castShadow>
        <boxGeometry args={[0.85, 1.25, 0.85]} />
        <meshStandardMaterial color="#020617" roughness={0.4} />
      </mesh>
      <mesh ref={speakerRightRef} position={[2.4, 1.35, 0.8]} castShadow>
        <boxGeometry args={[0.85, 1.25, 0.85]} />
        <meshStandardMaterial color="#020617" roughness={0.4} />
      </mesh>

      {/* 2 Lampu Sorot Panggung Rapi di Bawah Kanopi Truss (Menyorot ke Lantai Panggung) */}
      <group ref={beamLeftRef} position={[-2.15, 3.92, 1.35]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.26, 8]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.04, 8]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={lightsBright ? 2.2 : 0.6}
          />
        </mesh>
        <mesh position={[0, -1.72, 0]}>
          <cylinderGeometry args={[0.11, 0.92, 3.05, 12, 1, true]} />
          <meshBasicMaterial
            color="#F59E0B"
            transparent
            opacity={lightsBright ? 0.24 : 0.06}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
      <group ref={beamRightRef} position={[2.15, 3.92, 1.35]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.26, 8]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.04, 8]} />
          <meshStandardMaterial
            color="#FBCFE8"
            emissive="#EC4899"
            emissiveIntensity={lightsBright ? 2.2 : 0.6}
          />
        </mesh>
        <mesh position={[0, -1.72, 0]}>
          <cylinderGeometry args={[0.11, 0.92, 3.05, 12, 1, true]} />
          <meshBasicMaterial
            color="#EC4899"
            transparent
            opacity={lightsBright ? 0.22 : 0.06}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 5 Penonton Mahasiswa Bergoyang di Depan Panggung */}
      {crowdSpecs.map((c, idx) => (
        <group
          key={idx}
          ref={(el) => {
            crowdRefs.current[idx] = el;
          }}
          position={[c.x, 0, c.z]}
          rotation={[0, Math.PI, 0]}
        >
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.42, 0.62, 0.28]} />
            <meshStandardMaterial color={c.shirt} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#FDBA74" />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.32, 0.4, 0.22]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 2. KEHIDUPAN ALAM: BEBEK, IKAN KOI (+ KASIH MAKAN), KUPU-KUPU & BURUNG
// ============================================================================
function CampusWildlife({
  feedEmbungEvent,
}: {
  feedEmbungEvent: { embungId: "embung-c" | "embung-e"; nonce: number } | null;
}) {
  const duckRefs = useRef<(THREE.Group | null)[]>([]);
  const koiRefs = useRef<(THREE.Mesh | null)[]>([]);
  const butterflyRefs = useRef<(THREE.Group | null)[]>([]);
  const birdRefs = useRef<(THREE.Group | null)[]>([]);
  const rippleCRef = useRef<THREE.Mesh | null>(null);
  const rippleERef = useRef<THREE.Mesh | null>(null);

  const feedUntilRef = useRef<{ c: number; e: number }>({ c: -10, e: -10 });
  const clockRef = useRef(0);

  useEffect(() => {
    if (!feedEmbungEvent) return;
    if (feedEmbungEvent.embungId === "embung-c") {
      feedUntilRef.current.c = clockRef.current + 6.0;
    } else {
      feedUntilRef.current.e = clockRef.current + 6.0;
    }
  }, [feedEmbungEvent]);

  const ducks = useMemo(
    () => [
      { pond: "c" as const, cx: -19.5, cz: 3.0, rx: 2.6, rz: 2.3, speed: 0.48, phase: 0.2 },
      { pond: "c" as const, cx: -19.5, cz: 3.0, rx: 2.1, rz: 2.7, speed: -0.42, phase: 2.6 },
      { pond: "e" as const, cx: 8.0, cz: 49.0, rx: 9.2, rz: 3.4, speed: 0.34, phase: 0.8 },
      { pond: "e" as const, cx: 8.0, cz: 49.0, rx: 8.2, rz: 3.0, speed: -0.38, phase: 3.9 },
    ],
    []
  );

  const kois = useMemo(
    () => [
      { pond: "c" as const, cx: -19.5, cz: 3.0, rx: 2.4, rz: 2.2, speed: 0.72, phase: 0.5, color: "#F97316" },
      { pond: "c" as const, cx: -19.5, cz: 3.0, rx: 1.9, rz: 2.5, speed: -0.66, phase: 2.1, color: "#FFFFFF" },
      { pond: "c" as const, cx: -19.5, cz: 3.0, rx: 2.7, rz: 1.8, speed: 0.6, phase: 4.1, color: "#EF4444" },
      { pond: "e" as const, cx: 8.0, cz: 49.0, rx: 9.6, rz: 3.2, speed: 0.52, phase: 1.3, color: "#F97316" },
      { pond: "e" as const, cx: 8.0, cz: 49.0, rx: 7.4, rz: 3.5, speed: -0.58, phase: 3.2, color: "#FACC15" },
      { pond: "e" as const, cx: 8.0, cz: 49.0, rx: 6.2, rz: 2.8, speed: 0.65, phase: 5.0, color: "#FFFFFF" },
    ],
    []
  );

  const butterflies = useMemo(
    () => [
      { cx: -36.5, cz: 56.0, r: 4.2, speed: 0.9, phase: 0, color: "#F472B6" },
      { cx: -35.0, cz: 54.0, r: 3.6, speed: 1.05, phase: 1.2, color: "#FACC15" },
      { cx: -38.0, cz: 57.5, r: 3.8, speed: 0.85, phase: 2.5, color: "#38BDF8" },
      { cx: -48.0, cz: 51.0, r: 4.8, speed: 0.95, phase: 3.7, color: "#A78BFA" },
      { cx: -45.0, cz: 46.5, r: 3.4, speed: 1.15, phase: 4.8, color: "#FB923C" },
      { cx: -33.0, cz: 58.0, r: 3.2, speed: 0.88, phase: 5.5, color: "#4ADE80" },
    ],
    []
  );

  const birds = useMemo(
    () => [
      { r: 16, y: 15.5, speed: 0.42, phase: 0 },
      { r: 18, y: 16.8, speed: 0.39, phase: 1.3 },
      { r: 14, y: 14.5, speed: 0.46, phase: 2.7 },
      { r: 20, y: 17.6, speed: 0.36, phase: 4.1 },
      { r: 17, y: 16.0, speed: 0.41, phase: 5.2 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    clockRef.current = t;
    const feedingC = t < feedUntilRef.current.c;
    const feedingE = t < feedUntilRef.current.e;

    // Bebek berenang (berkumpul ke titik pakan saat diberi makan!)
    ducks.forEach((d, idx) => {
      const grp = duckRefs.current[idx];
      if (!grp) return;
      const isFed = d.pond === "c" ? feedingC : feedingE;
      const ang = t * d.speed + d.phase;
      const tx = isFed
        ? d.cx + Math.cos(ang * 2.1) * 1.6
        : d.cx + Math.cos(ang) * d.rx;
      const tz = isFed
        ? d.cz + Math.sin(ang * 2.1) * 1.4
        : d.cz + Math.sin(ang) * d.rz;
      const prevX = grp.position.x;
      const prevZ = grp.position.z;
      grp.position.x += (tx - prevX) * 0.08;
      grp.position.z += (tz - prevZ) * 0.08;
      grp.position.y = 0.2 + Math.sin(t * 4.5 + d.phase) * 0.03;
      const dx = grp.position.x - prevX;
      const dz = grp.position.z - prevZ;
      if (Math.hypot(dx, dz) > 0.002) {
        grp.rotation.y = Math.atan2(dx, dz);
      }
    });

    // Ikan Koi berenang lincah di permukaan air
    kois.forEach((k, idx) => {
      const m = koiRefs.current[idx];
      if (!m) return;
      const isFed = k.pond === "c" ? feedingC : feedingE;
      const ang = t * k.speed + k.phase;
      const tx = isFed
        ? k.cx + Math.cos(ang * 2.4) * 1.4
        : k.cx + Math.cos(ang) * k.rx;
      const tz = isFed
        ? k.cz + Math.sin(ang * 2.4) * 1.2
        : k.cz + Math.sin(ang) * k.rz;
      const prevX = m.position.x;
      const prevZ = m.position.z;
      m.position.x += (tx - prevX) * 0.1;
      m.position.z += (tz - prevZ) * 0.1;
      m.position.y = 0.14;
      const dx = m.position.x - prevX;
      const dz = m.position.z - prevZ;
      if (Math.hypot(dx, dz) > 0.002) {
        m.rotation.y = Math.atan2(dx, dz);
      }
    });

    // Riak pakan di permukaan Embung
    if (rippleCRef.current) {
      rippleCRef.current.visible = feedingC;
      if (feedingC) {
        const s = 0.6 + ((t * 1.6) % 1) * 2.2;
        rippleCRef.current.scale.set(s, s, 1);
      }
    }
    if (rippleERef.current) {
      rippleERef.current.visible = feedingE;
      if (feedingE) {
        const s = 0.6 + ((t * 1.6) % 1) * 2.6;
        rippleERef.current.scale.set(s, s, 1);
      }
    }

    // Kupu-kupu di taman Kebun Raya
    butterflies.forEach((b, idx) => {
      const grp = butterflyRefs.current[idx];
      if (!grp) return;
      const ang = t * b.speed + b.phase;
      grp.position.set(
        b.cx + Math.sin(ang) * b.r,
        1.55 + Math.sin(t * 3.4 + b.phase) * 0.45,
        b.cz + Math.sin(ang * 2) * (b.r * 0.55)
      );
      grp.rotation.y = Math.cos(ang) * 1.4;
      grp.scale.x = 0.45 + Math.abs(Math.sin(t * 14 + b.phase)) * 0.75;
    });

    // Burung terbang melingkar di atas Kebun Raya
    birds.forEach((bd, idx) => {
      const grp = birdRefs.current[idx];
      if (!grp) return;
      const ang = t * bd.speed + bd.phase;
      const x = -48.0 + Math.cos(ang) * bd.r;
      const z = 52.0 + Math.sin(ang) * bd.r;
      grp.position.set(x, bd.y + Math.sin(t * 1.6 + bd.phase) * 0.7, z);
      grp.rotation.y = -ang;
      grp.rotation.z = Math.sin(t * 7 + bd.phase) * 0.25;
    });
  });

  return (
    <group>
      {/* 4 Bebek Embung */}
      {ducks.map((d, idx) => (
        <group
          key={`duck-${idx}`}
          ref={(el) => {
            duckRefs.current[idx] = el;
          }}
          position={[d.cx, 0.2, d.cz]}
        >
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.32, 0.2, 0.48]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.26, 0.18]}>
            <sphereGeometry args={[0.13, 8, 8]} />
            <meshStandardMaterial color="#FEF3C7" />
          </mesh>
          <mesh position={[0, 0.24, 0.31]}>
            <boxGeometry args={[0.1, 0.06, 0.12]} />
            <meshStandardMaterial color="#F59E0B" />
          </mesh>
        </group>
      ))}

      {/* 6 Ikan Koi */}
      {kois.map((k, idx) => (
        <mesh
          key={`koi-${idx}`}
          ref={(el) => {
            koiRefs.current[idx] = el;
          }}
          position={[k.cx, 0.14, k.cz]}
        >
          <boxGeometry args={[0.14, 0.07, 0.38]} />
          <meshStandardMaterial
            color={k.color}
            emissive={k.color}
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}

      {/* Riak Air Kasih Makan Embung C & E */}
      <mesh
        ref={rippleCRef}
        position={[-19.5, 0.16, 3.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.8, 1.08, 20]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={0.8} />
      </mesh>
      <mesh
        ref={rippleERef}
        position={[8.0, 0.16, 49.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.9, 1.2, 20]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={0.8} />
      </mesh>

      {/* 6 Kupu-Kupu Kebun Raya */}
      {butterflies.map((b, idx) => (
        <group
          key={`bfly-${idx}`}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
          position={[b.cx, 1.6, b.cz]}
        >
          <mesh position={[-0.14, 0, 0]}>
            <boxGeometry args={[0.24, 0.03, 0.2]} />
            <meshStandardMaterial
              color={b.color}
              emissive={b.color}
              emissiveIntensity={0.35}
            />
          </mesh>
          <mesh position={[0.14, 0, 0]}>
            <boxGeometry args={[0.24, 0.03, 0.2]} />
            <meshStandardMaterial
              color={b.color}
              emissive={b.color}
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      ))}

      {/* 5 Burung Terbang di Langit Kebun Raya */}
      {birds.map((bd, idx) => (
        <group
          key={`bird-${idx}`}
          ref={(el) => {
            birdRefs.current[idx] = el;
          }}
          position={[-48, bd.y, 52]}
        >
          <mesh position={[-0.45, 0, 0]} rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.9, 0.06, 0.34]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.9, 0.06, 0.34]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 3. TURBIN ANGIN PLTS + SOLAR TRACKER + ZONA UJI ROKET AIR UKM
// ============================================================================
function PltsAndWaterRocket({
  timeOfDay,
  rocketLaunchNonce,
}: {
  timeOfDay: TimeOfDay;
  rocketLaunchNonce: number;
}) {
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const trackerPanelRef = useRef<THREE.Mesh | null>(null);
  const rocketRef = useRef<THREE.Group | null>(null);
  const chuteRef = useRef<THREE.Mesh | null>(null);
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const launchAgeRef = useRef(99);

  useEffect(() => {
    if (rocketLaunchNonce > 0) {
      launchAgeRef.current = 0;
    }
  }, [rocketLaunchNonce]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Putar bilah 2 turbin angin PLTS
    rotorRefs.current.forEach((r, idx) => {
      if (r) r.rotation.z -= delta * (3.6 + idx * 0.5);
    });

    // Panel solar tracker miring halus mengikuti matahari (Siang -> timur, Senja -> barat, Malam -> datar)
    if (trackerPanelRef.current) {
      const targetRotZ =
        timeOfDay === "sunset" ? 0.52 : timeOfDay === "day" ? -0.35 : 0;
      trackerPanelRef.current.rotation.z +=
        (targetRotZ - trackerPanelRef.current.rotation.z) *
        Math.min(1, delta * 3);
    }

    // Animasi peluncuran Roket Air (0..2.6s naik melesat, 2.6..6.8s turun parasut)
    if (launchAgeRef.current < 7.2) {
      launchAgeRef.current += delta;
      const age = launchAgeRef.current;

      if (rocketRef.current) {
        if (age < 2.6) {
          const p = age / 2.6;
          const height = 44 * (1 - Math.pow(1 - p, 2.1));
          rocketRef.current.position.y = 0.25 + height;
          rocketRef.current.rotation.z = Math.sin(age * 16) * 0.03;
        } else if (age < 6.8) {
          const d = (age - 2.6) / 4.2;
          rocketRef.current.position.y = 0.25 + 44 * (1 - d);
          rocketRef.current.rotation.z = Math.sin(age * 3.5) * 0.14;
        } else {
          rocketRef.current.position.y = 0.25;
          rocketRef.current.rotation.z = 0;
        }
      }

      if (chuteRef.current) {
        chuteRef.current.visible = age >= 2.5 && age < 6.7;
      }

      smokeRefs.current.forEach((sm, idx) => {
        if (!sm) return;
        const active = age < 2.9;
        sm.visible = active;
        if (active) {
          const lag = Math.max(0, age - idx * 0.16);
          const ry = Math.max(0.3, (rocketRef.current?.position.y ?? 1) - idx * 1.4);
          sm.position.set(
            Math.sin(lag * 5 + idx) * 0.35,
            ry,
            Math.cos(lag * 5 + idx) * 0.35
          );
          const s = 0.35 + idx * 0.22;
          sm.scale.set(s, s, s);
        }
      });
    } else {
      if (chuteRef.current) chuteRef.current.visible = false;
      smokeRefs.current.forEach((sm) => {
        if (sm) sm.visible = false;
      });
    }
  });

  return (
    <group>
      {/* 2 Turbin Angin Mini PLTS */}
      {PLTS_TURBINES.map((pos, idx) => (
        <group key={`turbine-${idx}`} position={pos}>
          <mesh position={[0, 3.4, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 6.8, 8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
          </mesh>
          <mesh position={[0, 6.8, 0.18]}>
            <boxGeometry args={[0.42, 0.42, 0.72]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <group
            ref={(el) => {
              rotorRefs.current[idx] = el;
            }}
            position={[0, 6.8, 0.56]}
          >
            {[0, 1, 2].map((b) => (
              <group key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
                <mesh position={[0, 1.35, 0]}>
                  <boxGeometry args={[0.18, 2.6, 0.06]} />
                  <meshStandardMaterial color="#E2E8F0" />
                </mesh>
              </group>
            ))}
            <mesh>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Unit Demo Solar Tracker di tepi Utara PLTS */}
      <group position={[-32.0, 0, 10.2]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 1.3, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh ref={trackerPanelRef} position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[2.8, 0.1, 1.6]} />
          <meshStandardMaterial
            color="#1D4ED8"
            metalness={0.55}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Zona Uji Peluncuran Roket Air UKM (Lapangan Dekat OAIL) */}
      <group position={WATER_ROCKET_POS}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[2.6, 2.9, 0.16, 16]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6, 2.1, 20]} />
          <meshBasicMaterial color="#F59E0B" />
        </mesh>

        {/* Roket Air UKM */}
        <group ref={rocketRef} position={[0, 0.25, 0]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 1.8, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow>
            <coneGeometry args={[0.27, 0.78, 10]} />
            <meshStandardMaterial color="#DC2626" />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.28, 10]} />
            <meshStandardMaterial color="#F59E0B" />
          </mesh>
          {[0, 1, 2].map((f) => (
            <group key={f} rotation={[0, (f * Math.PI * 2) / 3, 0]}>
              <mesh position={[0.32, 0.4, 0]}>
                <boxGeometry args={[0.28, 0.55, 0.06]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
            </group>
          ))}
          {/* Parasut Emas saat Turun */}
          <mesh ref={chuteRef} position={[0, 3.6, 0]} visible={false}>
            <sphereGeometry
              args={[1.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
            <meshStandardMaterial
              color="#F59E0B"
              side={THREE.DoubleSide}
              roughness={0.6}
            />
          </mesh>
        </group>

        {/* Jejak Kepulan Asap Putih 3D */}
        {[0, 1, 2, 3, 4].map((idx) => (
          <mesh
            key={`smoke-${idx}`}
            ref={(el) => {
              smokeRefs.current[idx] = el;
            }}
            visible={false}
          >
            <dodecahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial
              color="#F1F5F9"
              transparent
              opacity={0.78}
              roughness={1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ============================================================================
// 4. ARENA LATIHAN PANAHAN UKM (3 PAPAN TARGET BERGERAK + PANAH 3D PARABOLA)
// ============================================================================
function ArcheryArena3D({
  archeryShot,
  onArcheryHit,
}: {
  archeryShot: ArcheryShotSpec | null;
  onArcheryHit: (points: number, label: string) => void;
}) {
  const targetRefs = useRef<(THREE.Group | null)[]>([]);
  const arrowRef = useRef<THREE.Group | null>(null);
  const flightRef = useRef<{
    active: boolean;
    t: number;
    duration: number;
    arcHeight: number;
    targetX: number;
    targetY: number;
    stuckTimer: number;
    stuckTargetIdx: number;
    stuckOffsetX: number;
    stuckY: number;
  }>({
    active: false,
    t: 0,
    duration: 0.34,
    arcHeight: 0.28,
    targetX: ARCHERY_ARENA.standPos[0],
    targetY: 2.15,
    stuckTimer: 0,
    stuckTargetIdx: -1,
    stuckOffsetX: 0,
    stuckY: 2.15,
  });

  const targetSpecs = useMemo(
    () => [
      { baseX: -4.0, amp: 1.4, speed: 1.25, phase: 0.0 },
      { baseX: 0.0, amp: 1.8, speed: 1.65, phase: 2.1 },
      { baseX: 4.0, amp: 1.4, speed: 1.4, phase: 4.0 },
    ],
    []
  );

  const lastNonceRef = useRef(0);
  useEffect(() => {
    if (!archeryShot || archeryShot.nonce === lastNonceRef.current) return;
    lastNonceRef.current = archeryShot.nonce;
    const normPow = THREE.MathUtils.clamp(
      (archeryShot.power - 0.35) / 0.65,
      0,
      1
    );
    flightRef.current = {
      active: true,
      t: 0,
      duration: 0.44 - normPow * 0.16,
      arcHeight: 0.62 - normPow * 0.42,
      targetX: archeryShot.targetX,
      targetY: archeryShot.targetY,
      stuckTimer: 0,
      stuckTargetIdx: -1,
      stuckOffsetX: 0,
      stuckY: archeryShot.targetY,
    };
  }, [archeryShot]);

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    const delta = Math.min(rawDelta, 0.05);

    // Gerakkan 3 papan target kiri-kanan secara mulus
    targetSpecs.forEach((spec, idx) => {
      const grp = targetRefs.current[idx];
      if (!grp) return;
      grp.position.x =
        ARCHERY_ARENA.standPos[0] +
        spec.baseX +
        Math.sin(t * spec.speed + spec.phase) * spec.amp;
    });

    const fl = flightRef.current;
    const planeZ = ARCHERY_ARENA.targetZ - 0.16;

    // Animasi lintasan anak panah 3D dari sudut pandang pemanah ke titik crosshair
    if (fl.active && arrowRef.current) {
      arrowRef.current.visible = true;
      fl.t += delta / fl.duration;
      const p = Math.min(1, fl.t);
      const startX = ARCHERY_ARENA.standPos[0] + 0.16;
      const startY = 1.98;
      const startZ = ARCHERY_ARENA.standPos[2] + 0.9;
      const endX = fl.targetX;
      const endY = fl.targetY;
      const endZ = planeZ;

      const curX = startX + (endX - startX) * p;
      const curZ = startZ + (endZ - startZ) * p;
      const arcBoost = Math.sin(p * Math.PI) * fl.arcHeight;
      const curY = startY + (endY - startY) * p + arcBoost;

      const nextP = Math.min(1, p + 0.04);
      const nextX = startX + (endX - startX) * nextP;
      const nextZ = startZ + (endZ - startZ) * nextP;
      const nextY =
        startY +
        (endY - startY) * nextP +
        Math.sin(nextP * Math.PI) * fl.arcHeight;

      arrowRef.current.position.set(curX, curY, curZ);
      if (nextP > p) {
        arrowRef.current.lookAt(nextX, nextY, nextZ);
      }

      if (p >= 1) {
        fl.active = false;
        // Evaluasi jarak nyata anak panah ke pusat 3 papan target yang bergerak
        let bestDist = Infinity;
        let bestIdx = -1;
        for (let i = 0; i < targetSpecs.length; i++) {
          const grp = targetRefs.current[i];
          if (!grp) continue;
          const dist = Math.hypot(curX - grp.position.x, curY - 2.15);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
        if (bestDist <= 1.42 && bestIdx >= 0) {
          const hitGrp = targetRefs.current[bestIdx];
          fl.stuckTargetIdx = bestIdx;
          fl.stuckOffsetX = hitGrp ? curX - hitGrp.position.x : 0;
          fl.stuckY = curY;
          fl.stuckTimer = 0.95;
        } else {
          fl.stuckTargetIdx = -1;
          fl.stuckTimer = 0.35;
        }

        if (bestDist <= 0.44) {
          onArcheryHit(150, "BULLSEYE KUNING! (+150)");
        } else if (bestDist <= 0.8) {
          onArcheryHit(100, "Tepat Lingkar Merah! (+100)");
        } else if (bestDist <= 1.15) {
          onArcheryHit(50, "Kena Lingkar Biru! (+50)");
        } else if (bestDist <= 1.42) {
          onArcheryHit(25, "Kena Lingkar Putih! (+25)");
        } else {
          onArcheryHit(0, "Melenceng! Geser bidikan mengikuti gerak papan.");
        }
      }
    } else if (fl.stuckTimer > 0 && arrowRef.current) {
      fl.stuckTimer -= delta;
      if (fl.stuckTargetIdx >= 0) {
        const hitGrp = targetRefs.current[fl.stuckTargetIdx];
        if (hitGrp) {
          arrowRef.current.position.set(
            hitGrp.position.x + fl.stuckOffsetX,
            fl.stuckY,
            planeZ - 0.35
          );
        }
      }
      if (fl.stuckTimer <= 0) {
        arrowRef.current.visible = false;
      }
    }
  });

  const [sx, , sz] = ARCHERY_ARENA.standPos;

  return (
    <group>
      {/* Stand Kayu UKM Panahan */}
      <group position={[sx, 0, sz]}>
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[4.6, 0.1, 2.4]} />
          <meshStandardMaterial color="#B45309" roughness={0.9} />
        </mesh>
        {[-2.0, 2.0].map((px, idx) => (
          <mesh key={idx} position={[px, 1.35, -0.9]}>
            <cylinderGeometry args={[0.08, 0.1, 2.7, 6]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
        ))}
        <mesh position={[0, 2.75, -0.5]}>
          <boxGeometry args={[4.6, 0.16, 1.8]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, 2.78, 0.42]}>
          <boxGeometry args={[3.6, 0.2, 0.08]} />
          <meshStandardMaterial color="#84CC16" />
        </mesh>
      </group>

      {/* 3 Papan Target Bergerak */}
      {targetSpecs.map((spec, idx) => (
        <group
          key={`archery-target-${idx}`}
          ref={(el) => {
            targetRefs.current[idx] = el;
          }}
          position={[sx + spec.baseX, 0, ARCHERY_ARENA.targetZ]}
        >
          {/* Kaki penyangga */}
          <mesh position={[0, 1.1, 0.15]}>
            <boxGeometry args={[0.22, 2.2, 0.22]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          {/* Lingkar Target (Putih -> Biru -> Merah -> Kuning Bullseye) */}
          <mesh position={[0, 2.15, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.3, 1.3, 0.14, 20]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
          <mesh position={[0, 2.15, -0.09]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.96, 0.96, 0.04, 20]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <mesh position={[0, 2.15, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.64, 0.64, 0.04, 20]} />
            <meshStandardMaterial color="#DC2626" />
          </mesh>
          <mesh position={[0, 2.15, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 16]} />
            <meshStandardMaterial
              color="#FACC15"
              emissive="#F59E0B"
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Anak Panah 3D dengan bulu ekor agar lintasan terbaca tajam dari POV pemanah */}
      <group ref={arrowRef} position={[sx, 1.98, sz + 0.9]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 1.35, 6]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[0, 0, 0.74]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.09, 0.26, 6]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, -0.58]}>
          <boxGeometry args={[0.24, 0.03, 0.24]} />
          <meshStandardMaterial color="#84CC16" emissive="#84CC16" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.58]}>
          <boxGeometry args={[0.03, 0.24, 0.24]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 5. MISI "FOREST CAMPUS" — 10 PETAK POHON TUMBUH INSTAN 3D
// ============================================================================
function ForestPlantPlot({
  spot,
  isPlanted,
  onPlant,
}: {
  spot: ForestPlantSpot;
  isPlanted: boolean;
  onPlant: () => void;
}) {
  const treeGroupRef = useRef<THREE.Group | null>(null);
  const sproutRef = useRef<THREE.Mesh | null>(null);
  const growScaleRef = useRef(isPlanted ? 1.15 : 0.01);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (isPlanted && treeGroupRef.current) {
      growScaleRef.current += (1.15 - growScaleRef.current) * Math.min(1, delta * 5.2);
      const s = growScaleRef.current;
      treeGroupRef.current.scale.set(s, s, s);
    }
    if (!isPlanted && sproutRef.current) {
      const t = clock.getElapsedTime();
      sproutRef.current.position.y = 0.65 + Math.sin(t * 3.5 + spot.position[0]) * 0.16;
      sproutRef.current.rotation.y += delta * 2.1;
    }
  });

  return (
    <group
      position={spot.position}
      onClick={(e) => {
        if (isPlanted) return;
        e.stopPropagation();
        onPlant();
      }}
    >
      {/* Petak Tanah Tanam */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.1, 1.25, 0.1, 10]} />
        <meshStandardMaterial color="#78350F" roughness={0.95} />
      </mesh>
      {!isPlanted ? (
        <mesh ref={sproutRef} position={[0, 0.65, 0]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial
            color="#4ADE80"
            emissive="#22C55E"
            emissiveIntensity={0.95}
          />
        </mesh>
      ) : (
        <group ref={treeGroupRef} scale={0.01}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 1.5, 6]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <coneGeometry args={[1.1, 1.8, 7]} />
            <meshStandardMaterial color="#16A34A" roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow>
            <coneGeometry args={[0.78, 1.4, 7]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 2.1, 0.45]}>
            <sphereGeometry args={[0.14, 6, 6]} />
            <meshStandardMaterial color="#F472B6" />
          </mesh>
          <mesh position={[-0.42, 2.5, -0.35]}>
            <sphereGeometry args={[0.14, 6, 6]} />
            <meshStandardMaterial color="#FDE047" />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 6. PAPAN MADING / POHON HARAPAN 3D LIVE (TERSAMBUNG SUPABASE)
// ============================================================================
function WishingBoard3D({
  timeOfDay,
  onOpen,
}: {
  timeOfDay: TimeOfDay;
  onOpen: () => void;
}) {
  const lit = timeOfDay === "sunset" || timeOfDay === "night";
  const noteColors = [
    "#FDE047",
    "#38BDF8",
    "#4ADE80",
    "#C084FC",
    "#FB7185",
    "#FDBA74",
  ];

  return (
    <group
      position={WISHING_BOARD_POS}
      rotation={[0, -0.35, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {/* Pelataran Mading */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.12, 2.4]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>
      {/* Tiang Kayu */}
      {[-1.55, 1.55].map((px, i) => (
        <mesh key={i} position={[px, 1.5, 0]} castShadow>
          <boxGeometry args={[0.18, 2.9, 0.18]} />
          <meshStandardMaterial color="#78350F" />
        </mesh>
      ))}
      {/* Papan Mading */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <boxGeometry args={[3.1, 1.65, 0.14]} />
        <meshStandardMaterial color="#0F172A" roughness={0.55} />
      </mesh>
      {/* 12 Sticky Notes Warna-Warni (Depan & Belakang) */}
      {[-1, 1].map((side) =>
        Array.from({ length: 6 }, (_, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          return (
            <mesh
              key={`${side}-${idx}`}
              position={[-0.85 + col * 0.85, 2.08 - row * 0.62, side * 0.09]}
              rotation={[0, 0, (idx % 2 === 0 ? 1 : -1) * 0.08]}
            >
              <boxGeometry args={[0.52, 0.44, 0.03]} />
              <meshStandardMaterial
                color={noteColors[idx % noteColors.length]}
                emissive={lit ? noteColors[idx % noteColors.length] : "#000000"}
                emissiveIntensity={lit ? 0.35 : 0}
              />
            </mesh>
          );
        })
      )}
      {/* Atap Mini + Lampu Gantung */}
      <mesh position={[0, 2.95, 0]} castShadow>
        <boxGeometry args={[3.7, 0.18, 1.35]} />
        <meshStandardMaterial color="#B45309" />
      </mesh>
      {[-1.1, 0, 1.1].map((lx, i) => (
        <mesh key={i} position={[lx, 2.75, 0.48]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={lit ? 2.0 : 0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

// ============================================================================
// 7. SCIENCE PARK ITERA (TATA SURYA MENGORBIT + PENDULUM NEWTON RAKSASA)
// ============================================================================
function SciencePark3D({ orbitTurbo }: { orbitTurbo: boolean }) {
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const ballLeftRef = useRef<THREE.Group | null>(null);
  const ballRightRef = useRef<THREE.Group | null>(null);
  const orbitAngleRef = useRef(0);

  const planets = useMemo(
    () => [
      { r: 1.05, size: 0.14, speed: 2.0, color: "#94A3B8", ring: false },
      { r: 1.55, size: 0.21, speed: 1.45, color: "#38BDF8", ring: false },
      { r: 2.05, size: 0.17, speed: 1.1, color: "#EF4444", ring: false },
      { r: 2.65, size: 0.3, speed: 0.72, color: "#F59E0B", ring: false },
      { r: 3.3, size: 0.24, speed: 0.5, color: "#FDE68A", ring: true },
    ],
    []
  );

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    orbitAngleRef.current += delta * (orbitTurbo ? 3.2 : 1.0);

    planets.forEach((p, idx) => {
      const grp = planetRefs.current[idx];
      if (!grp) return;
      const ang = orbitAngleRef.current * p.speed + idx * 1.4;
      grp.position.set(Math.cos(ang) * p.r, 1.85, Math.sin(ang) * p.r);
    });

    // Fisika Newton's Cradle (ayun bola ujung kiri & kanan bergantian)
    const swing = Math.sin(t * 3.8);
    if (ballLeftRef.current) {
      ballLeftRef.current.rotation.z = swing < 0 ? swing * 0.65 : 0;
    }
    if (ballRightRef.current) {
      ballRightRef.current.rotation.z = swing > 0 ? swing * 0.65 : 0;
    }
  });

  return (
    <group position={SCIENCE_PARK_POS}>
      {/* Plaza Sains Bundar */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[5.4, 5.7, 0.1, 24]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.8, 5.1, 24]} />
        <meshBasicMaterial color="#0F172A" />
      </mesh>

      {/* Model Tata Surya 3D (Sisi Barat Plaza) */}
      <group position={[-1.4, 0, 0]}>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.18, 0.34, 1.6, 10]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        {/* Matahari Emas Berpendar */}
        <mesh position={[0, 1.85, 0]}>
          <sphereGeometry args={[0.52, 14, 14]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#F59E0B"
            emissiveIntensity={1.6}
          />
        </mesh>
        {/* Lintasan Orbit & 5 Planet */}
        {planets.map((p, idx) => (
          <group key={`planet-${idx}`}>
            <mesh position={[0, 1.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[p.r - 0.02, p.r + 0.02, 28]} />
              <meshBasicMaterial color="#94A3B8" transparent opacity={0.45} />
            </mesh>
            <group
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
              position={[p.r, 1.85, 0]}
            >
              <mesh>
                <sphereGeometry args={[p.size, 10, 10]} />
                <meshStandardMaterial color={p.color} roughness={0.45} />
              </mesh>
              {p.ring && (
                <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
                  <ringGeometry args={[p.size * 1.4, p.size * 2.1, 20]} />
                  <meshBasicMaterial
                    color="#FDE68A"
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.85}
                  />
                </mesh>
              )}
            </group>
          </group>
        ))}
      </group>

      {/* Pendulum Newton Raksasa (Sisi Timur Plaza) */}
      <group position={[2.8, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Rangka Baja Navy */}
        {[-1.35, 1.35].map((x, i) => (
          <mesh key={i} position={[x, 1.65, 0]} castShadow>
            <boxGeometry args={[0.16, 3.2, 0.16]} />
            <meshStandardMaterial color="#0F172A" metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 3.25, 0]} castShadow>
          <boxGeometry args={[2.9, 0.18, 0.24]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* 5 Bola Pendulum */}
        {[-0.84, -0.42, 0, 0.42, 0.84].map((bx, idx) => {
          const pivotRef =
            idx === 0 ? ballLeftRef : idx === 4 ? ballRightRef : undefined;
          return (
            <group key={idx} ref={pivotRef} position={[bx, 3.18, 0]}>
              <mesh position={[0, -1.0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 2.0, 5]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
              <mesh position={[0, -2.05, 0]} castShadow>
                <sphereGeometry args={[0.21, 10, 10]} />
                <meshStandardMaterial
                  color="#E2E8F0"
                  metalness={0.8}
                  roughness={0.2}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

// ============================================================================
// 8. JEMBATAN KAYU LENGKUNG & 2 AIR MANCUR PARABOLA REALISTIS DI EMBUNG E
// ============================================================================
function EmbungEBridgeAndFountains({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const dropletsRef = useRef<THREE.InstancedMesh | null>(null);
  const rippleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lit = timeOfDay === "sunset" || timeOfDay === "night";

  const bridgePlanks = useMemo(() => {
    const count = 15;
    const list: { z: number; y: number; tilt: number }[] = [];
    const startZ = EMBUNG_E_BRIDGE.centerZ - EMBUNG_E_BRIDGE.halfLength;
    const step = (EMBUNG_E_BRIDGE.halfLength * 2) / (count - 1);
    for (let i = 0; i < count; i++) {
      const z = startZ + i * step;
      const y = getEmbungEBridgeHeight(EMBUNG_E_BRIDGE.centerX, z);
      const yNext = getEmbungEBridgeHeight(EMBUNG_E_BRIDGE.centerX, z + 0.25);
      const tilt = -Math.atan2(yNext - y, 0.25);
      list.push({ z, y, tilt });
    }
    return list;
  }, []);

  // 260 partikel pancuran air parabola (130 per air mancur: tiang tengah + 10 busur radial + cipratan)
  const dropletSpecs = useMemo(() => {
    const list: {
      fIdx: number;
      fx: number;
      fy: number;
      fz: number;
      kind: "center" | "arc" | "spray";
      angle: number;
      phase: number;
      speed: number;
      spread: number;
      basePeak: number;
      baseRadius: number;
    }[] = [];

    EMBUNG_E_FOUNTAINS.forEach(([fx, fy, fz], fIdx) => {
      // 1. Pancuran Tengah Vertikal (36 butir berbusa ke atas)
      for (let i = 0; i < 36; i++) {
        const angle = ((i * 2.39996) + fIdx * 1.1) % (Math.PI * 2);
        list.push({
          fIdx,
          fx,
          fy,
          fz,
          kind: "center",
          angle,
          phase: i / 36,
          speed: 0.92 + (i % 5) * 0.04,
          spread: 0.16 + (i % 7) * 0.075,
          basePeak: 2.55 + (i % 4) * 0.18,
          baseRadius: 0.072 + (i % 3) * 0.015,
        });
      }

      // 2. 10 Busur Air Melengkung Simetris (8 butir per busur = 80 butir)
      const arcCount = 10;
      const perArc = 8;
      for (let a = 0; a < arcCount; a++) {
        const baseAngle = (a / arcCount) * Math.PI * 2 + fIdx * 0.31;
        for (let k = 0; k < perArc; k++) {
          list.push({
            fIdx,
            fx,
            fy,
            fz,
            kind: "arc",
            angle: baseAngle + ((k % 3) - 1) * 0.02,
            phase: (k / perArc + (a % 2) * 0.06) % 1,
            speed: 0.84 + (a % 3) * 0.03,
            spread: 2.02 + (a % 2) * 0.22,
            basePeak: 1.52 + (a % 2) * 0.24,
            baseRadius: 0.064,
          });
        }
      }

      // 3. Cipratan Halus di Cincin Jatuhnya Air (14 butir)
      for (let s = 0; s < 14; s++) {
        const angle = (s / 14) * Math.PI * 2 + fIdx * 0.5;
        list.push({
          fIdx,
          fx,
          fy,
          fz,
          kind: "spray",
          angle,
          phase: (s * 0.37) % 1,
          speed: 1.35 + (s % 4) * 0.14,
          spread: 0.45 + (s % 3) * 0.18,
          basePeak: 0.34 + (s % 3) * 0.1,
          baseRadius: 0.052,
        });
      }
    });

    return list;
  }, []);

  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      up: new THREE.Vector3(0, 1, 0),
      vel: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
    }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const mesh = dropletsRef.current;

    if (mesh) {
      const { dummy, up, vel, quat } = scratch;
      for (let i = 0; i < dropletSpecs.length; i++) {
        const d = dropletSpecs[i];
        const dance = 0.5 + 0.5 * Math.sin(t * 1.45 + d.fIdx * 1.4);
        const u = (t * d.speed + d.phase) % 1;
        const cosA = Math.cos(d.angle);
        const sinA = Math.sin(d.angle);

        let r: number;
        let y: number;
        let dr: number;
        let dy: number;
        let stretch: number;

        if (d.kind === "center") {
          const peak = d.basePeak + dance * 0.95;
          r = 0.05 + d.spread * u;
          y = d.fy + 0.42 + 4 * peak * u * (1 - u);
          dr = d.spread;
          dy = 4 * peak * (1 - 2 * u);
          stretch = 1.45 + Math.min(1.7, Math.abs(dy) * 0.16);
        } else if (d.kind === "arc") {
          const peak = d.basePeak + dance * 0.48;
          const reach = d.spread + dance * 0.25;
          r = 0.28 + reach * u;
          y = d.fy + 0.28 + 4 * peak * u * (1 - u);
          dr = reach;
          dy = 4 * peak * (1 - 2 * u);
          stretch = 1.65 + Math.min(1.85, Math.hypot(dr, dy) * 0.18);
        } else {
          // Cipratan kabut di permukaan air sekitar titik jatuh busur
          r = 2.15 + dance * 0.22 + (u - 0.3) * d.spread;
          y = d.fy + 0.03 + 4 * d.basePeak * u * (1 - u);
          dr = d.spread;
          dy = 4 * d.basePeak * (1 - 2 * u);
          stretch = 1.15;
        }

        const fadeEdge = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5.5);
        const rad = d.baseRadius * fadeEdge;

        dummy.position.set(d.fx + cosA * r, Math.max(d.fy + 0.02, y), d.fz + sinA * r);
        vel.set(cosA * dr, dy, sinA * dr);
        if (vel.lengthSq() > 0.0001) {
          vel.normalize();
          quat.setFromUnitVectors(up, vel);
          dummy.quaternion.copy(quat);
        } else {
          dummy.quaternion.identity();
        }
        dummy.scale.set(rad, rad * stretch, rad);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // 3 cincin riak air meluas per air mancur di titik jatuh busur
    for (let fIdx = 0; fIdx < EMBUNG_E_FOUNTAINS.length; fIdx++) {
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ringMesh = rippleRefs.current[fIdx * 3 + rIdx];
        if (!ringMesh) continue;
        const p = (t * 0.68 + rIdx / 3 + fIdx * 0.33) % 1;
        const s = 0.85 + p * 1.45;
        ringMesh.scale.set(s, s, 1);
        const mat = ringMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * (1 - p) * (lit ? 0.56 : 0.44);
      }
    }
  });

  return (
    <group>
      {/* Jembatan Kayu Lengkung Embung E (Bisa Dinaiki & Diseberangi Avatar!) */}
      <group>
        {bridgePlanks.map((p, idx) => (
          <group
            key={`plank-${idx}`}
            position={[EMBUNG_E_BRIDGE.centerX, p.y, p.z]}
            rotation={[p.tilt, 0, 0]}
          >
            <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
              <boxGeometry args={[EMBUNG_E_BRIDGE.halfWidth * 2, 0.14, 0.98]} />
              <meshStandardMaterial color="#92400E" roughness={0.82} />
            </mesh>
            {idx % 2 === 0 && (
              <>
                <mesh position={[-EMBUNG_E_BRIDGE.halfWidth + 0.12, 0.55, 0]}>
                  <boxGeometry args={[0.12, 0.85, 0.12]} />
                  <meshStandardMaterial color="#78350F" />
                </mesh>
                <mesh position={[EMBUNG_E_BRIDGE.halfWidth - 0.12, 0.55, 0]}>
                  <boxGeometry args={[0.12, 0.85, 0.12]} />
                  <meshStandardMaterial color="#78350F" />
                </mesh>
              </>
            )}
          </group>
        ))}

        {/* Lentera Emas di Puncak Jembatan */}
        {[-EMBUNG_E_BRIDGE.halfWidth + 0.12, EMBUNG_E_BRIDGE.halfWidth - 0.12].map(
          (ox, i) => (
            <mesh
              key={`blamp-${i}`}
              position={[
                EMBUNG_E_BRIDGE.centerX + ox,
                EMBUNG_E_BRIDGE.peakHeight + 1.05,
                EMBUNG_E_BRIDGE.centerZ,
              ]}
            >
              <sphereGeometry args={[0.18, 8, 8]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#F59E0B"
                emissiveIntensity={lit ? 2.2 : 0.25}
              />
            </mesh>
          )
        )}
      </group>

      {/* 2 Air Mancur Multi-Nozzle Realistis di Kiri-Kanan Jembatan Embung E */}
      {EMBUNG_E_FOUNTAINS.map((fPos, idx) => (
        <group key={`fountain-${idx}`} position={fPos}>
          {/* Basis Batu Melingkar + Mangkuk Nozzle */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <cylinderGeometry args={[0.88, 1.08, 0.18, 18]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.56, 0.72, 0.12, 16]} />
            <meshStandardMaterial color="#475569" roughness={0.65} />
          </mesh>
          {/* Cincin Nozzle Kuningan + Pipa Pusat */}
          <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.3, 0.045, 8, 18]} />
            <meshStandardMaterial color="#B45309" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 0.28, 10]} />
            <meshStandardMaterial color="#D97706" metalness={0.75} roughness={0.26} />
          </mesh>
          {/* Lampu Sorot Bawah Air saat Senja/Malam */}
          <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.58, 0.8, 20]} />
            <meshStandardMaterial
              color={idx === 0 ? "#38BDF8" : "#FDE68A"}
              emissive={idx === 0 ? "#0EA5E9" : "#F59E0B"}
              emissiveIntensity={lit ? 1.8 : 0.18}
              transparent
              opacity={lit ? 0.9 : 0.35}
            />
          </mesh>
          {/* 3 Cincin Riak Cipratan Air di Permukaan Embung */}
          {[0, 1, 2].map((rIdx) => (
            <mesh
              key={`ripple-${rIdx}`}
              ref={(el) => {
                rippleRefs.current[idx * 3 + rIdx] = el;
              }}
              position={[0, 0.03, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[1.25, 1.44, 24]} />
              <meshBasicMaterial
                color={lit ? (idx === 0 ? "#BAE6FD" : "#FEF3C7") : "#F0F9FF"}
                transparent
                opacity={0.42}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Seluruh 260 Butir Pancuran Air Parabola dalam 1 InstancedMesh (1 Draw Call!) */}
      <instancedMesh
        ref={dropletsRef}
        args={[undefined, undefined, dropletSpecs.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 7, 7]} />
        <meshStandardMaterial
          color="#F0F9FF"
          emissive={lit ? "#7DD3FC" : "#BAE6FD"}
          emissiveIntensity={lit ? 0.55 : 0.12}
          roughness={0.12}
          metalness={0.15}
          transparent
          opacity={0.84}
        />
      </instancedMesh>
    </group>
  );
}

// ============================================================================
// 9. KUNANG-KUNANG MALAM KEBUN RAYA & EMBRUNG (1 INSTANCED MESH RINGAN!)
// ============================================================================
function NightFireflies({ visible }: { visible: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(() => {
    const arr: { x: number; y: number; z: number; phase: number; speed: number }[] = [];
    for (let i = 0; i < 45; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 2.1) * 43758.5453;
      const s3 = Math.sin(i * 45.164 + 5.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      // 30 di Kebun Raya, 15 di sekitar Embung C & E
      let x: number;
      let z: number;
      if (i < 30) {
        x = -68 + r1 * 42;
        z = 38 + r2 * 28;
      } else if (i < 38) {
        x = -26 + r1 * 14;
        z = -2 + r2 * 10;
      } else {
        x = -4 + r1 * 24;
        z = 41 + r2 * 15;
      }
      arr.push({
        x,
        y: 0.9 + r3 * 2.4,
        z,
        phase: r1 * Math.PI * 2,
        speed: 0.8 + r2 * 0.9,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!visible || !meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i];
      const twinkle = 0.55 + 0.55 * Math.sin(t * 4.2 + p.phase);
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.9,
        p.y + Math.cos(t * (p.speed * 1.1) + p.phase) * 0.45,
        p.z + Math.cos(t * p.speed + p.phase) * 0.9
      );
      dummy.scale.setScalar(0.085 * twinkle);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!visible) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, seeds.length]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#FDE047" />
    </instancedMesh>
  );
}

export function CampusFullWorldExtras({
  timeOfDay,
  feedEmbungEvent,
  rocketLaunchNonce,
  plantedTreeIds,
  onPlantTree,
  onOpenWishingBoard,
  orbitTurbo,
  archeryShot,
  onArcheryHit,
}: CampusFullWorldExtrasProps) {
  const showFireflies = timeOfDay === "sunset" || timeOfDay === "night";

  return (
    <group>
      {/* 1. Panggung Konser Mini UKM Depan GSG */}
      <GsgMiniConcertStage timeOfDay={timeOfDay} />

      {/* 2. Kehidupan Alam (Bebek, Ikan Koi, Kupu-Kupu, Burung) */}
      <CampusWildlife feedEmbungEvent={feedEmbungEvent} />

      {/* 3. Turbin Angin PLTS + Solar Tracker + Roket Air UKM */}
      <PltsAndWaterRocket
        timeOfDay={timeOfDay}
        rocketLaunchNonce={rocketLaunchNonce}
      />

      {/* 4. Arena Latihan Panahan UKM */}
      <ArcheryArena3D archeryShot={archeryShot} onArcheryHit={onArcheryHit} />

      {/* 5. 10 Petak Tanam Pohon Instan Forest Campus */}
      {FOREST_PLANT_SPOTS.map((spot) => (
        <ForestPlantPlot
          key={spot.id}
          spot={spot}
          isPlanted={plantedTreeIds.includes(spot.id)}
          onPlant={() => onPlantTree(spot)}
        />
      ))}

      {/* 6. Papan Mading / Pohon Harapan 3D Live */}
      <WishingBoard3D timeOfDay={timeOfDay} onOpen={onOpenWishingBoard} />

      {/* 7. Science Park ITERA (Tata Surya + Pendulum Newton) */}
      <SciencePark3D orbitTurbo={orbitTurbo} />

      {/* 8. Jembatan Kayu Lengkung & Air Mancur Menari Embung E */}
      <EmbungEBridgeAndFountains timeOfDay={timeOfDay} />

      {/* 9. Kunang-Kunang Malam Kebun Raya & Embung */}
      <NightFireflies visible={showFireflies} />
    </group>
  );
}
