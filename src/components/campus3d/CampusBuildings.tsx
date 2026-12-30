"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  ASRAMA_TB_BLOCKS,
  CAMPUS_ZONES,
  ENERGY_NODES,
  type AsramaBlockSpec,
  type GameMode,
  type QualityTier,
  type TimeOfDay,
  type ZoneId,
} from "@/data/campus3d";
import {
  getCampusPbrTextures,
  type CampusPbrTextureSet,
} from "./campusTextures";
import { EmbungWaterSurface } from "./CampusWaterShader";
import {
  MonumentalIteraSign,
  PhysicalSignPlaque,
  TropicalCampusTree,
  UpgradedGerbangItera,
  ZebraCrossing,
} from "./CampusHeroDetails";
import {
  AsramaCentralGarden,
  BuildingGlassLobbyInterior,
  BundaranMonumentFull,
  KebunRayaFullUpgrade,
  PltsEduParkExtras,
} from "./CampusFullDetailsPack";

interface CampusBuildingsProps {
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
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
    <group position={position} scale={scale * 1.35}>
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

/** Blok bangunan akademik bertingkat: ringan di Mode Ringan, PBR + fasad arsitektur + rooftop di Mode Full */
function AcademicBlock({
  position,
  size,
  color = "#F1F5F9",
  roofColor = "#1E293B",
  accentColor = "#D4AF37",
  lit = false,
  rotationY = 0,
  isFull = false,
  pbr = null,
  showLouvers = false,
  onClick,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  roofColor?: string;
  accentColor?: string;
  lit?: boolean;
  rotationY?: number;
  isFull?: boolean;
  pbr?: CampusPbrTextureSet | null;
  showLouvers?: boolean;
  onClick?: () => void;
}) {
  const [w, h, d] = size;
  const floors = Math.max(2, Math.round(h / 0.95));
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
      {/* Soft Contact Shadow di dasar plaza (Khusus Mode Full) */}
      {isFull && pbr && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 3.6, d + 3.6]} />
          <meshBasicMaterial
            map={pbr.contactShadowMap}
            transparent
            opacity={0.7}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Plaza / Pelataran Gedung */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[w + 1.8, 0.08, d + 1.8]} />
        {isFull && pbr ? (
          <meshStandardMaterial
            map={pbr.pavingMap}
            bumpMap={pbr.pavingBump}
            bumpScale={0.04}
            color="#E2E8F0"
            roughness={0.88}
          />
        ) : (
          <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
        )}
      </mesh>

      {/* Badan Gedung: PBR Fasad Jendela Per-Ruang + Refleksi Kaca (Full) vs Balok Ringan (Lite) */}
      <mesh position={[0, h / 2 + 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {isFull && pbr ? (
          <meshStandardMaterial
            color={color}
            map={pbr.facadeColorMap}
            bumpMap={pbr.facadeBumpMap}
            bumpScale={0.06}
            roughnessMap={pbr.facadeRoughnessMap}
            roughness={1.0}
            metalness={0.24}
            emissiveMap={lit ? pbr.facadeNightEmissiveMap : undefined}
            emissive={lit ? "#FFCF70" : "#000000"}
            emissiveIntensity={lit ? 1.35 : 0}
          />
        ) : (
          <meshStandardMaterial color={color} roughness={0.65} />
        )}
      </mesh>

      {/* Atap & Lis Arsitektural */}
      <mesh position={[0, h + 0.2, 0]} castShadow>
        <boxGeometry args={[w + 0.28, 0.24, d + 0.28]} />
        {isFull && pbr ? (
          <meshStandardMaterial
            map={pbr.roofMap}
            bumpMap={pbr.roofBump}
            bumpScale={0.035}
            color={roofColor}
            roughness={0.55}
            metalness={0.2}
          />
        ) : (
          <meshStandardMaterial color={roofColor} roughness={0.5} />
        )}
      </mesh>
      <mesh position={[0, h + 0.36, 0]}>
        <boxGeometry args={[w * 0.72, 0.12, d * 0.72]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={lit ? accentColor : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.4}
        />
      </mesh>

      {/* Detail Eksklusif Mode Full: Kanopi Lobi Berpilar, Sirip Fasad & Unit Atap */}
      {isFull ? (
        <>
          {/* Kanopi Drop-Off & Tangga Masuk Depan */}
          <mesh position={[0, 1.38, d / 2 + 0.42]} castShadow>
            <boxGeometry args={[Math.min(w * 0.46, 3.6), 0.16, 0.92]} />
            <meshStandardMaterial color={roofColor} roughness={0.48} metalness={0.25} />
          </mesh>
          <mesh position={[0, 1.48, d / 2 + 0.85]}>
            <boxGeometry args={[Math.min(w * 0.42, 3.2), 0.08, 0.08]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={lit ? accentColor : "#000000"}
              emissiveIntensity={lit ? 0.8 : 0}
            />
          </mesh>
          {[-Math.min(w * 0.18, 1.45), Math.min(w * 0.18, 1.45)].map((px, i) => (
            <mesh key={`pil-${i}`} position={[px, 0.72, d / 2 + 0.72]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 1.32, 8]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.14, d / 2 + 0.45]}>
            <boxGeometry args={[Math.min(w * 0.4, 3.1), 0.14, 0.78]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.85} />
          </mesh>

          {/* Sirip Fasad Vertikal (Sun-Shading Louvers) pada Gedung Utama */}
          {showLouvers &&
            [-0.36, -0.18, 0.18, 0.36].map((frac, idx) => (
              <mesh
                key={`louv-${idx}`}
                position={[w * frac, h * 0.56 + 0.08, d / 2 + 0.09]}
                castShadow
              >
                <boxGeometry args={[0.14, h * 0.82, 0.22]} />
                <meshStandardMaterial color={accentColor} roughness={0.45} metalness={0.3} />
              </mesh>
            ))}

          {/* Detail Siluet Atap: Unit HVAC / Chiller & Skylight */}
          <mesh position={[-w * 0.22, h + 0.58, -d * 0.14]} castShadow>
            <boxGeometry args={[1.15, 0.46, 0.88]} />
            <meshStandardMaterial color="#64748B" roughness={0.65} metalness={0.3} />
          </mesh>
          <mesh position={[w * 0.2, h + 0.52, d * 0.08]}>
            <boxGeometry args={[1.55, 0.24, 1.1]} />
            <meshStandardMaterial
              color="#7DD3FC"
              roughness={0.14}
              metalness={0.45}
              emissive={lit ? "#F59E0B" : "#000000"}
              emissiveIntensity={lit ? 0.35 : 0}
            />
          </mesh>
        </>
      ) : (
        /* Strip Jendela Ringan (Khusus Mode Ringan agar 0 beban tekstur!) */
        <>
          {Array.from({ length: floors }).map((_, idx) => {
            const y = 0.7 + idx * ((h - 0.75) / floors);
            return (
              <mesh key={idx} position={[0, y, 0]}>
                <boxGeometry args={[w + 0.06, 0.3, d - 0.5]} />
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
            const y = 0.7 + idx * ((h - 0.75) / floors);
            return (
              <mesh key={`fb-${idx}`} position={[0, y, 0]}>
                <boxGeometry args={[w - 0.5, 0.3, d + 0.06]} />
                <meshStandardMaterial
                  color={windowColor}
                  emissive={windowEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.25}
                />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
}

/** Blok Asrama TB dengan label masing-masing (TB 1 s.d. TB 5) yang muncul saat dekat */
function AsramaTbBlock({
  spec,
  lit,
  showLabel,
  isFull,
  pbr,
  onSelect,
}: {
  spec: AsramaBlockSpec;
  lit: boolean;
  showLabel: boolean;
  isFull: boolean;
  pbr: CampusPbrTextureSet | null;
  onSelect: () => void;
}) {
  const { camera } = useThree();
  const [visibleLabel, setVisibleLabel] = useState(false);
  const lastCheckRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (t - lastCheckRef.current < 0.35) return;
    lastCheckRef.current = t;
    if (!showLabel) {
      if (visibleLabel) setVisibleLabel(false);
      return;
    }
    const dist = Math.hypot(
      camera.position.x - spec.position[0],
      camera.position.z - spec.position[2]
    );
    const shouldShow = dist < 68;
    if (shouldShow !== visibleLabel) setVisibleLabel(shouldShow);
  });

  const [bw, bh, bd] = spec.size;
  const motoColors = ["#DC2626", "#2563EB", "#0F172A", "#F59E0B", "#10B981"];

  return (
    <group>
      <AcademicBlock
        position={spec.position}
        size={spec.size}
        color="#ECFDF5"
        roofColor="#065F46"
        accentColor="#10B981"
        lit={lit}
        isFull={isFull}
        pbr={pbr}
        onClick={onSelect}
      />
      {/* Detail Khas Asrama Mahasiswa (Balkon Berpagar, Kanopi Lobi, & Parkiran Motor — Khusus Mode Full!) */}
      {isFull && (
        <group position={spec.position}>
          {/* Balkon Kamar Menonjol + Railing Tipis di Lantai 2 & 3 (Sisi Depan & Belakang) */}
          {[1.42, 2.52].map((by, floorIdx) =>
            [-1, 1].map((side) => (
              <group key={`balc-${floorIdx}-${side}`} position={[0, by, side * (bd / 2 + 0.16)]}>
                <mesh castShadow>
                  <boxGeometry args={[bw - 0.8, 0.1, 0.34]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.24, side * 0.14]}>
                  <boxGeometry args={[bw - 0.82, 0.05, 0.04]} />
                  <meshStandardMaterial color="#065F46" metalness={0.45} />
                </mesh>
                {[-3.0, -1.5, 0, 1.5, 3.0].map((rx, ri) => (
                  <mesh key={ri} position={[rx, 0.14, side * 0.14]}>
                    <boxGeometry args={[0.04, 0.24, 0.04]} />
                    <meshStandardMaterial color="#0F172A" metalness={0.5} />
                  </mesh>
                ))}
              </group>
            ))
          )}
          {/* Deretan Motor Mahasiswa Terparkir Rapi di Sisi Plaza Asrama */}
          {[-2.8, -1.9, -1.0].map((mx, mi) => (
            <group key={`tb-moto-${mi}`} position={[mx, 0.08, bd / 2 + 0.56]} rotation={[0, 0.15, 0]}>
              <mesh position={[0, 0.26, 0]} castShadow>
                <boxGeometry args={[0.3, 0.38, 0.82]} />
                <meshStandardMaterial
                  color={motoColors[(mi + spec.id.charCodeAt(3)) % motoColors.length]}
                  roughness={0.42}
                  metalness={0.25}
                />
              </mesh>
              <mesh position={[0, 0.5, 0.24]}>
                <boxGeometry args={[0.42, 0.06, 0.08]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {visibleLabel && (
        <Html
          position={[spec.position[0], bh + 1.35, spec.position[2]]}
          center
          zIndexRange={[7, 0]}
        >
          <button
            type="button"
            onClick={onSelect}
            className="pointer-events-auto cursor-pointer whitespace-nowrap rounded-full border border-emerald-400/70 bg-[#0F172A]/85 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300 shadow-xs hover:bg-emerald-500 hover:text-[#0F172A]"
          >
            {spec.label}
          </button>
        </Html>
      )}
    </group>
  );
}

/** Observatorium Astronomi ITERA Lampung (OAIL) — dilengkapi celah teleskop & balkon di Mode Full */
function OailObservatory({
  lit,
  beamActive,
  isFull,
  pbr,
  onClick,
}: {
  lit: boolean;
  beamActive: boolean;
  isFull: boolean;
  pbr: CampusPbrTextureSet | null;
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
      position={[54.0, 0, 52.0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Bukit Kontur Bertingkat */}
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <cylinderGeometry args={[9.2, 11.2, 1.0, 20]} />
        <meshStandardMaterial
          map={isFull && pbr ? pbr.grassMap : undefined}
          color={isFull ? "#4E7E46" : "#15803D"}
          roughness={0.92}
        />
      </mesh>
      <mesh position={[0, 1.2, 0]} receiveShadow>
        <cylinderGeometry args={[6.0, 7.2, 0.65, 20]} />
        <meshStandardMaterial
          map={isFull && pbr ? pbr.pavingMap : undefined}
          color="#475569"
          roughness={0.78}
        />
      </mesh>

      {/* Menara Silinder Observatorium */}
      <mesh position={[0, 2.95, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.75, 3.0, 3.0, 22]} />
        <meshStandardMaterial
          map={isFull && pbr ? pbr.facadeColorMap : undefined}
          bumpMap={isFull && pbr ? pbr.facadeBumpMap : undefined}
          bumpScale={0.04}
          color="#F8FAFC"
          roughness={0.58}
        />
      </mesh>
      <mesh position={[0, 4.35, 0]}>
        <cylinderGeometry args={[2.88, 2.88, 0.26, 22]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 0.7 : 0}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Balkon Observasi Melingkar Berpagar (Khusus Mode Full) */}
      {isFull && (
        <group position={[0, 4.32, 0]}>
          <mesh>
            <cylinderGeometry args={[3.45, 3.35, 0.14, 24]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.35, 0.055, 6, 28]} />
            <meshStandardMaterial color="#0F172A" metalness={0.55} roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Kubah Putih Teleskop Berputar */}
      <group ref={domeRef} position={[0, 4.5, 0]}>
        <mesh castShadow>
          <sphereGeometry
            args={[2.75, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={isFull ? 0.22 : 0.3}
            metalness={isFull ? 0.32 : 0.15}
          />
        </mesh>
        {/* Celah Bukaan Teleskop (Observation Slit) */}
        <mesh position={[0, 1.25, 1.92]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.72, 1.85, 0.92]} />
          <meshStandardMaterial
            color="#0B1222"
            emissive={beamActive ? "#38BDF8" : "#000000"}
            emissiveIntensity={beamActive ? 1.4 : 0}
          />
        </mesh>
        {/* Laras Teleskop Optik Mengintip dari Celah Kubah (Khusus Mode Full) */}
        {isFull && (
          <group position={[0, 1.38, 2.05]} rotation={[0.85, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.3, 1.55, 12]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.72} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.08, 12]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#38BDF8"
                emissiveIntensity={beamActive ? 1.3 : 0.3}
                roughness={0.12}
                metalness={0.6}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Sinar Bintang Vertikal */}
      {beamActive && (
        <mesh position={[0, 19.5, 0]}>
          <cylinderGeometry args={[0.32, 1.7, 30, 12, 1, true]} />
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
      <mesh position={[-4.6, 1.85, 2.4]} castShadow>
        <boxGeometry args={[3.0, 1.45, 2.4]} />
        <meshStandardMaterial
          map={isFull && pbr ? pbr.facadeColorMap : undefined}
          emissiveMap={isFull && lit && pbr ? pbr.facadeNightEmissiveMap : undefined}
          emissive={isFull && lit ? "#FDE68A" : "#000000"}
          emissiveIntensity={isFull && lit ? 1.0 : 0}
          color="#E2E8F0"
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

/** Masjid Kampus dengan kubah berlapis, balkon menara, & lengkung fasad di Mode Full */
function CampusMosque({
  position,
  scale = 1.45,
  lit,
  isFull,
  pbr,
  onClick,
}: {
  position: [number, number, number];
  scale?: number;
  lit: boolean;
  isFull: boolean;
  pbr: CampusPbrTextureSet | null;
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
      {isFull && pbr && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.8, 5.4]} />
          <meshBasicMaterial
            map={pbr.contactShadowMap}
            transparent
            opacity={0.65}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.24, 4.1]} />
        <meshStandardMaterial
          map={isFull && pbr ? pbr.pavingMap : undefined}
          color="#CBD5E1"
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 1.65, 3.1]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.58} />
      </mesh>
      {/* Fasad Kaca Lengkung Islami Modern */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[3.48, 0.68, 2.15]} />
        <meshStandardMaterial
          color={lit ? "#FDE68A" : "#334E68"}
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.15 : 0}
          roughness={0.18}
          metalness={isFull ? 0.4 : 0.1}
        />
      </mesh>
      {isFull && (
        <>
          {/* Pilar Kolonade Depan, Kisi-Kisi Ornamen Emas, & Leher Kubah Bertingkat */}
          {[-1.25, -0.42, 0.42, 1.25].map((px, i) => (
            <mesh key={i} position={[px, 1.02, 1.62]} castShadow>
              <cylinderGeometry args={[0.08, 0.09, 1.56, 8]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
            </mesh>
          ))}
          {/* Aksen Kisi-Kisi Ornamen Emas di Fasad Depan */}
          {[-0.84, 0, 0.84].map((gx, i) => (
            <mesh key={`lat-${i}`} position={[gx, 1.52, 1.58]}>
              <boxGeometry args={[0.52, 0.34, 0.06]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.58} roughness={0.3} />
            </mesh>
          ))}
          {/* Gerbang Lengkung Islami (Archway) di Akses Masuk Pelataran */}
          <group position={[0, 0.24, 2.02]}>
            {[-0.82, 0.82].map((ax, i) => (
              <mesh key={`ap-${i}`} position={[ax, 0.72, 0]} castShadow>
                <boxGeometry args={[0.2, 1.44, 0.24]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
              </mesh>
            ))}
            <mesh position={[0, 1.44, 0]} castShadow>
              <boxGeometry args={[1.92, 0.24, 0.3]} />
              <meshStandardMaterial color="#0F766E" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.66, 0]}>
              <coneGeometry args={[0.42, 0.34, 4]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.6} roughness={0.28} />
            </mesh>
          </group>
          {/* Selasar / Tempat Wudhu Teduh di Sisi Barat Masjid */}
          <group position={[-2.02, 0.24, 0.15]}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <boxGeometry args={[0.68, 0.12, 2.25]} />
              <meshStandardMaterial color="#0F766E" roughness={0.48} />
            </mesh>
            {[-0.95, 0, 0.95].map((wz, i) => (
              <mesh key={`wp-${i}`} position={[-0.25, 0.52, wz]}>
                <cylinderGeometry args={[0.045, 0.05, 1.02, 6]} />
                <meshStandardMaterial color="#E2E8F0" />
              </mesh>
            ))}
            <mesh position={[0.08, 0.26, 0]}>
              <boxGeometry args={[0.32, 0.36, 1.85]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
            </mesh>
          </group>
          {/* 4 Lampu Pilar Klasik di Sudut Pelataran Masjid */}
          {[
            [-2.05, -1.9],
            [2.05, -1.9],
            [-2.05, 1.9],
            [2.05, 1.9],
          ].map(([lx, lz], i) => (
            <group key={`mlamp-${i}`} position={[lx, 0.24, lz]}>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.06, 0.08, 0.84, 6]} />
                <meshStandardMaterial color="#1E293B" metalness={0.45} />
              </mesh>
              <mesh position={[0, 0.88, 0]}>
                <sphereGeometry args={[0.11, 8, 8]} />
                <meshStandardMaterial
                  color={lit ? "#FEF08A" : "#E2E8F0"}
                  emissive={lit ? "#F59E0B" : "#000000"}
                  emissiveIntensity={lit ? 2.0 : 0}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.94, 0]}>
            <cylinderGeometry args={[1.38, 1.48, 0.28, 20]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.5} roughness={0.32} />
          </mesh>
        </>
      )}
      <mesh position={[0, isFull ? 2.08 : 1.95, 0]} castShadow>
        <sphereGeometry
          args={[1.28, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial
          color="#0F766E"
          emissive={lit ? "#14B8A6" : "#000000"}
          emissiveIntensity={lit ? 0.35 : 0}
          roughness={0.28}
          metalness={isFull ? 0.42 : 0.25}
        />
      </mesh>
      <mesh position={[0, isFull ? 3.45 : 3.3, 0]}>
        <coneGeometry args={[0.16, 0.54, 6]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.25} />
      </mesh>
      {/* Menara Masjid */}
      <mesh position={[1.85, 2.05, -1.55]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 3.9, 10]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      {isFull && (
        <mesh position={[1.85, 3.35, -1.55]}>
          <cylinderGeometry args={[0.36, 0.3, 0.22, 10]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.5} roughness={0.3} />
        </mesh>
      )}
      <mesh position={[1.85, 4.15, -1.55]}>
        <coneGeometry args={[0.28, 0.56, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.58} roughness={0.28} />
      </mesh>
    </group>
  );
}

/** Ladang Panel Surya PLTS ITERA 1 MWp (terletak rapi di kavling bebas jalan [-32, 16]) */
function PltsSolarFarm({
  lit,
  isFull,
  onClick,
}: {
  lit: boolean;
  isFull: boolean;
  onClick: () => void;
}) {
  const panels = useMemo(() => {
    const arr: [number, number][] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        arr.push([-4.7 + c * 1.85, -3.2 + r * 1.6]);
      }
    }
    return arr;
  }, []);

  return (
    <group
      position={[-32.0, 0, 16.0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[12.8, 0.12, 9.2]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {panels.map(([px, pz], i) => (
        <group key={i} position={[px, 0.56, pz]}>
          <mesh rotation={[-0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.55, 0.09, 1.1]} />
            <meshStandardMaterial
              color="#1D4ED8"
              emissive={lit ? "#38BDF8" : "#000000"}
              emissiveIntensity={lit ? 0.85 : 0}
              metalness={0.55}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.06, 0.07, 0.46, 4]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        </group>
      ))}
      <mesh position={[5.2, 0.72, -3.5]} castShadow>
        <boxGeometry args={[1.7, 1.35, 1.5]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>
      <mesh position={[5.2, 1.48, -3.5]}>
        <boxGeometry args={[0.9, 0.2, 0.9]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.2 : 0}
        />
      </mesh>
      {/* Detail Taman Edukasi Energi PLTS (Khusus Mode Full!) */}
      {isFull && <PltsEduParkExtras lit={lit} />}
    </group>
  );
}

export function CampusBuildings({
  timeOfDay,
  qualityTier,
  gameMode,
  selectedZoneId,
  energizedZones,
  onSelectZone,
}: CampusBuildingsProps) {
  const isFull = qualityTier === "full";
  const pbr = useMemo(
    () => (isFull ? getCampusPbrTextures() : null),
    [isFull]
  );

  const isNight = timeOfDay === "night";
  const isLitWarm = timeOfDay === "night" || timeOfDay === "sunset";
  const isBlackoutGame = gameMode === "energy-night";
  const showAsramaLabels = gameMode === "explore" || gameMode === "free-roam";

  // Saat Game 2 Energy Night, nyalakan klaster gedung terkait node yang sudah diaktifkan
  const isClusterLit = (
    cluster: "gku" | "labtek" | "embung" | "plts" | "oail" | "other"
  ): boolean => {
    if (!isBlackoutGame) return isNight;
    if (cluster === "gku") return energizedZones.includes("gku-2");
    if (cluster === "labtek") return energizedZones.includes("labtek-1");
    if (cluster === "embung") return energizedZones.includes("embung-c");
    if (cluster === "plts") return energizedZones.includes("plts");
    if (cluster === "oail") return energizedZones.includes("oail");
    return energizedZones.length >= ENERGY_NODES.length;
  };

  const allEnergized =
    isBlackoutGame && energizedZones.length >= ENERGY_NODES.length;

  const waterColor =
    timeOfDay === "sunset"
      ? "#38BDF8"
      : timeOfDay === "night"
        ? "#0C4A6E"
        : "#0EA5E9";

  // Kumpulan pohon Kebun Raya & sabuk hijau kampus (semua bebas jalan raya & kavling gedung!)
  const forestTrees = useMemo(() => {
    const coords: [number, number, number][] = [
      // Kawasan Kebun Raya ITERA (Barat Daya)
      [-68, 42, 1.3],
      [-60, 40, 1.2],
      [-52, 41, 1.15],
      [-38, 42, 1.25],
      [-30, 45, 1.1],
      [-66, 52, 1.35],
      [-59, 56, 1.25],
      [-54, 62, 1.3],
      [-44, 63, 1.25],
      [-35, 58, 1.3],
      [-28, 55, 1.15],
      [-64, 63, 1.4],
      [-40, 48, 1.1],
      [-57, 46, 1.05],
      [-74, 48, 1.3],
      [-76, 58, 1.35],
      [-32, 65, 1.25],
      [-48, 68, 1.35],
      // Sabuk Hijau Barat & Utara
      [-56, -46, 1.15],
      [-66, -42, 1.2],
      [-76, -44, 1.25],
      [-86, -38, 1.2],
      [-88, -10, 1.25],
      [-88, 12, 1.2],
      [-86, 28, 1.3],
      [-40, -24, 1.05],
      [-40, -14, 1.0],
      // Sabuk Hijau Timur & Selatan
      [48, -46, 1.1],
      [82, -46, 1.25],
      [88, -32, 1.2],
      [88, -14, 1.25],
      [88, 24, 1.3],
      [82, 40, 1.25],
      [74, 58, 1.3],
      [34, 58, 1.2],
      [26, 44, 1.1],
      [-14, 46, 1.15],
      [-14, 58, 1.25],
      // Taman tengah antar kavling (jauh dari jalan)
      [18, -24, 1.0],
      [34, -22, 1.05],
      [16, 4, 1.0],
      [36, 2, 1.0],
    ];
    return coords.map(([x, z, scale], idx) => ({
      pos: [x, 0, z] as [number, number, number],
      scale,
      v: idx % 3,
      tropV: idx % 4 === 3 ? 3 : idx % 7 === 0 ? 1 : idx % 9 === 0 ? 2 : 0,
      seed: idx + 1,
    }));
  }, []);

  const roadMatProps =
    isFull && pbr
      ? {
          map: pbr.asphaltMap,
          bumpMap: pbr.asphaltBump,
          bumpScale: 0.035,
          color: "#94A3B8",
          roughness: 0.88,
        }
      : { color: "#475569", roughness: 0.9 };

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. PULAU MAKET SUPER BESAR ITERA (204 x 154) & JARINGAN JALAN BERSIH  */}
      {/* ===================================================================== */}
      <mesh position={[0, -1.0, 4]} receiveShadow>
        <boxGeometry args={[204, 1.8, 154]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.06, 4]} receiveShadow>
        <boxGeometry args={[200, 0.12, 150]} />
        {isFull && pbr ? (
          <meshStandardMaterial
            map={pbr.grassMap}
            bumpMap={pbr.grassBump}
            bumpScale={0.045}
            color={
              timeOfDay === "night"
                ? "#3B6452"
                : timeOfDay === "sunset"
                  ? "#C2B98B"
                  : "#BBD0A6"
            }
            roughness={0.96}
          />
        ) : (
          <meshStandardMaterial
            color={
              timeOfDay === "night"
                ? "#14352A"
                : timeOfDay === "sunset"
                  ? "#3C7D50"
                  : "#3F8E5B"
            }
            roughness={0.95}
          />
        )}
      </mesh>

      {/* Zona Hijau Kebun Raya (Barat Daya — jelas di selatan Koridor Selatan) */}
      <mesh position={[-48.0, 0.01, 54.0]} receiveShadow>
        <cylinderGeometry args={[22.0, 23.5, 0.08, 28]} />
        {isFull && pbr ? (
          <meshStandardMaterial
            map={pbr.grassMap}
            bumpMap={pbr.grassBump}
            bumpScale={0.05}
            color={timeOfDay === "night" ? "#2E5443" : "#96B982"}
            roughness={0.96}
          />
        ) : (
          <meshStandardMaterial
            color={timeOfDay === "night" ? "#113024" : "#2E7D4A"}
            roughness={0.95}
          />
        )}
      </mesh>

      {/* JL. TERUSAN RYACUDU (Jalan Raya 2 Arah Lebar Lurus di Sisi Utara Z = -58) */}
      <group position={[0, 0.03, -58.0]}>
        <mesh receiveShadow>
          <boxGeometry args={[200, 0.08, 7.6]} />
          {isFull && pbr ? (
            <meshStandardMaterial
              map={pbr.asphaltMap}
              bumpMap={pbr.asphaltBump}
              bumpScale={0.04}
              color="#7A8699"
              roughness={0.86}
            />
          ) : (
            <meshStandardMaterial color="#334155" roughness={0.9} />
          )}
        </mesh>
        {/* Marka Jalan Tengah Kuning */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[196, 0.02, 0.22]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        {/* Trotoar Selatan Jl. Ryacudu */}
        <mesh position={[0, 0.05, 4.3]}>
          <boxGeometry args={[200, 0.1, 1.0]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.pavingMap : undefined}
            color="#94A3B8"
            roughness={0.9}
          />
        </mesh>
      </group>

      {/* POROS BOULEVARD UTAMA (X = 6, Z = -56..+32) */}
      <mesh position={[6.0, 0.03, -12.0]} receiveShadow>
        <boxGeometry args={[5.6, 0.06, 88.0]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>
      <mesh position={[6.0, 0.07, -12.0]}>
        <boxGeometry args={[0.18, 0.02, 84.0]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>

      {/* BUNDARAN TENGAH ITERA (6, -6) — Taman Bunga 2 Tingkat + Tugu Siger di Mode Full! */}
      <mesh position={[6.0, 0.04, -6.0]} receiveShadow>
        <cylinderGeometry args={[6.8, 7.0, 0.08, 32]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>
      {isFull ? (
        <BundaranMonumentFull pbr={pbr} lit={isLitWarm} />
      ) : (
        <>
          <mesh position={[6.0, 0.18, -6.0]}>
            <cylinderGeometry args={[2.9, 3.1, 0.28, 28]} />
            <meshStandardMaterial color="#16A34A" roughness={0.86} />
          </mesh>
          <mesh position={[6.0, 0.85, -6.0]} castShadow>
            <cylinderGeometry args={[0.3, 0.48, 1.35, 8]} />
            <meshStandardMaterial
              color="#D4AF37"
              emissive={isLitWarm ? "#F59E0B" : "#000000"}
              emissiveIntensity={isLitWarm ? 0.65 : 0}
              metalness={0.2}
              roughness={0.28}
            />
          </mesh>
        </>
      )}

      {/* KORIDOR DEPAN TIMUR (X = 6..80, Z = -34 — menyambung utuh ke Masjid At-Tanwir & Asrama TB!) */}
      <mesh position={[43.0, 0.03, -34.0]} receiveShadow>
        <boxGeometry args={[74.0, 0.06, 4.4]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* AKSES MASUK MASJID RAYA AT-TANWIR (X = 64, Z = -40.5..-34) */}
      <mesh position={[64.0, 0.028, -37.25]} receiveShadow>
        <boxGeometry args={[4.4, 0.056, 6.5]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* KORIDOR TENGAH ASRAMA TB 1-5 (X = 65, Z = -34..-6) */}
      <mesh position={[65.0, 0.028, -20.0]} receiveShadow>
        <boxGeometry args={[4.2, 0.056, 28.0]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* KORIDOR TENGAH BARAT (X = -44..6, Z = -6) */}
      <mesh position={[-19.0, 0.03, -6.0]} receiveShadow>
        <boxGeometry args={[50.0, 0.06, 4.6]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* KORIDOR VERTIKAL BARAT / LABTEK BOULEVARD (X = -44, Z = -8.3..32.3) */}
      <mesh position={[-44.0, 0.029, 12.0]} receiveShadow>
        <boxGeometry args={[4.6, 0.058, 40.6]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* KORIDOR VERTIKAL TIMUR / ASRAMA-GSG (X = 44, Z = -34..32.3) */}
      <mesh position={[44.0, 0.029, -0.85]} receiveShadow>
        <boxGeometry args={[4.6, 0.058, 66.3]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* KORIDOR SELATAN (X = -46.3..46.3, Z = 30) */}
      <mesh position={[0.0, 0.03, 30.0]} receiveShadow>
        <boxGeometry args={[92.6, 0.06, 4.6]} />
        <meshStandardMaterial {...roadMatProps} />
      </mesh>

      {/* Zebra Cross di Persimpangan Utama (Khusus Mode Full) */}
      {isFull && (
        <>
          <ZebraCrossing position={[6.0, 0, -45.5]} width={4.8} />
          <ZebraCrossing position={[6.0, 0, -14.2]} width={4.8} />
          <ZebraCrossing position={[6.0, 0, 2.5]} width={4.8} />
          <ZebraCrossing position={[-2.4, 0, -6.0]} rotationY={Math.PI / 2} width={4.0} />
          <ZebraCrossing position={[6.0, 0, 26.2]} width={4.8} />
        </>
      )}

      {/* ===================================================================== */}
      {/* 2. GERBANG UTAMA ITERA + MONUMEN 3D "ITERA" (KHUSUS FULL)             */}
      {/* ===================================================================== */}
      {isFull ? (
        <>
          <UpgradedGerbangItera
            pbr={pbr}
            lit={isLitWarm}
            onClick={() => onSelectZone("gerbang")}
          />
          <MonumentalIteraSign
            pbr={pbr}
            lit={isLitWarm}
            onClick={() => onSelectZone("gerbang")}
          />
        </>
      ) : (
        <group
          position={[6.0, 0, -49.5]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone("gerbang");
          }}
        >
          <mesh position={[-5.2, 2.2, 0]} castShadow>
            <boxGeometry args={[1.5, 4.4, 2.0]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
          <mesh position={[5.2, 2.2, 0]} castShadow>
            <boxGeometry args={[1.5, 4.4, 2.0]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 4.65, 0]} rotation={[0.1, 0, 0]} castShadow>
            <boxGeometry args={[13.2, 0.65, 3.0]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
          </mesh>
          <mesh position={[0, 5.1, -1.0]}>
            <boxGeometry args={[7.4, 0.48, 0.28]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive={isNight ? "#F59E0B" : "#000000"}
              emissiveIntensity={isNight ? 1.15 : 0}
            />
          </mesh>
          <mesh position={[8.5, 0.85, 1.5]} castShadow>
            <boxGeometry args={[2.5, 1.7, 2.1]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* ===================================================================== */}
      {/* 3. GEDUNG A, B, POLIKLINIK, C, D, E, F (MASING-MASING MANDIRI!)       */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-5.5, 0, -42.0]}
        size={[7.6, 4.2, 5.2]}
        color="#F8FAFC"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("gedung-a")}
      />
      <AcademicBlock
        position={[17.5, 0, -42.0]}
        size={[7.8, 3.8, 5.0]}
        color="#F8FAFC"
        roofColor="#1E293B"
        accentColor="#38BDF8"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("gedung-b")}
      />
      {/* Poliklinik ITERA */}
      <group
        position={[31.0, 0, -43.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("poliklinik");
        }}
      >
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[6.2, 0.08, 4.8]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.pavingMap : undefined}
            color="#CBD5E1"
            roughness={0.9}
          />
        </mesh>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[5.0, 2.0, 3.6]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.facadeColorMap : undefined}
            color="#FFFFFF"
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, 2.12, 0]}>
          <boxGeometry args={[1.4, 0.14, 0.42]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        <mesh position={[0, 2.12, 0]}>
          <boxGeometry args={[0.42, 0.14, 1.4]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>
      <AcademicBlock
        position={[-8.0, 0, -29.0]}
        size={[7.6, 3.7, 4.4]}
        color="#F1F5F9"
        roofColor="#1E293B"
        accentColor="#38BDF8"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("gedung-c")}
      />
      <AcademicBlock
        position={[-9.5, 0, -18.0]}
        size={[7.2, 3.5, 4.2]}
        color="#F1F5F9"
        roofColor="#1E293B"
        accentColor="#0EA5E9"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("gedung-d")}
      />
      <AcademicBlock
        position={[24.0, 0, -10.0]}
        size={[8.6, 4.0, 5.0]}
        color="#F1F5F9"
        roofColor="#0F172A"
        accentColor="#6366F1"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("gedung-e")}
      />
      <AcademicBlock
        position={[-7.0, 0, 20.0]}
        size={[8.6, 3.9, 4.8]}
        color="#F1F5F9"
        roofColor="#0F172A"
        accentColor="#0284C7"
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("gedung-f")}
      />

      {/* ===================================================================== */}
      {/* 4. GEDUNG KULIAH UMUM: GKU 2 (TENGAH) & GKU 1 (BARAT)                 */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-5.0, 0, 6.0]}
        size={[9.6, 5.6, 5.8]}
        color="#FFFFFF"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isClusterLit("gku")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("gku-2")}
      />
      <AcademicBlock
        position={[-58.0, 0, 11.0]}
        size={[10.4, 5.4, 5.8]}
        color="#FFFFFF"
        roofColor="#0F172A"
        accentColor="#D4AF37"
        lit={isClusterLit("gku")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("gku-1")}
      />

      {/* ===================================================================== */}
      {/* 5. LABTEK 1, 2, 3, LABTEK OZT (OKTAGON) & GSG                         */}
      {/* ===================================================================== */}
      <AcademicBlock
        position={[-58.0, 0, -2.0]}
        size={[9.4, 4.5, 5.2]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#6366F1"
        lit={isClusterLit("labtek")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("labtek-1")}
      />
      <AcademicBlock
        position={[-58.0, 0, 24.0]}
        size={[9.8, 4.6, 5.2]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#4F46E5"
        lit={isClusterLit("labtek")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("labtek-2")}
      />
      <AcademicBlock
        position={[-76.0, 0, 4.0]}
        size={[9.0, 4.3, 5.4]}
        color="#E2E8F0"
        roofColor="#1E3A8A"
        accentColor="#4338CA"
        lit={isClusterLit("labtek")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("labtek-3")}
      />
      {/* Labtek OZT (Oktagon Ikonik) */}
      <group
        position={[28.0, 0, 14.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("labtek-ozt");
        }}
      >
        {isFull && pbr && (
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[13.2, 13.2]} />
            <meshBasicMaterial
              map={pbr.contactShadowMap}
              transparent
              opacity={0.68}
              depthWrite={false}
            />
          </mesh>
        )}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[5.4, 5.6, 0.1, 8]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.pavingMap : undefined}
            color="#CBD5E1"
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.4, 4.7, 4.8, 8]} />
          {isFull && pbr ? (
            <meshStandardMaterial
              map={pbr.facadeColorMap}
              bumpMap={pbr.facadeBumpMap}
              bumpScale={0.05}
              roughnessMap={pbr.facadeRoughnessMap}
              roughness={1.0}
              metalness={0.25}
              emissiveMap={
                isClusterLit("labtek") ? pbr.facadeNightEmissiveMap : undefined
              }
              emissive={isClusterLit("labtek") ? "#FFCF70" : "#000000"}
              emissiveIntensity={isClusterLit("labtek") ? 1.25 : 0}
              color="#F8FAFC"
            />
          ) : (
            <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
          )}
        </mesh>
        {!isFull && (
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[4.55, 4.55, 1.0, 8]} />
            <meshStandardMaterial
              color={isClusterLit("labtek") ? "#FDE68A" : "#334155"}
              emissive={isClusterLit("labtek") ? "#F59E0B" : "#000000"}
              emissiveIntensity={isClusterLit("labtek") ? 1.15 : 0}
            />
          </mesh>
        )}
        <mesh position={[0, 5.2, 0]} castShadow>
          <cylinderGeometry args={[2.6, 4.5, 0.85, 8]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.roofMap : undefined}
            color="#1E293B"
            roughness={0.48}
            metalness={isFull ? 0.25 : 0}
          />
        </mesh>
        <mesh position={[0, 5.85, 0]}>
          <cylinderGeometry args={[1.45, 1.45, 0.45, 8]} />
          <meshStandardMaterial
            color="#D4AF37"
            metalness={isFull ? 0.58 : 0.15}
            roughness={0.28}
          />
        </mesh>
      </group>
      {/* Gedung Serbaguna (GSG ITERA) */}
      <AcademicBlock
        position={[62.0, 0, 24.0]}
        size={[12.0, 4.0, 7.6]}
        color="#E2E8F0"
        roofColor="#0F172A"
        accentColor="#F59E0B"
        lit={isClusterLit("labtek")}
        isFull={isFull}
        pbr={pbr}
        showLouvers
        onClick={() => onSelectZone("gsg")}
      />

      {/* Papan Nama Fisik 3D & Lobi Kaca Interior 3D Gedung Utama (Khusus Mode Full, 100% bebas jalan!) */}
      {isFull && (
        <>
          <BuildingGlassLobbyInterior
            position={[-5.5, 0, -39.4]}
            rotationY={0}
            width={3.4}
            lit={isLitWarm}
          />
          <BuildingGlassLobbyInterior
            position={[-0.2, 0, 6.0]}
            rotationY={Math.PI / 2}
            width={3.4}
            lit={isLitWarm}
          />
          <BuildingGlassLobbyInterior
            position={[28.0, 0, 9.6]}
            rotationY={Math.PI}
            width={2.8}
            lit={isLitWarm}
          />
          <BuildingGlassLobbyInterior
            position={[56.0, 0, 24.0]}
            rotationY={-Math.PI / 2}
            width={4.0}
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[-0.2, 0, -38.0]}
            rotationY={Math.PI / 2}
            title="GEDUNG A • REKTORAT"
            subtitle="PUSAT ADMINISTRASI ITERA"
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[0.6, 0, 10.6]}
            rotationY={Math.PI / 2}
            title="GKU 2 ITERA"
            subtitle="GEDUNG KULIAH UMUM TPB"
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[-51.6, 0, 14.5]}
            rotationY={Math.PI / 2}
            title="GKU 1 ITERA"
            subtitle="GEDUNG KULIAH UMUM BARAT"
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[22.2, 0, 14.0]}
            rotationY={-Math.PI / 2}
            title="LABTEK OZT"
            subtitle="GEDUNG OKTAGON RISET"
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[58.5, 0, -39.6]}
            rotationY={0}
            title="MASJID AT-TANWIR"
            subtitle="MASJID RAYA KAMPUS ITERA"
            accent="#14B8A6"
            lit={isLitWarm}
          />
          <PhysicalSignPlaque
            position={[54.8, 0, 19.6]}
            rotationY={-Math.PI / 2}
            title="GSG ITERA"
            subtitle="GEDUNG SERBAGUNA & WISUDA"
            lit={isLitWarm}
          />
        </>
      )}

      {/* ===================================================================== */}
      {/* 6. DERETAN 5 EMBUNG ITERA (WATER SHADER GLSL v2 DI MODE FULL!)        */}
      {/* ===================================================================== */}
      {/* Embung A */}
      <group
        position={[-34.0, 0, -44.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung-a");
        }}
      >
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[24.0, 0.12, 6.4]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.stoneMap : undefined}
            bumpMap={isFull && pbr ? pbr.stoneBump : undefined}
            bumpScale={0.05}
            color="#94A3B8"
            roughness={0.88}
          />
        </mesh>
        {isFull ? (
          <EmbungWaterSurface
            shape="rect"
            width={22.4}
            depth={5.0}
            position={[0, 0.14, 0]}
            timeOfDay={timeOfDay}
            energized={isClusterLit("embung")}
          />
        ) : (
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[22.4, 0.05, 5.0]} />
            <meshStandardMaterial
              color={waterColor}
              emissive={isClusterLit("embung") ? "#0284C7" : "#000000"}
              emissiveIntensity={isClusterLit("embung") ? 0.55 : 0}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        )}
      </group>

      {/* Embung C & Jogging Track + Batu Loncatan */}
      <group
        position={[-19.5, 0, 3.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung-c");
        }}
      >
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[5.2, 5.4, 0.1, 28]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.stoneMap : undefined}
            bumpMap={isFull && pbr ? pbr.stoneBump : undefined}
            bumpScale={0.04}
            color={isFull ? "#A88463" : "#B45309"}
            roughness={0.9}
          />
        </mesh>
        {isFull ? (
          <EmbungWaterSurface
            shape="circle"
            radius={4.25}
            position={[0, 0.13, 0]}
            timeOfDay={timeOfDay}
            energized={isClusterLit("embung")}
          />
        ) : (
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[4.2, 4.2, 0.06, 24]} />
            <meshStandardMaterial
              color={waterColor}
              emissive={isClusterLit("embung") ? "#0EA5E9" : "#000000"}
              emissiveIntensity={isClusterLit("embung") ? 0.65 : 0}
              roughness={0.18}
              metalness={0.4}
            />
          </mesh>
        )}
        {[-2.4, 0, 2.4].map((offset, idx) => (
          <mesh key={idx} position={[offset, 0.18, 0]} castShadow>
            <boxGeometry args={[1.3, 0.18, 1.15]} />
            <meshStandardMaterial
              map={isFull && pbr ? pbr.pavingMap : undefined}
              color="#CBD5E1"
              roughness={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Embung B (Dekorasi Barat Laut) */}
      <group
        position={[-78.0, 0, -24.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung-a");
        }}
      >
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[12.0, 0.12, 15.0]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.stoneMap : undefined}
            color="#94A3B8"
            roughness={0.9}
          />
        </mesh>
        {isFull ? (
          <EmbungWaterSurface
            shape="rect"
            width={10.4}
            depth={13.4}
            position={[0, 0.14, 0]}
            timeOfDay={timeOfDay}
          />
        ) : (
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[10.4, 0.05, 13.4]} />
            <meshStandardMaterial
              color={waterColor}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        )}
      </group>

      {/* Embung Timur */}
      <group
        position={[84.0, 0, 9.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung-e");
        }}
      >
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[10.5, 0.12, 11.5]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.stoneMap : undefined}
            color="#94A3B8"
            roughness={0.9}
          />
        </mesh>
        {isFull ? (
          <EmbungWaterSurface
            shape="rect"
            width={9.0}
            depth={10.0}
            position={[0, 0.14, 0]}
            timeOfDay={timeOfDay}
          />
        ) : (
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[9.0, 0.05, 10.0]} />
            <meshStandardMaterial
              color={waterColor}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        )}
      </group>

      {/* Embung E (Selatan — Terluas) */}
      <group
        position={[8.0, 0, 49.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("embung-e");
        }}
      >
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[28.0, 0.12, 12.0]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.stoneMap : undefined}
            bumpMap={isFull && pbr ? pbr.stoneBump : undefined}
            bumpScale={0.05}
            color="#94A3B8"
            roughness={0.88}
          />
        </mesh>
        {isFull ? (
          <EmbungWaterSurface
            shape="rect"
            width={26.2}
            depth={10.4}
            position={[0, 0.14, 0]}
            timeOfDay={timeOfDay}
            energized={isClusterLit("embung")}
          />
        ) : (
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[26.2, 0.05, 10.4]} />
            <meshStandardMaterial
              color={waterColor}
              emissive={isClusterLit("embung") ? "#0284C7" : "#000000"}
              emissiveIntensity={isClusterLit("embung") ? 0.55 : 0}
              roughness={0.2}
              metalness={0.35}
            />
          </mesh>
        )}
      </group>

      {/* ===================================================================== */}
      {/* 7. PLTS ITERA 1 MWp (100% Bebas Jalan Raya!)                          */}
      {/* ===================================================================== */}
      <PltsSolarFarm
        lit={isClusterLit("plts")}
        isFull={isFull}
        onClick={() => onSelectZone("plts")}
      />

      {/* ===================================================================== */}
      {/* 8. ASRAMA TB (1 Zona "Asrama TB" + Label Masing-Masing TB 1 s.d. 5)   */}
      {/* ===================================================================== */}
      {ASRAMA_TB_BLOCKS.map((tb) => (
        <AsramaTbBlock
          key={tb.id}
          spec={tb}
          lit={isClusterLit("other")}
          showLabel={showAsramaLabels}
          isFull={isFull}
          pbr={pbr}
          onSelect={() => onSelectZone("asrama")}
        />
      ))}
      {/* Taman Duduk Teduh Tengah Kompleks Asrama TB (Khusus Mode Full!) */}
      {isFull && <AsramaCentralGarden pbr={pbr} />}
      {/* Lapangan Olahraga Asrama (bebas collider, bisa dimainkan) */}
      <mesh position={[77.0, 0.04, -3.0]} receiveShadow>
        <boxGeometry args={[8.4, 0.06, 5.8]} />
        <meshStandardMaterial color="#0369A1" roughness={0.85} />
      </mesh>

      {/* ===================================================================== */}
      {/* 9. MASJID BAITUL ILMI, KANTIN RUMAH KAYU & MASJID AT-TANWIR           */}
      {/* ===================================================================== */}
      <CampusMosque
        position={[-29.0, 0, -27.0]}
        scale={1.4}
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("masjid-baitul-ilmi")}
      />
      {/* Kantin Rumah Kayu ITERA */}
      <group
        position={[-29.0, 0, -16.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("kantin-rk");
        }}
      >
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[6.6, 0.08, 4.6]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.pavingMap : undefined}
            color="#CBD5E1"
            roughness={0.9}
          />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[5.2, 1.65, 3.4]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.woodMap : undefined}
            bumpMap={isFull && pbr ? pbr.woodBump : undefined}
            bumpScale={0.05}
            color={isFull ? "#C89566" : "#B45309"}
            roughness={0.82}
          />
        </mesh>
        <mesh position={[0, 2.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.1, 1.35, 4]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.roofMap : undefined}
            color="#78350F"
            roughness={0.85}
          />
        </mesh>
        {isFull && (
          <>
            {[-2.2, 0, 2.2].map((lx, idx) => (
              <mesh key={idx} position={[lx, 1.48, 1.85]}>
                <sphereGeometry args={[0.14, 8, 8]} />
                <meshStandardMaterial
                  color="#FEF3C7"
                  emissive="#F59E0B"
                  emissiveIntensity={isLitWarm ? 2.0 : 0.25}
                />
              </mesh>
            ))}
          </>
        )}
      </group>
      {/* Masjid Raya At-Tanwir */}
      <CampusMosque
        position={[64.0, 0, -44.0]}
        scale={1.7}
        lit={isClusterLit("other")}
        isFull={isFull}
        pbr={pbr}
        onClick={() => onSelectZone("masjid-at-tanwir")}
      />

      {/* ===================================================================== */}
      {/* 10. KEBUN RAYA ITERA                                                  */}
      {/* ===================================================================== */}
      <group
        position={[-48.0, 0, 52.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("kebun-raya");
        }}
      >
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.6, 7.2, 28]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.pavingMap : undefined}
            color="#D6D3D1"
            side={THREE.DoubleSide}
            roughness={0.95}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[2.8, 3.1, 0.44, 6]} />
          <meshStandardMaterial
            map={isFull && pbr ? pbr.woodMap : undefined}
            color={isFull ? "#B98556" : "#92400E"}
            roughness={0.82}
          />
        </mesh>
        {isFull &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i * Math.PI * 2) / 6;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 2.35, 1.35, Math.sin(ang) * 2.35]}
                castShadow
              >
                <cylinderGeometry args={[0.09, 0.1, 2.0, 6]} />
                <meshStandardMaterial color="#78350F" roughness={0.85} />
              </mesh>
            );
          })}
        <mesh position={[0, 2.4, 0]} castShadow>
          <coneGeometry args={[3.4, 1.7, 6]} />
          <meshStandardMaterial color="#15803D" roughness={0.75} />
        </mesh>
      </group>
      {/* Gerbang Kayu, 110 Semak Pakis Rimbun & Lampu Setapak Kebun Raya (Khusus Mode Full!) */}
      {isFull && <KebunRayaFullUpgrade pbr={pbr} lit={isLitWarm} />}

      {/* ===================================================================== */}
      {/* 11. OBSERVATORIUM ASTRONOMI (OAIL)                                    */}
      {/* ===================================================================== */}
      <OailObservatory
        lit={isClusterLit("oail")}
        beamActive={
          (isNight && !isBlackoutGame) ||
          allEnergized ||
          (isBlackoutGame && energizedZones.includes("oail"))
        }
        isFull={isFull}
        pbr={pbr}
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
                <boxGeometry args={[0.34, 0.12, length]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F59E0B"
                  emissiveIntensity={1.6}
                />
              </mesh>
            );
          })}

      {/* ===================================================================== */}
      {/* 13. PEPOHONAN FOREST CAMPUS (4 JENIS POHON TROPIS DI MODE FULL!)      */}
      {/* ===================================================================== */}
      {forestTrees.map((t, i) =>
        isFull ? (
          <TropicalCampusTree
            key={i}
            position={t.pos}
            scale={t.scale}
            variant={t.tropV}
            seed={t.seed}
          />
        ) : (
          <LowPolyTree
            key={i}
            position={t.pos}
            scale={t.scale}
            variant={t.v}
          />
        )
      )}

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
      <ringGeometry args={[6.4, 7.3, 32]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.85} />
    </mesh>
  );
}
