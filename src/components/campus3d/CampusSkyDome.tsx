"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { QualityTier, TimeOfDay } from "@/data/campus3d";

interface CampusSkyDomeProps {
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunGlowColor;
  uniform float uSunGlowStrength;

  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Gradasi 3 tingkat: Horizon -> Mid -> Zenith (halus & cerah alami)
    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
    col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));

    // Pendaran hangat matahari / bulan di sekitar arah cakrawala
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 7.0) * 0.45 * uSunGlowStrength;
    float core = pow(sunDot, 48.0) * 0.65 * uSunGlowStrength;
    col += uSunGlowColor * (halo + core);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CLOUD_SPECS: { x: number; y: number; z: number; scale: number; speed: number }[] = [
  { x: -110, y: 52, z: -68, scale: 1.5, speed: 1.1 },
  { x: -35, y: 58, z: -85, scale: 1.8, speed: 0.9 },
  { x: 52, y: 50, z: -60, scale: 1.4, speed: 1.2 },
  { x: 118, y: 56, z: -10, scale: 1.7, speed: 0.85 },
  { x: -95, y: 54, z: 38, scale: 1.6, speed: 1.0 },
  { x: 20, y: 60, z: 62, scale: 1.9, speed: 0.95 },
  { x: 96, y: 52, z: 78, scale: 1.5, speed: 1.15 },
];

function DriftingCloud({
  spec,
  color,
  emissive,
}: {
  spec: (typeof CLOUD_SPECS)[number];
  color: string;
  emissive: string;
}) {
  const ref = useRef<THREE.Group | null>(null);
  const xRef = useRef(spec.x);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    xRef.current += spec.speed * delta;
    if (xRef.current > 155) xRef.current = -155;
    if (ref.current) {
      ref.current.position.x = xRef.current;
    }
  });

  return (
    <group ref={ref} position={[spec.x, spec.y, spec.z]} scale={spec.scale}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[10.5, 2.2, 5.2]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.22}
          roughness={0.95}
        />
      </mesh>
      <mesh position={[-3.2, 1.3, 0.4]}>
        <boxGeometry args={[5.4, 2.0, 4.0]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.22}
          roughness={0.95}
        />
      </mesh>
      <mesh position={[2.8, 1.1, -0.3]}>
        <boxGeometry args={[5.8, 1.8, 4.2]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={0.22}
          roughness={0.95}
        />
      </mesh>
    </group>
  );
}

/**
 * Sky Dome Gradasi Procedural (1 draw call, 0 KB tekstur):
 * - Siang: langit biru tropis cerah + matahari + awan putih
 * - Senja: gradasi ungu-indigo lembut -> persik/merah muda -> emas hangat di horizon + matahari terbenam
 * - Malam: langit malam berbintang + bulan purnama lembut
 */
export function CampusSkyDome({ timeOfDay, qualityTier }: CampusSkyDomeProps) {
  const palette = useMemo(() => {
    if (timeOfDay === "sunset") {
      return {
        top: new THREE.Color("#312E81"), // Indigo senja lembut
        mid: new THREE.Color("#F472B6"), // Merah muda / persik senja
        horizon: new THREE.Color("#FDE68A"), // Emas hangat cakrawala
        sunDir: new THREE.Vector3(-0.88, 0.16, -0.14).normalize(),
        sunGlow: new THREE.Color("#FDBA74"),
        glowStrength: 1.0,
        orbPos: [-195, 36, -32] as [number, number, number],
        orbRadius: 14,
        orbColor: "#FFF7ED",
        orbHalo: "#FB923C",
        cloudColor: "#FED7AA",
        cloudEmissive: "#FB923C",
      };
    }
    if (timeOfDay === "night") {
      return {
        top: new THREE.Color("#020617"),
        mid: new THREE.Color("#0B1437"),
        horizon: new THREE.Color("#1E293B"),
        sunDir: new THREE.Vector3(0.55, 0.52, -0.45).normalize(),
        sunGlow: new THREE.Color("#93C5FD"),
        glowStrength: 0.45,
        orbPos: [125, 118, -105] as [number, number, number],
        orbRadius: 10,
        orbColor: "#F8FAFC",
        orbHalo: "#93C5FD",
        cloudColor: "#1E293B",
        cloudEmissive: "#0F172A",
      };
    }
    // Day
    return {
      top: new THREE.Color("#1D4ED8"),
      mid: new THREE.Color("#60A5FA"),
      horizon: new THREE.Color("#E0F2FE"),
      sunDir: new THREE.Vector3(0.45, 0.72, 0.35).normalize(),
      sunGlow: new THREE.Color("#FEF08A"),
      glowStrength: 0.55,
      orbPos: [105, 155, 82] as [number, number, number],
      orbRadius: 11,
      orbColor: "#FEF9C3",
      orbHalo: "#FDE047",
      cloudColor: "#FFFFFF",
      cloudEmissive: "#E0F2FE",
    };
  }, [timeOfDay]);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: palette.top },
      uMidColor: { value: palette.mid },
      uHorizonColor: { value: palette.horizon },
      uSunDir: { value: palette.sunDir },
      uSunGlowColor: { value: palette.sunGlow },
      uSunGlowStrength: { value: palette.glowStrength },
    }),
    [palette]
  );

  return (
    <group>
      {/* Bola Langit Gradasi (1 draw call) */}
      <mesh>
        <sphereGeometry args={[260, 24, 16]} />
        <shaderMaterial
          key={timeOfDay}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Bola Matahari / Bulan & Halo Pendaran */}
      <group position={palette.orbPos}>
        <mesh>
          <sphereGeometry args={[palette.orbRadius, 16, 16]} />
          <meshBasicMaterial color={palette.orbColor} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[palette.orbRadius * 1.55, 16, 16]} />
          <meshBasicMaterial
            color={palette.orbHalo}
            transparent
            opacity={timeOfDay === "sunset" ? 0.34 : 0.2}
            fog={false}
          />
        </mesh>
      </group>

      {/* Awan Low-Poly Melayang (Khusus Mode Full & Siang/Senja agar HP hemat daya di Mode Ringan) */}
      {qualityTier === "full" &&
        timeOfDay !== "night" &&
        CLOUD_SPECS.map((c, idx) => (
          <DriftingCloud
            key={idx}
            spec={c}
            color={palette.cloudColor}
            emissive={palette.cloudEmissive}
          />
        ))}
    </group>
  );
}
