"use client";

import { useMemo } from "react";
import {
  getBuildingSignTexture,
  type CampusPbrTextureSet,
} from "./campusTextures";

/** 4 Jenis Pohon Tropis Asli Lampung (Trembesi, Tabebuya Emas, Tabebuya Pink, Palem Hias) */
export function TropicalCampusTree({
  position,
  scale = 1,
  variant = 0,
  seed = 0,
}: {
  position: [number, number, number];
  scale?: number;
  variant?: number;
  seed?: number;
}) {
  const rotY = (seed * 1.618) % (Math.PI * 2);

  // Varian 3: Pohon Palem Hias Tropis (batang ramping melengkung + 6 pelepah)
  if (variant === 3) {
    return (
      <group position={position} rotation={[0, rotY, 0]} scale={scale * 1.25}>
        <mesh position={[0, 0.8, 0]} rotation={[0.05, 0, 0.04]} castShadow>
          <cylinderGeometry args={[0.1, 0.17, 1.65, 7]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.92} />
        </mesh>
        <mesh position={[0.08, 2.2, 0.06]} rotation={[0.08, 0, -0.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.11, 1.35, 7]} />
          <meshStandardMaterial color="#795548" roughness={0.92} />
        </mesh>
        <group position={[0.12, 2.85, 0.08]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI * 2) / 6, 0]}>
              <mesh
                position={[0.65, 0.05, 0]}
                rotation={[0, 0, -0.42]}
                castShadow
              >
                <boxGeometry args={[1.35, 0.06, 0.34]} />
                <meshStandardMaterial color="#3E7C47" roughness={0.82} />
              </mesh>
              <mesh
                position={[1.25, -0.3, 0]}
                rotation={[0, 0, -0.88]}
                castShadow
              >
                <boxGeometry args={[0.65, 0.05, 0.24]} />
                <meshStandardMaterial color="#4D8F54" roughness={0.82} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    );
  }

  // Warna kanopi natural: Trembesi hijau lembut, Tabebuya kuning emas, Tabebuya pink pastel
  const canopyPalette =
    variant === 1
      ? { main: "#EAB308", top: "#FDE047", sub: "#CA8A04" } // Tabebuya Emas
      : variant === 2
        ? { main: "#EC89B0", top: "#FBCFE8", sub: "#DB6B97" } // Tabebuya Pink Pastel
        : { main: "#3A7243", top: "#5C9959", sub: "#2E5E37" }; // Trembesi / Flamboyan

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale * 1.32}>
      {/* Batang bercabang organik */}
      <mesh position={[0, 0.72, 0]} rotation={[0.04, 0, -0.04]} castShadow>
        <cylinderGeometry args={[0.13, 0.21, 1.48, 7]} />
        <meshStandardMaterial color="#6D4C3D" roughness={0.94} />
      </mesh>
      <mesh position={[-0.22, 1.38, 0.1]} rotation={[0.15, 0, 0.45]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.72, 6]} />
        <meshStandardMaterial color="#6D4C3D" roughness={0.94} />
      </mesh>
      <mesh position={[0.24, 1.35, -0.1]} rotation={[-0.12, 0, -0.42]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.68, 6]} />
        <meshStandardMaterial color="#6D4C3D" roughness={0.94} />
      </mesh>

      {/* Kanopi lebar berlapis asimetris (bukan kerucut pinus!) */}
      <mesh position={[0, 2.0, 0]} scale={[1.25, 0.72, 1.18]} castShadow>
        <dodecahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color={canopyPalette.main} roughness={0.86} />
      </mesh>
      <mesh position={[-0.58, 1.72, 0.34]} scale={[1.0, 0.68, 0.96]} castShadow>
        <dodecahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color={canopyPalette.sub} roughness={0.88} />
      </mesh>
      <mesh position={[0.56, 1.76, -0.28]} scale={[1.05, 0.7, 0.95]} castShadow>
        <dodecahedronGeometry args={[0.64, 1]} />
        <meshStandardMaterial color={canopyPalette.main} roughness={0.86} />
      </mesh>
      <mesh position={[0.08, 2.38, 0.12]} scale={[1.1, 0.65, 1.0]} castShadow>
        <dodecahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial color={canopyPalette.top} roughness={0.84} />
      </mesh>
    </group>
  );
}

/** Papan Nama Fisik Arsitektural 3D di Pelataran Gedung Utama */
export function PhysicalSignPlaque({
  position,
  rotationY = 0,
  title,
  subtitle = "INSTITUT TEKNOLOGI SUMATERA",
  accent = "#F59E0B",
  lit = false,
  width = 2.8,
}: {
  position: [number, number, number];
  rotationY?: number;
  title: string;
  subtitle?: string;
  accent?: string;
  lit?: boolean;
  width?: number;
}) {
  const signTex = useMemo(
    () => getBuildingSignTexture(title, subtitle, accent),
    [title, subtitle, accent]
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Umpak beton & 2 kaki baja */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.35, 0.2, 0.55]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} />
      </mesh>
      {[-width * 0.38, width * 0.38].map((px, i) => (
        <mesh key={i} position={[px, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.06, 0.95, 6]} />
          <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
      {/* Badan Papan Nama */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[width, 0.72, 0.12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.45} metalness={0.25} />
      </mesh>
      {signTex && (
        <>
          <mesh position={[0, 1.08, 0.065]}>
            <planeGeometry args={[width - 0.08, 0.66]} />
            <meshStandardMaterial
              map={signTex}
              emissiveMap={lit ? signTex : undefined}
              emissive={lit ? "#FFFFFF" : "#000000"}
              emissiveIntensity={lit ? 0.55 : 0}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0, 1.08, -0.065]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[width - 0.08, 0.66]} />
            <meshStandardMaterial
              map={signTex}
              emissiveMap={lit ? signTex : undefined}
              emissive={lit ? "#FFFFFF" : "#000000"}
              emissiveIntensity={lit ? 0.55 : 0}
              roughness={0.35}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Monumen Taman Huruf 3D "I T E R A" di Plaza Depan Gerbang (Bebas Jalan & Gedung!) */
export function MonumentalIteraSign({
  pbr,
  lit,
  onClick,
}: {
  pbr: CampusPbrTextureSet | null;
  lit: boolean;
  onClick: () => void;
}) {
  const letterMatProps = {
    color: "#F59E0B",
    emissive: lit ? "#F59E0B" : "#000000",
    emissiveIntensity: lit ? 0.85 : 0,
    metalness: 0.45,
    roughness: 0.28,
  };

  return (
    <group
      position={[-4.4, 0, -50.2]}
      rotation={[0, Math.PI, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Pedestal Batu Alam Bertingkat */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.44, 2.0]} />
        <meshStandardMaterial
          map={pbr?.stoneMap}
          bumpMap={pbr?.stoneBump}
          bumpScale={0.05}
          color="#CBD5E1"
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[6.9, 0.1, 1.75]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} />
      </mesh>
      {/* Strip Lampu Taman Emas (Menghadap Jl. Terusan Ryacudu setelah rotasi 180 derajat) */}
      <mesh position={[0, 0.45, 0.92]}>
        <boxGeometry args={[6.6, 0.06, 0.06]} />
        <meshStandardMaterial
          color="#FDE68A"
          emissive="#F59E0B"
          emissiveIntensity={lit ? 1.5 : 0.25}
        />
      </mesh>

      {/* Huruf 3D "I" */}
      <group position={[-2.5, 0.53, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.3, 1.3, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0, 1.22, 0]}>
          <boxGeometry args={[0.62, 0.2, 0.36]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.62, 0.2, 0.36]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
      </group>

      {/* Huruf 3D "T" */}
      <group position={[-1.3, 0.53, 0]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.28, 1.24, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.92, 0.24, 0.36]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
      </group>

      {/* Huruf 3D "E" */}
      <group position={[0.0, 0.53, 0]}>
        <mesh position={[-0.3, 0.65, 0]} castShadow>
          <boxGeometry args={[0.26, 1.3, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.06, 1.2, 0]} castShadow>
          <boxGeometry args={[0.76, 0.22, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.0, 0.66, 0]} castShadow>
          <boxGeometry args={[0.64, 0.2, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.06, 0.11, 0]} castShadow>
          <boxGeometry args={[0.76, 0.22, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
      </group>

      {/* Huruf 3D "R" */}
      <group position={[1.28, 0.53, 0]}>
        <mesh position={[-0.3, 0.65, 0]} castShadow>
          <boxGeometry args={[0.26, 1.3, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.02, 1.2, 0]} castShadow>
          <boxGeometry args={[0.66, 0.22, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.02, 0.68, 0]} castShadow>
          <boxGeometry args={[0.66, 0.2, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.28, 0.94, 0]} castShadow>
          <boxGeometry args={[0.22, 0.56, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.16, 0.35, 0]} rotation={[0, 0, 0.42]} castShadow>
          <boxGeometry args={[0.24, 0.72, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
      </group>

      {/* Huruf 3D "A" */}
      <group position={[2.55, 0.53, 0]}>
        <mesh position={[-0.25, 0.65, 0]} rotation={[0, 0, -0.24]} castShadow>
          <boxGeometry args={[0.24, 1.34, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0.25, 0.65, 0]} rotation={[0, 0, 0.24]} castShadow>
          <boxGeometry args={[0.24, 1.34, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[0.68, 0.2, 0.34]} />
          <meshStandardMaterial {...letterMatProps} />
        </mesh>
      </group>

      {/* Semak hias simetris di kedua ujung monumen */}
      {[-3.25, 3.25].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.46, 0.1]} scale={[1.1, 0.75, 1.0]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#3E7C47" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/** Gerbang Utama ITERA Upscale (Ornamen Siger Lampung Emas + Pilar Batu + Palang + Plang) */
export function UpgradedGerbangItera({
  pbr,
  lit,
  onClick,
}: {
  pbr: CampusPbrTextureSet | null;
  lit: boolean;
  onClick: () => void;
}) {
  const gateSignTex = useMemo(
    () =>
      getBuildingSignTexture(
        "GERBANG UTAMA ITERA",
        "INSTITUT TEKNOLOGI SUMATERA • LAMPUNG",
        "#F59E0B"
      ),
    []
  );

  return (
    <group
      position={[6.0, 0, -49.5]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* 2 Pilar Gerbang Batu Alam & Navy-Gold (tetap di luar aspal boulevard!) */}
      {[-5.2, 5.2].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 1.1, 2.5]} />
            <meshStandardMaterial
              map={pbr?.stoneMap}
              bumpMap={pbr?.stoneBump}
              bumpScale={0.05}
              color="#CBD5E1"
              roughness={0.86}
            />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow>
            <boxGeometry args={[1.55, 3.5, 2.0]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} metalness={0.18} />
          </mesh>
          {/* Lis Emas Vertikal Pilar */}
          <mesh position={[0, 2.75, -1.03]}>
            <boxGeometry args={[0.28, 3.1, 0.08]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive={lit ? "#F59E0B" : "#000000"}
              emissiveIntensity={lit ? 0.9 : 0}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
          {/* Lampu Pilar Atas */}
          <mesh position={[0, 4.62, 0]}>
            <boxGeometry args={[1.72, 0.24, 2.15]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.55} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Balok Kanopi Utama Gerbang */}
      <mesh position={[0, 4.88, 0]} castShadow>
        <boxGeometry args={[13.8, 0.68, 3.2]} />
        <meshStandardMaterial
          map={pbr?.roofMap}
          bumpMap={pbr?.roofBump}
          bumpScale={0.03}
          color="#F8FAFC"
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[13.2, 0.14, 2.8]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 0.85 : 0}
        />
      </mesh>

      {/* Mahkota Siger Lampung Emas Bertingkat di Puncak Gerbang */}
      <group position={[0, 5.42, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <coneGeometry args={[1.15, 1.35, 4]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={lit ? "#D97706" : "#000000"}
            emissiveIntensity={lit ? 0.65 : 0}
            metalness={0.62}
            roughness={0.24}
          />
        </mesh>
        {[-1.55, 1.55].map((sx, idx) => (
          <mesh
            key={idx}
            position={[sx, 0.05, 0]}
            rotation={[0, 0, sx < 0 ? 0.24 : -0.24]}
            castShadow
          >
            <coneGeometry args={[0.78, 1.0, 4]} />
            <meshStandardMaterial
              color="#D4AF37"
              emissive={lit ? "#D97706" : "#000000"}
              emissiveIntensity={lit ? 0.55 : 0}
              metalness={0.62}
              roughness={0.26}
            />
          </mesh>
        ))}
        {[-2.85, 2.85].map((sx, idx) => (
          <mesh
            key={idx}
            position={[sx, -0.1, 0]}
            rotation={[0, 0, sx < 0 ? 0.42 : -0.42]}
            castShadow
          >
            <coneGeometry args={[0.56, 0.78, 4]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.26} />
          </mesh>
        ))}
      </group>

      {/* Papan Nama Gerbang Utama 2 Sisi (Depan menghadap -Z Jl. Ryacudu, Belakang menghadap +Z Boulevard) */}
      {gateSignTex && (
        <>
          <mesh position={[0, 4.92, -1.63]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[6.8, 0.58]} />
            <meshStandardMaterial
              map={gateSignTex}
              emissiveMap={lit ? gateSignTex : undefined}
              emissive={lit ? "#FFFFFF" : "#000000"}
              emissiveIntensity={lit ? 0.65 : 0}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, 4.92, 1.63]}>
            <planeGeometry args={[6.8, 0.58]} />
            <meshStandardMaterial
              map={gateSignTex}
              emissiveMap={lit ? gateSignTex : undefined}
              emissive={lit ? "#FFFFFF" : "#000000"}
              emissiveIntensity={lit ? 0.65 : 0}
              roughness={0.32}
            />
          </mesh>
        </>
      )}

      {/* Pos Satpam Modern (Atap Miring, Kaca Terang Ber-Interior Meja Jaga, & NPC Pak Satpam) */}
      <group position={[8.5, 0, 1.5]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.16, 3.0]} />
          <meshStandardMaterial
            map={pbr?.pavingMap}
            color="#CBD5E1"
            roughness={0.88}
          />
        </mesh>
        {/* Dinding Bawah & Tiang Sudut Pos Satpam */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[2.5, 0.84, 2.1]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.68, 0]} castShadow>
          <boxGeometry args={[2.55, 0.28, 2.15]} />
          <meshStandardMaterial color="#0F172A" roughness={0.48} />
        </mesh>
        {[
          [-1.18, -0.98],
          [1.18, -0.98],
          [-1.18, 0.98],
          [1.18, 0.98],
        ].map(([cx, cz], i) => (
          <mesh key={`sc-${i}`} position={[cx, 1.26, cz]}>
            <boxGeometry args={[0.14, 0.72, 0.14]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        ))}
        {/* Interior Meja Jaga + Monitor + Lampu Plafon Pos Satpam */}
        <mesh position={[0, 0.84, 0.1]}>
          <boxGeometry args={[1.55, 0.52, 0.62]} />
          <meshStandardMaterial color="#78350F" roughness={0.75} />
        </mesh>
        <mesh position={[0.25, 1.22, 0.12]}>
          <boxGeometry args={[0.45, 0.3, 0.06]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0EA5E9"
            emissiveIntensity={lit ? 1.5 : 0.6}
          />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <boxGeometry args={[0.85, 0.06, 0.45]} />
          <meshStandardMaterial
            color="#FFFBEB"
            emissive="#FDE68A"
            emissiveIntensity={lit ? 2.4 : 0.65}
          />
        </mesh>
        {/* Kaca Semi-Transparan Keliling Pos Satpam */}
        <mesh position={[0, 1.26, 0]}>
          <boxGeometry args={[2.36, 0.66, 1.96]} />
          <meshStandardMaterial
            color={lit ? "#FDE68A" : "#7DD3FC"}
            transparent
            opacity={0.36}
            roughness={0.12}
            metalness={0.45}
            depthWrite={false}
          />
        </mesh>
        {/* Atap Miring Modern + Lis Emas */}
        <mesh position={[0, 2.02, 0]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[3.2, 0.2, 2.75]} />
          <meshStandardMaterial color="#0F172A" roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.88, -1.36]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[3.0, 0.08, 0.08]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive={lit ? "#F59E0B" : "#000000"}
            emissiveIntensity={lit ? 1.3 : 0}
          />
        </mesh>

        {/* NPC Pak Satpam ITERA Berjaga di Samping Pos Menghadap Gerbang */}
        <group position={[-1.95, 0, -0.7]} rotation={[0, -Math.PI * 0.72, 0]}>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.36, 12]} />
            <meshBasicMaterial color="#0F172A" transparent opacity={0.28} depthWrite={false} />
          </mesh>
          <mesh position={[-0.11, 0.27, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.34, 4, 8]} />
            <meshStandardMaterial color="#0F172A" roughness={0.8} />
          </mesh>
          <mesh position={[0.11, 0.27, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.34, 4, 8]} />
            <meshStandardMaterial color="#0F172A" roughness={0.8} />
          </mesh>
          {/* Seragam Kemeja Satpam Cokelat-Khaki / Navy + Sabuk Putih */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <capsuleGeometry args={[0.21, 0.28, 5, 10]} />
            <meshStandardMaterial color="#1E3A8A" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.08, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
          <mesh position={[-0.27, 0.78, 0]} rotation={[0, 0, 0.14]} castShadow>
            <capsuleGeometry args={[0.068, 0.28, 4, 8]} />
            <meshStandardMaterial color="#1E3A8A" roughness={0.72} />
          </mesh>
          <mesh position={[0.27, 0.84, 0.06]} rotation={[-0.45, 0, -0.25]} castShadow>
            <capsuleGeometry args={[0.068, 0.28, 4, 8]} />
            <meshStandardMaterial color="#1E3A8A" roughness={0.72} />
          </mesh>
          {/* Kepala + Mata + Topi Pet Satpam */}
          <mesh position={[0, 1.32, 0]} castShadow>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#FDBA74" roughness={0.68} />
          </mesh>
          {[-0.07, 0.07].map((ex, i) => (
            <mesh key={`se-${i}`} position={[ex, 1.34, 0.2]}>
              <sphereGeometry args={[0.024, 6, 6]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
          ))}
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.22, 0.14, 12]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.44, 0.14]}>
            <boxGeometry args={[0.36, 0.04, 0.22]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          <mesh position={[0, 1.51, 0.23]}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Zebra Cross Bersih di Persimpangan Jalan Utama (y = 0.068, 0 collider) */
export function ZebraCrossing({
  position,
  rotationY = 0,
  width = 4.6,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const count = 6;
  const step = width / (count + 0.5);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {Array.from({ length: count }).map((_, idx) => {
        const offset = -width / 2 + step * (idx + 0.75);
        return (
          <mesh key={idx} position={[offset, 0.068, 0]}>
            <boxGeometry args={[step * 0.52, 0.012, 1.65]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}
