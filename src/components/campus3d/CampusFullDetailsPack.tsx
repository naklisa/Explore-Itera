"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  getBuildingSignTexture,
  type CampusPbrTextureSet,
} from "./campusTextures";
import { TropicalCampusTree } from "./CampusHeroDetails";

/**
 * 1. BUNDARAN TENGAH ITERA VERSI MEGAH (KHUSUS MODE FULL):
 * - Taman bunga melingkar 2 tingkat warna konsentris
 * - Tugu marmer bertingkat bermahkota Siger Lampung emas
 * - 4 lampu sorot taman hangat saat Senja & Malam
 */
export function BundaranMonumentFull({
  pbr,
  lit,
}: {
  pbr: CampusPbrTextureSet | null;
  lit: boolean;
}) {
  const outerFlowers = useMemo(() => {
    const colors = ["#F43F5E", "#F59E0B", "#EC4899", "#FACC15", "#A855F7"];
    return Array.from({ length: 18 }, (_, i) => {
      const ang = (i / 18) * Math.PI * 2;
      return {
        x: Math.cos(ang) * 2.45,
        z: Math.sin(ang) * 2.45,
        color: colors[i % colors.length],
      };
    });
  }, []);

  const innerFlowers = useMemo(() => {
    const colors = ["#FDE047", "#FB923C", "#F472B6"];
    return Array.from({ length: 12 }, (_, i) => {
      const ang = (i / 12) * Math.PI * 2 + 0.18;
      return {
        x: Math.cos(ang) * 1.65,
        z: Math.sin(ang) * 1.65,
        color: colors[i % colors.length],
      };
    });
  }, []);

  return (
    <group position={[6.0, 0, -6.0]}>
      {/* Pinggiran Kanstin Batu & Taman Rumput Tingkat 1 */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[2.95, 3.12, 0.28, 32]} />
        <meshStandardMaterial
          map={pbr?.stoneMap}
          bumpMap={pbr?.stoneBump}
          bumpScale={0.04}
          color="#CBD5E1"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, 0.31, 0]} receiveShadow>
        <cylinderGeometry args={[2.75, 2.8, 0.08, 28]} />
        <meshStandardMaterial
          map={pbr?.grassMap}
          color="#5FA052"
          roughness={0.94}
        />
      </mesh>

      {/* Tingkat 2 (Teras Bunga Konsentris) */}
      <mesh position={[0, 0.44, 0]} receiveShadow>
        <cylinderGeometry args={[1.95, 2.08, 0.22, 28]} />
        <meshStandardMaterial
          map={pbr?.stoneMap}
          color="#E2E8F0"
          roughness={0.78}
        />
      </mesh>
      <mesh position={[0, 0.56, 0]} receiveShadow>
        <cylinderGeometry args={[1.8, 1.85, 0.06, 24]} />
        <meshStandardMaterial color="#4D8C46" roughness={0.92} />
      </mesh>

      {/* Rumpun Bunga Melingkar 2 Tingkat */}
      {outerFlowers.map((fl, idx) => (
        <mesh key={`of-${idx}`} position={[fl.x, 0.44, fl.z]}>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color={fl.color} roughness={0.78} />
        </mesh>
      ))}
      {innerFlowers.map((fl, idx) => (
        <mesh key={`if-${idx}`} position={[fl.x, 0.68, fl.z]}>
          <dodecahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial color={fl.color} roughness={0.78} />
        </mesh>
      ))}

      {/* Pedestal Marmer Bertingkat + Pilar Tugu Emas */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.98, 1.15, 0.44, 8]} />
        <meshStandardMaterial
          map={pbr?.stoneMap}
          color="#F8FAFC"
          roughness={0.48}
          metalness={0.12}
        />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.62, 1.05, 8]} />
        <meshStandardMaterial color="#0F172A" roughness={0.42} metalness={0.28} />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <cylinderGeometry args={[0.68, 0.52, 0.2, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.62} roughness={0.26} />
      </mesh>

      {/* Mahkota Siger Lampung Emas di Puncak Tugu Bundaran */}
      <group position={[0, 2.34, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <coneGeometry args={[0.46, 0.85, 4]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={lit ? "#F59E0B" : "#000000"}
            emissiveIntensity={lit ? 0.85 : 0}
            metalness={0.68}
            roughness={0.22}
          />
        </mesh>
        {[-0.56, 0.56].map((sx, idx) => (
          <mesh
            key={`sig1-${idx}`}
            position={[sx, 0.1, 0]}
            rotation={[0, 0, sx < 0 ? 0.34 : -0.34]}
            castShadow
          >
            <coneGeometry args={[0.3, 0.58, 4]} />
            <meshStandardMaterial
              color="#D4AF37"
              emissive={lit ? "#D97706" : "#000000"}
              emissiveIntensity={lit ? 0.72 : 0}
              metalness={0.66}
              roughness={0.24}
            />
          </mesh>
        ))}
        {[-0.95, 0.95].map((sx, idx) => (
          <mesh
            key={`sig2-${idx}`}
            position={[sx, -0.02, 0]}
            rotation={[0, 0, sx < 0 ? 0.55 : -0.55]}
          >
            <coneGeometry args={[0.2, 0.42, 4]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive={lit ? "#D97706" : "#000000"}
              emissiveIntensity={lit ? 0.65 : 0}
              metalness={0.66}
              roughness={0.24}
            />
          </mesh>
        ))}
      </group>

      {/* 4 Lampu Sorot Taman Kecil Menyorot Tugu saat Senja/Malam */}
      {[0, 1, 2, 3].map((i) => {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const lx = Math.cos(ang) * 1.42;
        const lz = Math.sin(ang) * 1.42;
        return (
          <group key={`lamp-${i}`} position={[lx, 0.58, lz]}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 0.28, 6]} />
              <meshStandardMaterial color="#1E293B" metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial
                color={lit ? "#FEF08A" : "#94A3B8"}
                emissive={lit ? "#F59E0B" : "#000000"}
                emissiveIntensity={lit ? 2.2 : 0}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 2. LOBI KACA SEMI-TRANSPARAN + INTERIOR 3D GEDUNG UTAMA (KHUSUS MODE FULL):
 * Dipasang di lantai dasar Gedung A, GKU 2, Labtek OZT, & GSG:
 * Meja resepsionis, pilar interior, kursi tunggu, & lampu plafon hangat.
 */
export function BuildingGlassLobbyInterior({
  position,
  rotationY = 0,
  width = 3.2,
  lit,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  lit: boolean;
}) {
  const innerW = width - 0.24;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Lantai Keramik Terang & Dinding Belakang Interior (Menonjol 1.0u agar Interior 100% Terlihat!) */}
      <mesh position={[0, 0.1, 0.5]} receiveShadow>
        <boxGeometry args={[width + 0.1, 0.08, 1.04]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.9, 0.04]}>
        <boxGeometry args={[innerW, 1.54, 0.08]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive={lit ? "#F59E0B" : "#FDE68A"}
          emissiveIntensity={lit ? 0.58 : 0.16}
          roughness={0.68}
        />
      </mesh>
      {/* Meja Resepsionis Lobi Navy-Gold */}
      <mesh position={[0, 0.44, 0.34]}>
        <boxGeometry args={[Math.min(1.45, innerW * 0.46), 0.62, 0.34]} />
        <meshStandardMaterial color="#0F172A" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.76, 0.34]}>
        <boxGeometry args={[Math.min(1.52, innerW * 0.48), 0.06, 0.4]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.45} roughness={0.32} />
      </mesh>
      {/* 2 Pilar Interior + Kursi Tunggu Biru */}
      {[-innerW * 0.36, innerW * 0.36].map((px, i) => (
        <group key={i} position={[px, 0, 0.54]}>
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.075, 0.08, 1.52, 8]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.28, 0.18]}>
            <boxGeometry args={[0.52, 0.22, 0.28]} />
            <meshStandardMaterial color="#1D4ED8" roughness={0.72} />
          </mesh>
        </group>
      ))}
      {/* Lampu Plafon Hangat Lobi */}
      {[-innerW * 0.25, 0, innerW * 0.25].map((lx, i) => (
        <mesh key={`ceil-${i}`} position={[lx, 1.56, 0.52]}>
          <boxGeometry args={[0.38, 0.06, 0.22]} />
          <meshStandardMaterial
            color="#FFFBEB"
            emissive="#FDE68A"
            emissiveIntensity={lit ? 2.4 : 0.8}
          />
        </mesh>
      ))}
      {/* Kaca Lobi Semi-Transparan Depan & Samping Kiri-Kanan */}
      <mesh position={[0, 0.9, 1.0]}>
        <boxGeometry args={[width, 1.54, 0.05]} />
        <meshStandardMaterial
          color={lit ? "#BAE6FD" : "#7DD3FC"}
          transparent
          opacity={0.34}
          roughness={0.08}
          metalness={0.55}
          depthWrite={false}
        />
      </mesh>
      {[-width / 2, width / 2].map((sx, i) => (
        <mesh key={`sglass-${i}`} position={[sx, 0.9, 0.5]}>
          <boxGeometry args={[0.05, 1.54, 0.98]} />
          <meshStandardMaterial
            color={lit ? "#BAE6FD" : "#7DD3FC"}
            transparent
            opacity={0.32}
            roughness={0.08}
            metalness={0.55}
            depthWrite={false}
          />
        </mesh>
      ))}
      {/* Kusen Baja & Atap Kanopi Lobi */}
      {[-width / 2, 0, width / 2].map((fx, i) => (
        <mesh key={`frame-${i}`} position={[fx, 0.9, 1.02]}>
          <boxGeometry args={[0.07, 1.58, 0.09]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 1.72, 0.56]} castShadow>
        <boxGeometry args={[width + 0.28, 0.14, 1.24]} />
        <meshStandardMaterial color="#0F172A" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.72, 1.19]}>
        <boxGeometry args={[width + 0.16, 0.06, 0.04]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 1.2 : 0}
        />
      </mesh>
    </group>
  );
}

/**
 * 3. KEBUN RAYA ITERA LEBIH RIMBUN (KHUSUS MODE FULL):
 * - Gerbang Lengkung Kayu "KEBUN RAYA ITERA" di pintu masuk utara [-48, 0, 42.6]
 * - 110 rumpun semak pakis & tanaman perdu tropis berlapis (1 InstancedMesh ringan!)
 * - 8 lampu taman pendek menyala hangat mengelilingi jalur setapak Gazebo
 */
export function KebunRayaFullUpgrade({
  pbr,
  lit,
}: {
  pbr: CampusPbrTextureSet | null;
  lit: boolean;
}) {
  const fernMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const gateTex = useMemo(
    () =>
      getBuildingSignTexture(
        "KEBUN RAYA ITERA",
        "KONSERVASI FLORA SUMATERA • 75,5 HA",
        "#22C55E"
      ),
    []
  );

  // 110 rumpun pakis & perdu tropis acak-deterministik (bebas gazebo, labirin, kucing & gerbang!)
  const ferns = useMemo(() => {
    const arr: { x: number; z: number; scale: number; rotY: number; color: string }[] = [];
    const palette = ["#166534", "#15803D", "#22C55E", "#3F6212", "#4D7C0F"];
    let seed = 4207;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    let guard = 0;
    while (arr.length < 110 && guard < 1800) {
      guard++;
      const ang = rand() * Math.PI * 2;
      const r = 7.9 + rand() * 12.6;
      const x = -48.0 + Math.cos(ang) * r;
      const z = 52.0 + Math.sin(ang) * r;

      // Hindari Labirin pagar hijau [-41.5..-31.5, 51..61]
      if (x >= -42.2 && x <= -30.8 && z >= 50.2 && z <= 61.8) continue;
      // Hindari jalur masuk gerbang utara [-51..-45, 40..46]
      if (x >= -51.5 && x <= -44.5 && z >= 39.5 && z <= 46.5) continue;
      // Hindari kucing Rimba (-43.5, 44.5) dan bangku taman (-40.5, 49) & (-53.2, 45.6)
      if (Math.hypot(x + 43.5, z - 44.5) < 2.2) continue;
      if (Math.hypot(x + 40.5, z - 49.0) < 2.2) continue;
      if (Math.hypot(x + 53.2, z - 45.6) < 2.2) continue;
      // Hindari Koridor Selatan Z <= 34
      if (z < 34.5) continue;

      arr.push({
        x,
        z,
        scale: 0.55 + rand() * 0.72,
        rotY: rand() * Math.PI * 2,
        color: palette[Math.floor(rand() * palette.length)],
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    const mesh = fernMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    ferns.forEach((f, idx) => {
      dummy.position.set(f.x, 0.24 * f.scale, f.z);
      dummy.rotation.set(0, f.rotY, 0);
      dummy.scale.set(f.scale * 1.25, f.scale * 0.65, f.scale * 1.25);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      color.set(f.color);
      mesh.setColorAt(idx, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [ferns]);

  const bollards = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * Math.PI * 2 + 0.35;
        return [
          -48.0 + Math.cos(ang) * 7.55,
          0,
          52.0 + Math.sin(ang) * 7.55,
        ] as [number, number, number];
      }),
    []
  );

  return (
    <group>
      {/* Gerbang Lengkung Kayu "KEBUN RAYA ITERA" di Pintu Masuk Utara */}
      <group position={[-48.0, 0, 42.6]}>
        {[-2.45, 2.45].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.64, 0.72]} />
              <meshStandardMaterial
                map={pbr?.stoneMap}
                color="#94A3B8"
                roughness={0.88}
              />
            </mesh>
            <mesh position={[0, 1.95, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.24, 2.75, 8]} />
              <meshStandardMaterial
                map={pbr?.woodMap}
                color="#92400E"
                roughness={0.84}
              />
            </mesh>
          </group>
        ))}
        {/* Palang Lengkung Atas & Atap Kayu Tropis */}
        <mesh position={[0, 3.42, 0]} castShadow>
          <boxGeometry args={[5.9, 0.36, 0.76]} />
          <meshStandardMaterial
            map={pbr?.woodMap}
            color="#78350F"
            roughness={0.82}
          />
        </mesh>
        <mesh position={[0, 3.74, 0]} castShadow>
          <boxGeometry args={[6.3, 0.22, 1.25]} />
          <meshStandardMaterial color="#15803D" roughness={0.78} />
        </mesh>
        {gateTex && (
          <>
            <mesh position={[0, 3.42, -0.4]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[4.4, 0.56]} />
              <meshStandardMaterial
                map={gateTex}
                emissiveMap={lit ? gateTex : undefined}
                emissive={lit ? "#FFFFFF" : "#000000"}
                emissiveIntensity={lit ? 0.55 : 0}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 3.42, 0.4]}>
              <planeGeometry args={[4.4, 0.56]} />
              <meshStandardMaterial
                map={gateTex}
                emissiveMap={lit ? gateTex : undefined}
                emissive={lit ? "#FFFFFF" : "#000000"}
                emissiveIntensity={lit ? 0.55 : 0}
                roughness={0.4}
              />
            </mesh>
          </>
        )}
      </group>

      {/* 110 Semak Pakis & Tanaman Perdu Tropis Rimbun (1 Draw Call!) */}
      <instancedMesh
        ref={fernMeshRef}
        args={[undefined, undefined, ferns.length]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>

      {/* 8 Lampu Taman Pendek di Tepi Jalur Setapak Melingkar */}
      {bollards.map((pos, idx) => (
        <group key={`kr-lamp-${idx}`} position={pos}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 0.84, 6]} />
            <meshStandardMaterial color="#1E293B" metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.86, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 8]} />
            <meshStandardMaterial
              color={lit ? "#FEF08A" : "#E2E8F0"}
              emissive={lit ? "#F59E0B" : "#000000"}
              emissiveIntensity={lit ? 2.1 : 0}
            />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <coneGeometry args={[0.16, 0.1, 8]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 4. TAMAN EDUKASI ENERGI PLTS 1 MWp (KHUSUS MODE FULL):
 * - Pagar pengaman rapi mengelilingi ladang panel surya
 * - Gardu kontrol inverter dengan LED status hijau menyala
 * - Papan informasi edukasi energi & 4 lampu jalan tenaga surya
 */
export function PltsEduParkExtras({ lit }: { lit: boolean }) {
  const infoSignTex = useMemo(
    () =>
      getBuildingSignTexture(
        "PLTS ITERA 1 MWp",
        "LAB ENERGI SURYA TERBARUKAN SUMATERA",
        "#38BDF8"
      ),
    []
  );

  // Tiang pagar keliling (pas di tepi lantai beton 12.8 x 9.2)
  const fencePosts = useMemo(() => {
    const pts: [number, number][] = [];
    for (let x = -6.3; x <= 6.31; x += 2.1) {
      pts.push([x, -4.55], [x, 4.55]);
    }
    for (let z = -2.3; z <= 2.31; z += 2.3) {
      pts.push([6.3, z]);
      if (Math.abs(z) > 1.2) pts.push([-6.3, z]); // Bukaan akses depan di sisi barat
    }
    return pts;
  }, []);

  return (
    <group>
      {/* Pagar Pengaman Keliling Ladang Panel Surya */}
      {fencePosts.map(([fx, fz], idx) => (
        <mesh key={`fp-${idx}`} position={[fx, 0.55, fz]}>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 5]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
      {/* Rel Horizontal Utara, Selatan, & Timur */}
      <mesh position={[0, 0.88, -4.55]}>
        <boxGeometry args={[12.6, 0.05, 0.05]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.88, 4.55]}>
        <boxGeometry args={[12.6, 0.05, 0.05]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
      </mesh>
      <mesh position={[6.3, 0.88, 0]}>
        <boxGeometry args={[0.05, 0.05, 9.1]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.48, -4.55]}>
        <boxGeometry args={[12.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.48, 4.55]}>
        <boxGeometry args={[12.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.45} />
      </mesh>

      {/* Detail Gardu Kontrol Inverter (LED Indikator Hijau Aktif + Panel Layar) */}
      <group position={[5.2, 0.72, -3.5]}>
        <mesh position={[-0.87, 0.08, 0]}>
          <boxGeometry args={[0.05, 0.56, 0.72]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} />
        </mesh>
        {[-0.2, 0, 0.2].map((lz, i) => (
          <mesh key={`led-${i}`} position={[-0.9, 0.2, lz]}>
            <sphereGeometry args={[0.05, 6, 6]} />
            <meshStandardMaterial
              color="#4ADE80"
              emissive="#22C55E"
              emissiveIntensity={2.2}
            />
          </mesh>
        ))}
        <mesh position={[-0.9, -0.06, 0]}>
          <boxGeometry args={[0.02, 0.22, 0.48]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0EA5E9"
            emissiveIntensity={1.1}
          />
        </mesh>
      </group>

      {/* Papan Edukasi Energi di Depan Sisi Barat PLTS (world [-39.1, 0, 18.5], bebas collider & 5u aman dari kucing Surya!) */}
      <group position={[-7.1, 0, 2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[2.5, 0.2, 0.48]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.85} />
        </mesh>
        {[-0.9, 0.9].map((px, i) => (
          <mesh key={i} position={[px, 0.65, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.95, 6]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 1.08, 0]} castShadow>
          <boxGeometry args={[2.35, 0.68, 0.1]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        {infoSignTex && (
          <>
            <mesh position={[0, 1.08, 0.055]}>
              <planeGeometry args={[2.25, 0.62]} />
              <meshStandardMaterial
                map={infoSignTex}
                emissiveMap={lit ? infoSignTex : undefined}
                emissive={lit ? "#FFFFFF" : "#000000"}
                emissiveIntensity={lit ? 0.55 : 0}
              />
            </mesh>
            <mesh position={[0, 1.08, -0.055]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.25, 0.62]} />
              <meshStandardMaterial
                map={infoSignTex}
                emissiveMap={lit ? infoSignTex : undefined}
                emissive={lit ? "#FFFFFF" : "#000000"}
                emissiveIntensity={lit ? 0.55 : 0}
              />
            </mesh>
          </>
        )}
      </group>

      {/* 4 Lampu Jalan Tenaga Surya di 4 Sudut PLTS (dengan Panel Surya Mini di Atas Kap) */}
      {[
        [-6.1, -4.3],
        [6.1, -4.3],
        [-6.1, 4.3],
        [6.1, 4.3],
      ].map(([lx, lz], idx) => (
        <group key={`slamp-${idx}`} position={[lx, 0, lz]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.085, 3.7, 6]} />
            <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
          {/* Mini Panel Surya Miring di Puncak Tiang */}
          <mesh position={[0, 3.82, 0]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[0.58, 0.05, 0.42]} />
            <meshStandardMaterial color="#1D4ED8" metalness={0.6} roughness={0.22} />
          </mesh>
          {/* Kap & Lampu LED */}
          <mesh position={[0, 3.56, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial
              color={lit ? "#FEF08A" : "#CBD5E1"}
              emissive={lit ? "#F59E0B" : "#000000"}
              emissiveIntensity={lit ? 2.1 : 0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 5. TAMAN DUDUK TEDUH TENGAH KOMPLEKS ASRAMA TB 1-5 (KHUSUS MODE FULL):
 * Terletak di ruang hijau bersih antara TB 1 & TB 4 ([58.8, 0, -20.0]), tepat di samping bangku duduk!
 */
export function AsramaCentralGarden({ pbr }: { pbr: CampusPbrTextureSet | null }) {
  return (
    <group position={[58.8, 0, -20.0]}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.08, 4.2]} />
        <meshStandardMaterial
          map={pbr?.pavingMap}
          color="#CBD5E1"
          roughness={0.88}
        />
      </mesh>
      {/* Petak Rumput & Pohon Teduh di Tengah Halaman Asrama */}
      <mesh position={[-1.1, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[1.35, 1.48, 0.18, 16]} />
        <meshStandardMaterial color="#64748B" roughness={0.86} />
      </mesh>
      <mesh position={[-1.1, 0.22, 0]}>
        <cylinderGeometry args={[1.18, 1.2, 0.06, 16]} />
        <meshStandardMaterial color="#4D8C46" roughness={0.94} />
      </mesh>
      <TropicalCampusTree position={[-1.1, 0.22, 0]} scale={0.95} variant={1} seed={88} />
    </group>
  );
}
