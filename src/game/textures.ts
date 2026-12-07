import * as THREE from 'three';

export const EXTERNAL_TEXTURE_URLS = {
  stonePlaster: '/assets/aistudio/1796590250671_d6760baa.jpg', // 1000050154.jpg
  streetAsphalt: '/assets/aistudio/1796590254052_5f7fe1cf.jpg', // 1000050155.jpg
  highwayAsphalt: '/assets/aistudio/1796590258744_a050d7de.jpg', // 1000050156.jpg
  sidewalkPaver: '/assets/aistudio/1796590262208_64e27bbc.jpg', // 1000050157.jpg
  mosqueStone: '/assets/aistudio/1796590267542_c1687c6b.jpg', // 1000050158.jpg
  mosqueCarpet: '/assets/aistudio/1796590271067_f2448a1d.jpg', // 1000050159.jpg
  taxiPaint: '/assets/aistudio/1796590274812_19f8acee.jpg', // 1000050160.jpg
  vehicleGrille: '/assets/aistudio/1796590278399_4b6eac84.jpg', // 1000050161.jpg
  modernFacade: '/assets/aistudio/1796590285166_932fa42e.jpg', // 1000050162.jpg
  mosqueDomeAndTile: '/assets/aistudio/1796590288986_60d9585c.jpg', // 1000050163.jpg & 1000050163_2.jpg
  statueBronzeAndMarble: '/assets/aistudio/1796590292592_1e8c10b9.jpg', // 1000050164.jpg
  fleetLiveries: '/assets/aistudio/1796590296384_40a31979.jpg', // 1000050165.jpg
  characterCloth: '/assets/aistudio/1796620136785_2815e2f6.jpg', // 1000050181.jpg
  turkuazSedan: '/assets/aistudio/1796620145500_8174b0f9.jpg', // 1000050182.jpg
  minibusSides: '/assets/aistudio/1796620151380_0d865ee0.jpg', // 1000050183.jpg
  turboStripe: '/assets/aistudio/1796620155020_597ce500.jpg', // 1000050184.jpg
  sahinWhite: '/assets/aistudio/1796620163842_bf3546a0.jpg', // 1000050185.jpg
  akasyaTaxi: '/assets/aistudio/1796620168106_a675b228.jpg', // 1000050186.jpg
  ataturkCoatBronze: '/assets/aistudio/1796620177005_00fa1151.jpg', // 1000050187.jpg
  ataturkMarbleBase: '/assets/aistudio/1796620182227_22f7a109.jpg', // 1000050188.jpg
  minibusBody: '/assets/aistudio/Minibus_body_tileable_texture_626c41f4_2K_6b95a607.jpg', // 1000050189.jpg
  ataturkHeadBronze: '/assets/aistudio/Bronze_metal_statue_texture_9f95b89e_517b91b7.jpg', // 1000050190.jpg
  a101Wall: '/assets/aistudio/Retail_storefront_wall_texture_3b267320_192a3283.jpg', // 1000050191.jpg
  bimWall: '/assets/aistudio/Retail_storefront_wall_texture_eaab671c_5a391371.jpg', // 1000050192.jpg
  sokWall: '/assets/aistudio/Retail_storefront_wall_texture_febcf5c7_b70b6d70.jpg', // 1000050193.jpg
  a101Sign: '/assets/aistudio/Retail_storefront_sign_with_logo_5357f3fc_25003182.jpg', // 1000050194.jpg
  bimSign: '/assets/aistudio/Retail_storefront_sign_with_logo_804cdfdf_607b8e1e.jpg', // 1000050195.jpg
  sokSign: '/assets/aistudio/SOK_store_sign_texture_c81dd719_61a679e4.jpg', // 1000050196.jpg
  policeNavyPolo: '/assets/aistudio/Create_3D_texture_from_image_9581c5cc_23ff893c.jpg', // 1000050206.jpg
  policeLongSleeve: '/assets/aistudio/Create_3D_clothing_texture_5e626a97_f1cadd17.jpg', // 1000050211.jpg
  trafficPoliceUniform: '/assets/aistudio/Create_3D_texture_for_clothes_0499b210_5db04022.jpg', // 1000050212.jpg
  policeBlackRedTactical: '/assets/aistudio/Create_3D_texture_for_clothes_b18e9eba_ec4d0d2c.jpg', // 1000050213.jpg
  policeRedBlackPolo: '/assets/aistudio/Create_3D_texture_e76c66f5_a862b764.jpg', // 1000050214.jpg
  trafficPoliceVehicle: '/assets/aistudio/Create_3D_texture_for_vehicle_f16ddaf8_c8edbf68.jpg', // 1000050215.jpg
} as const;

export type ExternalTextureKey = keyof typeof EXTERNAL_TEXTURE_URLS;

export interface ExternalTextureVariantOptions {
  anisotropy: number;
  wrapS?: THREE.Wrapping;
  wrapT?: THREE.Wrapping;
  repeatX?: number;
  repeatY?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
  colorSpace?: THREE.ColorSpace;
}

const _externalBaseTextures = new Map<ExternalTextureKey, THREE.Texture>();
const _externalVariantTextures = new Map<string, THREE.Texture>();
const _pendingClonesByKey = new Map<ExternalTextureKey, THREE.Texture[]>();
let _sharedExternalLoader: THREE.TextureLoader | null = null;

function loadBaseExternalTexture(key: ExternalTextureKey, anisotropy: number): THREE.Texture {
  const existing = _externalBaseTextures.get(key);
  if (existing) return existing;

  THREE.Cache.enabled = true;
  if (typeof Image === 'undefined') {
    const stub = new THREE.Texture();
    _externalBaseTextures.set(key, stub);
    return stub;
  }

  if (!_sharedExternalLoader) {
    _sharedExternalLoader = new THREE.TextureLoader();
  }

  const url = EXTERNAL_TEXTURE_URLS[key];
  const tex = _sharedExternalLoader.load(url, (loaded) => {
    const pending = _pendingClonesByKey.get(key);
    if (pending) {
      for (const clone of pending) {
        clone.image = loaded.image;
        clone.needsUpdate = true;
      }
      _pendingClonesByKey.delete(key);
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.max(1, anisotropy);
  _externalBaseTextures.set(key, tex);
  return tex;
}

export function preloadExternalTextures(anisotropy = 4): void {
  const keys = Object.keys(EXTERNAL_TEXTURE_URLS) as ExternalTextureKey[];
  for (const key of keys) {
    loadBaseExternalTexture(key, anisotropy);
  }
}

export function getCachedExternalTextureVariant(
  key: ExternalTextureKey,
  opts: ExternalTextureVariantOptions
): THREE.Texture {
  const wrapS = opts.wrapS ?? THREE.RepeatWrapping;
  const wrapT = opts.wrapT ?? THREE.RepeatWrapping;
  const repeatX = opts.repeatX ?? 1;
  const repeatY = opts.repeatY ?? 1;
  const offsetX = opts.offsetX ?? 0;
  const offsetY = opts.offsetY ?? 0;
  const rotation = opts.rotation ?? 0;
  const colorSpace = opts.colorSpace ?? THREE.SRGBColorSpace;

  const variantId = `${key}:${wrapS}:${wrapT}:${repeatX}:${repeatY}:${offsetX}:${offsetY}:${rotation}:${colorSpace}`;
  const cached = _externalVariantTextures.get(variantId);
  if (cached) return cached;

  const base = loadBaseExternalTexture(key, opts.anisotropy);
  const clone = base.clone();
  clone.wrapS = wrapS;
  clone.wrapT = wrapT;
  clone.repeat.set(repeatX, repeatY);
  clone.offset.set(offsetX, offsetY);
  clone.rotation = rotation;
  clone.colorSpace = colorSpace;
  clone.generateMipmaps = true;
  clone.minFilter = THREE.LinearMipmapLinearFilter;
  clone.magFilter = THREE.LinearFilter;
  clone.anisotropy = Math.max(1, opts.anisotropy);

  const baseImg = base.image as HTMLImageElement | undefined;
  if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
    clone.image = baseImg;
    clone.needsUpdate = true;
  } else {
    const list = _pendingClonesByKey.get(key) ?? [];
    list.push(clone);
    _pendingClonesByKey.set(key, list);
  }

  _externalVariantTextures.set(variantId, clone);
  return clone;
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureCrispTexture(
  tex: THREE.CanvasTexture,
  anisotropy: number,
  wrap = false
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.repeat.set(repeatX, repeatY);
  return configureCrispTexture(tex, anisotropy, true);
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 97 + Math.floor(i / 31) * 13) % 256;
    const y = (i * 173 + Math.floor(i / 40) * 19) % 256;
    const v = 96 + ((i * 29) % 72);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeDataTexture(c, anisotropy, 1, 24);
}

export function createStoneWallBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#b8b8b8';
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  for (let y = 0; y < 256; y += rowH) {
    const offset = ((y / rowH) % 2) * 32;
    for (let x = offset - 64; x < 256; x += 64) {
      const shade = 175 + ((x * 7 + y * 11) % 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x + 2, y + 2, 60, rowH - 4);
    }
  }
  // Recessed mortar joints
  ctx.strokeStyle = '#3c3c3c';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += rowH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const offset = ((y / rowH) % 2) * 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }
  return finalizeDataTexture(c, anisotropy, 2, 2);
}

export function createSidewalkBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 8;
  const rows = 8;
  const w = 256 / cols;
  const h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (w * 0.5);
    for (let col = -1; col <= cols; col++) {
      const v = 178 + ((r * 17 + col * 23) % 34);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(col * w + off + 2, r * h + 2, w - 4, h - 4);
    }
  }
  return finalizeDataTexture(c, anisotropy, 6, 6);
}

export function createTreeBarkTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 256);
  ctx.fillStyle = '#6f5238';
  ctx.fillRect(0, 0, 128, 256);

  for (let x = 0; x < 128; x += 4) {
    const shade = (x * 19) % 28;
    ctx.fillStyle = x % 8 === 0 ? `rgb(${84 + shade}, ${60 + shade}, ${40 + Math.floor(shade * 0.7)})` : `rgb(${112 + shade}, ${84 + shade}, ${58 + Math.floor(shade * 0.7)})`;
    ctx.fillRect(x, 0, 3, 256);
  }
  for (let i = 0; i < 180; i++) {
    const x = (i * 41) % 124;
    const y = (i * 83) % 244;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 28, 18, 0.36)' : 'rgba(176, 146, 114, 0.22)';
    ctx.fillRect(x, y, 2, 12 + (i % 14));
  }
  return finalizeColorTexture(c, anisotropy, 1, 3);
}

export function createWaterRippleTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const img = ctx.createImageData(256, 256);
  const d = img.data;
  const tau = Math.PI * 2;
  for (let y = 0; y < 256; y++) {
    const ny = (y / 256) * tau;
    for (let x = 0; x < 256; x++) {
      const nx = (x / 256) * tau;
      const w1 = Math.sin(nx * 3 + Math.cos(ny * 2) * 0.8);
      const w2 = Math.cos(ny * 4 - Math.sin(nx * 2) * 0.9);
      const w3 = Math.sin((nx + ny) * 5) * 0.45;
      const w4 = Math.cos((nx * 2 - ny * 3) * 2) * 0.35;
      const val = Math.max(0, Math.min(255, Math.round(128 + (w1 + w2 + w3 + w4) * 38)));
      const idx = (y * 256 + x) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeDataTexture(c, anisotropy, 8, 8);
}

export function createAsphaltTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const roadGrad = ctx.createLinearGradient(0, 0, 256, 0);
  roadGrad.addColorStop(0, '#2c3037');
  roadGrad.addColorStop(0.24, '#363b43');
  roadGrad.addColorStop(0.5, '#3b4048');
  roadGrad.addColorStop(0.76, '#363b43');
  roadGrad.addColorStop(1, '#2c3037');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle worn wheel-track bands for realistic sunlit tarmac sheen contrast
  ctx.fillStyle = 'rgba(20, 23, 28, 0.22)';
  ctx.fillRect(54, 0, 38, 256);
  ctx.fillRect(164, 0, 38, 256);

  for (let i = 0; i < 820; i++) {
    const x = (i * 97) % 256;
    const y = (i * 173 + Math.floor(i / 40) * 19) % 256;
    const v = 42 + (i % 28);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#e8edf3';
  ctx.fillRect(10, 0, 6, 256);
  ctx.fillRect(240, 0, 6, 256);

  ctx.fillStyle = '#fbbf24';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(125, y, 6, 36);
  }

  return finalizeColorTexture(c, anisotropy, 1, 1);
}

export function createCobbleTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#8b7964';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = 178 + ((r * 13 + col * 29) % 34);
      const sx = col * cw + offset + 2;
      const sy = r * ch + 2;
      ctx.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 28})`;
      ctx.fillRect(sx, sy, cw - 4, ch - 4);
      ctx.fillStyle = 'rgba(255, 250, 240, 0.22)';
      ctx.fillRect(sx, sy, cw - 4, 2);
      ctx.fillStyle = 'rgba(65, 50, 36, 0.22)';
      ctx.fillRect(sx, sy + ch - 6, cw - 4, 2);
    }
  }

  return finalizeColorTexture(c, anisotropy, 6, 6);
}

export function createStoneWallTexture(anisotropy: number, baseHex = '#dfc9ae'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  for (let y = 0; y < 256; y += rowH) {
    const offset = ((y / rowH) % 2) * 32;
    for (let x = offset - 64; x < 256; x += 64) {
      const tone = ((x * 13 + y * 29) % 5) - 2;
      if (tone > 0) {
        ctx.fillStyle = `rgba(255, 250, 240, ${tone * 0.06})`;
        ctx.fillRect(x + 1, y + 1, 62, rowH - 2);
      } else if (tone < 0) {
        ctx.fillStyle = `rgba(68, 48, 30, ${Math.abs(tone) * 0.055})`;
        ctx.fillRect(x + 1, y + 1, 62, rowH - 2);
      }
      // Subtle top sunlit bevel on each Antakya limestone block
      ctx.fillStyle = 'rgba(255, 253, 248, 0.22)';
      ctx.fillRect(x + 2, y + 2, 60, 2);
      // Warm bottom edge glaze
      ctx.fillStyle = 'rgba(58, 42, 26, 0.14)';
      ctx.fillRect(x + 2, y + rowH - 4, 60, 2);
    }
  }

  ctx.strokeStyle = 'rgba(72, 54, 36, 0.42)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += rowH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = ((y / rowH) % 2) * 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.09)' : 'rgba(90,70,45,0.07)';
    ctx.fillRect((i * 83) % 256, (i * 149) % 256, 4, 3);
  }

  return finalizeColorTexture(c, anisotropy, 2, 2);
}

export function createCarLiveryTexture(
  kind: 'sahin' | 'taksi' | 'dolmus' | 'turbo' | 'polis' | 'trafik_polisi' | 'ambulans' | 'itfaiye' | 'karayollari',
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);

  // =========================================================================
  // TOP HALF (y: 0..256 -> UV v: 0.5..1.0): HOOD, ROOF & TRUNK TOP WRAP
  // u (x: 0..512) = rear (0) -> front (512); v (y: 0..256) = left (-X) -> right (+X)
  // =========================================================================
  if (kind === 'sahin') {
    const topGrad = ctx.createLinearGradient(0, 0, 512, 0);
    topGrad.addColorStop(0, '#0f766e');
    topGrad.addColorStop(0.5, '#0d9488');
    topGrad.addColorStop(1, '#14b8a6');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Twin Hatay Motorsport racing stripes (white + crimson + gold) along hood, roof & trunk
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 92, 512, 72);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 104, 512, 20);
    ctx.fillRect(0, 132, 512, 20);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 86, 512, 4);
    ctx.fillRect(0, 166, 512, 4);

    // Hood "31" roundel
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(386, 128, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.save();
    ctx.translate(386, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('31', 0, 2);
    ctx.restore();
  } else if (kind === 'taksi') {
    const topGrad = ctx.createLinearGradient(0, 0, 512, 0);
    topGrad.addColorStop(0, '#d97706');
    topGrad.addColorStop(0.5, '#f59e0b');
    topGrad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Dual black/white checkerboard racing stripes across hood & trunk
    for (let x = 0; x < 512; x += 24) {
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#111827' : '#ffffff';
      ctx.fillRect(x, 96, 24, 14);
      ctx.fillRect(x, 146, 24, 14);
    }
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 114, 512, 28);
    ctx.save();
    ctx.translate(384, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TAKSİ', 0, 0);
    ctx.restore();
  } else if (kind === 'dolmus') {
    const topGrad = ctx.createLinearGradient(0, 0, 512, 0);
    topGrad.addColorStop(0, '#0369a1');
    topGrad.addColorStop(0.5, '#0284c7');
    topGrad.addColorStop(1, '#0ea5e9');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 52, 512, 152);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 108, 512, 40);
    ctx.save();
    ctx.translate(256, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HATAY 31', 0, 0);
    ctx.restore();
  } else if (kind === 'turbo') {
    const topGrad = ctx.createLinearGradient(0, 0, 512, 0);
    topGrad.addColorStop(0, '#7f1d1d');
    topGrad.addColorStop(0.5, '#dc2626');
    topGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Carbon-black hood & roof center wrap with gold pinstripes
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 74, 512, 108);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 68, 512, 6);
    ctx.fillRect(0, 182, 512, 6);
    ctx.fillRect(0, 114, 512, 28);
    ctx.save();
    ctx.translate(390, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#111827';
    ctx.font = '900 22px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TURBO', 0, 0);
    ctx.restore();
  } else if (kind === 'trafik_polisi') {
    // Trafik Polisi: White base + Turquoise/Sky blue hood + Neon-yellow reflective chevron stripes
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(145, 14, 195, 228);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(352, 0, 26, 256);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(378, 0, 14, 256);
    ctx.save();
    ctx.translate(242, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0369a1';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRAFİK', 0, 0);
    ctx.restore();
  } else if (kind === 'ambulans') {
    // 112 Acil Ambulans top wrap: crisp white roof with Red Crescent + 112
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(360, 0, 22, 256);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(382, 0, 10, 256);
    // Red crescent on roof
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(225, 128, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(213, 128, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(432, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('112 ACİL', 0, 0);
    ctx.restore();
  } else if (kind === 'itfaiye') {
    // 110 İtfaiye top wrap: crimson red + bright neon yellow roof trim
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 98, 512, 60);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(360, 0, 24, 256);
    ctx.save();
    ctx.translate(220, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '900 28px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('İTFAİYE 110', 0, 0);
    ctx.restore();
  } else if (kind === 'karayollari') {
    // Karayolları safety orange top wrap + crisp double silver-white stripe
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 102, 512, 16);
    ctx.fillRect(0, 138, 512, 16);
    ctx.save();
    ctx.translate(230, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 22px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KARAYOLLARI', 0, 0);
    ctx.restore();
  } else {
    // Polis 155 top wrap: deep navy hood/trunk + white roof with 155 callsign
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(145, 16, 185, 224);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(350, 0, 18, 256);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(368, 0, 12, 256);
    ctx.save();
    ctx.translate(238, 128);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('155', 0, 0);
    ctx.restore();
  }

  // =========================================================================
  // BOTTOM HALF (y: 256..512 -> UV v: 0.0..0.5): SIDE PANEL PRINTED LIVERY
  // =========================================================================
  const sideGrad = ctx.createLinearGradient(0, 256, 0, 512);
  if (kind === 'sahin') {
    sideGrad.addColorStop(0, '#14b8a6');
    sideGrad.addColorStop(0.55, '#0d9488');
    sideGrad.addColorStop(1, '#0f3d3e');
  } else if (kind === 'taksi') {
    sideGrad.addColorStop(0, '#fde047');
    sideGrad.addColorStop(0.58, '#f59e0b');
    sideGrad.addColorStop(1, '#92400e');
  } else if (kind === 'dolmus') {
    sideGrad.addColorStop(0, '#e0f2fe');
    sideGrad.addColorStop(0.45, '#bae6fd');
    sideGrad.addColorStop(0.47, '#0284c7');
    sideGrad.addColorStop(1, '#0c4a6e');
  } else if (kind === 'turbo') {
    sideGrad.addColorStop(0, '#ef4444');
    sideGrad.addColorStop(0.58, '#b91c1c');
    sideGrad.addColorStop(1, '#450a0a');
  } else if (kind === 'trafik_polisi') {
    sideGrad.addColorStop(0, '#f8fafc');
    sideGrad.addColorStop(0.45, '#e0f2fe');
    sideGrad.addColorStop(0.47, '#0369a1');
    sideGrad.addColorStop(1, '#0c4a6e');
  } else if (kind === 'ambulans') {
    sideGrad.addColorStop(0, '#ffffff');
    sideGrad.addColorStop(0.48, '#f1f5f9');
    sideGrad.addColorStop(0.5, '#dc2626');
    sideGrad.addColorStop(0.65, '#b91c1c');
    sideGrad.addColorStop(1, '#e2e8f0');
  } else if (kind === 'itfaiye') {
    sideGrad.addColorStop(0, '#ef4444');
    sideGrad.addColorStop(0.5, '#b91c1c');
    sideGrad.addColorStop(1, '#7f1d1d');
  } else {
    sideGrad.addColorStop(0, '#f8fafc');
    sideGrad.addColorStop(0.45, '#e2e8f0');
    sideGrad.addColorStop(0.47, '#1e3a8a');
    sideGrad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 256, 512, 256);

  // Diagonal printed vinyl swoosh & Turkish livery stripes on side panels
  if (kind === 'sahin') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(40, 425);
    ctx.lineTo(485, 368);
    ctx.lineTo(485, 398);
    ctx.lineTo(40, 455);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 412, 512, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 428, 512, 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HATAY 31', 256, 398);
  } else if (kind === 'taksi') {
    for (let x = 0; x < 512; x += 24) {
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#111827' : '#ffffff';
      ctx.fillRect(x, 392, 24, 14);
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#ffffff' : '#111827';
      ctx.fillRect(x, 406, 24, 14);
    }
    ctx.fillStyle = '#111827';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANTAKYA TAKSİ', 256, 380);
  } else if (kind === 'dolmus') {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 384, 512, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HATAY · HARBİYE', 256, 428);
  } else if (kind === 'turbo') {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(85, 445);
    ctx.lineTo(445, 365);
    ctx.lineTo(495, 395);
    ctx.lineTo(115, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 392, 512, 6);
    ctx.fillRect(0, 412, 512, 6);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('31 TURBO', 256, 382);
  } else if (kind === 'polis') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 372, 512, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 382, 512, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POLİS  155', 256, 444);
  } else if (kind === 'trafik_polisi') {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 368, 512, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 382, 512, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRAFİK POLİSİ', 256, 444);
  } else if (kind === 'ambulans') {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 362, 512, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AMBULANS 112', 256, 412);
  } else if (kind === 'itfaiye') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 368, 512, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 382, 512, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HATAY İTFAİYESİ · 110', 256, 444);
  } else if (kind === 'karayollari') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 372, 512, 12);
    ctx.fillRect(0, 392, 512, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KARAYOLLARI BAKIM', 256, 444);
  }

  // Side door seam lines, handles & sporty skirt trim
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(138, 344, 116, 128);
  ctx.strokeRect(258, 344, 116, 128);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(226, 370, 20, 7);
  ctx.fillRect(344, 370, 20, 7);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createCarGlassTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#0f2947');
  grad.addColorStop(0.38, '#0b1324');
  grad.addColorStop(0.5, '#7dd3fc');
  grad.addColorStop(0.57, '#0f172a');
  grad.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSignTexture(
  title: string,
  bgColor: string,
  textColor: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 128);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = textColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Arial Black", "Segoe UI", sans-serif';
  ctx.fillText(title, 256, 66, 468);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createPlateTexture(plateText: string, anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 64);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 34, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TR', 17, 46);

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, 144, 34);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createTurkishFlagTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 170);
  ctx.fillStyle = '#d91e2a';
  ctx.fillRect(0, 0, 256, 170);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(96, 85, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d91e2a';
  ctx.beginPath();
  ctx.arc(107, 85, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  const cx = 148;
  const cy = 85;
  const outer = 18;
  const inner = 7;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / 5 - Math.PI / 2 - 0.3;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 10, 5, 0.58)');
  grad.addColorStop(0.55, 'rgba(15, 10, 5, 0.25)');
  grad.addColorStop(1, 'rgba(15, 10, 5, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSariyerColaTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(0, 0, 256, 512);

  // Header sign
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 12, 236, 78);
  ctx.fillStyle = '#c8102e';
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SARIYER', 128, 46);
  ctx.fillStyle = '#111827';
  ctx.font = '900 26px "Arial Black", sans-serif';
  ctx.fillText('COLA · ₺15', 128, 78);

  // Glass fridge interior with rows of red Sarıyer Cola bottles/cans
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(16, 104, 224, 384);
  for (let row = 0; row < 4; row++) {
    const sy = 122 + row * 94;
    ctx.fillStyle = '#334155';
    ctx.fillRect(22, sy + 68, 212, 8);
    for (let col = 0; col < 5; col++) {
      const bx = 34 + col * 40;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(bx, sy + 12, 26, 54);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 2, sy + 28, 22, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx + 7, sy + 4, 12, 8);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createUludagGazozTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(10, 12, 236, 78);
  ctx.fillStyle = '#15803d';
  ctx.font = '900 30px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ULUDAĞ', 128, 45);
  ctx.fillStyle = '#b45309';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.fillText('GAZOZ & NİĞDE', 128, 77);

  ctx.fillStyle = '#0c2418';
  ctx.fillRect(16, 104, 224, 384);
  for (let row = 0; row < 4; row++) {
    const sy = 122 + row * 94;
    ctx.fillStyle = '#475569';
    ctx.fillRect(22, sy + 68, 212, 8);
    for (let col = 0; col < 5; col++) {
      const bx = 34 + col * 40;
      ctx.fillStyle = row % 2 === 0 ? '#22c55e' : '#f59e0b';
      ctx.fillRect(bx, sy + 14, 24, 52);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 2, sy + 28, 20, 14);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBakkalShelfTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 0, 512, 256);

  const brandColors = ['#dc2626', '#f59e0b', '#16a34a', '#2563eb', '#e11d48', '#ea580c'];
  for (let row = 0; row < 3; row++) {
    const sy = 18 + row * 78;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(12, sy + 56, 488, 10);
    for (let col = 0; col < 10; col++) {
      const px = 22 + col * 47;
      ctx.fillStyle = brandColors[(row * 5 + col) % brandColors.length];
      ctx.fillRect(px, sy + 8, 36, 48);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(px + 4, sy + 18, 28, 16);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createManavCrateTexture(
  produce: 'nar' | 'biber' | 'domates' | 'mandalina',
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 0, 256, 256);

  const fruitHex =
    produce === 'nar'
      ? '#b91c1c'
      : produce === 'biber'
      ? '#16a34a'
      : produce === 'domates'
      ? '#ef4444'
      : '#f97316';
  const highlightHex =
    produce === 'nar'
      ? '#f87171'
      : produce === 'biber'
      ? '#4ade80'
      : produce === 'domates'
      ? '#fca5a5'
      : '#fdba74';

  for (let y = 26; y < 190; y += 36) {
    for (let x = 28; x < 230; x += 38) {
      ctx.fillStyle = fruitHex;
      ctx.beginPath();
      ctx.arc(x + ((y * 7) % 10), y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = highlightHex;
      ctx.beginPath();
      ctx.arc(x - 4 + ((y * 7) % 10), y - 5, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Price plaque on front of wooden crate
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(28, 200, 200, 44);
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 200, 200, 44);
  ctx.fillStyle = '#14100c';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  const label =
    produce === 'nar'
      ? 'HATAY NARI ₺35'
      : produce === 'biber'
      ? 'HATAY BİBERİ'
      : produce === 'domates'
      ? 'TARLA DOMATES'
      : 'DÖRTYOL MANDALİN';
  ctx.fillText(label, 128, 230, 186);

  return configureCrispTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createPlainAsphaltTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#333840';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = (i * 101) % 256;
    const y = (i * 167) % 256;
    const v = 42 + (i % 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp zebra crosswalk markings on outer borders of intersection
  ctx.fillStyle = '#e8edf3';
  for (let k = 28; k < 228; k += 28) {
    ctx.fillRect(k, 8, 14, 24);
    ctx.fillRect(k, 224, 14, 24);
    ctx.fillRect(8, k, 24, 14);
    ctx.fillRect(224, k, 24, 14);
  }

  return finalizeColorTexture(c, anisotropy, 1, 1);
}

export function createMobeseSignTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(14, 14, 228, 34);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOBESE · 31', 128, 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('24 SAAT KAYIT', 128, 72);
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText('ANTAKYA TRAFİK', 128, 100);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createStreetSignTexture(streetName: string, anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(384, 96);
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 374, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(streetName.toUpperCase(), 192, 48, 352);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createTrafficSignTexture(
  kind: 'speed_30' | 'speed_50' | 'speed_70' | 'dur' | 'yaya' | 'radar',
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);

  if (kind === 'speed_30' || kind === 'speed_50' || kind === 'speed_70') {
    const num = kind === 'speed_30' ? '30' : kind === 'speed_50' ? '50' : '70';
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);

    // Outer white disc + thick Turkish red ring
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 108px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, 128, 134);
  } else if (kind === 'dur') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = 128 + Math.cos(a) * 114;
      const py = 128 + Math.sin(a) * 114;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DUR', 128, 134);
  } else if (kind === 'yaya') {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);

    // White triangle in center
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(128, 32);
    ctx.lineTo(222, 206);
    ctx.lineTo(34, 206);
    ctx.closePath();
    ctx.fill();

    // Crosswalk stripes + pedestrian silhouette
    ctx.fillStyle = '#0f172a';
    for (let sx = 68; sx <= 172; sx += 26) {
      ctx.fillRect(sx, 178, 16, 16);
    }
    ctx.beginPath();
    ctx.arc(128, 102, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(128, 114);
    ctx.lineTo(128, 148);
    ctx.lineTo(110, 174);
    ctx.moveTo(128, 148);
    ctx.lineTo(148, 174);
    ctx.moveTo(112, 132);
    ctx.lineTo(146, 128);
    ctx.stroke();
  } else {
    // radar sign
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 24, 208, 56);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RADAR', 128, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('HIZ KONTROL', 128, 132);
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('TRAFİK 31', 128, 186);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export type CharacterVariant =
  | 'player'
  | 'bakkal'
  | 'manav'
  | 'kunefeci'
  | 'tamirci'
  | 'citizen_warm'
  | 'citizen_cool'
  | 'citizen_olive'
  | 'citizen_burgundy'
  | 'citizen_woman_1'
  | 'citizen_woman_2'
  | 'polis'
  | 'trafik_polisi';

export interface CharacterTextures {
  torsoTex: THREE.CanvasTexture;
  legsTex: THREE.CanvasTexture;
  headTex: THREE.CanvasTexture;
}

export function createCharacterTextures(
  variant: CharacterVariant,
  anisotropy: number
): CharacterTextures {
  // 1. TORSO TEXTURE (LatheGeometry with phiStart = +PI/2):
  // x = 64 (u=0.25) is -Z BACK PRINT, x = 192 (u=0.75) is +Z FRONT CHEST!
  const [tc, tctx] = createCanvas(256, 256);

  const palettes: Record<
    CharacterVariant,
    {
      jacket: string;
      trim: string;
      shirt: string;
      backTitle: string;
      backSub: string;
      backBadge: string;
      pants: string;
      skin: string;
      beard: boolean;
    }
  > = {
    player: {
      jacket: '#2f5233',
      trim: '#b45309',
      shirt: '#fef3c7',
      backTitle: 'MACERACI',
      backSub: 'MERT · 31',
      backBadge: '#d97706',
      pants: '#334155',
      skin: '#e0aa7e',
      beard: false,
    },
    bakkal: {
      jacket: '#b91c1c',
      trim: '#fef3c7',
      shirt: '#ffffff',
      backTitle: 'AHMET',
      backSub: 'BAKKAL',
      backBadge: '#f59e0b',
      pants: '#334155',
      skin: '#d29368',
      beard: true,
    },
    manav: {
      jacket: '#15803d',
      trim: '#fde047',
      shirt: '#ecfccb',
      backTitle: 'MEHMET',
      backSub: 'MANAV',
      backBadge: '#eab308',
      pants: '#3f3f46',
      skin: '#cfa07a',
      beard: true,
    },
    kunefeci: {
      jacket: '#f1f5f9',
      trim: '#991b1b',
      shirt: '#7f1d1d',
      backTitle: 'KÜNEFE',
      backSub: 'USTASI',
      backBadge: '#d97706',
      pants: '#1e293b',
      skin: '#d6996e',
      beard: true,
    },
    tamirci: {
      jacket: '#1e293b',
      trim: '#f59e0b',
      shirt: '#fb923c',
      backTitle: '31 SANAYİ',
      backSub: 'OTO TAMİR',
      backBadge: '#f59e0b',
      pants: '#1e293b',
      skin: '#c78a60',
      beard: true,
    },
    citizen_warm: {
      jacket: '#9a3412',
      trim: '#fed7aa',
      shirt: '#fef3c7',
      backTitle: 'ASİ',
      backSub: '1939',
      backBadge: '#d97706',
      pants: '#57534e',
      skin: '#deb089',
      beard: false,
    },
    citizen_cool: {
      jacket: '#0f766e',
      trim: '#99f6e4',
      shirt: '#f1f5f9',
      backTitle: 'HATAY',
      backSub: 'SPOR',
      backBadge: '#0284c7',
      pants: '#273549',
      skin: '#d8a278',
      beard: false,
    },
    citizen_olive: {
      jacket: '#4d7c0f',
      trim: '#ecfccb',
      shirt: '#fefce8',
      backTitle: 'ANTAKYA',
      backSub: 'DEFNE',
      backBadge: '#b45309',
      pants: '#292524',
      skin: '#d69d72',
      beard: true,
    },
    citizen_burgundy: {
      jacket: '#881337',
      trim: '#fecdd3',
      shirt: '#fff1f2',
      backTitle: 'HARBİYE',
      backSub: '31',
      backBadge: '#e11d48',
      pants: '#1f2937',
      skin: '#e0b48d',
      beard: false,
    },
    citizen_woman_1: {
      jacket: '#7c3aed',
      trim: '#fde68a',
      shirt: '#fdf4ff',
      backTitle: 'ANTAKYA',
      backSub: 'MAHALLE',
      backBadge: '#db2777',
      pants: '#312e81',
      skin: '#e6b89c',
      beard: false,
    },
    citizen_woman_2: {
      jacket: '#be185d',
      trim: '#fbcfe8',
      shirt: '#fff1f2',
      backTitle: 'DEFNE',
      backSub: 'ASİ',
      backBadge: '#f59e0b',
      pants: '#334155',
      skin: '#dfae8e',
      beard: false,
    },
    polis: {
      jacket: '#0f294a',
      trim: '#38bdf8',
      shirt: '#38bdf8',
      backTitle: 'POLİS',
      backSub: '155',
      backBadge: '#1d4ed8',
      pants: '#0f172a',
      skin: '#d99e73',
      beard: false,
    },
    trafik_polisi: {
      jacket: '#eab308',
      trim: '#e2e8f0',
      shirt: '#0f294a',
      backTitle: 'TRAFİK',
      backSub: 'POLİSİ',
      backBadge: '#0369a1',
      pants: '#0f172a',
      skin: '#d49a70',
      beard: false,
    },
  };

  const p = palettes[variant];
  tctx.fillStyle = p.jacket;
  tctx.fillRect(0, 0, 256, 256);

  // Subtle vertical shoulder-highlight & waist-shadow shading gradient for 3D depth
  const torsoGrad = tctx.createLinearGradient(0, 0, 0, 256);
  torsoGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  torsoGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.0)');
  torsoGrad.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
  tctx.fillStyle = torsoGrad;
  tctx.fillRect(0, 0, 256, 256);

  // Subtle fabric weave texture
  for (let i = 0; i < 320; i++) {
    tctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
    tctx.fillRect((i * 89) % 256, (i * 151) % 256, 2, 2);
  }

  // Horizontal jacket hem & collar ribbing
  tctx.fillStyle = p.trim;
  tctx.fillRect(0, 232, 256, 24);
  tctx.fillRect(0, 0, 256, 22);

  // FRONT CHEST (+Z centered at x = 192): open explorer/jacket V-neck, inner printed tee, zipper, pockets
  tctx.fillStyle = p.shirt;
  tctx.beginPath();
  tctx.moveTo(168, 20);
  tctx.lineTo(216, 20);
  tctx.lineTo(204, 198);
  tctx.lineTo(180, 198);
  tctx.closePath();
  tctx.fill();

  // Explorer neckerchief / collar scarf accent for Maceracı Mert
  if (variant === 'player') {
    tctx.fillStyle = '#d97706';
    tctx.beginPath();
    tctx.moveTo(166, 22);
    tctx.lineTo(218, 22);
    tctx.lineTo(192, 62);
    tctx.closePath();
    tctx.fill();
  }

  // Front graphic crest on shirt / jacket chest
  tctx.fillStyle = p.backBadge;
  tctx.fillRect(182, 74, 20, 22);
  tctx.fillStyle = '#ffffff';
  tctx.font = 'bold 12px Arial, sans-serif';
  tctx.textAlign = 'center';
  tctx.fillText(variant === 'player' ? 'M' : '31', 192, 90);

  // Chest flap pockets & zipper seams
  tctx.strokeStyle = 'rgba(0,0,0,0.45)';
  tctx.lineWidth = 2;
  tctx.strokeRect(154, 70, 20, 24);
  tctx.strokeRect(210, 70, 20, 24);

  // Waist leather belt band at very bottom
  tctx.fillStyle = '#1c1917';
  tctx.fillRect(0, 238, 256, 18);
  tctx.fillStyle = '#facc15';
  tctx.fillRect(184, 240, 16, 14);

  // BACK PRINT (-Z centered at x = 64): printed varsity crest & Turkish text!
  tctx.fillStyle = p.backBadge;
  tctx.fillRect(28, 56, 72, 72);
  tctx.strokeStyle = '#ffffff';
  tctx.lineWidth = 3;
  tctx.strokeRect(32, 60, 64, 64);

  tctx.fillStyle = '#ffffff';
  tctx.font = '900 15px "Arial Black", sans-serif';
  tctx.textAlign = 'center';
  tctx.fillText(p.backTitle, 64, 88, 60);
  tctx.fillStyle = '#fef08a';
  tctx.font = 'bold 12px Arial, sans-serif';
  tctx.fillText(p.backSub, 64, 110, 60);

  // Shoulder racing stripe across upper back
  tctx.fillStyle = p.trim;
  tctx.fillRect(22, 34, 84, 8);

  const torsoTex = configureCrispTexture(new THREE.CanvasTexture(tc), anisotropy);

  // 2. DENIM / CHINO LEGS TEXTURE (fabric twill + seams + pocket stitching)
  const [lc, lctx] = createCanvas(128, 128);
  lctx.fillStyle = p.pants;
  lctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    lctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    lctx.fillRect(0, y, 128, 2);
  }
  lctx.fillStyle = 'rgba(255,255,255,0.08)';
  lctx.fillRect(0, 52, 128, 22);
  lctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
  lctx.lineWidth = 2;
  lctx.beginPath();
  lctx.moveTo(64, 0);
  lctx.lineTo(64, 128);
  lctx.stroke();

  const legsTex = new THREE.CanvasTexture(lc);
  legsTex.colorSpace = THREE.SRGBColorSpace;
  legsTex.anisotropy = anisotropy;
  legsTex.needsUpdate = true;

  // 3. CLEAN SHADED SKIN + HAIRLINE TEXTURE (3D eyes, brows, nose & mouth sit directly on top with zero mask seams)
  const [hc, hctx] = createCanvas(256, 256);
  const isFemale = variant === 'citizen_woman_1' || variant === 'citizen_woman_2';
  hctx.fillStyle = p.skin;
  hctx.fillRect(0, 0, 256, 256);

  // Soft radial face highlight & natural chin/jaw warmth (SphereGeometry phiStart=0 -> x=64 is +Z front face)
  const faceGrad = hctx.createRadialGradient(64, 128, 14, 64, 134, 66);
  faceGrad.addColorStop(0, 'rgba(255, 232, 212, 0.28)');
  faceGrad.addColorStop(0.65, 'rgba(255, 224, 200, 0.06)');
  faceGrad.addColorStop(1, 'rgba(120, 68, 42, 0.14)');
  hctx.fillStyle = faceGrad;
  hctx.fillRect(0, 56, 128, 152);

  // Subtle rosy cheeks for lively warmth
  hctx.fillStyle = isFemale ? 'rgba(232, 102, 110, 0.24)' : 'rgba(218, 108, 86, 0.16)';
  hctx.beginPath();
  hctx.arc(40, 138, 10, 0, Math.PI * 2);
  hctx.arc(88, 138, 10, 0, Math.PI * 2);
  hctx.fill();

  // Hairline & back of head hair coverage matched exactly to 3D hairMat colors
  const hairHex =
    variant === 'player'
      ? '#362318'
      : variant === 'citizen_woman_1'
      ? '#4a2511'
      : variant === 'citizen_woman_2'
      ? '#1e1b4b'
      : variant === 'manav' || variant === 'bakkal'
      ? '#2c2623'
      : '#1b1613';
  hctx.fillStyle = hairHex;
  hctx.fillRect(0, 0, 256, 70);
  hctx.fillRect(128, 60, 128, 118);

  if (isFemale) {
    // Soft curved temple strands framing female cheeks cleanly (no boxy male sideburns)
    hctx.beginPath();
    hctx.moveTo(0, 68);
    hctx.quadraticCurveTo(22, 92, 16, 132);
    hctx.lineTo(0, 132);
    hctx.closePath();
    hctx.fill();

    hctx.beginPath();
    hctx.moveTo(128, 68);
    hctx.quadraticCurveTo(106, 92, 112, 132);
    hctx.lineTo(128, 132);
    hctx.closePath();
    hctx.fill();
  } else {
    // Tapered natural sideburns for male characters
    hctx.fillRect(16, 68, 9, 36);
    hctx.fillRect(103, 68, 9, 36);
  }

  // Soft under-chin & nose-bridge shading (subtle depth, no flat 2D eyes/mouth behind 3D features)
  const noseShade = hctx.createLinearGradient(58, 116, 70, 116);
  noseShade.addColorStop(0, 'rgba(115, 65, 38, 0.0)');
  noseShade.addColorStop(0.5, 'rgba(115, 65, 38, 0.12)');
  noseShade.addColorStop(1, 'rgba(115, 65, 38, 0.0)');
  hctx.fillStyle = noseShade;
  hctx.fillRect(58, 114, 12, 22);

  // Subtle beard / stubble shading for bearded NPCs
  if (p.beard) {
    hctx.fillStyle = 'rgba(34, 26, 22, 0.36)';
    hctx.beginPath();
    hctx.arc(64, 152, 22, 0, Math.PI, false);
    hctx.fill();
    hctx.fillRect(46, 144, 36, 5);
  }

  const headTex = configureCrispTexture(new THREE.CanvasTexture(hc), anisotropy);

  return { torsoTex, legsTex, headTex };
}

export function createButcherShowcaseTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  // Crisp cold LED cabinet interior
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(0.65, '#e2e8f0');
  bg.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Hanging Antakya sucuk strings along upper rail
  ctx.fillStyle = '#475569';
  ctx.fillRect(10, 18, 492, 6);
  for (let x = 32; x < 480; x += 42) {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(x, 24, 16, 46);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x + 3, 28, 10, 38);
  }

  // Stainless steel trays of fresh red meat, lamb chops, minced meat & steak cuts!
  const trayLabels = ['KUZU PİRZOLA', 'DANA KIYMA', 'ANTRİKOT', 'KASAP KÖFTE'];
  for (let i = 0; i < 4; i++) {
    const tx = 14 + i * 123;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tx, 96, 112, 118);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(tx + 4, 100, 104, 110);

    // Sculpted meat cuts inside each illuminated tray
    if (i === 0) {
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = '#be123c';
        ctx.beginPath();
        ctx.ellipse(tx + 24 + k * 20, 148, 12, 24, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef2f2';
        ctx.fillRect(tx + 20 + k * 20, 124, 6, 18);
      }
    } else if (i === 1) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(tx + 56, 152, 34, Math.PI, 0, false);
      ctx.fill();
      ctx.fillStyle = '#f87171';
      for (let m = 0; m < 18; m++) {
        ctx.fillRect(tx + 28 + (m * 7) % 52, 130 + (m * 5) % 18, 4, 3);
      }
    } else if (i === 2) {
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(tx + 14 + k * 28, 120, 22, 54);
        ctx.fillStyle = '#fecdd3';
        ctx.fillRect(tx + 18 + k * 28, 128, 14, 6);
      }
    } else {
      for (let r = 0; r < 2; r++) {
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = '#b91c1c';
          ctx.beginPath();
          ctx.arc(tx + 22 + k * 22, 132 + r * 26, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Yellow butcher price tag
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tx + 8, 186, 96, 22);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(trayLabels[i], tx + 56, 201);
  }

  // Subtle green butcher parsley garnish strip & glass reflection streak
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(14, 224, 484, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(60, 256);
  ctx.lineTo(-10, 256);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createModernGlassTexture(anisotropy: number, baseHex = '#1e3a5f'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Curtain-wall aluminum grid & glowing warm/cool glass panes
  const cols = 4;
  const rows = 4;
  const cw = 256 / cols;
  const ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const lit = (r * 7 + col * 11) % 3 !== 0;
      const g = ctx.createLinearGradient(col * cw, r * ch, (col + 1) * cw, (r + 1) * ch);
      if (lit) {
        g.addColorStop(0, '#dff2fe');
        g.addColorStop(0.45, '#7dd3fc');
        g.addColorStop(1, '#0284c7');
      } else {
        g.addColorStop(0, '#475569');
        g.addColorStop(0.55, '#1e293b');
        g.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = g;
      ctx.fillRect(col * cw + 5, r * ch + 6, cw - 10, ch - 12);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(col * cw + 6, r * ch + 7, cw - 12, 4);
    }
  }

  // Horizontal concrete/aluminum floor spandrel bands
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < rows; r++) {
    ctx.fillRect(0, r * ch, 256, 6);
  }

  return finalizeColorTexture(c, anisotropy, 2, 3);
}

export function createMarketAisleTexture(anisotropy: number, accentHex = '#1d4ed8'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 256);

  // Top aisle header banner
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GIDA · SÜT · İÇECEK · ATIŞTIRMALIK', 256, 23);

  const packPalette = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#0891b2'];
  for (let row = 0; row < 3; row++) {
    const sy = 44 + row * 68;
    ctx.fillStyle = '#475569';
    ctx.fillRect(10, sy + 50, 492, 8);
    for (let col = 0; col < 12; col++) {
      const px = 18 + col * 40;
      ctx.fillStyle = packPalette[(row * 3 + col) % packPalette.length];
      ctx.fillRect(px, sy + 8, 30, 42);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 4, sy + 16, 22, 14);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createPosCheckoutTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(12, 12, 232, 42);
  ctx.fillStyle = '#052e16';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KASA · BARKOD', 128, 40);

  // Red barcode laser & receipt roll
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(42, 74, 80, 6);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(148, 64, 68, 46);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('HOŞGELDİNİZ', 182, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createHomeTvTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 144);
  const grad = ctx.createLinearGradient(0, 0, 256, 144);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1d4ed8');
  grad.addColorStop(1, '#dc2626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 144);

  // News ticker & live broadcast graphics
  ctx.fillStyle = '#facc15';
  ctx.fillRect(14, 14, 84, 24);
  ctx.fillStyle = '#111827';
  ctx.font = '900 13px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HATAY TV', 56, 30);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('ANTAKYA AKŞAM HABERLERİ', 128, 78);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 114, 256, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('CANLI YAYIN · HAVA AÇIK 24°C', 128, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSidewalkTileTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#9f937f';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 8;
  const rows = 8;
  const w = 256 / cols;
  const h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (w * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = 194 + ((r * 19 + col * 31) % 24);
      const isAccent = (r + col) % 7 === 0;
      const px = col * w + off + 1.5;
      const py = r * h + 1.5;
      ctx.fillStyle = isAccent
        ? `rgb(${shade - 18}, ${shade - 26}, ${shade - 34})`
        : `rgb(${shade}, ${shade - 7}, ${shade - 16})`;
      ctx.fillRect(px, py, w - 3, h - 3);
      ctx.fillStyle = 'rgba(255, 252, 245, 0.22)';
      ctx.fillRect(px, py, w - 3, 2);
    }
  }
  return finalizeColorTexture(c, anisotropy, 6, 6);
}

export function createGrassParkTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#477a38';
  ctx.fillRect(0, 0, 256, 256);

  // Soft sunlit meadow patches + crisp grass blades
  for (let i = 0; i < 65; i++) {
    const x = (i * 113) % 256;
    const y = (i * 197) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(132, 189, 78, 0.24)' : 'rgba(42, 84, 34, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, 14 + (i % 10), 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 720; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139 + Math.floor(i / 64) * 19) % 256;
    const g = 110 + ((i * 29) % 52);
    ctx.fillStyle = `rgb(${Math.round(g * 0.56)}, ${g}, ${Math.round(g * 0.40)})`;
    ctx.fillRect(x, y, 2, 4);
  }
  return finalizeColorTexture(c, anisotropy, 5, 5);
}

export function createNeonSignTexture(
  title: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 128);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 64, 464);

  return configureCrispTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createPrayerCarpetTexture(anisotropy: number, baseHex = '#991b1b'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven rug fibers
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }

  // Traditional Ottoman Saf (prayer row) arches repeated cleanly
  const rows = 4;
  const cols = 4;
  const rw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = r * rh;
    // Gold saf alignment strip
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, y0 + 2, 256, 3);
    for (let col = 0; col < cols; col++) {
      const x0 = col * rw;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + 5, y0 + 8, rw - 10, rh - 12);

      // Pointed Mihrab arch inside each prayer mat space
      ctx.beginPath();
      ctx.moveTo(x0 + 12, y0 + rh - 8);
      ctx.lineTo(x0 + 12, y0 + 26);
      ctx.quadraticCurveTo(x0 + rw * 0.5, y0 + 10, x0 + rw - 12, y0 + 26);
      ctx.lineTo(x0 + rw - 12, y0 + rh - 8);
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Floral medallion
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.beginPath();
      ctx.arc(x0 + rw * 0.5, y0 + rh * 0.58, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeColorTexture(c, anisotropy, 2, 2);
}

export function createMosqueTileTexture(anisotropy: number, accentHex = '#0284c7'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);

  const n = 4;
  const sz = 256 / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const x = col * sz;
      const y = r * sz;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, sz - 2, sz - 2);

      // İznik geometric 8-point star motif
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(x + sz * 0.5, y + sz * 0.5, sz * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + sz * 0.28, y + sz * 0.28, sz * 0.44, sz * 0.44);

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + sz * 0.5, y + sz * 0.5, sz * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeColorTexture(c, anisotropy, 2, 2);
}

export function createMonumentPlaqueTexture(
  anisotropy: number,
  title: string,
  inscription: string
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#1c1917');
  bg.addColorStop(1, '#292524');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 468, 212);

  // Subtle crescent & star emblem at top
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(216, 36, 80, 38);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(248, 55, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.arc(252, 55, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(266, 55, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 116, 440);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`"${inscription}"`, 256, 174, 444);

  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText('MUSTAFA KEMAL ATATÜRK · ANTAKYA', 256, 216, 430);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createFacilitySignTexture(
  anisotropy: number,
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  textColor = '#ffffff'
): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 128);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 7;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = textColor;
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 46 : 64, 470);

  if (subtitle) {
    ctx.fillStyle = borderHex;
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(subtitle, 256, 92, 464);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createKuyumcuShowcaseTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, '#2c1810');
  bg.addColorStop(0.65, '#451a03');
  bg.addColorStop(1, '#78350f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);

  // Velvet gold jewelry display stands & glowing gold necklaces/bracelets
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(16, 74, 224, 38);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 236, 108);

  const goldColors = ['#fde047', '#facc15', '#f59e0b'];
  for (let i = 0; i < 6; i++) {
    const gx = 36 + i * 36;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx - 12, 42, 24, 36);
    ctx.strokeStyle = goldColors[i % goldColors.length];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, 56, 8, 0, Math.PI, false);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(gx, 88, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('22 AYAR BİLEZİK · KUYUMCU', 128, 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createTelefoncuShowcaseTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  const bg = ctx.createLinearGradient(0, 0, 256, 128);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 240, 112);

  // Smartphone displays in vitrine
  const screenColors = ['#38bdf8', '#22d3ee', '#818cf8', '#34d399', '#f472b6'];
  for (let i = 0; i < 5; i++) {
    const px = 26 + i * 44;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, 42, 28, 52);
    ctx.fillStyle = screenColors[i];
    ctx.fillRect(px + 3, 47, 22, 40);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 6, 54, 16, 4);
  }

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '900 14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AKILLI TELEFON · TAMİR · HAT', 128, 27);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}





