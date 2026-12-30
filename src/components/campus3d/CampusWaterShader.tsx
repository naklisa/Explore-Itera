"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TimeOfDay } from "@/data/campus3d";

interface EmbungWaterSurfaceProps {
  shape: "rect" | "circle";
  width?: number;
  depth?: number;
  radius?: number;
  position: [number, number, number];
  timeOfDay: TimeOfDay;
  energized?: boolean;
}

const WATER_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uSkyReflectColor;
  uniform vec3 uSunHighlightColor;
  uniform vec3 uSunDir;
  uniform float uShapeCircle;
  uniform float uEnergized;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Pola gelombang halus 2 arah untuk riak embung & pola caustics
  float waveLayer(vec2 p, float t) {
    float w1 = sin(p.x * 1.45 + t * 1.35 + cos(p.y * 1.1 - t * 0.9));
    float w2 = cos(p.y * 1.75 - t * 1.15 + sin(p.x * 1.3 + t * 0.7));
    float w3 = sin((p.x + p.y) * 2.1 + t * 1.6);
    return (w1 + w2 + w3 * 0.6) / 2.6;
  }

  void main() {
    // Jarak dari tepi kolam (0 di tepi -> 1 di tengah)
    float edgeDist;
    if (uShapeCircle > 0.5) {
      float r = length(vUv - vec2(0.5)) * 2.0;
      edgeDist = clamp(1.0 - r, 0.0, 1.0);
    } else {
      float dx = min(vUv.x, 1.0 - vUv.x) * 2.0;
      float dy = min(vUv.y, 1.0 - vUv.y) * 2.0;
      edgeDist = clamp(min(dx, dy), 0.0, 1.0);
    }

    vec2 wp = vWorldPos.xz;
    float wA = waveLayer(wp * 0.75, uTime);
    float wB = waveLayer(wp * 1.35 + vec2(12.4, -7.1), -uTime * 0.85);
    float ripple = (wA * 0.6 + wB * 0.4);

    // Normal terganggu halus oleh riak air untuk efek Fresnel & pantulan matahari
    vec3 N = normalize(vec3(
      (waveLayer(wp * 0.75 + vec2(0.15, 0.0), uTime) - wA) * 0.45,
      1.0,
      (waveLayer(wp * 0.75 + vec2(0.0, 0.15), uTime) - wA) * 0.45
    ));
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Gradasi air dangkal pirus jernih di tepi -> biru-toska cerah di tengah
    float depthFactor = smoothstep(0.06, 0.56, edgeDist);
    vec3 baseCol = mix(uShallowColor, uDeepColor, depthFactor);

    // Pola jaring cahaya caustics di zona air dangkal-menengah
    float causticNet = smoothstep(0.38, 0.86, abs(wA - wB));
    baseCol += uSunHighlightColor * causticNet * (0.28 - depthFactor * 0.12);

    // Refleksi Fresnel langit / senja / bulan
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);
    vec3 col = mix(baseCol, uSkyReflectColor, clamp(fresnel * 0.65 + 0.12, 0.0, 0.78));

    // Kilau spekular cahaya matahari / bulan di permukaan riak
    vec3 H = normalize(normalize(uSunDir) + V);
    float spec = pow(max(dot(N, H), 0.0), 38.0);
    col += uSunHighlightColor * spec * 0.9;

    // Garis buih lembut di tepian tanggul batu embung
    float foamWave = 0.045 + sin(uTime * 2.2 + wp.x * 1.4 + wp.y * 1.4) * 0.014;
    float shorelineFoam = 1.0 - smoothstep(0.0, foamWave, edgeDist);
    col = mix(col, vec3(0.95, 0.99, 1.0), shorelineFoam * 0.48);

    // Pendaran lembut jika zona embung ter-energize saat Game 2 (Energy Night)
    if (uEnergized > 0.5) {
      col += vec3(0.08, 0.42, 0.68) * (0.6 + ripple * 0.2);
    }

    gl_FragColor = vec4(col, 0.94);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Custom GLSL Water Shader v2 untuk seluruh Embung ITERA (Khusus Mode Full):
 * - Gradasi tepi dangkal pirus jernih -> tengah biru-toska cerah (sRGB + ACES tone-mapped!)
 * - Riak gelombang multi-lapisan & pola caustics real-time
 * - Refleksi Fresnel langit / senja / malam + garis buih tepian
 */
export function EmbungWaterSurface({
  shape,
  width = 10,
  depth = 10,
  radius = 4.2,
  position,
  timeOfDay,
  energized = false,
}: EmbungWaterSurfaceProps) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const palette = useMemo(() => {
    if (timeOfDay === "sunset") {
      return {
        shallow: new THREE.Color("#5EEAD4"),
        deep: new THREE.Color("#0284C7"),
        sky: new THREE.Color("#FDBA74"),
        sun: new THREE.Color("#FEF08A"),
        sunDir: new THREE.Vector3(-0.78, 0.32, -0.18).normalize(),
      };
    }
    if (timeOfDay === "night") {
      return {
        shallow: new THREE.Color("#0EA5E9"),
        deep: new THREE.Color("#0C4A6E"),
        sky: new THREE.Color("#38BDF8"),
        sun: new THREE.Color("#BAE6FD"),
        sunDir: new THREE.Vector3(0.42, 0.68, -0.4).normalize(),
      };
    }
    return {
      shallow: new THREE.Color("#67E8F9"),
      deep: new THREE.Color("#0EA5E9"),
      sky: new THREE.Color("#E0F2FE"),
      sun: new THREE.Color("#FFFBEB"),
      sunDir: new THREE.Vector3(0.55, 0.78, 0.42).normalize(),
    };
  }, [timeOfDay]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallowColor: { value: palette.shallow.clone() },
      uDeepColor: { value: palette.deep.clone() },
      uSkyReflectColor: { value: palette.sky.clone() },
      uSunHighlightColor: { value: palette.sun.clone() },
      uSunDir: { value: palette.sunDir.clone() },
      uShapeCircle: { value: shape === "circle" ? 1.0 : 0.0 },
      uEnergized: { value: energized ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shape]
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uShallowColor.value.copy(palette.shallow);
    matRef.current.uniforms.uDeepColor.value.copy(palette.deep);
    matRef.current.uniforms.uSkyReflectColor.value.copy(palette.sky);
    matRef.current.uniforms.uSunHighlightColor.value.copy(palette.sun);
    matRef.current.uniforms.uSunDir.value.copy(palette.sunDir);
    matRef.current.uniforms.uEnergized.value = energized ? 1.0 : 0.0;
  }, [palette, energized]);

  useFrame((_, rawDelta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(rawDelta, 0.05);
    }
  });

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      {shape === "circle" ? (
        <circleGeometry args={[radius, 32]} />
      ) : (
        <planeGeometry args={[width, depth, 1, 1]} />
      )}
      <shaderMaterial
        ref={matRef}
        vertexShader={WATER_VERTEX_SHADER}
        fragmentShader={WATER_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
