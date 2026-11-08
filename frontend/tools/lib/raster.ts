/**
 * Binary raster primitives for build-time generators: connected components, Euclidean distance
 * transform (Felzenszwalb & Huttenlocher) and the morphology built on it. Everything works on a
 * plain Uint8Array mask (1 = foreground) so a 3600 px logo stays fast and allocation-light.
 */

export interface Mask {
  data: Uint8Array;
  width: number;
  height: number;
}

const invert = (m: Mask): Mask => ({
  data: m.data.map((v) => (v ? 0 : 1)),
  width: m.width,
  height: m.height,
});

/** 4-connected components; labels are 1-based (0 = background), areas[label − 1] is its size. */
export function labelComponents(m: Mask): { labels: Int32Array; count: number; areas: number[] } {
  const { data, width, height } = m;
  const labels = new Int32Array(data.length);
  const areas: number[] = [];
  const stack: number[] = [];
  for (let start = 0; start < data.length; start++) {
    if (!data[start] || labels[start]) continue;
    const label = areas.length + 1;
    let area = 0;
    labels[start] = label;
    stack.push(start);
    while (stack.length > 0) {
      const i = stack.pop()!;
      area++;
      const x = i % width;
      const y = (i - x) / width;
      const visit = (j: number) => {
        if (data[j] && !labels[j]) {
          labels[j] = label;
          stack.push(j);
        }
      };
      if (x > 0) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (y > 0) visit(i - width);
      if (y < height - 1) visit(i + width);
    }
    areas.push(area);
  }
  return { labels, count: areas.length, areas };
}

/** Drop components smaller than minShare of the whole foreground. */
export function removeIslands(m: Mask, minShare: number): Mask {
  const { labels, areas } = labelComponents(m);
  const total = areas.reduce((a, b) => a + b, 0);
  const keep = areas.map((a) => a >= minShare * total);
  const data = new Uint8Array(m.data.length);
  for (let i = 0; i < data.length; i++) if (labels[i] && keep[labels[i] - 1]) data[i] = 1;
  return { data, width: m.width, height: m.height };
}

/** Background components that do not reach the image border. */
function holeLabels(m: Mask): { labels: Int32Array; isHole: boolean[] } {
  const { labels, areas } = labelComponents(invert(m));
  const isHole = areas.map(() => true);
  const { width, height } = m;
  const touch = (i: number) => {
    if (labels[i]) isHole[labels[i] - 1] = false;
  };
  for (let x = 0; x < width; x++) {
    touch(x);
    touch((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    touch(y * width);
    touch(y * width + width - 1);
  }
  return { labels, isHole };
}

export function countHoles(m: Mask): number {
  return holeLabels(m).isHole.filter(Boolean).length;
}

export function fillHoles(m: Mask): Mask {
  const { labels, isHole } = holeLabels(m);
  const data = Uint8Array.from(m.data);
  for (let i = 0; i < data.length; i++) if (labels[i] && isHole[labels[i] - 1]) data[i] = 1;
  return { data, width: m.width, height: m.height };
}

/** One pass of the 1-D squared distance transform over the lower envelope of parabolas. */
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    if (f[q] === Infinity) continue;
    if (f[v[k]] === Infinity) {
      v[k] = q;
      continue;
    }
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const dx = q - v[k];
    d[q] = f[v[k]] === Infinity ? Infinity : dx * dx + f[v[k]];
  }
}

/** Euclidean distance of every pixel to the nearest foreground pixel; 0 inside the foreground. */
export function distanceTransform(m: Mask): Float32Array {
  const { data, width, height } = m;
  const size = Math.max(width, height);
  const f = new Float64Array(size);
  const d = new Float64Array(size);
  const v = new Int32Array(size);
  const z = new Float64Array(size + 1);
  const sq = new Float64Array(data.length);
  for (let i = 0; i < data.length; i++) sq[i] = data[i] ? 0 : Infinity;

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) f[y] = sq[y * width + x];
    edt1d(f, height, d, v, z);
    for (let y = 0; y < height; y++) sq[y * width + x] = d[y];
  }
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) f[x] = sq[row + x];
    edt1d(f, width, d, v, z);
    for (let x = 0; x < width; x++) sq[row + x] = d[x];
  }
  const out = new Float32Array(data.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(sq[i]);
  return out;
}

/** Positive outside, negative inside: dt(m) − dt(¬m). */
export function signedDistance(m: Mask): Float32Array {
  const outside = distanceTransform(m);
  const inside = distanceTransform(invert(m));
  const out = new Float32Array(outside.length);
  for (let i = 0; i < out.length; i++) out[i] = outside[i] - inside[i];
  return out;
}

export function dilate(m: Mask, r: number): Mask {
  const dt = distanceTransform(m);
  const data = new Uint8Array(m.data.length);
  for (let i = 0; i < data.length; i++) data[i] = dt[i] <= r ? 1 : 0;
  return { data, width: m.width, height: m.height };
}

export function erode(m: Mask, r: number): Mask {
  return invert(dilate(invert(m), r));
}

export function open(m: Mask, r: number): Mask {
  return dilate(erode(m, r), r);
}

export function close(m: Mask, r: number): Mask {
  return erode(dilate(m, r), r);
}
