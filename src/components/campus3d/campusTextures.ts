import * as THREE from "three";

export interface CampusPbrTextureSet {
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  pavingMap: THREE.CanvasTexture;
  pavingBump: THREE.CanvasTexture;
  facadeColorMap: THREE.CanvasTexture;
  facadeBumpMap: THREE.CanvasTexture;
  facadeRoughnessMap: THREE.CanvasTexture;
  facadeNightEmissiveMap: THREE.CanvasTexture;
  roofMap: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  groundLightPoolMap: THREE.CanvasTexture;
  headlightBeamMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
}

let cachedTextureSet: CampusPbrTextureSet | null = null;
const signTextureCache = new Map<string, THREE.CanvasTexture>();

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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  {
    srgb = true,
    repeatX = 1,
    repeatY = 1,
    clamp = false,
  }: { srgb?: boolean; repeatX?: number; repeatY?: number; clamp?: boolean } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildGrassTextures(): {
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rand = mulberry32(104729);

  // Dasar rumput tropis Lampung yang lembut & natural (tidak neon plastik)
  ctxCol.fillStyle = "#5B8C4F";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#808080";
  ctxBmp.fillRect(0, 0, size, size);

  // Bercak kontur alami rumput
  const tones = ["#4E7D44", "#669857", "#72A35E", "#527F48", "#7DA864"];
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 34;
    ctxCol.fillStyle = tones[Math.floor(rand() * tones.length)];
    ctxCol.globalAlpha = 0.14 + rand() * 0.14;
    ctxCol.beginPath();
    ctxCol.arc(x, y, r, 0, Math.PI * 2);
    ctxCol.fill();
  }

  // Helai-helai rumput halus untuk tekstur mikro + bump
  ctxCol.globalAlpha = 0.45;
  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 7;
    const tilt = (rand() - 0.5) * 4;
    const bright = rand() > 0.5;
    ctxCol.strokeStyle = bright ? "#8AB96B" : "#3E6B37";
    ctxCol.lineWidth = 1.1;
    ctxCol.beginPath();
    ctxCol.moveTo(x, y);
    ctxCol.lineTo(x + tilt, y - len);
    ctxCol.stroke();

    ctxBmp.strokeStyle = bright ? "#B4B4B4" : "#565656";
    ctxBmp.lineWidth = 1.2;
    ctxBmp.beginPath();
    ctxBmp.moveTo(x, y);
    ctxBmp.lineTo(x + tilt, y - len);
    ctxBmp.stroke();
  }
  ctxCol.globalAlpha = 1;

  return {
    grassMap: finalizeTexture(cCol, { srgb: true, repeatX: 18, repeatY: 14 }),
    grassBump: finalizeTexture(cBmp, { srgb: false, repeatX: 18, repeatY: 14 }),
  };
}

function buildAsphaltTextures(): {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rand = mulberry32(223344);

  ctxCol.fillStyle = "#3A4352";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#808080";
  ctxBmp.fillRect(0, 0, size, size);

  // Butiran agregat aspal realistis
  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = 44 + Math.floor(rand() * 44);
    ctxCol.fillStyle = `rgb(${shade},${shade + 5},${shade + 12})`;
    ctxCol.fillRect(x, y, 1.5, 1.5);

    const b = 90 + Math.floor(rand() * 80);
    ctxBmp.fillStyle = `rgb(${b},${b},${b})`;
    ctxBmp.fillRect(x, y, 1.6, 1.6);
  }

  // Jejak ban tipis memanjang
  ctxCol.fillStyle = "rgba(15, 23, 42, 0.14)";
  ctxCol.fillRect(58, 0, 24, size);
  ctxCol.fillRect(174, 0, 24, size);

  return {
    asphaltMap: finalizeTexture(cCol, { srgb: true, repeatX: 12, repeatY: 12 }),
    asphaltBump: finalizeTexture(cBmp, { srgb: false, repeatX: 12, repeatY: 12 }),
  };
}

function buildPavingTextures(): {
  pavingMap: THREE.CanvasTexture;
  pavingBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rand = mulberry32(334455);

  ctxCol.fillStyle = "#CBD5DF";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#505050";
  ctxBmp.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cellW + offset;
      const y = r * cellH;
      const jitter = Math.floor((rand() - 0.5) * 18);
      const base = 205 + jitter;
      ctxCol.fillStyle = `rgb(${base},${base - 2},${base - 7})`;
      ctxCol.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      ctxBmp.fillStyle = "#D2D2D2";
      ctxBmp.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
    }
  }

  // Butiran batu alam halus
  ctxCol.fillStyle = "rgba(15, 23, 42, 0.06)";
  for (let i = 0; i < 1400; i++) {
    ctxCol.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }

  return {
    pavingMap: finalizeTexture(cCol, { srgb: true, repeatX: 3, repeatY: 3 }),
    pavingBump: finalizeTexture(cBmp, { srgb: false, repeatX: 3, repeatY: 3 }),
  };
}

function buildFacadeTextures(): {
  facadeColorMap: THREE.CanvasTexture;
  facadeBumpMap: THREE.CanvasTexture;
  facadeRoughnessMap: THREE.CanvasTexture;
  facadeNightEmissiveMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);
  const [cEms, ctxEms] = makeCanvas(size, size);
  const rand = mulberry32(778899);

  // Dinding beton plester putih-hangat matte (tint warna gedung di-multiply oleh material color!)
  ctxCol.fillStyle = "#F4F6F9";
  ctxCol.fillRect(0, 0, size, size);
  // Beton = bump tinggi (#DCDCDC) & roughness tinggi (#E0E0E0 = matte)
  ctxBmp.fillStyle = "#DCDCDC";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "#DFDFDF";
  ctxRgh.fillRect(0, 0, size, size);
  // Emissive default gelap
  ctxEms.fillStyle = "#000000";
  ctxEms.fillRect(0, 0, size, size);

  // Tekstur plester beton halus
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 228 + Math.floor(rand() * 24);
    ctxCol.fillStyle = `rgba(${v},${v},${v + 2},0.35)`;
    ctxCol.fillRect(x, y, 2, 2);
  }

  // Grid Arsitektur: 4 lantai x 6 ruang per fasad
  const floors = 4;
  const bays = 6;
  const floorH = size / floors;
  const bayW = size / bays;

  for (let f = 0; f < floors; f++) {
    const fy = f * floorH;

    // Balok lis lantai (spandrel beton timbul)
    ctxCol.fillStyle = "#DCE3EC";
    ctxCol.fillRect(0, fy, size, 12);
    ctxCol.fillStyle = "#C4CEDB";
    ctxCol.fillRect(0, fy + 12, size, 4);

    ctxBmp.fillStyle = "#FFFFFF";
    ctxBmp.fillRect(0, fy, size, 14);

    for (let b = 0; b < bays; b++) {
      const bx = b * bayW;
      const padX = 11;
      const winX = bx + padX;
      const winY = fy + 24;
      const winW = bayW - padX * 2;
      const winH = floorH - 38;

      // Kusen jendela aluminium gelap
      ctxCol.fillStyle = "#334155";
      ctxCol.fillRect(winX - 3, winY - 3, winW + 6, winH + 6);

      // Kaca jendela reflektif dengan gradasi langit halus
      const glassGrad = ctxCol.createLinearGradient(winX, winY, winX, winY + winH);
      glassGrad.addColorStop(0, "#4B6B8A");
      glassGrad.addColorStop(0.5, "#334E68");
      glassGrad.addColorStop(1, "#243B53");
      ctxCol.fillStyle = glassGrad;
      ctxCol.fillRect(winX, winY, winW, winH);

      // Kilau diagonal halus pada kaca
      ctxCol.fillStyle = "rgba(224, 242, 254, 0.22)";
      ctxCol.beginPath();
      ctxCol.moveTo(winX + 4, winY);
      ctxCol.lineTo(winX + winW * 0.45, winY);
      ctxCol.lineTo(winX + 4, winY + winH * 0.65);
      ctxCol.closePath();
      ctxCol.fill();

      // Mullion pemisah kaca tengah
      ctxCol.fillStyle = "#475569";
      ctxCol.fillRect(winX + winW / 2 - 1.5, winY, 3, winH);
      ctxCol.fillRect(winX, winY + winH * 0.62, winW, 2.5);

      // Jendela menjorok ke dalam (bump gelap) & mengkilap memantul langit (roughness rendah!)
      ctxBmp.fillStyle = "#484848";
      ctxBmp.fillRect(winX, winY, winW, winH);
      ctxRgh.fillStyle = "#222222";
      ctxRgh.fillRect(winX, winY, winW, winH);

      // Lampu ruang malam menyala acak (~58% ruang nyala hangat bervariasi, bukan strip rata!)
      const litChance = rand();
      if (litChance < 0.58) {
        const warmPalette = ["#FFE8A3", "#FDE68A", "#FCD34D", "#FFF3C4", "#FBBF24"];
        const glowColor = warmPalette[Math.floor(rand() * warmPalette.length)];
        const emsGrad = ctxEms.createLinearGradient(winX, winY, winX, winY + winH);
        emsGrad.addColorStop(0, glowColor);
        emsGrad.addColorStop(1, "#D97706");
        ctxEms.fillStyle = emsGrad;
        ctxEms.fillRect(winX + 2, winY + 2, winW - 4, winH - 4);
        // Garis kusen gelap di atas cahaya malam agar jendela tetap berdetail
        ctxEms.fillStyle = "#1E1B18";
        ctxEms.fillRect(winX + winW / 2 - 1.5, winY, 3, winH);
        ctxEms.fillRect(winX, winY + winH * 0.62, winW, 2.5);
      }

      // Garis sirip beton vertikal antar ruang
      ctxCol.fillStyle = "#D5DDE7";
      ctxCol.fillRect(bx, fy + 16, 4, floorH - 16);
      ctxBmp.fillStyle = "#F5F5F5";
      ctxBmp.fillRect(bx, fy + 16, 4, floorH - 16);
    }
  }

  return {
    facadeColorMap: finalizeTexture(cCol, { srgb: true, repeatX: 1, repeatY: 1 }),
    facadeBumpMap: finalizeTexture(cBmp, { srgb: false, repeatX: 1, repeatY: 1 }),
    facadeRoughnessMap: finalizeTexture(cRgh, { srgb: false, repeatX: 1, repeatY: 1 }),
    facadeNightEmissiveMap: finalizeTexture(cEms, { srgb: true, repeatX: 1, repeatY: 1 }),
  };
}

function buildRoofTextures(): {
  roofMap: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);

  ctxCol.fillStyle = "#D8DFE8";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#888888";
  ctxBmp.fillRect(0, 0, size, size);

  // Alur standing-seam atap arsitektural
  for (let x = 0; x < size; x += 16) {
    ctxCol.fillStyle = "#B8C4D4";
    ctxCol.fillRect(x, 0, 3, size);
    ctxCol.fillStyle = "#EEF2F7";
    ctxCol.fillRect(x + 3, 0, 2, size);

    ctxBmp.fillStyle = "#E8E8E8";
    ctxBmp.fillRect(x, 0, 3, size);
    ctxBmp.fillStyle = "#505050";
    ctxBmp.fillRect(x + 3, 0, 2, size);
  }

  return {
    roofMap: finalizeTexture(cCol, { srgb: true, repeatX: 3, repeatY: 3 }),
    roofBump: finalizeTexture(cBmp, { srgb: false, repeatX: 3, repeatY: 3 }),
  };
}

function buildStoneTextures(): {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rand = mulberry32(556677);

  ctxCol.fillStyle = "#8B95A1";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#4A4A4A";
  ctxBmp.fillRect(0, 0, size, size);

  const rows = 6;
  const cols = 4;
  const w = size / cols;
  const h = size / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 148 + Math.floor((rand() - 0.5) * 32);
      ctxCol.fillStyle = `rgb(${shade},${shade - 3},${shade - 8})`;
      ctxCol.fillRect(c * w + off + 2, r * h + 2, w - 4, h - 4);
      ctxBmp.fillStyle = "#CFCFCF";
      ctxBmp.fillRect(c * w + off + 2, r * h + 2, w - 4, h - 4);
    }
  }

  return {
    stoneMap: finalizeTexture(cCol, { srgb: true, repeatX: 4, repeatY: 2 }),
    stoneBump: finalizeTexture(cBmp, { srgb: false, repeatX: 4, repeatY: 2 }),
  };
}

function buildWoodTextures(): {
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rand = mulberry32(889900);

  ctxCol.fillStyle = "#A46B39";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "#808080";
  ctxBmp.fillRect(0, 0, size, size);

  const planks = 8;
  const ph = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    const tone = Math.floor((rand() - 0.5) * 24);
    ctxCol.fillStyle = `rgb(${164 + tone},${108 + Math.floor(tone * 0.7)},${58 + Math.floor(tone * 0.4)})`;
    ctxCol.fillRect(0, y + 1.5, size, ph - 3);
    ctxCol.fillStyle = "#5C3A1E";
    ctxCol.fillRect(0, y, size, 1.5);

    ctxBmp.fillStyle = "#BFBFBF";
    ctxBmp.fillRect(0, y + 1.5, size, ph - 3);
    ctxBmp.fillStyle = "#3A3A3A";
    ctxBmp.fillRect(0, y, size, 1.5);
  }

  return {
    woodMap: finalizeTexture(cCol, { srgb: true, repeatX: 2, repeatY: 2 }),
    woodBump: finalizeTexture(cBmp, { srgb: false, repeatX: 2, repeatY: 2 }),
  };
}

function buildGlowAndShadowTextures(): {
  groundLightPoolMap: THREE.CanvasTexture;
  headlightBeamMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
} {
  // 1. Kolam cahaya lampu jalan hangat di aspal malam
  const [cPool, ctxPool] = makeCanvas(128, 128);
  const gPool = ctxPool.createRadialGradient(64, 64, 4, 64, 64, 62);
  gPool.addColorStop(0, "rgba(254, 240, 138, 0.85)");
  gPool.addColorStop(0.45, "rgba(245, 158, 11, 0.34)");
  gPool.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctxPool.fillStyle = gPool;
  ctxPool.fillRect(0, 0, 128, 128);

  // 2. Sorot lampu depan mobil/bus berbentuk kipas lembut ke depan
  const [cBeam, ctxBeam] = makeCanvas(128, 128);
  const gBeam = ctxBeam.createLinearGradient(64, 122, 64, 6);
  gBeam.addColorStop(0, "rgba(254, 249, 195, 0.72)");
  gBeam.addColorStop(0.55, "rgba(253, 224, 71, 0.25)");
  gBeam.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctxBeam.fillStyle = gBeam;
  ctxBeam.beginPath();
  ctxBeam.moveTo(46, 126);
  ctxBeam.lineTo(82, 126);
  ctxBeam.lineTo(124, 8);
  ctxBeam.lineTo(4, 8);
  ctxBeam.closePath();
  ctxBeam.fill();

  // 3. Soft contact shadow di sekeliling pondasi gedung
  const [cShad, ctxShad] = makeCanvas(128, 128);
  const gShad = ctxShad.createRadialGradient(64, 64, 24, 64, 64, 62);
  gShad.addColorStop(0, "rgba(15, 23, 42, 0.42)");
  gShad.addColorStop(0.7, "rgba(15, 23, 42, 0.18)");
  gShad.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctxShad.fillStyle = gShad;
  ctxShad.fillRect(0, 0, 128, 128);

  return {
    groundLightPoolMap: finalizeTexture(cPool, { srgb: true, clamp: true }),
    headlightBeamMap: finalizeTexture(cBeam, { srgb: true, clamp: true }),
    contactShadowMap: finalizeTexture(cShad, { srgb: true, clamp: true }),
  };
}

/** Mengembalikan paket tekstur PBR prosedural (di-generate 1x & di-cache di memori, KHUSUS Mode Full) */
export function getCampusPbrTextures(): CampusPbrTextureSet | null {
  if (typeof document === "undefined") return null;
  if (cachedTextureSet) return cachedTextureSet;

  const grass = buildGrassTextures();
  const asphalt = buildAsphaltTextures();
  const paving = buildPavingTextures();
  const facade = buildFacadeTextures();
  const roof = buildRoofTextures();
  const stone = buildStoneTextures();
  const wood = buildWoodTextures();
  const glows = buildGlowAndShadowTextures();

  cachedTextureSet = {
    ...grass,
    ...asphalt,
    ...paving,
    ...facade,
    ...roof,
    ...stone,
    ...wood,
    ...glows,
  };

  return cachedTextureSet;
}

/** Membuat tekstur papan nama arsitektural 3D navy-emas tajam untuk landmark utama ITERA */
export function getBuildingSignTexture(
  title: string,
  subtitle = "INSTITUT TEKNOLOGI SUMATERA",
  accent = "#F59E0B"
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `${title}|${subtitle}|${accent}`;
  const existing = signTextureCache.get(key);
  if (existing) return existing;

  const [canvas, ctx] = makeCanvas(512, 128);

  // Latar navy premium
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 512, 128);

  // Bingkai emas elegan
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);

  // Garis aksen kiri
  ctx.fillStyle = accent;
  ctx.fillRect(22, 24, 8, 80);

  // Judul utama gedung
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 36px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(title, 44, 52, 444);

  // Subjudul emas
  ctx.fillStyle = "#FDE68A";
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(subtitle, 44, 92, 444);

  const tex = finalizeTexture(canvas, { srgb: true, clamp: true });
  signTextureCache.set(key, tex);
  return tex;
}

/** Stiker bodi samping "BUS KAMPUS ITERA" beresolusi tajam (cached, khusus Mode Full) */
export function getBusSideDecalTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "__BUS_SIDE_DECAL__";
  const existing = signTextureCache.get(key);
  if (existing) return existing;

  const [canvas, ctx] = makeCanvas(512, 96);
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 512, 10);
  ctx.fillRect(0, 86, 512, 10);

  // Aksen chevron kiri & kanan
  ctx.fillStyle = "#D97706";
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(44, 10);
  ctx.lineTo(24, 86);
  ctx.lineTo(0, 86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "900 34px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BUS KAMPUS ITERA", 268, 40);

  ctx.fillStyle = "#1E293B";
  ctx.font = "700 15px system-ui, -apple-system, sans-serif";
  ctx.fillText("SHUTTLE GRATIS MAHASISWA • WAY HUWI", 268, 70);

  const tex = finalizeTexture(canvas, { srgb: true, clamp: true });
  signTextureCache.set(key, tex);
  return tex;
}

/** Papan Peta Rute Bus Kampus ITERA untuk dinding dalam Halte Bus Modern (khusus Mode Full) */
export function getBusRouteMapTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "__BUS_ROUTE_MAP__";
  const existing = signTextureCache.get(key);
  if (existing) return existing;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 244);

  // Header
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(14, 14, 484, 38);
  ctx.fillStyle = "#0F172A";
  ctx.font = "900 20px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PETA RUTE BUS KAMPUS ITERA", 256, 33);

  // Garis lintasan loop rute bus
  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.strokeRect(64, 86, 384, 118);

  // 4 Titik Halte Utama
  const stops = [
    { x: 256, y: 86, label: "HALTE GERBANG" },
    { x: 448, y: 145, label: "ASRAMA TB" },
    { x: 256, y: 204, label: "GKU 2 / GSG" },
    { x: 64, y: 145, label: "LABTEK 1-3" },
  ];
  for (const st of stops) {
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(st.x, st.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    const ty = st.y === 86 ? st.y - 18 : st.y === 204 ? st.y + 22 : st.y - 20;
    ctx.fillText(st.label, st.x, ty);
  }

  // Footer
  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("OPERASIONAL 07.00 - 17.30 WIB • GRATIS UNTUK MAHASISWA", 256, 236);

  const tex = finalizeTexture(canvas, { srgb: true, clamp: true });
  signTextureCache.set(key, tex);
  return tex;
}
