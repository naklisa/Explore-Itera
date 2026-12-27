"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { GameMode, TimeOfDay } from "@/data/campus3d";

interface CampusLifeProps {
  timeOfDay: TimeOfDay;
  gameMode: GameMode;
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

const STUDENT_NPCS: NpcWalkerSpec[] = [
  {
    id: "npc-1",
    waypoints: [
      [1.2, -16.5],
      [1.2, -4.5],
      [1.2, 8.5],
    ],
    speed: 2.2,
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
      [6.2, -17.5],
      [18.5, -17.5],
      [25.2, -12.0],
    ],
    speed: 2.5,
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
      [-10.5, -5.2],
      [-10.5, -10.5],
      [-5.2, -12.0],
    ],
    speed: 2.0,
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
      [-3.5, 4.8],
      [-14.5, 4.8],
      [-24.0, 6.2],
    ],
    speed: 2.6,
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
      [-25.0, 2.0],
      [-25.0, 12.5],
      [-33.5, 11.0],
    ],
    speed: 2.3,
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
      [-11.5, -17.8],
      [-19.5, -17.8],
      [-12.5, -17.2],
    ],
    speed: 1.9,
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
      [-19.5, -5.2],
      [-13.5, -1.5],
      [-22.0, 4.5],
    ],
    speed: 2.1,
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
      [18.5, 13.5],
      [25.0, 18.5],
      [21.0, 22.5],
    ],
    speed: 2.0,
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
      [-19.0, 22.5],
      [-24.5, 23.8],
      [-21.0, 27.5],
    ],
    speed: 1.8,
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
      [6.2, -3.0],
      [14.5, 2.5],
      [11.0, 11.5],
    ],
    speed: 2.3,
    shirtColor: "#0F172A",
    bagColor: "#38BDF8",
    messages: [
      "Ada yang lihat KTM-ku jatuh di sekitar Bundaran?",
      "Kosan deket Way Huwi & Airan murah-murah lho.",
    ],
    phaseOffset: 1.9,
  },
];

/** NPC Mahasiswa yang berjalan bolak-balik di trotoar + bubble chat proximity-culled */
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

  // Hitung total panjang jalur bolak-balik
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

    // Cek jarak kamera tiap 0.45s agar hemat CPU & hanya munculkan bubble di dekat pemain!
    if (t - lastCheckRef.current > 0.45) {
      lastCheckRef.current = t;
      if (!showBubbles) {
        if (bubbleText !== null) setBubbleText(null);
        return;
      }
      const camDist = Math.hypot(camera.position.x - x, camera.position.z - z);
      const cycle = Math.floor((t + spec.phaseOffset * 2) / 5.5) % 3;
      const shouldShow = camDist < 24 && cycle < 2;
      if (shouldShow) {
        const nextMsg = spec.messages[cycle % spec.messages.length];
        if (bubbleText !== nextMsg) setBubbleText(nextMsg);
      } else if (bubbleText !== null) {
        setBubbleText(null);
      }
    }
  });

  return (
    <group ref={groupRef} position={[spec.waypoints[0][0], 0, spec.waypoints[0][1]]}>
      <mesh ref={leftLegRef} position={[-0.12, 0.26, 0]}>
        <boxGeometry args={[0.16, 0.48, 0.18]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.12, 0.26, 0]}>
        <boxGeometry args={[0.16, 0.48, 0.18]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[0.48, 0.6, 0.3]} />
        <meshStandardMaterial color={spec.shirtColor} />
      </mesh>
      <mesh position={[0, 0.8, -0.2]}>
        <boxGeometry args={[0.32, 0.4, 0.16]} />
        <meshStandardMaterial color={spec.bagColor} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshStandardMaterial color="#FDBA74" />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <cylinderGeometry args={[0.24, 0.25, 0.14, 8]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>

      {/* Balon Chat Ringkas di Atas Kepala NPC (tanpa distanceFactor agar tidak membesar raksasa saat dekat) */}
      {bubbleText && (
        <Html position={[0, 2.05, 0]} center zIndexRange={[5, 0]}>
          <div className="pointer-events-none max-w-[135px] rounded-lg border border-slate-200/80 bg-white/92 px-2 py-0.5 text-center text-[9px] font-bold leading-tight text-[#0F172A] shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-[#0F172A]/92 dark:text-slate-100">
            {bubbleText}
          </div>
        </Html>
      )}
    </group>
  );
}

// ============================================================================
// LALU LINTAS KENDARAAN: MOBIL, MOTOR, & BUS KAMPUS ITERA ("Si TAyO")
// ============================================================================

interface HighwayVehicleSpec {
  id: string;
  kind: "car" | "motorbike" | "bus";
  laneOffset: number; // -1.3 (jalur utara ke barat) atau +1.3 (jalur selatan ke timur)
  direction: 1 | -1;
  speed: number;
  startPos: number;
  color: string;
}

const RYACUDU_VEHICLES: HighwayVehicleSpec[] = [
  { id: "h-car-1", kind: "car", laneOffset: 1.35, direction: 1, speed: 12.5, startPos: -42, color: "#EF4444" },
  { id: "h-moto-1", kind: "motorbike", laneOffset: 1.1, direction: 1, speed: 15.5, startPos: -10, color: "#0F172A" },
  { id: "h-car-2", kind: "car", laneOffset: 1.35, direction: 1, speed: 11.2, startPos: 22, color: "#E2E8F0" },
  { id: "h-car-3", kind: "car", laneOffset: -1.35, direction: -1, speed: 13.0, startPos: 45, color: "#2563EB" },
  { id: "h-moto-2", kind: "motorbike", laneOffset: -1.1, direction: -1, speed: 16.0, startPos: 8, color: "#F59E0B" },
  { id: "h-car-4", kind: "car", laneOffset: -1.35, direction: -1, speed: 11.8, startPos: -28, color: "#10B981" },
];

/** Rute loop dalam kampus (Gerbang -> Bundaran -> Barat Labtek -> Selatan Gedung F -> Timur Asrama -> Gerbang) */
const CAMPUS_LOOP_POINTS: [number, number][] = [
  [3.7, -20.5],
  [3.7, -3.0],
  [-22.6, -3.0],
  [-22.6, 17.0],
  [23.1, 17.0],
  [23.1, -17.0],
  [3.7, -17.0],
];

interface CampusLoopVehicleSpec {
  id: string;
  kind: "car" | "motorbike" | "bus";
  speed: number;
  startOffset: number;
  color: string;
}

const CAMPUS_VEHICLES: CampusLoopVehicleSpec[] = [
  { id: "c-bus-itera", kind: "bus", speed: 6.8, startOffset: 0, color: "#0F172A" },
  { id: "c-moto-1", kind: "motorbike", speed: 10.5, startOffset: 38, color: "#DC2626" },
  { id: "c-car-1", kind: "car", speed: 8.2, startOffset: 76, color: "#F8FAFC" },
  { id: "c-moto-2", kind: "motorbike", speed: 11.0, startOffset: 115, color: "#0284C7" },
  { id: "c-car-2", kind: "car", speed: 7.8, startOffset: 152, color: "#64748B" },
];

/** Mesh kendaraan Low-Poly (Mobil / Motor / Bus Kampus ITERA) */
function VehicleMesh({
  kind,
  color,
  headlightsOn,
}: {
  kind: "car" | "motorbike" | "bus";
  color: string;
  headlightsOn: boolean;
}) {
  if (kind === "bus") {
    return (
      <group>
        {/* Badan Bus Kampus ITERA (Navy + Strip Gold) */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[1.45, 1.3, 3.6]} />
          <meshStandardMaterial color="#0F172A" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[1.49, 0.24, 3.5]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[1.48, 0.45, 3.1]} />
          <meshStandardMaterial
            color={headlightsOn ? "#FDE68A" : "#38BDF8"}
            emissive={headlightsOn ? "#F59E0B" : "#000000"}
            emissiveIntensity={headlightsOn ? 0.65 : 0}
          />
        </mesh>
        {/* Lampu Depan */}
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
        {/* 4 Roda */}
        {[
          [-0.72, 1.15],
          [0.72, 1.15],
          [-0.72, -1.15],
          [0.72, -1.15],
        ].map(([wx, wz], i) => (
          <mesh key={i} position={[wx, 0.26, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.26, 0.26, 0.18, 10]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        ))}
      </group>
    );
  }

  if (kind === "motorbike") {
    return (
      <group>
        {/* Bodi Motor */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.42, 0.42, 1.25]} />
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
        {/* Roda */}
        <mesh position={[0, 0.22, 0.48]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.22, -0.48]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        {/* Pengendara + Helm */}
        <mesh position={[0, 0.92, -0.05]} castShadow>
          <boxGeometry args={[0.4, 0.52, 0.32]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Lampu Depan Motor */}
        <mesh position={[0, 0.62, 0.65]}>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#FDE68A"
            emissiveIntensity={headlightsOn ? 2.4 : 0.2}
          />
        </mesh>
      </group>
    );
  }

  // Mobil Sedan / Hatchback Low-Poly
  return (
    <group>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.15, 0.48, 2.25]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.82, -0.1]} castShadow>
        <boxGeometry args={[0.98, 0.42, 1.15]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.82, -0.1]}>
        <boxGeometry args={[1.01, 0.3, 0.98]} />
        <meshStandardMaterial color="#1E293B" roughness={0.2} />
      </mesh>
      {[-0.36, 0.36].map((lx, i) => (
        <mesh key={i} position={[lx, 0.45, 1.14]}>
          <boxGeometry args={[0.22, 0.12, 0.05]} />
          <meshStandardMaterial
            color="#FFFBEB"
            emissive="#FDE68A"
            emissiveIntensity={headlightsOn ? 2.2 : 0.2}
          />
        </mesh>
      ))}
      {[
        [-0.58, 0.68],
        [0.58, 0.68],
        [-0.58, -0.68],
        [0.58, -0.68],
      ].map(([wx, wz], i) => (
        <mesh key={i} position={[wx, 0.22, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
      ))}
    </group>
  );
}

/** Kendaraan melaju 2 arah sepanjang Jl. Terusan Ryacudu (Utara) */
function RyacuduVehicle({
  spec,
  headlightsOn,
}: {
  spec: HighwayVehicleSpec;
  headlightsOn: boolean;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const posRef = useRef(spec.startPos);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    posRef.current += spec.direction * spec.speed * delta;
    if (posRef.current > 53) posRef.current = -53;
    if (posRef.current < -53) posRef.current = 53;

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
      />
    </group>
  );
}

/** Kendaraan & Bus Kampus ITERA melaju memutari boulevard dalam kampus */
function CampusLoopVehicle({
  spec,
  headlightsOn,
}: {
  spec: CampusLoopVehicleSpec;
  headlightsOn: boolean;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const progressRef = useRef(spec.startOffset);

  const loop = useMemo(() => {
    const segs: { x1: number; z1: number; x2: number; z2: number; len: number }[] =
      [];
    let total = 0;
    for (let i = 0; i < CAMPUS_LOOP_POINTS.length; i++) {
      const a = CAMPUS_LOOP_POINTS[i];
      const b = CAMPUS_LOOP_POINTS[(i + 1) % CAMPUS_LOOP_POINTS.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ x1: a[0], z1: a[1], x2: b[0], z2: b[1], len });
      total += len;
    }
    return { segs, total };
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    progressRef.current = (progressRef.current + spec.speed * delta) % loop.total;
    let rem = progressRef.current;

    for (const seg of loop.segs) {
      if (rem <= seg.len) {
        const f = rem / seg.len;
        const x = seg.x1 + (seg.x2 - seg.x1) * f;
        const z = seg.z1 + (seg.z2 - seg.z1) * f;
        const yaw = Math.atan2(seg.x2 - seg.x1, seg.z2 - seg.z1);
        if (ref.current) {
          ref.current.position.set(x, 0.08, z);
          ref.current.rotation.y = yaw;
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
      />
    </group>
  );
}

export function CampusLife({ timeOfDay, gameMode }: CampusLifeProps) {
  const headlightsOn = timeOfDay === "night" || timeOfDay === "sunset";
  // Sembunyikan balon chat NPC saat GeoGuessr & Photo Hunt agar tidak mengganggu/membocorkan
  const showNpcBubbles =
    gameMode !== "geoguessr" && gameMode !== "photo-hunt";

  return (
    <group>
      {/* 10 NPC Mahasiswa ITERA + Balon Chat */}
      {STUDENT_NPCS.map((npc) => (
        <StudentNpc key={npc.id} spec={npc} showBubbles={showNpcBubbles} />
      ))}

      {/* Lalu Lintas Jl. Terusan Ryacudu (2 Arah) */}
      <group position={[0, 0, -27.4]} rotation={[0, 0.12, 0]}>
        {RYACUDU_VEHICLES.map((v) => (
          <RyacuduVehicle key={v.id} spec={v} headlightsOn={headlightsOn} />
        ))}
      </group>

      {/* Lalu Lintas Boulevard Dalam Kampus (Motor, Mobil, & Bus Kampus ITERA) */}
      {CAMPUS_VEHICLES.map((v) => (
        <CampusLoopVehicle key={v.id} spec={v} headlightsOn={headlightsOn} />
      ))}
    </group>
  );
}
