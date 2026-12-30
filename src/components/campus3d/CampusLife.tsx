"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  CAMPUS_BUS_LOOP_POINTS,
  type GameMode,
  type TimeOfDay,
} from "@/data/campus3d";
import {
  getBusSideDecalTexture,
  getCampusPbrTextures,
  type CampusPbrTextureSet,
} from "./campusTextures";

interface CampusLifeProps {
  timeOfDay: TimeOfDay;
  gameMode: GameMode;
  hideMainBus?: boolean;
}

interface NpcWalkerSpec {
  id: string;
  waypoints: [number, number][];
  speed: number;
  shirtColor: string;
  bagColor: string;
  messages: string[];
  phaseOffset: number;
}

/** 10 NPC Mahasiswa berjalan di trotoar & plaza peta super besar 204x154 (bebas collider gedung) */
const STUDENT_NPCS: NpcWalkerSpec[] = [
  {
    id: "npc-1",
    waypoints: [
      [2.2, -40.0],
      [2.2, -16.0],
      [2.2, 16.0],
    ],
    speed: 2.8,
    shirtColor: "#1E3A8A",
    bagColor: "#F59E0B",
    messages: [
      "Kalkulus TPB bikin mikir keras tapi seru!",
      "Semangat maba 2027, ditunggu di ITERA!",
    ],
    phaseOffset: 0,
  },
  {
    id: "npc-2",
    waypoints: [
      [11.0, -31.2],
      [32.0, -31.2],
      [48.5, -26.0],
    ],
    speed: 3.1,
    shirtColor: "#0F766E",
    bagColor: "#1E293B",
    messages: [
      "Ketinggalan jas lab di Asrama TB 1, lari!",
      "Enak banget asrama maba dekat ke kelas.",
    ],
    phaseOffset: 2.1,
  },
  {
    id: "npc-3",
    waypoints: [
      [-22.0, -27.0],
      [-22.0, -15.5],
      [-15.0, -11.5],
    ],
    speed: 2.6,
    shirtColor: "#7C3AED",
    bagColor: "#FDE68A",
    messages: [
      "Laper banget, ke Kantin Rumah Kayu dulu yuk!",
      "Abis salat di Masjid Baitul Ilmi langsung makan.",
    ],
    phaseOffset: 4.0,
  },
  {
    id: "npc-4",
    waypoints: [
      [-2.0, -2.5],
      [-26.0, -2.5],
      [-48.2, 10.0],
    ],
    speed: 3.2,
    shirtColor: "#B45309",
    bagColor: "#0F172A",
    messages: [
      "Jalan GKU 2 ke GKU 1 lumayan olahraga pagi ya...",
      "Untung ruang kelas GKU adem full AC!",
    ],
    phaseOffset: 1.4,
  },
  {
    id: "npc-5",
    waypoints: [
      [-48.2, -2.0],
      [-48.2, 14.0],
      [-48.2, 26.0],
    ],
    speed: 2.9,
    shirtColor: "#0369A1",
    bagColor: "#D4AF37",
    messages: [
      "Waduh praktikum Labtek 2 tinggal 5 menit lagi!",
      "Laporan praktikum baru kelar jam 2 pagi...",
    ],
    phaseOffset: 3.3,
  },
  {
    id: "npc-6",
    waypoints: [
      [-24.0, -38.5],
      [-44.0, -38.5],
      [-28.0, -38.5],
    ],
    speed: 2.4,
    shirtColor: "#BE123C",
    bagColor: "#FFFFFF",
    messages: [
      "Sore ini sunset di Embung A pasti cakep banget.",
      "Jogging sore di tepi embung bikin pikiran adem.",
    ],
    phaseOffset: 5.2,
  },
  {
    id: "npc-7",
    waypoints: [
      [-39.5, 4.0],
      [-26.5, 4.0],
      [-39.8, 18.0],
    ],
    speed: 2.7,
    shirtColor: "#047857",
    bagColor: "#F59E0B",
    messages: [
      "Keren juga ITERA punya PLTS 1 MWp sendiri!",
      "Habis ini mau nongkrong ngerjain tugas kelompok.",
    ],
    phaseOffset: 0.8,
  },
  {
    id: "npc-8",
    waypoints: [
      [48.5, 25.0],
      [44.0, 38.0],
      [44.0, 46.0],
    ],
    speed: 2.6,
    shirtColor: "#4338CA",
    bagColor: "#FDE68A",
    messages: [
      "Malam ini mau lihat bintang di kubah OAIL ah!",
      "Langit malam dari bukit OAIL cerah banget.",
    ],
    phaseOffset: 2.7,
  },
  {
    id: "npc-9",
    waypoints: [
      [-35.0, 38.0],
      [-48.0, 38.0],
      [-58.0, 44.0],
    ],
    speed: 2.4,
    shirtColor: "#15803D",
    bagColor: "#D4AF37",
    messages: [
      "Sejuk banget jalan santai di Kebun Raya ITERA.",
      "Kampus 275 hektar ini beneran rasa hutan kota!",
    ],
    phaseOffset: 4.6,
  },
  {
    id: "npc-10",
    waypoints: [
      [12.0, -10.0],
      [16.0, 2.0],
      [20.0, 14.0],
    ],
    speed: 2.8,
    shirtColor: "#0F172A",
    bagColor: "#38BDF8",
    messages: [
      "Ada yang lihat KTM-ku jatuh di sekitar Bundaran?",
      "Kosan deket Way Huwi & Airan murah-murah lho.",
    ],
    phaseOffset: 1.9,
  },
];

/** NPC Mahasiswa yang berjalan bolak-balik + balon chat melebar horizontal & tetap kecil */
function StudentNpc({
  spec,
  showBubbles,
}: {
  spec: NpcWalkerSpec;
  showBubbles: boolean;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const leftLegRef = useRef<THREE.Mesh | null>(null);
  const rightLegRef = useRef<THREE.Mesh | null>(null);
  const progressRef = useRef(spec.phaseOffset);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const lastCheckRef = useRef(0);

  const loopPath = useMemo(() => {
    const pts = [...spec.waypoints];
    for (let i = spec.waypoints.length - 2; i >= 1; i--) {
      pts.push(spec.waypoints[i]);
    }
    const segs: { x1: number; z1: number; x2: number; z2: number; len: number }[] =
      [];
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 0.01) {
        segs.push({ x1: a[0], z1: a[1], x2: b[0], z2: b[1], len });
        total += len;
      }
    }
    return { segs, total: Math.max(total, 1) };
  }, [spec.waypoints]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    progressRef.current = (progressRef.current + spec.speed * delta) % loopPath.total;

    let rem = progressRef.current;
    let x = spec.waypoints[0][0];
    let z = spec.waypoints[0][1];
    let yaw = 0;

    for (const seg of loopPath.segs) {
      if (rem <= seg.len) {
        const f = rem / seg.len;
        x = seg.x1 + (seg.x2 - seg.x1) * f;
        z = seg.z1 + (seg.z2 - seg.z1) * f;
        yaw = Math.atan2(seg.x2 - seg.x1, seg.z2 - seg.z1);
        break;
      }
      rem -= seg.len;
    }

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
      groupRef.current.rotation.y = yaw;
    }

    const swing = Math.sin(t * 7.5 + spec.phaseOffset) * 0.45;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;

    // Cek jarak kamera tiap 0.45s agar hemat CPU & hanya munculkan bubble di dekat pemain
    if (t - lastCheckRef.current > 0.45) {
      lastCheckRef.current = t;
      if (!showBubbles) {
        if (bubbleText !== null) setBubbleText(null);
        return;
      }
      const camDist = Math.hypot(camera.position.x - x, camera.position.z - z);
      const cycle = Math.floor((t + spec.phaseOffset * 2) / 5.5) % 3;
      const shouldShow = camDist < 34 && cycle < 2;
      if (shouldShow) {
        const nextMsg = spec.messages[cycle % spec.messages.length];
        if (bubbleText !== nextMsg) setBubbleText(nextMsg);
      } else if (bubbleText !== null) {
        setBubbleText(null);
      }
    }
  });

  const hasHijab = spec.id === "npc-2" || spec.id === "npc-4" || spec.id === "npc-6" || spec.id === "npc-9";
  const hasCap = spec.id === "npc-1" || spec.id === "npc-5" || spec.id === "npc-8";
  const hasGlasses = spec.id === "npc-3" || spec.id === "npc-7" || spec.id === "npc-10";
  const isAlmamater = spec.id === "npc-1" || spec.id === "npc-5" || spec.id === "npc-10";
  const hasHoodie = spec.id === "npc-3" || spec.id === "npc-7" || spec.id === "npc-8";
  const hijabColor =
    spec.id === "npc-2"
      ? "#F8FAFC"
      : spec.id === "npc-4"
        ? "#FDE68A"
        : spec.id === "npc-6"
          ? "#FCE7F3"
          : "#D1FAE5";

  return (
    <group ref={groupRef} position={[spec.waypoints[0][0], 0, spec.waypoints[0][1]]}>
      {/* Bayangan Kontak Halus di Bawah Kaki */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 12]} />
        <meshBasicMaterial color="#0F172A" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      {/* Kaki Kapsul Halus */}
      <mesh ref={leftLegRef} position={[-0.12, 0.27, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.34, 4, 8]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.12, 0.27, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.34, 4, 8]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} />
      </mesh>
      {/* Tubuh & Lengan Halus */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.28, 5, 10]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.75} />
      </mesh>
      {/* Variasi Outfit: Kerah & Emblem Almamater ITERA atau Tudung Hoodie */}
      {isAlmamater && (
        <>
          <mesh position={[0, 0.84, 0.19]}>
            <boxGeometry args={[0.14, 0.26, 0.05]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
          </mesh>
          <mesh position={[0.11, 0.88, 0.205]}>
            <boxGeometry args={[0.07, 0.07, 0.02]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.5} />
          </mesh>
        </>
      )}
      {hasHoodie && (
        <mesh position={[0, 1.04, -0.13]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[0.28, 0.16, 0.16]} />
          <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
        </mesh>
      )}
      <mesh position={[-0.27, 0.78, 0]} rotation={[0, 0, 0.14]} castShadow>
        <capsuleGeometry args={[0.068, 0.28, 4, 8]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.75} />
      </mesh>
      <mesh position={[0.27, 0.78, 0]} rotation={[0, 0, -0.14]} castShadow>
        <capsuleGeometry args={[0.068, 0.28, 4, 8]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.75} />
      </mesh>
      {/* Tas Ransel */}
      <mesh position={[0, 0.8, -0.22]} castShadow>
        <boxGeometry args={[0.3, 0.38, 0.14]} />
        <meshStandardMaterial color={spec.bagColor} roughness={0.72} />
      </mesh>
      {/* Kepala + Mata Ekspresif + Kacamata Opsional */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <sphereGeometry args={[0.23, 12, 12]} />
        <meshStandardMaterial color="#FDBA74" roughness={0.68} />
      </mesh>
      {[-0.075, 0.075].map((ex, i) => (
        <mesh key={i} position={[ex, 1.34, 0.205]}>
          <sphereGeometry args={[0.026, 6, 6]} />
          <meshStandardMaterial color="#0F172A" roughness={0.2} />
        </mesh>
      ))}
      {hasGlasses && (
        <group position={[0, 1.34, 0.215]}>
          <mesh position={[-0.075, 0, 0]}>
            <boxGeometry args={[0.085, 0.055, 0.02]} />
            <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.5} />
          </mesh>
          <mesh position={[0.075, 0, 0]}>
            <boxGeometry args={[0.085, 0.055, 0.02]} />
            <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.005, 0]}>
            <boxGeometry args={[0.06, 0.015, 0.02]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        </group>
      )}
      {/* Variasi Hijab / Topi / Rambut Mahasiswa */}
      {hasHijab ? (
        <group>
          <mesh position={[0, 1.35, -0.02]} castShadow>
            <sphereGeometry args={[0.255, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <meshStandardMaterial color={hijabColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.07, -0.03]}>
            <cylinderGeometry args={[0.2, 0.28, 0.28, 10]} />
            <meshStandardMaterial color={hijabColor} roughness={0.82} />
          </mesh>
        </group>
      ) : hasCap ? (
        <group>
          <mesh position={[0, 1.44, -0.01]} castShadow>
            <sphereGeometry args={[0.245, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={spec.bagColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.42, 0.17]}>
            <boxGeometry args={[0.3, 0.04, 0.2]} />
            <meshStandardMaterial color={spec.bagColor} roughness={0.75} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 1.42, -0.03]} castShadow>
          <sphereGeometry args={[0.245, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color="#1E1B18" roughness={0.85} />
        </mesh>
      )}

      {/* Balon Chat Melebar ke Samping (w-max mencegah teks terjepit vertikal) & Font Tetap Kecil */}
      {bubbleText && (
        <Html position={[0, 2.08, 0]} center zIndexRange={[5, 0]}>
          <div className="pointer-events-none w-max max-w-[230px] rounded-full border border-slate-200/85 bg-white/92 px-2.5 py-1 text-center text-[9px] font-bold leading-snug text-[#0F172A] shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-[#0F172A]/92 dark:text-slate-100">
            {bubbleText}
          </div>
        </Html>
      )}
    </group>
  );
}

// ============================================================================
// LALU LINTAS KENDARAAN: MOBIL, MOTOR, & BUS KAMPUS ITERA
// ============================================================================

interface HighwayVehicleSpec {
  id: string;
  kind: "car" | "motorbike" | "bus";
  laneOffset: number;
  direction: 1 | -1;
  speed: number;
  startPos: number;
  color: string;
}

const RYACUDU_VEHICLES: HighwayVehicleSpec[] = [
  { id: "h-car-1", kind: "car", laneOffset: 1.8, direction: 1, speed: 18.0, startPos: -78, color: "#EF4444" },
  { id: "h-moto-1", kind: "motorbike", laneOffset: 1.5, direction: 1, speed: 22.0, startPos: -20, color: "#0F172A" },
  { id: "h-car-2", kind: "car", laneOffset: 1.8, direction: 1, speed: 16.5, startPos: 42, color: "#E2E8F0" },
  { id: "h-car-3", kind: "car", laneOffset: -1.8, direction: -1, speed: 19.0, startPos: 82, color: "#2563EB" },
  { id: "h-moto-2", kind: "motorbike", laneOffset: -1.5, direction: -1, speed: 23.0, startPos: 14, color: "#F59E0B" },
  { id: "h-car-4", kind: "car", laneOffset: -1.8, direction: -1, speed: 17.0, startPos: -54, color: "#10B981" },
];

/** Rute loop dalam kampus menggunakan koordinat bersama dari data/campus3d.ts */
const CAMPUS_LOOP_POINTS = CAMPUS_BUS_LOOP_POINTS;

interface CampusLoopVehicleSpec {
  id: string;
  kind: "car" | "motorbike" | "bus";
  speed: number;
  startOffset: number;
  color: string;
}

const CAMPUS_VEHICLES: CampusLoopVehicleSpec[] = [
  { id: "c-bus-itera", kind: "bus", speed: 10.5, startOffset: 0, color: "#0F172A" },
  { id: "c-moto-1", kind: "motorbike", speed: 15.5, startOffset: 65, color: "#DC2626" },
  { id: "c-car-1", kind: "car", speed: 12.5, startOffset: 135, color: "#F8FAFC" },
  { id: "c-moto-2", kind: "motorbike", speed: 16.0, startOffset: 205, color: "#0284C7" },
  { id: "c-car-2", kind: "car", speed: 12.0, startOffset: 275, color: "#64748B" },
];

/** Roda 3D dengan velg perak & palang yang beneran berputar sesuai kecepatan kendaraan */
function SpinningWheel({
  position,
  radius,
  width,
  spinRef,
}: {
  position: [number, number, number];
  radius: number;
  width: number;
  spinRef: React.MutableRefObject<number>;
}) {
  const wheelRef = useRef<THREE.Group | null>(null);
  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.rotation.x = spinRef.current;
    }
  });
  return (
    <group ref={wheelRef} position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, width, 12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, width + 0.02, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh>
        <boxGeometry args={[width + 0.03, radius * 1.05, radius * 0.22]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
    </group>
  );
}

/** Mesh kendaraan Diorama (Mobil / Motor / Bus ITERA) dengan roda berputar, spion, sein belok & stiker Bus! */
function VehicleMesh({
  kind,
  color,
  headlightsOn,
  beamMap,
  busDecalMap,
  wheelSpinRef,
  turnSignalRef,
}: {
  kind: "car" | "motorbike" | "bus";
  color: string;
  headlightsOn: boolean;
  beamMap?: THREE.CanvasTexture | null;
  busDecalMap?: THREE.CanvasTexture | null;
  wheelSpinRef: React.MutableRefObject<number>;
  turnSignalRef?: React.MutableRefObject<number>; // -1 kiri, 0 mati, +1 kanan
}) {
  const leftBlinkRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const rightBlinkRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useFrame(({ clock }) => {
    if (!turnSignalRef) return;
    const sig = turnSignalRef.current;
    const blinkOn = Math.sin(clock.getElapsedTime() * 14) > 0;
    if (leftBlinkRef.current) {
      leftBlinkRef.current.emissiveIntensity = sig < 0 && blinkOn ? 3.2 : 0.05;
    }
    if (rightBlinkRef.current) {
      rightBlinkRef.current.emissiveIntensity = sig > 0 && blinkOn ? 3.2 : 0.05;
    }
  });

  if (kind === "bus") {
    return (
      <group>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[1.45, 1.3, 3.6]} />
          <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[1.49, 0.24, 3.5]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.38} />
        </mesh>
        {/* Stiker Bodi Samping Kiri & Kanan "BUS KAMPUS ITERA" */}
        {busDecalMap && (
          <>
            <mesh position={[0.755, 0.66, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[2.95, 0.42]} />
              <meshStandardMaterial map={busDecalMap} roughness={0.35} />
            </mesh>
            <mesh position={[-0.755, 0.66, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[2.95, 0.42]} />
              <meshStandardMaterial map={busDecalMap} roughness={0.35} />
            </mesh>
          </>
        )}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[1.48, 0.45, 3.1]} />
          <meshStandardMaterial
            color={headlightsOn ? "#FDE68A" : "#38BDF8"}
            emissive={headlightsOn ? "#F59E0B" : "#000000"}
            emissiveIntensity={headlightsOn ? 0.65 : 0}
            roughness={0.14}
            metalness={0.45}
          />
        </mesh>
        {/* Kaca Spion Kiri & Kanan Bus */}
        {[-0.84, 0.84].map((mx, i) => (
          <mesh key={`bmir-${i}`} position={[mx, 1.12, 1.56]}>
            <boxGeometry args={[0.14, 0.24, 0.1]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} />
          </mesh>
        ))}
        {/* Lampu Depan + Lampu Sein Berkedip */}
        {[-0.48, 0.48].map((lx, i) => (
          <mesh key={i} position={[lx, 0.45, 1.82]}>
            <boxGeometry args={[0.24, 0.16, 0.06]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive="#FDE68A"
              emissiveIntensity={headlightsOn ? 2.2 : 0.2}
            />
          </mesh>
        ))}
        <mesh position={[-0.66, 0.45, 1.82]}>
          <boxGeometry args={[0.12, 0.12, 0.06]} />
          <meshStandardMaterial ref={leftBlinkRef} color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.05} />
        </mesh>
        <mesh position={[0.66, 0.45, 1.82]}>
          <boxGeometry args={[0.12, 0.12, 0.06]} />
          <meshStandardMaterial ref={rightBlinkRef} color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.05} />
        </mesh>
        {/* Lampu Rem Merah Belakang */}
        {[-0.48, 0.48].map((lx, i) => (
          <mesh key={`tail-${i}`} position={[lx, 0.48, -1.82]}>
            <boxGeometry args={[0.24, 0.14, 0.06]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#EF4444"
              emissiveIntensity={headlightsOn ? 2.0 : 0.35}
            />
          </mesh>
        ))}
        {headlightsOn && beamMap && (
          <mesh position={[0, 0.03, 3.6]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <planeGeometry args={[2.6, 3.8]} />
            <meshBasicMaterial
              map={beamMap}
              transparent
              opacity={0.48}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
        {[
          [-0.72, 1.15],
          [0.72, 1.15],
          [-0.72, -1.15],
          [0.72, -1.15],
        ].map(([wx, wz], i) => (
          <SpinningWheel
            key={i}
            position={[wx, 0.26, wz]}
            radius={0.26}
            width={0.18}
            spinRef={wheelSpinRef}
          />
        ))}
      </group>
    );
  }

  if (kind === "motorbike") {
    return (
      <group>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.42, 0.42, 1.25]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.25} />
        </mesh>
        {/* Stang & Spion Motor */}
        <mesh position={[0, 0.78, 0.44]}>
          <boxGeometry args={[0.62, 0.06, 0.08]} />
          <meshStandardMaterial color="#1E293B" metalness={0.5} />
        </mesh>
        <SpinningWheel position={[0, 0.22, 0.48]} radius={0.22} width={0.14} spinRef={wheelSpinRef} />
        <SpinningWheel position={[0, 0.22, -0.48]} radius={0.22} width={0.14} spinRef={wheelSpinRef} />
        <mesh position={[0, 0.92, -0.05]} castShadow>
          <capsuleGeometry args={[0.18, 0.28, 4, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.2, 10, 10]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.62, 0.65]}>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#FDE68A"
            emissiveIntensity={headlightsOn ? 2.4 : 0.2}
          />
        </mesh>
        <mesh position={[0, 0.52, -0.64]}>
          <boxGeometry args={[0.18, 0.08, 0.05]} />
          <meshStandardMaterial
            color="#DC2626"
            emissive="#EF4444"
            emissiveIntensity={headlightsOn ? 1.8 : 0.3}
          />
        </mesh>
        {headlightsOn && beamMap && (
          <mesh position={[0, 0.03, 1.85]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <planeGeometry args={[1.35, 2.4]} />
            <meshBasicMaterial
              map={beamMap}
              transparent
              opacity={0.42}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.15, 0.48, 2.25]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.82, -0.1]} castShadow>
        <boxGeometry args={[0.98, 0.42, 1.15]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.2} />
      </mesh>
      {/* Kaca Mobil Reflektif + Spion Kiri/Kanan */}
      <mesh position={[0, 0.82, -0.1]}>
        <boxGeometry args={[1.01, 0.3, 0.98]} />
        <meshStandardMaterial color="#1E293B" roughness={0.12} metalness={0.55} />
      </mesh>
      {[-0.64, 0.64].map((mx, i) => (
        <mesh key={`cmir-${i}`} position={[mx, 0.68, 0.34]}>
          <boxGeometry args={[0.14, 0.1, 0.1]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
      ))}
      {/* Lampu Depan + Sein Berkedip + Lampu Rem Merah + Sorot Malam */}
      {[-0.34, 0.34].map((lx, i) => (
        <mesh key={i} position={[lx, 0.45, 1.14]}>
          <boxGeometry args={[0.22, 0.12, 0.05]} />
          <meshStandardMaterial
            color="#FFFBEB"
            emissive="#FDE68A"
            emissiveIntensity={headlightsOn ? 2.2 : 0.2}
          />
        </mesh>
      ))}
      <mesh position={[-0.5, 0.45, 1.14]}>
        <boxGeometry args={[0.1, 0.1, 0.05]} />
        <meshStandardMaterial ref={leftBlinkRef} color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.05} />
      </mesh>
      <mesh position={[0.5, 0.45, 1.14]}>
        <boxGeometry args={[0.1, 0.1, 0.05]} />
        <meshStandardMaterial ref={rightBlinkRef} color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.05} />
      </mesh>
      {[-0.36, 0.36].map((lx, i) => (
        <mesh key={`ctail-${i}`} position={[lx, 0.45, -1.14]}>
          <boxGeometry args={[0.24, 0.11, 0.05]} />
          <meshStandardMaterial
            color="#DC2626"
            emissive="#EF4444"
            emissiveIntensity={headlightsOn ? 2.0 : 0.35}
          />
        </mesh>
      ))}
      {headlightsOn && beamMap && (
        <mesh position={[0, 0.03, 2.75]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <planeGeometry args={[2.1, 3.2]} />
          <meshBasicMaterial
            map={beamMap}
            transparent
            opacity={0.44}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
      {[
        [-0.58, 0.68],
        [0.58, 0.68],
        [-0.58, -0.68],
        [0.58, -0.68],
      ].map(([wx, wz], i) => (
        <SpinningWheel
          key={i}
          position={[wx, 0.22, wz]}
          radius={0.22}
          width={0.16}
          spinRef={wheelSpinRef}
        />
      ))}
    </group>
  );
}

/** Kendaraan melaju 2 arah sepanjang Jl. Terusan Ryacudu (Z = -58) */
function RyacuduVehicle({
  spec,
  headlightsOn,
  beamMap,
  busDecalMap,
}: {
  spec: HighwayVehicleSpec;
  headlightsOn: boolean;
  beamMap?: THREE.CanvasTexture | null;
  busDecalMap?: THREE.CanvasTexture | null;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const posRef = useRef(spec.startPos);
  const wheelSpinRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    posRef.current += spec.direction * spec.speed * delta;
    wheelSpinRef.current += spec.speed * delta * 3.8;
    if (posRef.current > 96) posRef.current = -96;
    if (posRef.current < -96) posRef.current = 96;

    if (ref.current) {
      ref.current.position.set(posRef.current, 0.08, spec.laneOffset);
      ref.current.rotation.y = spec.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group ref={ref}>
      <VehicleMesh
        kind={spec.kind}
        color={spec.color}
        headlightsOn={headlightsOn}
        beamMap={beamMap}
        busDecalMap={busDecalMap}
        wheelSpinRef={wheelSpinRef}
      />
    </group>
  );
}

/** Kendaraan & Bus Kampus ITERA melaju memutari jalan dalam kampus + sein otomatis saat mendekati belokan */
function CampusLoopVehicle({
  spec,
  headlightsOn,
  beamMap,
  busDecalMap,
}: {
  spec: CampusLoopVehicleSpec;
  headlightsOn: boolean;
  beamMap?: THREE.CanvasTexture | null;
  busDecalMap?: THREE.CanvasTexture | null;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const progressRef = useRef(spec.startOffset);
  const wheelSpinRef = useRef(0);
  const turnSignalRef = useRef(0);

  const loop = useMemo(() => {
    const segs: {
      x1: number;
      z1: number;
      x2: number;
      z2: number;
      len: number;
      yaw: number;
      nextTurn: number;
    }[] = [];
    let total = 0;
    const rawSegs = CAMPUS_LOOP_POINTS.map((a, i) => {
      const b = CAMPUS_LOOP_POINTS[(i + 1) % CAMPUS_LOOP_POINTS.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      return { x1: a[0], z1: a[1], x2: b[0], z2: b[1], len, yaw };
    });
    for (let i = 0; i < rawSegs.length; i++) {
      const cur = rawSegs[i];
      const nxt = rawSegs[(i + 1) % rawSegs.length];
      let dYaw = nxt.yaw - cur.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      segs.push({
        ...cur,
        nextTurn: Math.abs(dYaw) > 0.25 ? (dYaw > 0 ? -1 : 1) : 0,
      });
      total += cur.len;
    }
    return { segs, total };
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    progressRef.current = (progressRef.current + spec.speed * delta) % loop.total;
    wheelSpinRef.current += spec.speed * delta * 3.6;
    let rem = progressRef.current;

    for (const seg of loop.segs) {
      if (rem <= seg.len) {
        const f = rem / seg.len;
        const x = seg.x1 + (seg.x2 - seg.x1) * f;
        const z = seg.z1 + (seg.z2 - seg.z1) * f;
        // Nyalakan lampu sein 7 unit sebelum tikungan!
        turnSignalRef.current = seg.len - rem < 7.0 ? seg.nextTurn : 0;
        if (ref.current) {
          ref.current.position.set(x, 0.08, z);
          ref.current.rotation.y = seg.yaw;
        }
        break;
      }
      rem -= seg.len;
    }
  });

  return (
    <group ref={ref}>
      <VehicleMesh
        kind={spec.kind}
        color={spec.color}
        headlightsOn={headlightsOn}
        beamMap={beamMap}
        busDecalMap={busDecalMap}
        wheelSpinRef={wheelSpinRef}
        turnSignalRef={turnSignalRef}
      />
    </group>
  );
}

// ============================================================================
// AKTIVITAS MAHASISWA HIDUP (LAPANGAN ASRAMA, JOGGING EMBUNG C, FOTO GEDUNG A)
// ============================================================================
function CampusLifeVignettes() {
  const ballRef = useRef<THREE.Mesh | null>(null);
  const playerRefs = useRef<(THREE.Group | null)[]>([]);
  const joggerRefs = useRef<(THREE.Group | null)[]>([]);
  const flashRef = useRef<THREE.Mesh | null>(null);

  const courtPlayers = useMemo(
    () => [
      { pos: [-2.1, 0, -1.1] as [number, number, number], rotY: 1.1, shirt: "#EF4444" },
      { pos: [2.1, 0, 1.0] as [number, number, number], rotY: -2.0, shirt: "#2563EB" },
      { pos: [-1.8, 0, 1.3] as [number, number, number], rotY: 2.1, shirt: "#EF4444" },
      { pos: [1.9, 0, -1.2] as [number, number, number], rotY: -0.9, shirt: "#2563EB" },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 1. Bola basket/futsal memantul & dioper bergantian di Lapangan Asrama TB ([77, 0, -3])
    if (ballRef.current) {
      const cycle = (t * 0.72) % 4;
      const fromIdx = Math.floor(cycle);
      const toIdx = (fromIdx + 1) % 4;
      const p = cycle - fromIdx;
      const a = courtPlayers[fromIdx].pos;
      const b = courtPlayers[toIdx].pos;
      const bx = a[0] + (b[0] - a[0]) * p;
      const bz = a[2] + (b[2] - a[2]) * p;
      const by = 0.25 + Math.sin(p * Math.PI) * 1.45;
      ballRef.current.position.set(bx, by, bz);
    }
    playerRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.position.y = Math.abs(Math.sin(t * 4.8 + idx * 1.5)) * 0.16;
    });

    // 2. 2 Mahasiswa Jogging memutari Jogging Track Embung C ([-19.5, 0, 3.0], r = 4.78)
    joggerRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const ang = t * (0.52 + idx * 0.08) + idx * Math.PI;
      const r = 4.78;
      const x = -19.5 + Math.cos(ang) * r;
      const z = 3.0 + Math.sin(ang) * r;
      grp.position.set(x, Math.abs(Math.sin(t * 9.2 + idx * 2)) * 0.08, z);
      grp.rotation.y = -ang;
    });

    // 3. Kilatan flash kamera kecil sesekali di grup foto wisuda Gedung A
    if (flashRef.current) {
      const cycle = t % 5.2;
      const active = cycle < 0.16;
      flashRef.current.visible = active;
      if (active) {
        const s = 1 + (cycle / 0.16) * 2.2;
        flashRef.current.scale.set(s, s, s);
      }
    }
  });

  return (
    <group>
      {/* 1. Lapangan Olahraga Asrama TB: 2 Ring Basket + 4 Mahasiswa Main Bola */}
      <group position={[77.0, 0, -3.0]}>
        {[-3.95, 3.95].map((hx, i) => (
          <group key={`hoop-${i}`} position={[hx, 0, 0]} rotation={[0, hx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <mesh position={[0, 1.3, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.08, 2.6, 6]} />
              <meshStandardMaterial color="#334155" metalness={0.5} />
            </mesh>
            <mesh position={[0, 2.45, 0.22]}>
              <boxGeometry args={[0.92, 0.62, 0.06]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.25, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.03, 6, 12]} />
              <meshStandardMaterial color="#EA580C" />
            </mesh>
          </group>
        ))}
        {courtPlayers.map((pl, idx) => (
          <group
            key={`cp-${idx}`}
            ref={(el) => {
              playerRefs.current[idx] = el;
            }}
            position={pl.pos}
            rotation={[0, pl.rotY, 0]}
          >
            <mesh position={[0, 0.3, 0]}>
              <capsuleGeometry args={[0.09, 0.3, 4, 6]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0, 0.78, 0]} castShadow>
              <capsuleGeometry args={[0.2, 0.26, 4, 8]} />
              <meshStandardMaterial color={pl.shirt} />
            </mesh>
            <mesh position={[0, 1.24, 0]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#FDBA74" />
            </mesh>
          </group>
        ))}
        <mesh ref={ballRef} position={[0, 0.4, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#EA580C" roughness={0.55} />
        </mesh>
      </group>

      {/* 2. 2 Mahasiswa Jogging Sore Muterin Jogging Track Embung C */}
      {[
        { shirt: "#10B981", shorts: "#0F172A" },
        { shirt: "#F59E0B", shorts: "#1E293B" },
      ].map((jg, idx) => (
        <group
          key={`jog-${idx}`}
          ref={(el) => {
            joggerRefs.current[idx] = el;
          }}
          position={[-19.5 + 4.78, 0, 3.0]}
        >
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 10]} />
            <meshBasicMaterial color="#0F172A" transparent opacity={0.25} depthWrite={false} />
          </mesh>
          <mesh position={[-0.1, 0.28, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 4, 6]} />
            <meshStandardMaterial color={jg.shorts} />
          </mesh>
          <mesh position={[0.1, 0.28, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 4, 6]} />
            <meshStandardMaterial color={jg.shorts} />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow>
            <capsuleGeometry args={[0.19, 0.26, 4, 8]} />
            <meshStandardMaterial color={jg.shirt} />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#FDBA74" />
          </mesh>
        </group>
      ))}

      {/* 3. Grup Foto Wisuda & Mahasiswa di Pelataran Gedung A (dengan Kilatan Flash Kamera!) */}
      <group position={[-2.4, 0, -35.8]}>
        {[
          { x: -0.65, shirt: "#1E3A8A", grad: false },
          { x: 0.0, shirt: "#0F172A", grad: true },
          { x: 0.65, shirt: "#BE123C", grad: false },
        ].map((st, i) => (
          <group key={`gp-${i}`} position={[st.x, 0, -0.5]}>
            <mesh position={[0, 0.32, 0]}>
              <capsuleGeometry args={[0.1, 0.32, 4, 6]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0, 0.8, 0]} castShadow>
              <capsuleGeometry args={[0.21, 0.28, 4, 8]} />
              <meshStandardMaterial color={st.shirt} />
            </mesh>
            {st.grad && (
              <mesh position={[0, 0.92, 0.16]}>
                <boxGeometry args={[0.24, 0.22, 0.08]} />
                <meshStandardMaterial color="#F59E0B" />
              </mesh>
            )}
            <mesh position={[0, 1.28, 0]}>
              <sphereGeometry args={[0.21, 8, 8]} />
              <meshStandardMaterial color="#FDBA74" />
            </mesh>
            {st.grad && (
              <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
                <boxGeometry args={[0.42, 0.05, 0.42]} />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
            )}
          </group>
        ))}
        {/* Fotografer + Kilatan Flash Kamera */}
        <group position={[0, 0, 1.35]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.32, 0]}>
            <capsuleGeometry args={[0.1, 0.32, 4, 6]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <capsuleGeometry args={[0.2, 0.28, 4, 8]} />
            <meshStandardMaterial color="#0F766E" />
          </mesh>
          <mesh position={[0, 1.28, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#FDBA74" />
          </mesh>
          <mesh position={[0, 1.15, 0.28]}>
            <boxGeometry args={[0.2, 0.14, 0.14]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh ref={flashRef} position={[0, 1.18, 0.42]} visible={false}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshBasicMaterial color="#FFFBEB" transparent opacity={0.92} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function CampusLife({
  timeOfDay,
  gameMode,
  hideMainBus = false,
}: CampusLifeProps) {
  const headlightsOn = timeOfDay === "night" || timeOfDay === "sunset";
  const pbr: CampusPbrTextureSet | null = useMemo(
    () => getCampusPbrTextures(),
    []
  );
  const busDecalMap = useMemo(() => getBusSideDecalTexture(), []);
  const showNpcBubbles =
    gameMode !== "geoguessr" &&
    gameMode !== "photo-hunt" &&
    gameMode !== "kantin-rush" &&
    gameMode !== "archery";

  const visibleCampusVehicles = hideMainBus
    ? CAMPUS_VEHICLES.filter((v) => v.id !== "c-bus-itera")
    : CAMPUS_VEHICLES;

  return (
    <group>
      {/* 10 NPC Mahasiswa ITERA + Balon Chat Melebar Horizontal */}
      {STUDENT_NPCS.map((npc) => (
        <StudentNpc key={npc.id} spec={npc} showBubbles={showNpcBubbles} />
      ))}

      {/* Aktivitas Mahasiswa Hidup: Basket Asrama TB, Jogging Embung C, Foto Wisuda Gedung A */}
      <CampusLifeVignettes />

      {/* Lalu Lintas Jl. Terusan Ryacudu (2 Arah Lurus Z = -58) */}
      <group position={[0, 0, -58.0]}>
        {RYACUDU_VEHICLES.map((v) => (
          <RyacuduVehicle
            key={v.id}
            spec={v}
            headlightsOn={headlightsOn}
            beamMap={pbr?.headlightBeamMap}
            busDecalMap={busDecalMap}
          />
        ))}
      </group>

      {/* Lalu Lintas Jalan Dalam Kampus (Motor, Mobil, & Bus Kampus ITERA) */}
      {visibleCampusVehicles.map((v) => (
        <CampusLoopVehicle
          key={v.id}
          spec={v}
          headlightsOn={headlightsOn}
          beamMap={pbr?.headlightBeamMap}
          busDecalMap={busDecalMap}
        />
      ))}
    </group>
  );
}
