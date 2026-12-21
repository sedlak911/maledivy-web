import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

/** hue, saturation and lightness of a colour, each 0 to 1 */
function hsl(r: number, g: number, b: number): [number, number, number] {
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}

const hex = (h: number, s: number, l: number): string => {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h * 12) % 12;
    const value = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

/** the hues are gathered in this many parts of the colour circle */
const HUES = 12;

/**
 * The light a picture throws into a dark room, from its pixels (RGB, one after another): the hue
 * most of its lively and bright parts share, never an average of two (a fire in a blue dusk would
 * light the hall grey). Neither near black nor glaring, so a night photo still lights the seats
 * and a foggy one does not bleach them.
 */
export function lightOf(pixels: Uint8Array | Buffer): string {
  const parts = Array.from({ length: HUES }, () => ({ weight: 0, rgb: [0, 0, 0] }));
  for (let i = 0; i + 2 < pixels.length; i += 3) {
    const rgb = [pixels[i]! / 255, pixels[i + 1]! / 255, pixels[i + 2]! / 255] as const;
    const [h, s, l] = hsl(...rgb);
    // what is bright and has a colour counts; a little of everything does, for a photo in greys
    const weight = 0.001 + s * l * l;
    const part = parts[Math.floor(h * HUES) % HUES]!;
    part.weight += weight;
    rgb.forEach((value, k) => (part.rgb[k]! += value * weight));
  }
  const most = parts.reduce((best, part) => (part.weight > best.weight ? part : best));
  const [r, g, b] = most.rgb.map((sum) => sum / most.weight) as [number, number, number];
  const [h, s, l] = hsl(r, g, b);
  return hex(h, Math.min(0.7, s), Math.min(0.68, Math.max(0.5, l * 1.2)));
}

const known = new Map<string, Promise<string>>();

/** The light of a photo of the album, read from its file when the site is built. */
export function photoLight(image: ImageMetadata): Promise<string> | undefined {
  const { fsPath } = image as ImageMetadata & { fsPath?: string };
  if (!fsPath) return undefined;
  const light =
    known.get(fsPath) ??
    sharp(fsPath)
      .resize(32, 32, { fit: 'fill' })
      .flatten({ background: '#000' })
      .toColourspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer()
      .then(lightOf);
  known.set(fsPath, light);
  return light;
}
