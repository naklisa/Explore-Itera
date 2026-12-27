"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CAMPUS_ZONES,
  ENERGY_NODES,
  WORLD_SCALE,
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

const S = WORLD_SCALE; // 1.85x real-layout expansion for spacious walking!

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
    <group position={position} scale={scale * 1.2}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 0.9, 5]} />
        <meshStandardMaterial color="#78350F" roughness={0.9} />
      </mesh>
      {variant === 2 ? (
        <mesh position={[0, 1.32, 0]} castShadow>
          <dodecahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color={leafColor} roughness={0.85} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 1.15, 0]} castShadow>
            <coneGeometry args={[0.72, 1.25, 6]} />
            <meshStandardMaterial color={leafColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.78, 0]} castShadow>
            <coneGeometry args={[0.48, 0.95, 6]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.85} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Blok bangunan akademik bertingkat dengan plaza depan & jendela menyala saat malam */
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
  const floors = Math.max(2, Math.round(h / 0.85));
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
      {/* Plaza / Pelataran Gedung */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[w + 1.6, 0.08, d + 1.6]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>
      {/* Badan Gedung */}
      <mesh position={[0, h / 2 + 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      {/* Atap & Lis Emas */}
      <mesh position={[0, h + 0.18, 0]} castShadow>
        <boxGeometry args={[w + 0.22, 0.22, d + 0.22]} />
        <meshStandardMaterial color={roofColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, h + 0.32, 0]}>
        <boxGeometry args={[w * 0.75, 0.1, d * 0.75]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={lit ? accentColor : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.4}
        />
      </mesh>
      {/* Strip Jendela Bertingkat */}
      {Array.from({ length: floors }).map((_, idx) => {
        const y = 0.6 + idx * ((h - 0.65) / floors);
        return (
          <mesh key={idx} position={[0, y, 0]}>
            <boxGeometry args={[w + 0.05, 0.26, d - 0.35]} />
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
        const y = 0.6 + idx * ((h - 0.65) / floors);
        return (
          <mesh key={`fb-${idx}`} position={[0, y, 0]}>
            <boxGeometry args={[w - 0.35, 0.26, d + 0.05]} />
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

/** Observatorium Astronomi ITERA Lampung (OAIL) */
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
      position={[28.7, 0, 26.8]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Bukit Kontur Bertingkat */}
      <mesh position={[0, 0.45, 0]} receiveShadow>
        <cylinderGeometry args={[6.4, 7.8, 0.9, 14]} />
        <meshStandardMaterial color="#15803D" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 5.2, 0.55, 14]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Menara Silinder Observatorium */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.15, 2.4, 2.5, 16]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <cylinderGeometry args={[2.24, 2.24, 0.22, 16]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 0.7 : 0}
        />
      </mesh>

      {/* Kubah Putih Teleskop Berputar */}
      <group ref={domeRef} position={[0, 3.78, 0]}>
        <mesh castShadow>
          <sphereGeometry
            args={[2.15, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.3}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 0.95, 1.54]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.54, 1.45, 0.7]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive={beamActive ? "#38BDF8" : "#000000"}
            emissiveIntensity={beamActive ? 1.4 : 0}
          />
        </mesh>
      </group>

      {/* Sinar Bintang Vertikal */}
      {beamActive && (
        <mesh position={[0, 16.0, 0]}>
          <cylinderGeometry args={[0.25, 1.35, 24, 12, 1, true]} />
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
      <mesh position={[-3.2, 1.7, 1.6]} castShadow>
        <boxGeometry args={[2.2, 1.2, 1.9]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Masjid Kampus dengan kubah hijau-emas & menara */
function CampusMosque({
  position,
  scale = 1.25,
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
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[3.8, 0.24, 3.6]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 1.55, 2.7]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[2.96, 0.58, 1.8]} />
        <meshStandardMaterial
          color={lit ? "#FDE68A" : "#334155"}
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.2 : 0}
        />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry
          args={[1.12, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial
          color="#0F766E"
          emissive={lit ? "#14B8A6" : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <coneGeometry args={[0.14, 0.45, 6]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[1.6, 1.9, -1.35]} castShadow>
        <cylinderGeometry args={[0.2, 0.26, 3.6, 8]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[1.6, 3.85, -1.35]}>
        <coneGeometry args={[0.26, 0.48, 8]} />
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
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        arr.push([-3.75 + c * 1.5, -2.6 + r * 1.3]);
      }
    }
    return arr;
  }, []);

  return (
    <group
      position={[-21.1, 0, -0.7]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.12, 7.6]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {panels.map(([px, pz], i) => (
        <group key={i} position={[px, 0.52, pz]}>
          <mesh rotation={[-0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.25, 0.08, 0.9]} />
            <meshStandardMaterial
              color="#1D4ED8"
              emissive={lit ? "#38BDF8" : "#000000"}
              emissiveIntensity={lit ? 0.85 : 0}
              metalness={0.55}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.44, 4]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        </group>
      ))}
      <mesh position={[4.2, 0.65, -2.8]} castShadow>
        <boxGeometry args={[1.4, 1.2, 1.3]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
      <mesh position={[4.2, 1.32, -2.8]}>
        <boxGeometry args={[0.75, 0.18, 0.75]} />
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
    if (isBlackoutGame) return energizedZones.includes(zoneId);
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

  // Kumpulan pohon Kebun Raya & sabuk hijau kampus (diskalakan 1.85x)
  const forestTrees = useMemo(() => {
    const trees: { pos: [number, number, number]; scale: number; v: number }[] =
      [];
    const krCoords: [number, number, number][] = [
      [-19.5, 12.2, 1.25],
      [-17.2, 11.4, 1.1],
      [-14.5, 11.8, 1.2],
      [-11.8, 12.4, 1.15],
      [-21.2, 14.8, 1.3],
      [-18.8, 15.6, 1.15],
      [-16.4, 17.5, 1.25],
      [-13.0, 18.2, 1.3],
      [-10.4, 16.4, 1.2],
      [-8.5, 14.2, 1.05],
      [-20.5, 18.2, 1.35],
      [-17.8, 19.2, 1.2],
      [-11.4, 14.2, 1.0],
      [-16.8, 13.4, 0.95],
      [-23.2, 13.0, 1.15],
      [-23.5, 16.5, 1.25],
      [-25.5, 14.5, 1.2],
      [-14.0, 19.8, 1.3],
    ];
    krCoords.forEach(([x, z, s], idx) =>
      trees.push({ pos: [x * S, 0, z * S], scale: s, v: idx % 3 })
    );

    const perimeter: [number, number, number][] = [
      [-14.0, -9.8, 1.0],
      [-17.2, -9.2, 1.1],
      [-21.0, -7.8, 1.15],
      [-25.5, -1.2, 1.05],
      [-25.8, 4.5, 1.2],
      [-24.2, 8.8, 1.05],
      [9.8, -12.6, 1.0],
      [13.4, -13.6, 1.1],
      [23.2, -13.5, 1.15],
      [25.5, -9.5, 1.2],
      [26.2, -4.5, 1.05],
      [26.0, 5.5, 1.25],
      [24.8, 10.5, 1.2],
      [22.5, 15.8, 1.3],
      [10.2, 16.5, 1.15],
      [5.5, 18.2, 1.1],
      [-2.0, 17.8, 1.2],
      [-6.5, 17.2, 1.05],
      [-0.8, -4.2, 0.9],
      [-5.4, -6.4, 0.95],
      [10.2, -5.2, 0.95],
      [7.8, -6.8, 0.95],
      [-9.5, 6.2, 1.0],
      [16.2, 2.2, 1.05],
    ];
    perimeter.forEach(([x, z, s], idx) =>
      trees.push({ pos: [x * S, 0, z * S], scale: s, v: (idx + 1) % 3 })
    );
    return trees;
  }, []);

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. PULAU MAKET KAMPUS ITERA LUAS (116 x 88) & JARINGAN JALAN LEGA     */}
      {/* ===================================================================== */}
      <mesh position={[0, -0.85, 2]} receiveShadow>
        <boxGeometry args={[116, 1.5, 88]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.06, 2]} receiveShadow>
        <boxGeometry args={[113.5, 0.12, 85.5]} />
        <meshStandardMaterial
          color={timeOfDay === "night" ? "#14352A" : "#3F8E5B"}
          roughness={0.95}
        />
      </mesh>
      {/* Zona Hijau Kebun Raya (Barat Daya) */}
      <mesh position={[-28.0, 0.01, 28.0]} receiveShadow>
        <cylinderGeometry args={[15.5, 16.8, 0.08, 20]} />
        <meshStandardMaterial
          color={timeOfDay === "night" ? "#113024" : "#2E7D4A"}
          roughness={0.95}
        />
      </mesh>

      {/* JL. TERUSAN RYACUDU (Jalan Raya 2 Arah Lebar di Poros Utara) */}
      <group position={[0, 0.03, -27.4]} rotation={[0, 0.12, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[114, 0.08, 5.4]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        {/* Garis Marka Jalan Tengah */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[110, 0.02, 0.18]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Trotoar Selatan Jl. Ryacudu */}
        <mesh position={[0, 0.05, 3.05]}>
          <boxGeometry args={[114, 0.1, 0.7]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
      </group>

      {/* JALAN BOULEVARD UTAMA (Gerbang Depan -> Bundaran Tengah -> Selatan) */}
      <mesh position={[3.7, 0.03, -3.0]} receiveShadow>
        <boxGeometry args={[4.0, 0.06, 44.0]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {/* Garis Marka Boulevard */}
      <mesh position={[3.7, 0.07, -3.0]}>
        <boxGeometry args={[0.14, 0.02, 42.0]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
      {/* Bundaran Tengah ITERA (Luas & Ikonik) */}
      <mesh position={[3.7, 0.04, -3.0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.08, 24]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[3.7, 0.16, -3.0]}>
        <cylinderGeometry args={[2.2, 2.4, 0.24, 20]} />
        <meshStandardMaterial color="#16A34A" roughness={0.85} />
      </mesh>
      <mesh position={[3.7, 0.65, -3.0]}>
        <cylinderGeometry args={[0.24, 0.38, 1.05, 8]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive={isNight ? "#F59E0B" : "#000000"}
          emissiveIntensity={isNight ? 0.65 : 0}
        />
      </mesh>

      {/* Koridor Jalan Barat (Bundaran -> Embung C -> PLTS -> GKU 1 & Labtek) */}
      <mesh position={[-9.5, 0.03, -3.0]} receiveShadow>
        <boxGeometry args={[27.5, 0.06, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[-22.6, 0.03, 7.2]} receiveShadow>
        <boxGeometry args={[3.2, 0.06, 22.8]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[-9.5, 0.03, 17.0]} receiveShadow>
        <boxGeometry args={[28.5, 0.06, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* Koridor Jalan Timur (Poros Depan -> Asrama TB -> OZT/GSG -> OAIL) */}
      <mesh position={[14.0, 0.03, -17.0]} receiveShadow>
        <boxGeometry args={[21.5, 0.06, 3.0]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[23.1, 0.03, 0.5]} receiveShadow>
        <boxGeometry args={[3.2, 0.06, 37.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[13.4, 0.03, 17.0]} receiveShadow>
        <boxGeometry args={[21.5, 0.06, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* ===================================================================== */}
      {/* 2. GERBANG UTAMA ITERA                                                */}
      {/* ===================================================================== */}
      <group
        position={[3.7, 0, -23.7]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("gerbang");
        }}
      >
        <mesh position={[-3.3, 1.65, 0]} castShadow>
          <boxGeometry args={[0.95, 3.3, 1.3]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        <mesh position={[3.3, 1.65, 0]} castShadow>
          <boxGeometry args={[0.95, 3.3, 1.3]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.55, 0]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[8.4, 0.5, 2.3]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.88, -0.75]}>
          <boxGeometry args={[5.2, 0.38, 0.22]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={isZoneLit("gerbang") || isNight ? "#F59E0B" : "#000000"}
            emissiveIntensity={isZoneLit("gerbang") || isNight ? 1.15 : 0}
          />
        </mesh>
        <mesh position={[5.2, 0.65, 0.9]} castShadow>
          <boxGeometry args={[1.6, 1.3, 1.4]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 3. KOMPLEKS GEDUNG A, B, C, D, E, F + POLIKLINIK                      */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-1.4, 0, -19.2]}
        size={[4.0, 3.2, 2.8]}
        color="#F8FAFC"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      <AcademicBlock
        position={[9.0, 0, -19.0]}
        size={[4.2, 2.9, 2.7]}
        color="#F8FAFC"
        roofColor="#1E293B"
        accentColor="#38BDF8"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      {/* Poliklinik ITERA */}
      <group
        position={[14.8, 0, -20.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("gedung-af");
        }}
      >
        <mesh position={[0, 0.75, 0]} castShadow>
          <boxGeometry args={[2.6, 1.5, 1.9]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <boxGeometry args={[0.8, 0.1, 0.26]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <boxGeometry args={[0.26, 0.1, 0.8]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>
      <AcademicBlock
        position={[-4.8, 0, -14.4]}
        size={[4.2, 2.7, 2.2]}
        color="#F1F5F9"
        roofColor="#1E293B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      <AcademicBlock
        position={[-6.6, 0, -10.8]}
        size={[3.8, 2.5, 2.1]}
        color="#F1F5F9"
        roofColor="#1E293B"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      <AcademicBlock
        position={[12.2, 0, -1.2]}
        size={[4.6, 3.0, 2.6]}
        color="#F1F5F9"
        roofColor="#0F172A"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />
      <AcademicBlock
        position={[-4.4, 0, 11.8]}
        size={[5.0, 2.9, 2.6]}
        color="#F1F5F9"
        roofColor="#0F172A"
        lit={isZoneLit("gedung-af")}
        onClick={() => onSelectZone("gedung-af")}
      />

      {/* ===================================================================== */}
      {/* 4. GEDUNG KULIAH UMUM (GKU 2 & GKU 1)                                 */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-2.2, 0, 2.2]}
        size={[6.4, 4.4, 3.6]}
        color="#FFFFFF"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("gku")}
        onClick={() => onSelectZone("gku")}
      />
      <AcademicBlock
        position={[-30.5, 0, 7.0]}
        size={[6.0, 4.2, 3.4]}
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
        position={[-32.2, 0, 1.1]}
        size={[5.4, 3.5, 2.8]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      <AcademicBlock
        position={[-30.7, 0, 12.6]}
        size={[5.8, 3.6, 2.9]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      <AcademicBlock
        position={[-41.0, 0, 1.5]}
        size={[4.8, 3.3, 3.0]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />
      {/* Labtek OZT (Oktagon Ikonik) */}
      <group
        position={[15.8, 0, 8.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("labtek");
        }}
      >
        <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.3, 3.5, 3.8, 8]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.0, 0]}>
          <cylinderGeometry args={[3.4, 3.4, 0.78, 8]} />
          <meshStandardMaterial
            color={isZoneLit("labtek") ? "#FDE68A" : "#334155"}
            emissive={isZoneLit("labtek") ? "#F59E0B" : "#000000"}
            emissiveIntensity={isZoneLit("labtek") ? 1.15 : 0}
          />
        </mesh>
        <mesh position={[0, 4.0, 0]} castShadow>
          <cylinderGeometry args={[2.0, 3.4, 0.65, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.5, 0]}>
          <cylinderGeometry args={[1.1, 1.1, 0.35, 8]} />
          <meshStandardMaterial color="#D4AF37" />
        </mesh>
      </group>
      {/* Gedung Serbaguna (GSG ITERA) */}
      <AcademicBlock
        position={[35.5, 0, 17.4]}
        size={[6.6, 2.9, 4.2]}
        color="#E2E8F0"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isZoneLit("labtek")}
        onClick={() => onSelectZone("labtek")}
      />

      {/* ===================================================================== */}
      {/* 6. DERETAN 5 EMBUNG ITERA                                             */}
      {/* ===================================================================== */}
      {/* Embung A */}
      <group
        position={[-15.2, 0, -20.0]}
        rotation={[0, 0.14, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[15.5, 0.1, 3.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[14.5, 0.05, 2.5]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isZoneLit("embung") ? "#0284C7" : "#000000"}
            emissiveIntensity={isZoneLit("embung") ? 0.55 : 0}
            roughness={0.2}
            metalness={0.35}
          />
        </mesh>
      </group>

      {/* Embung C & Jogging Track + Batu Loncatan */}
      <group
        position={[-6.3, 0, -6.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[4.4, 4.6, 0.08, 20]} />
          <meshStandardMaterial color="#B45309" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[3.5, 3.5, 0.06, 20]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isZoneLit("embung") ? "#0EA5E9" : "#000000"}
            emissiveIntensity={isZoneLit("embung") ? 0.65 : 0}
            roughness={0.18}
            metalness={0.4}
          />
        </mesh>
        {[-2.0, 0, 2.0].map((offset, idx) => (
          <mesh key={idx} position={[offset, 0.18, 0]} castShadow>
            <boxGeometry args={[1.1, 0.18, 1.0]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Embung B */}
      <group
        position={[-46.6, 0, -8.1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[6.0, 0.1, 7.8]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[5.0, 0.05, 6.8]} />
          <meshStandardMaterial color={waterColor} roughness={0.2} metalness={0.35} />
        </mesh>
      </group>

      {/* Embung Timur */}
      <group
        position={[46.6, 0, 1.1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[6.0, 0.1, 6.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[5.0, 0.05, 5.4]} />
          <meshStandardMaterial color={waterColor} roughness={0.2} metalness={0.35} />
        </mesh>
      </group>

      {/* Embung E (Selatan) */}
      <group
        position={[5.9, 0, 25.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung");
        }}
      >
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[16.5, 0.1, 7.8]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[15.2, 0.05, 6.6]} />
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
      {/* 8. ASRAMA MAHASISWA TB 1 – TB 5                                       */}
      {/* ===================================================================== */}
      {[
        [27.8, -14.4],
        [38.2, -13.6],
        [36.8, -8.1],
        [28.0, -8.1],
        [32.2, -2.6],
      ].map(([ax, az], idx) => (
        <AcademicBlock
          key={`tb-${idx}`}
          position={[ax, 0, az]}
          size={[4.6, 3.2, 2.2]}
          color="#ECFDF5"
          roofColor="#065F46"
          accentColor="#10B981"
          lit={isZoneLit("asrama")}
          onClick={() => onSelectZone("asrama")}
        />
      ))}
      <mesh position={[38.5, 0.04, -2.6]} receiveShadow>
        <boxGeometry args={[4.6, 0.06, 3.2]} />
        <meshStandardMaterial color="#0284C7" roughness={0.85} />
      </mesh>

      {/* ===================================================================== */}
      {/* 9. MASJID BAITUL ILMI, KANTIN RUMAH KAYU & MASJID AT-TANWIR           */}
      {/* ===================================================================== */}
      <CampusMosque
        position={[-13.3, 0, -9.2]}
        scale={1.2}
        lit={isZoneLit("masjid")}
        onClick={() => onSelectZone("masjid")}
      />
      {/* Kantin Rumah Kayu ITERA */}
      <group
        position={[-13.0, 0, -4.6]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("masjid");
        }}
      >
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[3.2, 1.25, 2.1]} />
          <meshStandardMaterial color="#B45309" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.5, 0.95, 4]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
      </group>
      {/* Masjid Raya At-Tanwir */}
      <CampusMosque
        position={[34.8, 0, -25.0]}
        scale={1.45}
        lit={isZoneLit("masjid")}
        onClick={() => onSelectZone("masjid")}
      />

      {/* ===================================================================== */}
      {/* 10. KEBUN RAYA ITERA                                                  */}
      {/* ===================================================================== */}
      <group
        position={[-26.3, 0, 28.1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("kebun-raya");
        }}
      >
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.8, 4.9, 24]} />
          <meshStandardMaterial
            color="#D6D3D1"
            side={THREE.DoubleSide}
            roughness={0.95}
          />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[2.0, 2.2, 0.36, 6]} />
          <meshStandardMaterial color="#92400E" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.85, 0]} castShadow>
          <coneGeometry args={[2.45, 1.3, 6]} />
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
      {/* 12. GARIS ENERGI EMAS (Game 2)                                        */}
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
              0.24,
              pltsNode.position[2]
            );
            const end = new THREE.Vector3(
              targetNode.position[0],
              0.24,
              targetNode.position[2]
            );
            const mid = start.clone().add(end).multiplyScalar(0.5);
            const length = start.distanceTo(end);
            const angle = Math.atan2(end.x - start.x, end.z - start.z);
            return (
              <mesh
                key={`conduit-${zoneId}`}
                position={[mid.x, 0.2, mid.z]}
                rotation={[0, angle, 0]}
              >
                <boxGeometry args={[0.26, 0.1, length]} />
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

      {/* Sorotan Ring Pilihan Zona */}
      {gameMode === "explore" && selectedZoneId && (
        <ZoneHighlightHalo zoneId={selectedZoneId} />
      )}
    </group>
  );
}

function ZoneHighlightHalo({ zoneId }: { zoneId: ZoneId }) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const zone = CAMPUS_ZONES.find((z) => z.id === zoneId);
  const [x, , z] = zone ? zone.position : [0, 0, 0];

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <mesh
      ref={ringRef}
      position={[x, 0.16, z]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[5.2, 5.9, 32]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.85} />
    </mesh>
  );
}
