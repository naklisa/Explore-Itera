"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  ARCHERY_ARENA,
  BUILDING_COLLIDERS,
  GSG_STAGE_POS,
  SCIENCE_PARK_POS,
  WATER_ROCKET_POS,
  type TimeOfDay,
} from "@/data/campus3d";

interface CampusFullAtmosphereProps {
  timeOfDay: TimeOfDay;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cek ketat agar rumput 3D & bunga liar 100% bebas jalan raya, embung, plaza, & gedung */
function isSafeLawnSpot(x: number, z: number): boolean {
  if (x < -94 || x > 94 || z < -51 || z > 72) return false;

  // 1. Jl. Terusan Ryacudu + trotoar utara
  if (z <= -52.5) return false;
  // 2. Poros Boulevard Utama (X = 6, Z = -56..33)
  if (x >= 2.0 && x <= 10.0 && z >= -56 && z <= 33.5) return false;
  // 3. Bundaran Tengah ITERA (6, -6)
  if (Math.hypot(x - 6.0, z + 6.0) < 7.8) return false;
  // 4. Koridor Depan Timur (X = 6..80, Z = -34) + Akses Masjid At-Tanwir & Koridor Tengah Asrama TB
  if (x >= 5.5 && x <= 81.0 && z >= -37.2 && z <= -30.8) return false;
  if (x >= 60.8 && x <= 67.2 && z >= -41.2 && z <= -33.5) return false;
  if (x >= 61.8 && x <= 68.2 && z >= -34.5 && z <= -5.2) return false;
  // 5. Koridor Tengah Barat (X = -47..6, Z = -6)
  if (x >= -47.5 && x <= 6.5 && z >= -9.3 && z <= -2.7) return false;
  // 6. Koridor Vertikal Barat (X = -44, Z = -9..33)
  if (x >= -47.3 && x <= -40.7 && z >= -9.3 && z <= 33.3) return false;
  // 7. Koridor Vertikal Timur (X = 44, Z = -35..33)
  if (x >= 40.7 && x <= 47.3 && z >= -35.3 && z <= 33.3) return false;
  // 8. Koridor Selatan (X = -47..47, Z = 30)
  if (x >= -47.3 && x <= 47.3 && z >= 26.7 && z <= 33.3) return false;

  // 9. Seluruh Embung (dengan margin tanggul)
  if (Math.abs(x + 34.0) < 13.0 && Math.abs(z + 44.0) < 4.2) return false; // Embung A
  if (Math.hypot(x + 19.5, z - 3.0) < 6.2) return false; // Embung C
  if (Math.abs(x + 78.0) < 7.0 && Math.abs(z + 24.0) < 8.5) return false; // Embung B
  if (Math.abs(x - 84.0) < 6.2 && Math.abs(z - 9.0) < 6.8) return false; // Embung Timur
  if (Math.abs(x - 8.0) < 15.2 && Math.abs(z - 49.0) < 7.2) return false; // Embung E

  // 10. Seluruh Gedung + Plaza Pelataran (margin 2.0 unit)
  for (let i = 0; i < BUILDING_COLLIDERS.length; i++) {
    const c = BUILDING_COLLIDERS[i];
    if (
      Math.abs(x - c.cx) < c.halfW + 2.0 &&
      Math.abs(z - c.cz) < c.halfD + 2.0
    ) {
      return false;
    }
  }

  // 11. Zona khusus & atraksi Mode Full
  if (Math.hypot(x - 54.0, z - 52.0) < 11.8) return false; // Bukit OAIL
  if (Math.hypot(x + 48.0, z - 52.0) < 7.8) return false; // Gazebo Kebun Raya
  if (x >= -41.5 && x <= -31.5 && z >= 51.0 && z <= 61.0) return false; // Labirin KR
  if (Math.abs(x - 17.2) < 5.0 && Math.abs(z - 2.5) < 3.4) return false; // Parkiran 1
  if (Math.abs(x + 35.0) < 3.4 && Math.abs(z + 16.0) < 5.0) return false; // Parkiran 2
  if (Math.abs(x + 5.5) < 4.2 && Math.abs(z + 35.8) < 2.4) return false; // Lap Upacara
  if (Math.abs(x - 77.0) < 5.0 && Math.abs(z + 3.0) < 3.6) return false; // Lap Asrama
  if (Math.abs(x + 32.0) < 7.2 && Math.abs(z - 16.0) < 5.4) return false; // PLTS
  if (
    x >= ARCHERY_ARENA.standPos[0] - 6.8 &&
    x <= ARCHERY_ARENA.standPos[0] + 6.8 &&
    z >= ARCHERY_ARENA.standPos[2] - 2.4 &&
    z <= ARCHERY_ARENA.targetZ + 2.0
  ) {
    return false;
  }
  if (
    Math.abs(x - GSG_STAGE_POS[0]) < 4.5 &&
    Math.abs(z - GSG_STAGE_POS[2]) < 5.0
  ) {
    return false;
  }
  if (Math.hypot(x - WATER_ROCKET_POS[0], z - WATER_ROCKET_POS[2]) < 3.6) {
    return false;
  }
  if (Math.hypot(x - SCIENCE_PARK_POS[0], z - SCIENCE_PARK_POS[2]) < 5.2) {
    return false;
  }
  // Monumen tulisan 3D "ITERA", Taman Asrama TB, & Gerbang Kebun Raya
  if (x >= -8.6 && x <= 1.2 && z >= -52.2 && z <= -47.8) return false;
  if (Math.abs(x - 58.8) < 4.0 && Math.abs(z + 20.0) < 2.8) return false;
  if (Math.abs(x + 48.0) < 3.6 && Math.abs(z - 42.6) < 2.2) return false;

  return true;
}

const GRASS_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying float vHeight;
  varying float vTint;

  void main() {
    vHeight = clamp(position.y / 0.58, 0.0, 1.0);
    vec4 worldBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vTint = fract(sin(dot(worldBase.xz, vec2(12.9898, 78.233))) * 43758.5453);

    vec3 localPos = position;
    float gust = sin(uTime * 1.9 + worldBase.x * 0.17 + worldBase.z * 0.13) * 0.16;
    float flutter = cos(uTime * 3.1 + worldBase.z * 0.35 - worldBase.x * 0.22) * 0.06;
    float sway = (gust + flutter) * vHeight * vHeight;
    localPos.x += sway;
    localPos.z += sway * 0.55;

    vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(localPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GRASS_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uTipColor;
  uniform vec3 uAltTipColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;

  varying float vHeight;
  varying float vTint;

  void main() {
    vec3 tip = mix(uTipColor, uAltTipColor, vTint);
    vec3 col = mix(uBaseColor, tip, smoothstep(0.05, 0.95, vHeight));

    float depth = gl_FragCoord.z / gl_FragCoord.w;
    float fogFactor = smoothstep(uFogNear, uFogFar, depth);
    col = mix(col, uFogColor, fogFactor * 0.85);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SUNSET_GLOW_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUNSET_GLOW_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vDir;

  void main() {
    vec3 dir = normalize(vDir);
    vec3 sunDir = normalize(uSunDir);

    // Basis ortonormal lokal di sekitar arah matahari cakrawala barat
    vec3 worldUp = vec3(0.0, 1.0, 0.0);
    vec3 sunRight = normalize(cross(worldUp, sunDir));
    vec3 sunUp = cross(sunDir, sunRight);

    float px = dot(dir, sunRight);
    float py = dot(dir, sunUp);
    float sunDot = dot(dir, sunDir);
    float angle = atan(py, px);

    // Masker memudar mulus ke 0 di semua tepi (nol pinggiran keras / lingkaran tabung!)
    float radialMask = smoothstep(0.32, 0.992, sunDot);
    float horizonMask = smoothstep(-0.04, 0.11, dir.y);
    float zenithFade = 1.0 - smoothstep(0.24, 0.64, dir.y);
    float upperFan = smoothstep(-0.22, 0.34, sin(angle));

    // Berkas sinar senja crepuscular lembut berdenyut pelan
    float rayA = pow(0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.14), 2.5);
    float rayB = pow(0.5 + 0.5 * sin(angle * 13.0 - uTime * 0.09 + 1.3), 3.0);
    float rayPattern = rayA * 0.62 + rayB * 0.38;

    float coreHalo = pow(max(sunDot, 0.0), 11.0) * 0.24;
    float mistBand = exp(-abs(dir.y - 0.05) * 14.0) * pow(max(sunDot, 0.0), 2.6) * 0.18;
    float crepuscular = rayPattern * radialMask * (1.0 - smoothstep(0.955, 1.0, sunDot)) * upperFan * 0.15;

    float intensity = (coreHalo + mistBand + crepuscular) * horizonMask * zenithFade;
    vec3 col = mix(vec3(0.992, 0.729, 0.455), vec3(1.0, 0.953, 0.776), smoothstep(0.65, 0.99, sunDot));

    gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.42));
  }
`;

/**
 * Atmosfer Sinematik & Dunia Hidup Eksklusif Mode Full:
 * 1. Procedural PMREM Sky Environment Reflection (refleksi langit nyata di kaca, kubah & kendaraan)
 * 2. ACESFilmic Tone Mapping terkalibrasi Siang / Senja / Malam
 * 3. 1.350 Rumpun Rumput 3D Bergoyang Angin + 220 Bunga Liar Tropis (hanya 2 draw call InstancedMesh!)
 * 4. 72 Partikel Kelopak Tabebuya (Siang/Senja) <-> Kunang-Kunang Bercahaya (Malam)
 * 5. Pendaran Cahaya & Berkas Sinar Senja GLSL Halus (tanpa tepi keras)
 */
export function CampusFullAtmosphere({
  timeOfDay,
}: CampusFullAtmosphereProps) {
  const { gl, scene } = useThree();
  const grassMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const flowerMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const particleMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const grassMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const sunsetGlowMatRef = useRef<THREE.ShaderMaterial | null>(null);

  // 1. Kalibrasi ACESFilmic Tone Mapping + Procedural Sky PMREM Environment Reflection
  useEffect(() => {
    const prevToneMapping = gl.toneMapping;
    const prevExposure = gl.toneMappingExposure;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure =
      timeOfDay === "sunset" ? 1.06 : timeOfDay === "night" ? 1.1 : 1.02;

    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    const skyColors =
      timeOfDay === "sunset"
        ? {
            top: "#2D235A",
            mid: "#F97316",
            horizon: "#FDE68A",
            ground: "#57321A",
            sun: "#FFFBEB",
          }
        : timeOfDay === "night"
          ? {
              top: "#030712",
              mid: "#0F1E3D",
              horizon: "#1E3A6D",
              ground: "#091220",
              sun: "#93C5FD",
            }
          : {
              top: "#2563EB",
              mid: "#7DD3FC",
              horizon: "#F0F9FF",
              ground: "#4D7C47",
              sun: "#FFFBEB",
            };

    const envGeo = new THREE.SphereGeometry(20, 20, 14);
    const envMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color(skyColors.top) },
        uMid: { value: new THREE.Color(skyColors.mid) },
        uHorizon: { value: new THREE.Color(skyColors.horizon) },
        uGround: { value: new THREE.Color(skyColors.ground) },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          vec3 col = y >= 0.0
            ? mix(mix(uHorizon, uMid, smoothstep(0.0, 0.35, y)), uTop, smoothstep(0.3, 0.9, y))
            : mix(uHorizon, uGround, smoothstep(0.0, -0.35, y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const envDome = new THREE.Mesh(envGeo, envMat);
    envScene.add(envDome);

    // Pendaran cakram matahari/bulan kecil dalam peta refleksi
    const sunOrbGeo = new THREE.SphereGeometry(2.4, 10, 10);
    const sunOrbMat = new THREE.MeshBasicMaterial({ color: skyColors.sun });
    const sunOrb = new THREE.Mesh(sunOrbGeo, sunOrbMat);
    sunOrb.position.set(
      timeOfDay === "sunset" ? -14 : 9,
      timeOfDay === "sunset" ? 4.5 : 13,
      timeOfDay === "night" ? -8 : 8
    );
    envScene.add(sunOrb);

    const rt = pmrem.fromScene(envScene, 0.04);
    scene.environment = rt.texture;

    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      envGeo.dispose();
      envMat.dispose();
      sunOrbGeo.dispose();
      sunOrbMat.dispose();
      gl.toneMapping = prevToneMapping;
      gl.toneMappingExposure = prevExposure;
    };
  }, [gl, scene, timeOfDay]);

  // 2. Geometri rumpun rumput 3D silang (6 segitiga per rumpun -> super ringan!)
  const grassGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions: number[] = [];
    const blades = [
      { ang: 0, lean: 0.08, h: 0.54, w: 0.14 },
      { ang: (Math.PI * 2) / 3, lean: 0.1, h: 0.46, w: 0.13 },
      { ang: (Math.PI * 4) / 3, lean: 0.09, h: 0.5, w: 0.13 },
    ];

    for (const b of blades) {
      const ca = Math.cos(b.ang);
      const sa = Math.sin(b.ang);
      const lx = -sa * b.w;
      const lz = ca * b.w;
      const tipX = ca * b.lean;
      const tipZ = sa * b.lean;

      positions.push(
        -lx, 0, -lz,
        lx, 0, lz,
        tipX, b.h, tipZ
      );
    }

    geom.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Generate posisi deterministik 1.350 rumpun rumput & 220 bunga liar (100% bebas jalan/gedung/air)
  const { grassInstances, flowerInstances, particleSpecs } = useMemo(() => {
    const rand = mulberry32(202705);
    const grass: { x: number; z: number; scale: number; rotY: number }[] = [];
    const flowers: {
      x: number;
      z: number;
      scale: number;
      color: THREE.Color;
    }[] = [];

    const flowerPalette = [
      new THREE.Color("#FACC15"), // Tabebuya kuning
      new THREE.Color("#F472B6"), // Pink tropis
      new THREE.Color("#FFFFFF"), // Putih melati
      new THREE.Color("#FB923C"), // Jingga marigold
      new THREE.Color("#A78BFA"), // Ungu lavender
    ];

    let attempts = 0;
    while (grass.length < 1350 && attempts < 14000) {
      attempts++;
      // 45% fokus di zona estetik (Kebun Raya, sekitar Embung, & sisi Boulevard), 55% menyebar merata
      let x = 0;
      let z = 0;
      const bucket = rand();
      if (bucket < 0.25) {
        // Kebun Raya
        x = -76 + rand() * 52;
        z = 35 + rand() * 34;
      } else if (bucket < 0.42) {
        // Sekitar Embung E & Selatan
        x = -20 + rand() * 62;
        z = 34 + rand() * 32;
      } else {
        x = -92 + rand() * 184;
        z = -50 + rand() * 120;
      }

      if (!isSafeLawnSpot(x, z)) continue;

      grass.push({
        x,
        z,
        scale: 0.72 + rand() * 0.72,
        rotY: rand() * Math.PI * 2,
      });

      if (flowers.length < 220 && rand() < 0.24) {
        flowers.push({
          x: x + (rand() - 0.5) * 0.65,
          z: z + (rand() - 0.5) * 0.65,
          scale: 0.8 + rand() * 0.65,
          color: flowerPalette[Math.floor(rand() * flowerPalette.length)],
        });
      }
    }

    // 72 partikel kelopak bunga / kunang-kunang di Kebun Raya, Embung & Boulevard
    const particles = Array.from({ length: 72 }, (_, idx) => {
      const zonePick = idx % 3;
      const cx =
        zonePick === 0 ? -48 + (rand() - 0.5) * 44 : zonePick === 1 ? 8 + (rand() - 0.5) * 38 : (rand() - 0.5) * 76;
      const cz =
        zonePick === 0 ? 50 + (rand() - 0.5) * 28 : zonePick === 1 ? 46 + (rand() - 0.5) * 22 : -18 + (rand() - 0.5) * 56;
      return {
        cx,
        cz,
        baseY: 0.9 + rand() * 4.8,
        ampX: 1.2 + rand() * 2.4,
        ampY: 0.4 + rand() * 0.9,
        speed: 0.45 + rand() * 0.7,
        phase: rand() * Math.PI * 2,
        scale: 0.08 + rand() * 0.07,
      };
    });

    return {
      grassInstances: grass,
      flowerInstances: flowers,
      particleSpecs: particles,
    };
  }, []);

  // Isi matriks InstancedMesh rumput & bunga sekali saja saat mount
  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (grassMeshRef.current) {
      grassInstances.forEach((g, idx) => {
        dummy.position.set(g.x, 0.01, g.z);
        dummy.rotation.set(0, g.rotY, 0);
        dummy.scale.set(g.scale, g.scale, g.scale);
        dummy.updateMatrix();
        grassMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      grassMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (flowerMeshRef.current) {
      flowerInstances.forEach((fl, idx) => {
        dummy.position.set(fl.x, 0.34 * fl.scale, fl.z);
        dummy.rotation.set(0, idx * 0.9, 0);
        dummy.scale.set(fl.scale, fl.scale * 0.7, fl.scale);
        dummy.updateMatrix();
        flowerMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        flowerMeshRef.current!.setColorAt(idx, fl.color);
      });
      flowerMeshRef.current.instanceMatrix.needsUpdate = true;
      if (flowerMeshRef.current.instanceColor) {
        flowerMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [grassInstances, flowerInstances]);

  // Warna shader rumput sesuai waktu
  const grassPalette = useMemo(() => {
    if (timeOfDay === "night") {
      return {
        base: new THREE.Color("#0D261D"),
        tip: new THREE.Color("#1E4B3A"),
        alt: new THREE.Color("#295E46"),
        fog: new THREE.Color("#090F1E"),
      };
    }
    if (timeOfDay === "sunset") {
      return {
        base: new THREE.Color("#32572C"),
        tip: new THREE.Color("#88A84B"),
        alt: new THREE.Color("#B8A44E"),
        fog: new THREE.Color("#FED7AA"),
      };
    }
    return {
      base: new THREE.Color("#366130"),
      tip: new THREE.Color("#7BB452"),
      alt: new THREE.Color("#96C961"),
      fog: new THREE.Color("#DBEAFE"),
    };
  }, [timeOfDay]);

  const grassUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: grassPalette.base.clone() },
      uTipColor: { value: grassPalette.tip.clone() },
      uAltTipColor: { value: grassPalette.alt.clone() },
      uFogColor: { value: grassPalette.fog.clone() },
      uFogNear: { value: 175 },
      uFogFar: { value: 420 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!grassMatRef.current) return;
    grassMatRef.current.uniforms.uBaseColor.value.copy(grassPalette.base);
    grassMatRef.current.uniforms.uTipColor.value.copy(grassPalette.tip);
    grassMatRef.current.uniforms.uAltTipColor.value.copy(grassPalette.alt);
    grassMatRef.current.uniforms.uFogColor.value.copy(grassPalette.fog);
  }, [grassPalette]);

  const sunsetGlowUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.88, 0.16, -0.14).normalize() },
    }),
    []
  );

  const particleDummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (grassMatRef.current) {
      grassMatRef.current.uniforms.uTime.value += dt;
    }
    if (sunsetGlowMatRef.current) {
      sunsetGlowMatRef.current.uniforms.uTime.value += dt;
    }

    if (particleMeshRef.current) {
      const isNight = timeOfDay === "night";
      particleSpecs.forEach((p, idx) => {
        const x = p.cx + Math.sin(t * p.speed + p.phase) * p.ampX;
        const z = p.cz + Math.cos(t * p.speed * 0.8 + p.phase) * p.ampX;
        const y = isNight
          ? p.baseY + Math.sin(t * 2.1 + p.phase) * p.ampY
          : ((p.baseY + 5.5 - t * 0.35 + idx * 0.3) % 5.8) + 0.5;
        const pulse = isNight
          ? p.scale * (0.7 + Math.abs(Math.sin(t * 3.6 + p.phase)) * 0.85)
          : p.scale;

        particleDummy.position.set(x, y, z);
        particleDummy.rotation.set(t * 1.4 + p.phase, t * 0.9, 0);
        particleDummy.scale.set(
          pulse,
          isNight ? pulse : pulse * 0.45,
          pulse
        );
        particleDummy.updateMatrix();
        particleMeshRef.current!.setMatrixAt(idx, particleDummy.matrix);
      });
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const particleColor =
    timeOfDay === "night"
      ? "#BEF264"
      : timeOfDay === "sunset"
        ? "#FDE68A"
        : "#FBCFE8";

  return (
    <group>
      {/* 1.350 Rumpun Rumput 3D Bergoyang Kena Angin (1 draw call!) */}
      <instancedMesh
        ref={grassMeshRef}
        args={[grassGeometry, undefined, grassInstances.length]}
        frustumCulled={false}
      >
        <shaderMaterial
          ref={grassMatRef}
          vertexShader={GRASS_VERTEX_SHADER}
          fragmentShader={GRASS_FRAGMENT_SHADER}
          uniforms={grassUniforms}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      {/* 220 Bunga Liar Tropis (1 draw call!) */}
      <instancedMesh
        ref={flowerMeshRef}
        args={[undefined, undefined, flowerInstances.length]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          roughness={0.75}
          emissive={timeOfDay === "night" ? "#1E293B" : "#000000"}
          emissiveIntensity={timeOfDay === "night" ? 0.12 : 0}
        />
      </instancedMesh>

      {/* 72 Kelopak Bunga Melayang (Siang/Senja) <-> Kunang-Kunang (Malam) */}
      <instancedMesh
        ref={particleMeshRef}
        args={[undefined, undefined, particleSpecs.length]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color={particleColor}
          transparent
          opacity={timeOfDay === "night" ? 0.92 : 0.72}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Pendaran Cahaya & Berkas Sinar Senja GLSL Halus dari Matahari Barat (Tanpa Tabung/Tepi Keras!) */}
      {timeOfDay === "sunset" && (
        <mesh renderOrder={-1}>
          <sphereGeometry args={[246, 32, 20]} />
          <shaderMaterial
            ref={sunsetGlowMatRef}
            vertexShader={SUNSET_GLOW_VERTEX_SHADER}
            fragmentShader={SUNSET_GLOW_FRAGMENT_SHADER}
            uniforms={sunsetGlowUniforms}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}
