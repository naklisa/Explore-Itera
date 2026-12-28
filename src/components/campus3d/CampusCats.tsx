"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { CAMPUS_CATS, type CampusCatSpec, type GameMode } from "@/data/campus3d";

interface CampusCatsProps {
  gameMode: GameMode;
  pettedCatIds: string[];
  recentPetCatId: string | null;
  onPetCat: (cat: CampusCatSpec) => void;
}

function LowPolyCampusCat({
  cat,
  isPetted,
  isCelebrating,
  showHint,
  onPet,
}: {
  cat: CampusCatSpec;
  isPetted: boolean;
  isCelebrating: boolean;
  showHint: boolean;
  onPet: () => void;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const tailRef = useRef<THREE.Mesh | null>(null);
  const sparkleRef = useRef<THREE.Mesh | null>(null);
  const [nearCamera, setNearCamera] = useState(false);
  const lastCheckRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 4.5 + cat.position[0]) * 0.4;
    }
    if (groupRef.current) {
      const hop = isCelebrating ? Math.abs(Math.sin(t * 12)) * 0.55 : 0;
      groupRef.current.position.y = hop;
    }
    if (sparkleRef.current && isCelebrating) {
      sparkleRef.current.rotation.y += 0.12;
      const s = 1 + Math.sin(t * 10) * 0.18;
      sparkleRef.current.scale.set(s, s, s);
    }

    if (t - lastCheckRef.current > 0.4) {
      lastCheckRef.current = t;
      if (!showHint) {
        if (nearCamera) setNearCamera(false);
        return;
      }
      const dist = Math.hypot(
        camera.position.x - cat.position[0],
        camera.position.z - cat.position[2]
      );
      const next = dist < 24;
      if (next !== nearCamera) setNearCamera(next);
    }
  });

  return (
    <group
      position={cat.position}
      rotation={[0, cat.rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
    >
      <group ref={groupRef}>
        {/* Badan Kucing */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.34, 0.28, 0.58]} />
          <meshStandardMaterial color={cat.bodyColor} roughness={0.75} />
        </mesh>
        {/* Dada / Perut Aksen */}
        <mesh position={[0, 0.18, 0.26]}>
          <boxGeometry args={[0.24, 0.2, 0.1]} />
          <meshStandardMaterial color={cat.accentColor} roughness={0.75} />
        </mesh>
        {/* 4 Kaki Mungil */}
        {[
          [-0.1, 0.18],
          [0.1, 0.18],
          [-0.1, -0.18],
          [0.1, -0.18],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.08, lz]}>
            <boxGeometry args={[0.09, 0.16, 0.09]} />
            <meshStandardMaterial color={cat.accentColor} />
          </mesh>
        ))}
        {/* Kepala */}
        <mesh position={[0, 0.42, 0.26]} castShadow>
          <boxGeometry args={[0.32, 0.28, 0.28]} />
          <meshStandardMaterial color={cat.bodyColor} roughness={0.7} />
        </mesh>
        {/* 2 Telinga Segitiga */}
        <mesh position={[-0.1, 0.6, 0.26]}>
          <coneGeometry args={[0.07, 0.14, 4]} />
          <meshStandardMaterial color={cat.bodyColor} />
        </mesh>
        <mesh position={[0.1, 0.6, 0.26]}>
          <coneGeometry args={[0.07, 0.14, 4]} />
          <meshStandardMaterial color={cat.bodyColor} />
        </mesh>
        {/* Mata & Hidung Mungil */}
        <mesh position={[-0.07, 0.45, 0.41]}>
          <boxGeometry args={[0.04, 0.04, 0.02]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        <mesh position={[0.07, 0.45, 0.41]}>
          <boxGeometry args={[0.04, 0.04, 0.02]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        <mesh position={[0, 0.4, 0.41]}>
          <boxGeometry args={[0.05, 0.035, 0.02]} />
          <meshStandardMaterial color="#FB7185" />
        </mesh>
        {/* Ekor Bergoyang */}
        <mesh
          ref={tailRef}
          position={[0, 0.4, -0.32]}
          rotation={[0.55, 0, 0]}
        >
          <cylinderGeometry args={[0.035, 0.045, 0.4, 5]} />
          <meshStandardMaterial color={cat.bodyColor} />
        </mesh>

        {/* Kilau Emas saat Dielus */}
        {isCelebrating && (
          <mesh ref={sparkleRef} position={[0, 0.95, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={1.6}
            />
          </mesh>
        )}
      </group>

      {/* Ring Penanda Tipis di Bawah Kucing */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.68, 16]} />
        <meshBasicMaterial
          color={isPetted ? "#10B981" : "#F59E0B"}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Label Nama Mungil saat Pemain Dekat */}
      {nearCamera && (
        <Html position={[0, 1.15, 0]} center zIndexRange={[6, 0]}>
          <button
            type="button"
            onClick={onPet}
            className={`pointer-events-auto cursor-pointer whitespace-nowrap rounded-full border px-2 py-0.5 text-[9px] font-extrabold shadow-xs transition ${
              isPetted
                ? "border-emerald-400/70 bg-emerald-950/90 text-emerald-200"
                : "border-[#F59E0B] bg-[#0F172A]/90 text-[#FDE68A] hover:bg-[#F59E0B] hover:text-[#0F172A]"
            }`}
          >
            {cat.name} {isPetted ? "(Sudah Dielus)" : "• Elus"}
          </button>
        </Html>
      )}
    </group>
  );
}

export function CampusCats({
  gameMode,
  pettedCatIds,
  recentPetCatId,
  onPetCat,
}: CampusCatsProps) {
  // Sembunyikan kucing saat GeoGuessr & Photo Hunt agar fokus ke gedung
  if (gameMode === "geoguessr" || gameMode === "photo-hunt") {
    return null;
  }

  return (
    <group>
      {CAMPUS_CATS.map((cat) => (
        <LowPolyCampusCat
          key={cat.id}
          cat={cat}
          isPetted={pettedCatIds.includes(cat.id)}
          isCelebrating={recentPetCatId === cat.id}
          showHint={gameMode === "free-roam" || gameMode === "explore"}
          onPet={() => onPetCat(cat)}
        />
      ))}
    </group>
  );
}
