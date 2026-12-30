"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BUS_STOPS,
  PARK_BENCH_SEATS,
  type TimeOfDay,
} from "@/data/campus3d";
import {
  getBusRouteMapTexture,
  getCampusPbrTextures,
  type CampusPbrTextureSet,
} from "./campusTextures";

interface CampusEnvironmentProps {
  timeOfDay: TimeOfDay;
}

function ParkBench({
  position,
  rotationY,
  pbr,
}: {
  position: [number, number, number];
  rotationY: number;
  pbr: CampusPbrTextureSet | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dudukan & Sandaran Kayu */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.1, 0.56]} />
        <meshStandardMaterial
          map={pbr?.woodMap}
          color="#B9804D"
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 0.78, -0.24]} rotation={[-0.16, 0, 0]} castShadow>
        <boxGeometry args={[1.65, 0.42, 0.08]} />
        <meshStandardMaterial
          map={pbr?.woodMap}
          color="#A66D3B"
          roughness={0.84}
        />
      </mesh>
      {/* Kaki Besi Hitam */}
      {[-0.65, 0.65].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.44, 0.52]} />
          <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

/** 20 Titik Lampu Jalan di tepi luar trotoar (100% bebas aspal jalan & kavling gedung!) */
const STREETLAMP_COORDS: [number, number, number][] = [
  // Sepanjang Poros Boulevard Utama (tepi luar X = 2.4 dan X = 9.6)
  [2.4, 0, -45.5],
  [9.6, 0, -45.5],
  [2.4, 0, -32.5],
  [9.6, 0, -25.0],
  [2.4, 0, -16.0],
  [9.6, 0, 12.0],
  [2.4, 0, 14.0],
  [9.6, 0, 24.0],
  // Sepanjang Koridor Tengah Barat (Z = -9.1)
  [-12.0, 0, -9.1],
  [-24.0, 0, -9.1],
  [-36.0, 0, -9.1],
  // Sepanjang Koridor Barat / Labtek (X = -40.9)
  [-40.9, 0, 2.0],
  [-40.9, 0, 18.0],
  // Sepanjang Koridor Timur / Asrama-GSG (X = 40.9)
  [40.9, 0, -26.0],
  [40.9, 0, -10.0],
  [40.9, 0, 6.0],
  [40.9, 0, 22.0],
  // Sepanjang Koridor Selatan (Z = 26.9)
  [-24.0, 0, 26.9],
  [12.0, 0, 26.9],
  [28.0, 0, 26.9],
];

/** Lampu jalan kampus dengan kolam cahaya hangat di aspal saat Senja & Malam (tanpa PointLight berat) */
function StreetLamp({
  position,
  lit,
  lightPoolMap,
}: {
  position: [number, number, number];
  lit: boolean;
  lightPoolMap?: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position}>
      {/* Tiang Lampu */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 4.0, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Lengan Atas */}
      <mesh position={[0, 4.0, 0]}>
        <boxGeometry args={[0.55, 0.1, 0.16]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      {/* Bohlam Lampu */}
      <mesh position={[0, 3.88, 0]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial
          color={lit ? "#FEF08A" : "#CBD5E1"}
          emissive={lit ? "#F59E0B" : "#000000"}
          emissiveIntensity={lit ? 2.2 : 0}
        />
      </mesh>
      {/* Pendaran Hangat Ringan + Kolam Cahaya di Aspal Bawah Lampu saat Senja/Malam */}
      {lit && (
        <>
          <mesh position={[0, 3.85, 0]}>
            <sphereGeometry args={[0.72, 10, 10]} />
            <meshBasicMaterial
              color="#FDE68A"
              transparent
              opacity={0.22}
              depthWrite={false}
            />
          </mesh>
          {lightPoolMap && (
            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[5.8, 5.8]} />
              <meshBasicMaterial
                map={lightPoolMap}
                transparent
                opacity={0.55}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}
        </>
      )}
    </group>
  );
}

/** Tiang Bendera + Lapangan Upacara di depan Gedung A (Rektorat) */
function FlagpoleCeremonyPlaza() {
  const flagRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2.8) * 0.16;
    }
  });

  return (
    <group position={[-5.5, 0, -35.8]}>
      {/* Pelataran Upacara */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.06, 3.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.9} />
      </mesh>
      {/* Umpak & Tiang */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.9, 0.4, 0.9]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 6.6, 8]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.25} />
      </mesh>
      {/* Bendera Merah Putih Berkibar */}
      <group ref={flagRef} position={[0.06, 6.1, 0]}>
        <mesh position={[0.75, 0.2, 0]}>
          <boxGeometry args={[1.5, 0.4, 0.04]} />
          <meshStandardMaterial color="#DC2626" roughness={0.6} />
        </mesh>
        <mesh position={[0.75, -0.2, 0]}>
          <boxGeometry args={[1.5, 0.4, 0.04]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Area Parkiran Motor & Mobil Kampus (bebas jalan & collider!) */
function ParkingLot({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const parkedColors = ["#EF4444", "#2563EB", "#F8FAFC", "#F59E0B", "#10B981"];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.06, 5.2]} />
        <meshStandardMaterial color="#64748B" roughness={0.92} />
      </mesh>
      {/* Garis Slot Parkir */}
      {[-3.0, -1.5, 0, 1.5, 3.0].map((px, i) => (
        <mesh key={i} position={[px, 0.07, -1.1]}>
          <boxGeometry args={[0.08, 0.01, 2.2]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
      ))}
      {/* Mobil Terparkir Rapi */}
      {[-2.25, 0.75, 2.25].map((px, idx) => (
        <group key={`car-${idx}`} position={[px, 0.08, -1.1]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[1.0, 0.42, 1.9]} />
            <meshStandardMaterial color={parkedColors[idx % parkedColors.length]} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.66, -0.08]}>
            <boxGeometry args={[0.84, 0.34, 0.96]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Deretan Motor Terparkir */}
      {[-3.1, -2.1, -1.1, 0.1, 1.1, 2.2, 3.1].map((mx, idx) => (
        <mesh key={`moto-${idx}`} position={[mx, 0.34, 1.45]} castShadow>
          <boxGeometry args={[0.36, 0.48, 0.95]} />
          <meshStandardMaterial
            color={parkedColors[(idx + 2) % parkedColors.length]}
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Detail Lingkungan Kampus ITERA (hanya dirender pada Mode Full):
 * - 20 Lampu Jalan Malam menyala hangat
 * - 4 Halte Bus Kampus ITERA
 * - Tiang Bendera & Pelataran Upacara Gedung A
 * - Labirin Pagar Hijau Kebun Raya
 * - 2 Area Parkiran Motor & Mobil
 */
export function CampusEnvironmentProps({ timeOfDay }: CampusEnvironmentProps) {
  const lightsOn = timeOfDay === "sunset" || timeOfDay === "night";
  const pbr = useMemo(() => getCampusPbrTextures(), []);
  const routeMapTex = useMemo(() => getBusRouteMapTexture(), []);

  return (
    <group>
      {/* 20 Lampu Jalan Sepanjang Boulevard & Koridor + Kolam Cahaya Aspal Malam */}
      {STREETLAMP_COORDS.map((pos, idx) => (
        <StreetLamp
          key={`lamp-${idx}`}
          position={pos}
          lit={lightsOn}
          lightPoolMap={pbr?.groundLightPoolMap}
        />
      ))}

      {/* 8 Bangku Taman Kayu ITERA Interaktif (Bisa Diduduki di Mode Full, 0 Tabrakan!) */}
      {PARK_BENCH_SEATS.map((b) => (
        <ParkBench
          key={b.id}
          position={b.position}
          rotationY={b.rotY}
          pbr={pbr}
        />
      ))}

      {/* 4 Halte Bus Kampus ITERA Modern (Kaca Semi-Transparan + Peta Rute + Rambu Halte) */}
      {BUS_STOPS.map((stop) => (
        <group
          key={stop.id}
          position={stop.position}
          rotation={[0, stop.rotY, 0]}
        >
          {/* Lantai Halte Paving */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[4.5, 0.16, 1.9]} />
            <meshStandardMaterial
              map={pbr?.pavingMap}
              color="#CBD5E1"
              roughness={0.85}
            />
          </mesh>
          {/* Rangka Tiang Baja Halte */}
          {[-2.05, 0, 2.05].map((px, i) => (
            <mesh key={`hp-${i}`} position={[px, 1.15, -0.78]} castShadow>
              <boxGeometry args={[0.12, 2.1, 0.12]} />
              <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
          {/* Dinding Belakang Kaca Semi-Transparan */}
          <mesh position={[0, 1.18, -0.76]}>
            <boxGeometry args={[4.02, 1.92, 0.05]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.34}
              roughness={0.1}
              metalness={0.5}
              depthWrite={false}
            />
          </mesh>
          {/* Panel Dinding Bawah Navy + Papan Peta Rute Bus ITERA di Dalam Halte */}
          <mesh position={[0, 0.42, -0.78]}>
            <boxGeometry args={[4.06, 0.56, 0.09]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
          {routeMapTex && (
            <mesh position={[0, 1.38, -0.71]}>
              <planeGeometry args={[2.15, 1.06]} />
              <meshStandardMaterial
                map={routeMapTex}
                emissiveMap={lightsOn ? routeMapTex : undefined}
                emissive={lightsOn ? "#FFFFFF" : "#000000"}
                emissiveIntensity={lightsOn ? 0.55 : 0}
                roughness={0.32}
              />
            </mesh>
          )}
          {/* Bangku Duduk Kayu Halte (Bisa Diduduki!) */}
          <mesh position={[0, 0.45, -0.35]} castShadow>
            <boxGeometry args={[3.2, 0.14, 0.52]} />
            <meshStandardMaterial
              map={pbr?.woodMap}
              color="#C88A4B"
              roughness={0.78}
            />
          </mesh>
          {[-1.25, 0, 1.25].map((bx, i) => (
            <mesh key={`bl-${i}`} position={[bx, 0.28, -0.35]}>
              <boxGeometry args={[0.1, 0.3, 0.44]} />
              <meshStandardMaterial color="#1E293B" metalness={0.5} />
            </mesh>
          ))}
          {/* Atap Kanopi Modern + Lampu Plafon Hangat Malam */}
          <mesh position={[0, 2.24, 0]} castShadow>
            <boxGeometry args={[4.75, 0.18, 2.2]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.13, 0.05]}>
            <boxGeometry args={[3.4, 0.05, 0.28]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive="#FDE68A"
              emissiveIntensity={lightsOn ? 2.4 : 0.25}
            />
          </mesh>
          <mesh position={[0, 2.28, 1.04]}>
            <boxGeometry args={[3.8, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive={lightsOn ? "#F59E0B" : "#000000"}
              emissiveIntensity={lightsOn ? 1.4 : 0}
            />
          </mesh>
          {/* Tiang Rambu "HALTE BUS" di Sisi Halte */}
          <group position={[2.5, 0, 0.45]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.055, 2.7, 6]} />
              <meshStandardMaterial color="#475569" metalness={0.55} />
            </mesh>
            <mesh position={[0, 2.48, 0]} castShadow>
              <boxGeometry args={[0.72, 0.54, 0.08]} />
              <meshStandardMaterial
                color="#0284C7"
                emissive={lightsOn ? "#0EA5E9" : "#000000"}
                emissiveIntensity={lightsOn ? 0.65 : 0}
              />
            </mesh>
            <mesh position={[0, 2.48, 0.045]}>
              <boxGeometry args={[0.52, 0.22, 0.02]} />
              <meshStandardMaterial color="#F8FAFC" />
            </mesh>
            <mesh position={[0, 2.28, 0.045]}>
              <boxGeometry args={[0.38, 0.08, 0.02]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Tiang Bendera & Pelataran Upacara Depan Gedung A */}
      <FlagpoleCeremonyPlaza />

      {/* Labirin Pagar Hijau Ikonik Kebun Raya ITERA ([-36.5, 0, 56.0]) */}
      <group position={[-36.5, 0, 56.0]}>
        {[
          { pos: [0, 0.5, -4.2], size: [8.4, 1.0, 0.65] },
          { pos: [0, 0.5, 4.2], size: [8.4, 1.0, 0.65] },
          { pos: [-4.2, 0.5, -1.2], size: [0.65, 1.0, 5.4] },
          { pos: [4.2, 0.5, 1.2], size: [0.65, 1.0, 5.4] },
          { pos: [-1.4, 0.5, -1.6], size: [4.2, 1.0, 0.6] },
          { pos: [1.4, 0.5, 1.6], size: [4.2, 1.0, 0.6] },
          { pos: [0, 0.5, 0], size: [2.2, 1.0, 0.6] },
        ].map((hedge, idx) => (
          <mesh
            key={`hedge-${idx}`}
            position={hedge.pos as [number, number, number]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={hedge.size as [number, number, number]} />
            <meshStandardMaterial color="#15803D" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 2 Area Parkiran Motor & Mobil di Kavling Bebas Jalan */}
      <ParkingLot position={[17.2, 0, 2.5]} />
      <ParkingLot position={[-35.0, 0, -16.0]} rotationY={Math.PI / 2} />
    </group>
  );
}
