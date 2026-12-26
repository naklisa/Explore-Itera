"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ENERGY_NODES,
  type GameMode,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";

interface CampusBuildingsProps {
  timeOfDay: TimeOfDay;
  gameMode: GameMode;
  selectedZoneId: ZoneId | null;
  energizedZones: ZoneId[];
  onSelectZone: (zoneId: ZoneId) => void;
}

/** Pohon Low-Poly ringan untuk kawasan Forest Campus & Kebun Raya */
function LowPolyTree({
  position,
  scale = 1,
  variant = 0,
}: {
  position: [number, number, number];
  scale?: number;
  variant?: number;
}) {
  const leafColor =
    variant === 0 ? "#16A34A" : variant === 1 ? "#15803D" : "#22C55E";
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.76, 5]} />
        <meshStandardMaterial color="#78350F" roughness={0.9} />
      </mesh>
      {variant === 2 ? (
        <mesh position={[0, 1.15, 0]} castShadow>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial color={leafColor} roughness={0.85} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 1.0, 0]} castShadow>
            <coneGeometry args={[0.62, 1.1, 6]} />
            <meshStandardMaterial color={leafColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <coneGeometry args={[0.42, 0.85, 6]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.85} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Blok bangunan akademik bertingkat dengan strip jendela menyala saat malam */
function AcademicBlock({
  position,
  size,
  color = "#F1F5F9",
  roofColor = "#1E293B",
  accentColor = "#D4AF37",
  lit = false,
  rotationY = 0,
  onClick,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  roofColor?: string;
  accentColor?: string;
  lit?: boolean;
  rotationY?: number;
  onClick?: () => void;
}) {
  const [w, h, d] = size;
  const floors = Math.max(2, Math.round(h / 0.75));
  const windowColor = lit ? "#FDE68A" : "#334155";
  const windowEmissive = lit ? "#F59E0B" : "#000000";
  const emissiveIntensity = lit ? 1.15 : 0;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Badan Gedung */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      {/* Atap & Lis Emas */}
      <mesh position={[0, h + 0.09, 0]} castShadow>
        <boxGeometry args={[w + 0.16, 0.18, d + 0.16]} />
        <meshStandardMaterial color={roofColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, h + 0.21, 0]}>
        <boxGeometry args={[w * 0.75, 0.08, d * 0.75]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={lit ? accentColor : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.4}
        />
      </mesh>
      {/* Strip Jendela Bertingkat */}
      {Array.from({ length: floors }).map((_, idx) => {
        const y = 0.45 + idx * ((h - 0.55) / floors);
        return (
          <mesh key={idx} position={[0, y, 0]}>
            <boxGeometry args={[w + 0.04, 0.22, d - 0.25]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.25}
            />
          </mesh>
        );
      })}
      {Array.from({ length: floors }).map((_, idx) => {
        const y = 0.45 + idx * ((h - 0.55) / floors);
        return (
          <mesh key={`fb-${idx}`} position={[0, y, 0]}>
            <boxGeometry args={[w - 0.25, 0.22, d + 0.04]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.25}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/** Observatorium Astronomi ITERA Lampung (OAIL) dengan kubah berputar & sinar bintang */
function OailObservatory({
  lit,
  beamActive,
  onClick,
}: {
  lit: boolean;
  beamActive: boolean;
  onClick: () => void;
}) {
  const domeRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (domeRef.current) {
      domeRef.current.rotation.y += delta * (beamActive ? 0.55 : 0.16);
    }
  });

  return (
    <group
      position={[15.5, 0, 14.5]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Bukit Kontur Bertingkat */}
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 5.4, 0.7, 12]} />
        <meshStandardMaterial color="#15803D" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.8, 0.45, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Menara Silinder Observatorium */}
      <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.65, 1.85, 1.9, 16]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      {/* Cincin Emas ITERA */}
      <mesh position={[0, 2.85, 0]}>
        <cylinderGeometry args={[1.72, 1.72, 0.18, 16]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 0.7 : 0}
        />
      </mesh>

      {/* Kubah Putih Teleskop Berputar */}
      <group ref={domeRef} position={[0, 2.95, 0]}>
        <mesh castShadow>
          <sphereGeometry
            args={[1.65, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.3}
            metalness={0.15}
          />
        </mesh>
        {/* Celah Bukaan Teleskop */}
        <mesh position={[0, 0.72, 1.18]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.42, 1.15, 0.55]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive={beamActive ? "#38BDF8" : "#000000"}
            emissiveIntensity={beamActive ? 1.4 : 0}
          />
        </mesh>
      </group>

      {/* Sinar Bintang Vertikal saat Malam Aktif / Semua Energi Nyala */}
      {beamActive && (
        <mesh position={[0, 11.5, 0]}>
          <cylinderGeometry args={[0.18, 0.95, 17, 12, 1, true]} />
          <meshBasicMaterial
            color="#FDE68A"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Gedung Riset Pendamping OAIL */}
      <mesh position={[-2.3, 1.35, 1.2]} castShadow>
        <boxGeometry args={[1.6, 0.9, 1.4]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Masjid Kampus dengan kubah hijau-emas & menara */
function CampusMosque({
  position,
  scale = 1,
  lit,
  onClick,
}: {
  position: [number, number, number];
  scale?: number;
  lit: boolean;
  onClick: () => void;
}) {
  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Dasar & Ruang Salat */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.24, 3.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 1.45, 2.5]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
      </mesh>
      {/* Jendela Hangat */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[2.75, 0.55, 1.65]} />
        <meshStandardMaterial
          color={lit ? "#FDE68A" : "#334155"}
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.2 : 0}
        />
      </mesh>
      {/* Kubah Masjid */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <sphereGeometry
          args={[1.05, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial
          color="#0F766E"
          emissive={lit ? "#14B8A6" : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>
      {/* Puncak Emas Kubah */}
      <mesh position={[0, 2.9, 0]}>
        <coneGeometry args={[0.12, 0.42, 6]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Menara */}
      <mesh position={[1.45, 1.75, -1.25]} castShadow>
        <cylinderGeometry args={[0.18, 0.24, 3.3, 8]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[1.45, 3.55, -1.25]}>
        <coneGeometry args={[0.24, 0.45, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Ladang Panel Surya PLTS ITERA 1 MWp */
function PltsSolarFarm({
  lit,
  onClick,
}: {
  lit: boolean;
  onClick: () => void;
}) {
  const panels = useMemo(() => {
    const arr: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        arr.push([-2.2 + c * 1.1, -1.5 + r * 1.0]);
      }
    }
    return arr;
  }, []);

  return (
    <group
      position={[-11.4, 0, -0.4]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Lahan Pad Beton/Kerikil PLTS */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.1, 4.8]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {/* 20 Barisan Panel Surya Miring */}
      {panels.map(([px, pz], i) => (
        <group key={i} position={[px, 0.42, pz]}>
          <mesh rotation={[-0.38, 0, 0]} castShadow>
            <boxGeometry args={[0.92, 0.06, 0.68]} />
            <meshStandardMaterial
              color="#1D4ED8"
              emissive={lit ? "#38BDF8" : "#000000"}
              emissiveIntensity={lit ? 0.85 : 0}
              metalness={0.55}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.35, 4]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        </group>
      ))}
      {/* Gardu Inverter PLTS */}
      <mesh position={[2.6, 0.5, -1.8]} castShadow>
        <boxGeometry args={[1.0, 0.9, 0.9]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
      <mesh position={[2.6, 1.0, -1.8]}>
        <boxGeometry args={[0.55, 0.15, 0.55]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.2 : 0}
        />
      </mesh>
    </group>
  );
}

export function CampusBuildings({
  timeOfDay,
  gameMode,
  selectedZoneId,
  energizedZones,
  onSelectZone,
}: CampusBuildingsProps) {
  const isNight = timeOfDay === "night";
  const isBlackoutGame = gameMode === "energy-night";

  const isZoneLit = (zoneId: ZoneId): boolean => {
    if (isBlackoutGame) {
      return energizedZones.includes(zoneId);
    }
    return isNight;
  };

  const allEnergized =
    isBlackoutGame && energizedZones.length >= ENERGY_NODES.length;

  const waterColor =
    timeOfDay === "sunset"
      ? "#0284C7"
      : timeOfDay === "night"
        ? "#0C4A6E"
        : "#0EA5E9";

  // Kumpulan pohon Kebun Raya & tepi jalan Forest Campus
  const forestTrees = useMemo(() => {
    const trees: { pos: [number, number, number]; scale: number; v: number }[] =
      [];
    // Kebun Raya ITERA (Barat Daya: x -22..-8, z +10..+20)
    const krCoords: [number, number, number][] = [
      [-19.5, 12.2, 1.2],
      [-17.2, 11.4, 1.05],
      [-14.5, 11.8, 1.15],
      [-11.8, 12.4, 1.1],
      [-21.2, 14.8, 1.25],
      [-18.8, 15.6, 1.1],
      [-16.4, 17.5, 1.2],
      [-13.0, 18.2, 1.25],
      [-10.4, 16.4, 1.15],
      [-8.5, 14.2, 1.0],
      [-20.5, 18.2, 1.3],
      [-17.8, 19.2, 1.15],
      [-11.4, 14.2, 0.95],
      [-16.8, 13.4, 0.9],
      [-23.2, 13.0, 1.1],
      [-23.5, 16.5, 1.2],
    ];
    krCoords.forEach(([x, z, s], idx) =>
      trees.push({ pos: [x, 0, z], scale: s, v: idx % 3 })
    );

    // Pepohonan tepi Embung, Ryacudu, & sabuk hijau timur
    const perimeter: [number, number, number][] = [
      [-14.0, -9.8, 0.95],
      [-17.2, -9.2, 1.05],
      [-21.0, -7.8, 1.1],
      [-25.5, -1.2, 1.0],
      [-25.8, 4.5, 1.15],
      [-24.2, 8.8, 1.0],
      [9.8, -12.6, 0.95],
      [13.4, -13.6, 1.05],
      [23.2, -13.5, 1.1],
      [25.5, -9.5, 1.15],
      [26.2, -4.5, 1.0],
      [26.0, 5.5, 1.2],
      [24.8, 10.5, 1.15],
      [22.5, 15.8, 1.25],
      [10.2, 16.5, 1.1],
      [5.5, 18.2, 1.05],
      [-2.0, 17.8, 1.15],
      [-6.5, 17.2, 1.0],
      [-0.8, -4.2, 0.85],
      [-5.4, -6.4, 0.9],
      [10.2, -5.2, 0.85],
    ];
    perimeter.forEach(([x, z, s], idx) =>
      trees.push({ pos: [x, 0, z], scale: s, v: (idx + 1) % 3 })
    );
    return trees;
  }, []);

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. PULAU MAKET KAMPUS ITERA & JARINGAN JALAN ASLI                     */}
      {/* ===================================================================== */}
      {/* Dasar Maket Navy */}
      <mesh position={[0, -0.65, 1]} receiveShadow>
        <boxGeometry args={[62, 1.1, 46]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      {/* Hamparan Rumput Forest Campus */}
      <mesh position={[0, -0.05, 1]} receiveShadow>
        <boxGeometry args={[60.8, 0.1, 44.8]} />
        <meshStandardMaterial
          color={timeOfDay === "night" ? "#14352A" : "#3F8E5B"}
          roughness={0.95}
        />
      </mesh>
      {/* Zona Rumput Lebih Hijau di Kebun Raya (Barat Daya) */}
      <mesh position={[-15.2, 0.01, 15.2]} receiveShadow>
        <cylinderGeometry args={[8.5, 9.2, 0.06, 16]} />
        <meshStandardMaterial
          color={timeOfDay === "night" ? "#113024" : "#2E7D4A"}
          roughness={0.95}
        />
      </mesh>

      {/* JL. TERUSAN RYACUDU (Poros Utara WSW -> ENE sesuai OSM) */}
      <group position={[0, 0.02, -14.8]} rotation={[0, 0.18, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[62, 0.06, 2.8]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        {/* Garis Marka Jalan */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[60, 0.02, 0.12]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
      </group>

      {/* JALAN BOULEVARD UTAMA (Gerbang Depan -> Bundaran Tengah -> Selatan) */}
      <mesh position={[2.0, 0.02, -1.5]} receiveShadow>
        <boxGeometry args={[2.1, 0.05, 23.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {/* Bundaran Tengah ITERA (sesuai OSM!) */}
      <mesh position={[2.0, 0.03, -1.6]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.6, 0.06, 20]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[2.0, 0.12, -1.6]}>
        <cylinderGeometry args={[1.15, 1.25, 0.18, 16]} />
        <meshStandardMaterial color="#16A34A" roughness={0.85} />
      </mesh>
      <mesh position={[2.0, 0.42, -1.6]}>
        <cylinderGeometry args={[0.16, 0.24, 0.65, 8]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive={isNight ? "#F59E0B" : "#000000"}
          emissiveIntensity={isNight ? 0.6 : 0}
        />
      </mesh>

      {/* Koridor Jalan Barat (Bundaran -> Embung C -> PLTS -> GKU 1 & Labtek) */}
      <mesh position={[-8.8, 0.02, -1.6]} receiveShadow>
        <boxGeometry args={[20.0, 0.05, 1.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[-12.2, 0.02, 4.2]} receiveShadow>
        <boxGeometry args={[1.5, 0.05, 12.0]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[-5.2, 0.02, 9.2]} receiveShadow>
        <boxGeometry args={[15.5, 0.05, 1.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* Koridor Jalan Timur (Gerbang -> Poliklinik -> Asrama TB -> GSG -> OAIL) */}
      <mesh position={[10.5, 0.02, -9.2]} receiveShadow>
        <boxGeometry args={[16.5, 0.05, 1.4]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[12.5, 0.02, 0.8]} receiveShadow>
        <boxGeometry args={[1.5, 0.05, 21.0]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[7.2, 0.02, 9.2]} receiveShadow>
        <boxGeometry args={[11.5, 0.05, 1.4]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* ===================================================================== */}
      {/* 2. GERBANG UTAMA ITERA (Utara — menempel Jl. Terusan Ryacudu)         */}
      {/* ===================================================================== */}
      <group
        position={[2.0, 0, -12.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("gerbang");
        }}
      >
        {/* Pilar Kiri & Kanan */}
        <mesh position={[-2.1, 1.1, 0]} castShadow>
          <boxGeometry args={[0.65, 2.2, 0.9]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        <mesh position={[2.1, 1.1, 0]} castShadow>
          <boxGeometry args={[0.65, 2.2, 0.9]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        {/* Kanopi Miring Modern Gerbang ITERA */}
        <mesh position={[0, 2.35, 0]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[5.4, 0.35, 1.65]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        {/* Lis Emas Identitas ITERA */}
        <mesh position={[0, 2.58, -0.5]}>
          <boxGeometry args={[3.4, 0.28, 0.16]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={isZoneLit("gerbang") || isNight ? "#F59E0B" : "#000000"}
            emissiveIntensity={isZoneLit("gerbang") || isNight ? 1.1 : 0}
          />
        </mesh>
        {/* Pos Jaga & Sentra ATM */}
        <mesh position={[3.3, 0.45, 0.6]} castShadow>
          <boxGeometry args={[1.1, 0.9, 1.0]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 3. KOMPLEKS GEDUNG A, B, C, D, E, F + POLIKLINIK + GALERI             */}
      {/* ===================================================================== */}
      {/* Gedung A (Rektorat — Barat Boulevard Masuk) */}
      <AcademicBlock
        position={[-0.5, 0, -10.3]}
        size={[2.6, 2.3, 1.9]}
        color="#F8FAFC"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      {/* Gedung B & Galeri ITERA (Timur Boulevard Masuk) */}
      <AcademicBlock
        position={[4.6, 0, -10.2]}
        size={[2.8, 2.1, 1.8]}
        color="#F8FAFC"
        roofColor="#1E293B"
        accentColor="#38BDF8"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      {/* Poliklinik ITERA */}
      <group
        position={[7.8, 0, -10.9]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("gedung-af");
        }}
      >
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.8, 1.1, 1.3]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.16, 0]}>
          <boxGeometry args={[0.55, 0.08, 0.18]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        <mesh position={[0, 1.16, 0]}>
          <boxGeometry args={[0.18, 0.08, 0.55]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>
      {/* Gedung C & Gedung D */}
      <AcademicBlock
        position={[-2.6, 0, -7.8]}
        size={[2.9, 1.9, 1.5]}
        color="#F1F5F9"
        roofColor="#1E293B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      <AcademicBlock
        position={[-3.6, 0, -5.8]}
        size={[2.6, 1.8, 1.4]}
        color="#F1F5F9"
        roofColor="#1E293B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      {/* Gedung E (Timur Poros Tengah) */}
      <AcademicBlock
        position={[6.4, 0, -0.6]}
        size={[3.2, 2.2, 1.8]}
        color="#F1F5F9"
        roofColor="#0F172A"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      {/* Gedung F (Selatan GKU 2) */}
      <AcademicBlock
        position={[-2.4, 0, 6.4]}
        size={[3.4, 2.1, 1.8]}
        color="#F1F5F9"
        roofColor="#0F172A"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />

      {/* ===================================================================== */}
      {/* 4. GEDUNG KULIAH UMUM (GKU 2 di Pusat & GKU 1 di Sisi Barat)          */}
      {/* ===================================================================== */}
      {/* GKU 2 (Jantung Kampus) */}
      <AcademicBlock
        position={[-1.2, 0, 1.2]}
        size={[4.4, 3.1, 2.5]}
        color="#FFFFFF"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("gku")}
        onClick={() => onSelectZone("gku")}
      />
      {/* GKU 1 (Sisi Barat di antara Labtek 1 & Labtek 2) */}
      <AcademicBlock
        position={[-16.5, 0, 3.8]}
        size={[4.2, 3.0, 2.3]}
        color="#FFFFFF"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("gku")}
        onClick={() => onSelectZone("gku")}
      />

      {/* ===================================================================== */}
      {/* 5. KOMPLEKS LABTEK (Labtek 1, 2, 3, OZT & GSG)                        */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-17.4, 0, 0.6]}
        size={[3.8, 2.5, 1.9]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      <AcademicBlock
        position={[-16.6, 0, 6.8]}
        size={[4.0, 2.6, 2.0]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      <AcademicBlock
        position={[-22.2, 0, 0.8]}
        size={[3.2, 2.4, 2.1]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      {/* Labtek OZT (Ikon Oktagon segi delapan — sisi timur-tengah) */}
      <group
        position={[9.2, 0, 4.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("labtek");
        }}
      >
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.3, 2.45, 2.7, 8]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <cylinderGeometry args={[2.38, 2.38, 0.55, 8]} />
          <meshStandardMaterial
            color={isZoneLit("labtek") ? "#FDE68A" : "#334155"}
            emissive={isZoneLit("labtek") ? "#F59E0B" : "#000000"}
            emissiveIntensity={isZoneLit("labtek") ? 1.15 : 0}
          />
        </mesh>
        <mesh position={[0, 2.85, 0]} castShadow>
          <cylinderGeometry args={[1.4, 2.4, 0.45, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.25, 8]} />
          <meshStandardMaterial color="#D4AF37" />
        </mesh>
      </group>
      {/* Gedung Serbaguna (GSG ITERA — Tenggara) */}
      <AcademicBlock
        position={[19.2, 0, 9.4]}
        size={[4.4, 2.0, 2.8]}
        color="#E2E8F0"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />

      {/* ===================================================================== */}
      {/* 6. DERETAN 5 EMBUNG ITERA (Sesuai OSM!)                               */}
      {/* ===================================================================== */}
      {/* Embung A (Panjang sejajar Jl. Ryacudu) */}
      <group
        position={[-8.2, 0, -10.8]}
        rotation={[0, 0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[9.2, 0.08, 1.9]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[8.6, 0.04, 1.4]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isZoneLit("embung") ? "#0284C7" : "#000000"}
            emissiveIntensity={isZoneLit("embung") ? 0.55 : 0}
            roughness={0.2}
            metalness={0.35}
          />
        </mesh>
      </group>

      {/* Embung C & Jogging Track (Tengah Kampus + Batu Loncatan!) */}
      <group
        position={[-3.4, 0, -3.4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        {/* Lintasan Jogging Track Terracotta */}
        <mesh position={[0, 0.03, 0]} rotation={[0, 0.45, 0]} receiveShadow>
          <cylinderGeometry args={[2.55, 2.65, 0.06, 16]} />
          <meshStandardMaterial color="#B45309" roughness={0.9} />
        </mesh>
        {/* Permukaan Air Embung */}
        <mesh position={[0, 0.08, 0]} rotation={[0, 0.45, 0]}>
          <cylinderGeometry args={[2.05, 2.05, 0.05, 16]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isZoneLit("embung") ? "#0EA5E9" : "#000000"}
            emissiveIntensity={isZoneLit("embung") ? 0.65 : 0}
            roughness={0.18}
            metalness={0.4}
          />
        </mesh>
        {/* Jembatan / Batu Loncatan di Atas Embung */}
        {[-1.1, 0, 1.1].map((offset, idx) => (
          <mesh key={idx} position={[offset, 0.16, 0]} castShadow>
            <boxGeometry args={[0.7, 0.14, 0.65]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Embung B (Sisi Barat) */}
      <group
        position={[-25.2, 0, -4.4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[3.4, 0.08, 4.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[2.8, 0.04, 3.8]} />
          <meshStandardMaterial color={waterColor} roughness={0.2} metalness={0.35} />
        </mesh>
      </group>

      {/* Embung Timur */}
      <group
        position={[25.2, 0, 0.6]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[3.4, 0.08, 3.6]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[2.8, 0.04, 3.0]} />
          <meshStandardMaterial color={waterColor} roughness={0.2} metalness={0.35} />
        </mesh>
      </group>

      {/* Embung E (Embung Terbesar di Sisi Selatan) */}
      <group
        position={[3.2, 0, 13.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[9.4, 0.08, 4.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[8.7, 0.04, 3.7]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isZoneLit("embung") ? "#0284C7" : "#000000"}
            emissiveIntensity={isZoneLit("embung") ? 0.55 : 0}
            roughness={0.2}
            metalness={0.35}
          />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 7. PLTS ITERA 1 MWp                                                   */}
      {/* ===================================================================== */}
      <PltsSolarFarm
        lit={isZoneLit("plts")}
        onClick={() => onSelectZone("plts")}
      />

      {/* ===================================================================== */}
      {/* 8. ASRAMA MAHASISWA TB 1 – TB 5 (Sisi Timur)                          */}
      {/* ===================================================================== */}
      {[
        [14.5, -7.8],
        [20.6, -7.4],
        [19.8, -4.4],
        [14.8, -4.4],
        [17.4, -1.4],
      ].map(([ax, az], idx) => (
        <AcademicBlock
          key={`tb-${idx}`}
          position={[ax, 0, az]}
          size={[3.1, 2.35, 1.45]}
          color="#ECFDF5"
          roofColor="#065F46"
          accentColor="#10B981"
          lit={isZoneLit("asrama")}
          onClick={() => onSelectZone("asrama")}
        />
      ))}
      {/* Lapangan Olahraga Mini Asrama */}
      <mesh position={[20.8, 0.03, -1.4]} receiveShadow>
        <boxGeometry args={[2.6, 0.05, 1.8]} />
        <meshStandardMaterial color="#0284C7" roughness={0.85} />
      </mesh>

      {/* ===================================================================== */}
      {/* 9. MASJID BAITUL ILMI, KANTIN RUMAH KAYU & MASJID AT-TANWIR           */}
      {/* ===================================================================== */}
      <CampusMosque
        position={[-7.2, 0, -5.0]}
        scale={0.95}
        lit={isZoneLit("masjid")}
        onClick={() => onSelectZone("masjid")}
      />
      {/* Kantin Rumah Kayu ITERA (tepat selatan Masjid Baitul Ilmi) */}
      <group
        position={[-7.0, 0, -2.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("masjid");
        }}
      >
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[2.1, 0.85, 1.4]} />
          <meshStandardMaterial color="#B45309" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.65, 0.65, 4]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
      </group>
      {/* Masjid Raya At-Tanwir (Timur Laut dekat Jl. Ryacudu) */}
      <CampusMosque
        position={[18.8, 0, -13.6]}
        scale={1.15}
        lit={isZoneLit("masjid")}
        onClick={() => onSelectZone("masjid")}
      />

      {/* ===================================================================== */}
      {/* 10. KEBUN RAYA ITERA (Gazebo + Labirin + Hutan Kampus)                */}
      {/* ===================================================================== */}
      <group
        position={[-14.2, 0, 15.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("kebun-raya");
        }}
      >
        {/* Jalan Setapak Taman */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <ringGeometry args={[2.2, 2.9, 20]} />
          <meshStandardMaterial
            color="#D6D3D1"
            side={THREE.DoubleSide}
            roughness={0.95}
          />
        </mesh>
        {/* Gazebo Kebun Raya */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.25, 1.35, 0.24, 6]} />
          <meshStandardMaterial color="#92400E" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <coneGeometry args={[1.55, 0.9, 6]} />
          <meshStandardMaterial color="#15803D" roughness={0.75} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 11. OBSERVATORIUM ASTRONOMI (OAIL)                                    */}
      {/* ===================================================================== */}
      <OailObservatory
        lit={isZoneLit("oail")}
        beamActive={
          (isNight && !isBlackoutGame) ||
          allEnergized ||
          (isBlackoutGame && energizedZones.includes("oail"))
        }
        onClick={() => onSelectZone("oail")}
      />

      {/* ===================================================================== */}
      {/* 12. GARIS ENERGI EMAS (Game 2: Nyalakan Energi Kampus!)               */}
      {/* ===================================================================== */}
      {isBlackoutGame &&
        energizedZones
          .filter((z) => z !== "plts")
          .map((zoneId) => {
            const targetNode = ENERGY_NODES.find((n) => n.id === zoneId);
            const pltsNode = ENERGY_NODES.find((n) => n.id === "plts");
            if (!targetNode || !pltsNode) return null;
            const start = new THREE.Vector3(
              pltsNode.position[0],
              0.22,
              pltsNode.position[2]
            );
            const end = new THREE.Vector3(
              targetNode.position[0],
              0.22,
              targetNode.position[2]
            );
            const mid = start.clone().add(end).multiplyScalar(0.5);
            const length = start.distanceTo(end);
            const angle = Math.atan2(end.x - start.x, end.z - start.z);
            return (
              <mesh
                key={`conduit-${zoneId}`}
                position={[mid.x, 0.16, mid.z]}
                rotation={[0, angle, 0]}
              >
                <boxGeometry args={[0.18, 0.08, length]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F59E0B"
                  emissiveIntensity={1.6}
                />
              </mesh>
            );
          })}

      {/* ===================================================================== */}
      {/* 13. PEPOHONAN FOREST CAMPUS                                           */}
      {/* ===================================================================== */}
      {forestTrees.map((t, i) => (
        <LowPolyTree
          key={i}
          position={t.pos}
          scale={t.scale}
          variant={t.v}
        />
      ))}

      {/* Sorotan Ring Pilihan Zona Saat Mode Explore */}
      {gameMode === "explore" && selectedZoneId && (
        <ZoneHighlightHalo zoneId={selectedZoneId} />
      )}
    </group>
  );
}

/** Cincin highlight halus pada zona yang sedang dipilih */
function ZoneHighlightHalo({ zoneId }: { zoneId: ZoneId }) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const posMap: Record<ZoneId, [number, number]> = {
    gerbang: [2.0, -12.8],
    "gedung-af": [1.5, -7.8],
    gku: [-1.2, 1.2],
    labtek: [-17.5, 3.8],
    embung: [-3.4, -3.4],
    plts: [-11.4, -0.4],
    asrama: [17.8, -6.2],
    masjid: [-7.2, -4.6],
    "kebun-raya": [-14.2, 15.2],
    oail: [15.5, 14.5],
  };
  const [x, z] = posMap[zoneId];

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <mesh
      ref={ringRef}
      position={[x, 0.12, z]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[3.1, 3.55, 28]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.85} />
    </mesh>
  );
}
