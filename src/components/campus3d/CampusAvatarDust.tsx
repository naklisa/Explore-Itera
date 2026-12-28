"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CampusAvatarDustProps {
  avatarPosRef: MutableRefObject<THREE.Vector3>;
  isMovingRef: MutableRefObject<boolean>;
  landedNonceRef: MutableRefObject<number>;
}

interface DustPuff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const MAX_PUFFS = 16;

/**
 * Partikel debu/rumput ringan di kaki avatar saat berlari & mendarat dari lompatan.
 * Memakai 1 InstancedMesh tunggal (1 draw call, 0 re-render React).
 */
export function CampusAvatarDust({
  avatarPosRef,
  isMovingRef,
  landedNonceRef,
}: CampusAvatarDustProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const puffsRef = useRef<DustPuff[]>(
    Array.from({ length: MAX_PUFFS }, () => ({
      x: 0,
      y: -50,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.45,
    }))
  );
  const nextSlotRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const lastLandedRef = useRef(0);

  const spawnPuff = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxLife: number
  ) => {
    const slot = puffsRef.current[nextSlotRef.current];
    nextSlotRef.current = (nextSlotRef.current + 1) % MAX_PUFFS;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.life = maxLife;
    slot.maxLife = maxLife;
  };

  useFrame((_, rawDelta) => {
    if (!meshRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const pos = avatarPosRef.current;

    // Ledakan 6 partikel debu saat avatar baru mendarat dari lompatan
    if (landedNonceRef.current !== lastLandedRef.current) {
      lastLandedRef.current = landedNonceRef.current;
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        spawnPuff(
          pos.x + Math.cos(ang) * 0.25,
          pos.y + 0.14,
          pos.z + Math.sin(ang) * 0.25,
          Math.cos(ang) * 1.9,
          0.95,
          Math.sin(ang) * 1.9,
          0.42
        );
      }
    }

    // Jejak debu halus saat berlari di permukaan
    if (isMovingRef.current) {
      spawnTimerRef.current += delta;
      if (spawnTimerRef.current >= 0.11) {
        spawnTimerRef.current = 0;
        const jx = (Math.random() - 0.5) * 0.4;
        const jz = (Math.random() - 0.5) * 0.4;
        spawnPuff(
          pos.x + jx,
          pos.y + 0.12,
          pos.z + jz,
          jx * 0.8,
          0.75,
          jz * 0.8,
          0.36
        );
      }
    }

    // Update seluruh partikel dalam 1 loop
    for (let i = 0; i < MAX_PUFFS; i++) {
      const p = puffsRef.current[i];
      if (p.life > 0) {
        p.life -= delta;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.z += p.vz * delta;
        const frac = Math.max(0, p.life / p.maxLife);
        dummy.position.set(p.x, p.y, p.z);
        dummy.scale.setScalar(0.16 * frac);
      } else {
        dummy.position.set(0, -60, 0);
        dummy.scale.setScalar(0.001);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, MAX_PUFFS]}
      frustumCulled={false}
    >
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#E2E8F0"
        transparent
        opacity={0.65}
        roughness={1}
      />
    </instancedMesh>
  );
}
