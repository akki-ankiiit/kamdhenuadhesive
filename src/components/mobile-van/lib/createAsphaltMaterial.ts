import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
} from "three";

const SIZE = 512;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise with `cells` lattice cells across the texture. */
function valueNoise(rand: () => number, cells: number) {
  const lattice = new Float32Array(cells * cells);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand();
  const field = new Float32Array(SIZE * SIZE);
  const fade = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < SIZE; y++) {
    const fy = (y / SIZE) * cells;
    const y0 = Math.floor(fy);
    const ty = fade(fy - y0);
    for (let x = 0; x < SIZE; x++) {
      const fx = (x / SIZE) * cells;
      const x0 = Math.floor(fx);
      const tx = fade(fx - x0);
      const a = lattice[(y0 % cells) * cells + (x0 % cells)];
      const b = lattice[(y0 % cells) * cells + ((x0 + 1) % cells)];
      const c = lattice[((y0 + 1) % cells) * cells + (x0 % cells)];
      const d = lattice[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
      field[y * SIZE + x] =
        a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }
  return field;
}

function texture(
  canvas: HTMLCanvasElement,
  colorSpace: typeof SRGBColorSpace | typeof NoColorSpace,
  anisotropy: number,
) {
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = colorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = anisotropy;
  return t;
}

/**
 * Original, deterministic asphalt: fine aggregate, broad tonal variation and a few worn patches.
 * Built once; textures wrap seamlessly and are sampled in world units by the road UVs.
 */
export function createAsphaltMaterial(maxAnisotropy = 8) {
  const rand = seeded(20240611);
  const broad = valueNoise(rand, 4);
  const mid = valueNoise(rand, 16);
  const fine = valueNoise(rand, 128);
  const grain = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < 15000; i++) {
    const cx = Math.floor(rand() * SIZE);
    const cy = Math.floor(rand() * SIZE);
    const r = 0.7 + rand() * 1.5;
    const h = 0.35 + rand() * 0.65;
    const reach = Math.ceil(r);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > r) continue;
        const x = (cx + dx + SIZE) % SIZE;
        const y = (cy + dy + SIZE) % SIZE;
        const v = h * (1 - (dist / r) ** 2 * 0.6);
        if (v > grain[y * SIZE + x]) grain[y * SIZE + x] = v;
      }
    }
  }
  const height = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < height.length; i++)
    height[i] =
      grain[i] * 0.62 + fine[i] * 0.22 + mid[i] * 0.1 + broad[i] * 0.06;

  const canvases = [0, 1, 2].map(() => {
    const c = document.createElement("canvas");
    c.width = c.height = SIZE;
    return c;
  });
  const [color, rough, normal] = canvases;
  const images = canvases.map((c) =>
    c.getContext("2d")!.createImageData(SIZE, SIZE),
  );
  const [cImg, rImg, nImg] = images;

  const base = [0x22, 0x23, 0x25];
  const light = [0x30, 0x31, 0x34];
  const stone = [0x50, 0x51, 0x55];
  const strength = 2.6;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const o = i * 4;
      const g = grain[i];
      const wear = Math.max(0, broad[i] - 0.62) * 2.2;
      const tone = Math.min(
        1,
        0.25 + mid[i] * 0.45 + fine[i] * 0.3 + wear * 0.5,
      );
      const stoneMix = Math.max(0, g - 0.78) * 2.2;
      for (let k = 0; k < 3; k++) {
        const v = base[k] + (light[k] - base[k]) * tone;
        cImg.data[o + k] = Math.round(v + (stone[k] - v) * stoneMix);
      }
      cImg.data[o + 3] = 255;
      const r = Math.min(
        1,
        Math.max(0.7, 0.93 - wear * 0.1 - g * 0.05 + (fine[i] - 0.5) * 0.08),
      );
      rImg.data[o] = rImg.data[o + 1] = rImg.data[o + 2] = Math.round(r * 255);
      rImg.data[o + 3] = 255;
      const hl = height[y * SIZE + ((x - 1 + SIZE) % SIZE)];
      const hr = height[y * SIZE + ((x + 1) % SIZE)];
      const hu = height[((y - 1 + SIZE) % SIZE) * SIZE + x];
      const hd = height[((y + 1) % SIZE) * SIZE + x];
      const nx = (hl - hr) * strength;
      const ny = (hu - hd) * strength;
      const len = Math.hypot(nx, ny, 1);
      nImg.data[o] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      nImg.data[o + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      nImg.data[o + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      nImg.data[o + 3] = 255;
    }
  }
  canvases.forEach((c, i) => c.getContext("2d")!.putImageData(images[i], 0, 0));

  const map = texture(color, SRGBColorSpace, maxAnisotropy);
  const roughnessMap = texture(rough, NoColorSpace, maxAnisotropy);
  const normalMap = texture(normal, NoColorSpace, maxAnisotropy);
  const material = new MeshStandardMaterial({
    map,
    roughnessMap,
    roughness: 1,
    metalness: 0,
    normalMap,
    normalScale: new Vector2(0.28, 0.28),
  });
  const dispose = () => {
    map.dispose();
    roughnessMap.dispose();
    normalMap.dispose();
    material.dispose();
  };
  return { material, dispose };
}
