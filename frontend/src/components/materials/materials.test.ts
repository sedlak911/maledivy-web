import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import PaperButton from '../PaperButton.astro';
import Cardboard from './Cardboard.astro';
import DroneShot from './DroneShot.astro';
import DslrShot from './DslrShot.astro';
import FilmStrip from './FilmStrip.astro';
import GoProShot from './GoProShot.astro';
import Instax from './Instax.astro';
import Paper from './Paper.astro';
import Rip from './Rip.astro';
import { sharedCuts } from './shapes';
import { parseCss } from '../../../tools/lib/css-walk';
import { photoFor } from '../../lib/photos';
import {
  CLASSIC_CAPTION_LINE,
  INSTAX_BORDER,
  castLift,
  classicPrint,
  normalizePath,
  pageSeed,
  printFrameRatio,
  sweptHull,
} from './types';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (
  component: Parameters<AstroContainer['renderToString']>[0],
  props: Record<string, unknown>,
) => container.renderToString(component, { props, slots: { default: 'obsah' } });

/** the numbers of the `<n>w` descriptors in the srcset of the <img>, in order */
const imgSrcsetWidths = (html: string): number[] =>
  [...(/<img[^>]*\ssrcset="([^"]*)"/.exec(html)?.[1] ?? '').matchAll(/\s(\d+)w\b/g)].map((m) =>
    Number(m[1]),
  );

describe('Instax defaults', () => {
  it('an Instax without widths and sizes asks for 320, 640 and 960 px', async () => {
    const html = await render(Instax, { src: photoFor('sample-instax.jpg'), alt: 'a' }); // 1200 px wide
    expect(imgSrcsetWidths(html)).toEqual([320, 640, 960]);
    expect(html).toContain('sizes="(max-width: 640px) 90vw, 420px"');
  });
});

describe('Paper', () => {
  it('renders a shaped piece with lift, tilt, edge and an inline SVG mask', async () => {
    const html = await render(Paper, { shape: 'cloud', color: 'sky', lift: 2, tilt: 'sm' });
    expect(html).toMatch(
      /class="[^"]*\bm\b[^"]*\bm-paper\b[^"]*\blift-2\b[^"]*\btilt-sm\b[^"]*\bedge-cut\b/,
    );
    expect(html).toContain('--paper-color: var(--paper-sky)');
    expect(html).toMatch(
      /--mask:\s*url\(&quot;data:image\/svg\+xml|--mask:\s*url\("data:image\/svg\+xml/,
    );
    expect(html).toContain('obsah');
  });

  it('falls back to a rectangular sheet when neither shape nor cutout is given', async () => {
    const html = await render(Paper, { color: 'cream', lift: 1 });
    expect(html).toContain('m-paper--sheet');
    expect(html).not.toContain('--mask:');
  });

  it('uses a raster cutout when given one', async () => {
    const html = await render(Paper, { cutout: '/media/test.png', lift: 2 });
    expect(html).toContain('m-paper--cutout');
    expect(html).toMatch(/--mask: url\((&quot;|&#34;|")\/media\/test\.png/);
  });

  it('rejects an unknown shape name at render time', async () => {
    await expect(render(Paper, { shape: 'nope' })).rejects.toThrow(/unknown shape/i);
  });

  it('rejects lift 4–5 unless the piece is declared static', async () => {
    await expect(render(Paper, { shape: 'beach', lift: 4 })).rejects.toThrow(/static/);
    await expect(render(Paper, { shape: 'beach', lift: 4, static: true })).resolves.toContain(
      'lift-4',
    );
  });

  it('applies the tilt sign as a custom property', async () => {
    const html = await render(Paper, { tilt: 'md', tiltSign: -1 });
    expect(html).toContain('--tilt-sign: -1');
  });

  it('a relief sheet gets the relief modifier (spec § 4.1: the big content sheet)', async () => {
    const html = await render(Paper, { color: 'cream', lift: 1, relief: true });
    expect(html).toContain('m-paper--relief');
    expect(await render(Paper, { color: 'cream', lift: 1 })).not.toContain('m-paper--relief');
  });

  it('relief is refused on shapes and cutouts (only the table and the sheet carry it)', async () => {
    await expect(render(Paper, { shape: 'cloud', relief: true })).rejects.toThrow(/relief/);
    await expect(render(Paper, { cutout: '/media/x.png', relief: true })).rejects.toThrow(/relief/);
  });
});

describe('Paper sheets are never ruler-straight (review 2026-11-08)', () => {
  it('carries a seeded scissor polygon for clip-path', async () => {
    const html = await render(Paper, { color: 'cream', lift: 1, seed: 5 });
    expect(html).toMatch(/--cut:\s*polygon\(/);
    const again = await render(Paper, { color: 'cream', lift: 1, seed: 5 });
    expect(again.match(/--cut:\s*(polygon\([^;"]+\))/)![1]).toBe(
      html.match(/--cut:\s*(polygon\([^;"]+\))/)![1],
    );
    const other = await render(Paper, { color: 'cream', lift: 1, seed: 6 });
    expect(other).not.toContain(html.match(/--cut:\s*(polygon\([^;"]+\))/)![1]);
  });

  it('torn and deckle sheets pick a strip variant by seed and bring the rim; pinking has none', async () => {
    const torn = await render(Paper, { edge: 'torn', seed: 1 });
    expect(torn).toMatch(/--strip-top:\s*var\(--edge-torn-top-[123]\)/);
    expect(torn).toMatch(/--strip-rim-top:\s*var\(--edge-torn-rim-top-[123]\)/);
    expect(torn).toContain('m__rim');
    const deckle = await render(Paper, { edge: 'deckle', seed: 1 });
    expect(deckle).toMatch(/--strip-top:\s*var\(--edge-deckle-top-[123]\)/);
    expect(deckle).toMatch(/--strip-rim-top:\s*var\(--edge-deckle-rim-top-[123]\)/);
    expect(deckle).toContain('m__rim');
    expect(deckle).toContain('--strip-depth: var(--edge-deckle-depth)');
    const pinking = await render(Paper, { edge: 'pinking', seed: 1 });
    expect(pinking).not.toContain('m__rim');
    expect(pinking).not.toContain('--strip-rim-top');
  });

  it('torn shape brings its own rim mask', async () => {
    const html = await render(Paper, { shape: 'cloud', edge: 'torn' });
    expect(html).toContain('m__rim');
    expect(html).toMatch(/--mask-rim:\s*url\(/);
  });
});

describe('Cardboard', () => {
  it('renders the visible thickness edge and defaults to a static high lift', async () => {
    const html = await render(Cardboard, { shape: 'beach', color: 'sand' });
    expect(html).toContain('m-cardboard');
    expect(html).toContain('m__edge');
    expect(html).toContain('lift-4');
  });

  it('sheets get two mitred faces (left and bottom) and default to kraft', async () => {
    const html = await render(Cardboard, {});
    expect(html).toContain('m__edge-left');
    expect(html).toContain('m__edge-bottom');
    expect(html).toContain('--paper-color: var(--paper-kraft)');
    expect(html).toMatch(/--cut:\s*polygon\(/);
  });

  it('a bought board is cut straight: no scissor polygon, no face polygons, still a flute', async () => {
    const html = await render(Cardboard, { edge: 'straight', lift: 3, static: true, seed: 9 });
    expect(html).toMatch(/class="[^"]*\bm-cardboard--sheet\b[^"]*\bedge-straight\b/);
    expect(html).toContain('m__edge-left');
    expect(html).toContain('m__edge-bottom');
    expect(html).not.toContain('--cut:');
    expect(html).not.toContain('--face-left:');
    expect(html).not.toContain('--face-bottom:');
    expect(html).toMatch(/--flute-x:\s*\d+px/);
    expect(html).toContain('--paper-color: var(--paper-kraft)');
  });

  it('only a sheet can be cut straight', async () => {
    await expect(render(Cardboard, { shape: 'beach', edge: 'straight' })).rejects.toThrow(
      /straight/,
    );
  });

  it('a window is cut out of a scissor-cut sheet only (a picture frame)', async () => {
    const windowMask = `url("data:image/svg+xml,x")`;
    const html = await render(Cardboard, { color: 'coral', lift: 5, seed: 3, windowMask });
    expect(html).toMatch(/class="[^"]*\bm-cardboard--sheet\b[^"]*\bm-cardboard--window\b/);
    expect(html).toContain(`--mask-window: ${windowMask}`.replace(/"/g, '&quot;'));
    expect(await render(Cardboard, { seed: 3 })).not.toContain('m-cardboard--window');
    // a bought board is too tall for a mask in Safari, a shape has a mask of its own already
    for (const other of [{ edge: 'straight', lift: 3 }, { shape: 'beach' }]) {
      await expect(render(Cardboard, { ...other, windowMask })).rejects.toThrow(/window/);
    }
  });
});

describe('seeds (review 2: B13)', () => {
  const url = (path: string) => ({ request: new Request(`http://localhost${path}`) });
  const cut = (html: string) => html.match(/--cut:\s*polygon\([^)]*\)/)![0];

  it('are a function of the page path and the position on the page, not of build order', async () => {
    const a1 = await container.renderToString(Paper, { ...url('/a'), locals: {} });
    const a2 = await container.renderToString(Paper, { ...url('/a'), locals: {} });
    expect(cut(a1)).toBe(cut(a2));
    const locals = {};
    const first = await container.renderToString(Paper, { ...url('/a'), locals });
    const second = await container.renderToString(Paper, { ...url('/a'), locals });
    expect(cut(first)).not.toBe(cut(second));
    const b = await container.renderToString(Paper, { ...url('/b'), locals: {} });
    expect(cut(b)).not.toBe(cut(a1));
  });

  it('alternate the default tilt sign between neighbours', async () => {
    const locals = {};
    const signs: string[] = [];
    for (let i = 0; i < 4; i++) {
      const html = await container.renderToString(Paper, {
        ...url('/a'),
        locals,
        props: { tilt: 'sm' },
      });
      signs.push(html.match(/--tilt-sign:\s*(-?1)/)![1]);
    }
    expect(new Set(signs).size).toBe(2);
    expect(signs[0]).not.toBe(signs[1]);
  });
});

describe('strip phase (review 4: D3)', () => {
  it('two torn sheets never share the same tear: a seeded --strip-x of 0–1919 px', async () => {
    const a = await render(Paper, { edge: 'torn', seed: 1 });
    const b = await render(Paper, { edge: 'torn', seed: 4 }); // same variant (1 + seed % 3)
    const x = (html: string) => html.match(/--strip-x:\s*(\d+)px/)!;
    expect(x(a)).not.toBeNull();
    expect(+x(a)[1]).toBeGreaterThanOrEqual(0);
    expect(+x(a)[1]).toBeLessThanOrEqual(1919);
    expect(x(a)[1]).not.toBe(x(b)[1]);
    const cut = await render(Paper, { edge: 'cut', seed: 1 });
    expect(cut).not.toContain('--strip-x');
  });
});

describe('instax gloss band (review 6)', () => {
  it('a drawn print holds its drawing in the window and no picture', async () => {
    const html = await container.renderToString(Instax, {
      props: { alt: '' },
      slots: { drawing: '<svg class="drawing" viewBox="0 0 100 100"></svg>' },
    });
    expect(html).toContain('class="drawing"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<picture');
  });

  it('a print without a photo or a drawing stops the build', async () => {
    await expect(render(Instax, { alt: 'a' })).rejects.toThrow(/Instax/);
  });

  it('each print places the gloss band by seed: start 30–55 %, alpha .08–.14', async () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const html = await render(Instax, { src: '/media/sample.jpg', alt: 'a', seed });
      const at = +html.match(/--gloss-at:\s*([\d.]+)%/)![1];
      const alpha = +html.match(/--gloss-alpha:\s*([\d.]+)/)![1];
      expect(at).toBeGreaterThanOrEqual(30);
      expect(at).toBeLessThanOrEqual(55);
      expect(alpha).toBeGreaterThanOrEqual(0.08);
      expect(alpha).toBeLessThanOrEqual(0.14);
      seen.add(`${at}/${alpha}`);
    }
    expect(seen.size).toBe(6);
  });
});

describe('cut shape variants (review 5: E2)', () => {
  it('copies of one shape may share its outlines, written once round them', async () => {
    const once = sharedCuts('palm-leaf');
    // the value of --mask, its quotes unescaped as the browser reads them
    const maskOf = (html: string) =>
      / --mask: (url\(&quot;.*?&quot;\)|var\([^)]+\))/
        .exec(html)![1]!
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'");
    for (const seed of [1, 2, 3, 4]) {
      const alone = maskOf(await render(Paper, { shape: 'palm-leaf', seed }));
      const copy = maskOf(await render(Paper, { shape: 'palm-leaf', seed, shared: true }));
      const name = /^var\((--mask-palm-leaf-[123])\)$/.exec(copy)![1]!;
      expect(once).toContain(`${name}: ${alone}`);
    }
    await expect(render(Paper, { shared: true })).rejects.toThrow(/shared/);
    await expect(render(Paper, { shape: 'palm-leaf', edge: 'torn', shared: true })).rejects.toThrow(
      /shared/,
    );
  });

  it('a cut shape picks one of three outlines by seed; torn shapes keep their rim', async () => {
    const mask = (html: string) => html.match(/--mask:\s*url\(([^)]+)\)/)![1];
    const a = await render(Paper, { shape: 'coconut', color: 'wood', seed: 1 });
    const b = await render(Paper, { shape: 'coconut', color: 'wood', seed: 2 });
    const c = await render(Paper, { shape: 'coconut', color: 'wood', seed: 4 });
    expect(mask(a)).not.toBe(mask(b));
    expect(mask(a)).toBe(mask(c)); // 1 and 4 share variant 2
  });

  it('a cardboard sheet shifts the flute tile by a seeded --flute-x', async () => {
    const a = await render(Cardboard, { seed: 1 });
    const b = await render(Cardboard, { seed: 2 });
    const x = (html: string) => html.match(/--flute-x:\s*(\d+)px/)!;
    expect(x(a)).not.toBeNull();
    expect(+x(a)[1]).toBeLessThan(264);
    expect(x(a)[1]).not.toBe(x(b)[1]);
  });
});

describe('tape placement (review 4: D4)', () => {
  it('rotation −7…+5° (never level on a flat photo), left 38–62 %, width 28–40 %, all from the seed', async () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const html = await render(Instax, { src: '/media/sample.jpg', alt: 'a', seed, tilt: 'none' });
      const rot = +html.match(/--tape-rotate:\s*(-?[\d.]+)deg/)![1];
      const left = +html.match(/--tape-left:\s*([\d.]+)%/)![1];
      const width = +html.match(/--tape-width:\s*([\d.]+)%/)![1];
      expect(rot).toBeGreaterThanOrEqual(-7);
      expect(rot).toBeLessThanOrEqual(5);
      expect(Math.abs(rot)).toBeGreaterThanOrEqual(2);
      expect(left).toBeGreaterThanOrEqual(38);
      expect(left).toBeLessThanOrEqual(62);
      expect(width).toBeGreaterThanOrEqual(28);
      expect(width).toBeLessThanOrEqual(40);
      seen.add(`${rot}/${left}/${width}`);
    }
    expect(seen.size).toBe(8);
  });

  it('on screen the tape never lies within ±2° of level: the photo tilt counts (review 5)', async () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      for (const tiltSign of [1, -1] as const) {
        const html = await render(Instax, {
          src: '/media/sample.jpg',
          alt: 'a',
          seed,
          tilt: 'md',
          tiltSign,
        });
        const rot = +html.match(/--tape-rotate:\s*(-?[\d.]+)deg/)![1];
        expect(
          Math.abs(2.5 * tiltSign + rot),
          `seed ${seed} sign ${tiltSign}`,
        ).toBeGreaterThanOrEqual(2);
        expect(rot).toBeGreaterThanOrEqual(-7);
        expect(rot).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe('grain registration (review 3: C1)', () => {
  it('every piece shifts the shared tile by its own seeded offset, 0–511 px', async () => {
    const offsets: string[] = [];
    for (const [component, props] of [
      [Paper, { seed: 11 }],
      [Cardboard, { seed: 12 }],
      [Instax, { seed: 13, src: '/media/sample.jpg', alt: 'a' }],
      [PaperButton, { seed: 14 }],
    ] as const) {
      const html = await render(component, props);
      const m = html.match(/--tex-offset:\s*(-?\d+)px (-?\d+)px/);
      expect(m, `${String(component)} emits --tex-offset`).not.toBeNull();
      for (const v of [m![1], m![2]]) {
        expect(+v).toBeGreaterThanOrEqual(0);
        expect(+v).toBeLessThanOrEqual(511);
      }
      offsets.push(m![0]);
    }
    expect(new Set(offsets).size).toBe(4);
  });
});

describe('a piece of a drawing (Cutting)', () => {
  const cutout = 'data:image/svg+xml,%3Csvg/%3E';

  it('carries its colour and its outline and nothing else: there are over a hundred on a page', async () => {
    const html = await render(Paper, { cutout, color: 'palm', seed: 21, static: true });
    expect(html.match(/style="([^"]*)"/)![1]).toMatch(
      /^--paper-color: var\(--paper-palm\); --mask: url\([^)]*\)$/,
    );
  });

  it('one that leans keeps its side', async () => {
    const html = await render(Paper, { cutout, tilt: 'sm', tiltSign: -1, seed: 21 });
    expect(html).toContain('--tilt-sign: -1');
  });
});

describe('Cardboard faces', () => {
  it('a cardboard sheet gets mitred face polygons from its cut; paper does not', async () => {
    const board = await render(Cardboard, { seed: 4 });
    expect(board).toMatch(/--face-left:\s*polygon\(/);
    expect(board).toMatch(/--face-bottom:\s*polygon\(/);
    const paper = await render(Paper, { seed: 4 });
    expect(paper).not.toContain('--face-left');
  });
});

describe('Instax', () => {
  it('picks one of three whole tape masks by seed', async () => {
    const a = await render(Instax, { src: '/media/sample.jpg', alt: 'a', seed: 1 });
    const b = await render(Instax, { src: '/media/sample.jpg', alt: 'a', seed: 2 });
    expect(a).toMatch(/--tape-mask:\s*var\(--edge-tape-[123]\)/);
    expect(a.match(/--tape-mask:[^;]+/)![0]).not.toBe(b.match(/--tape-mask:[^;]+/)![0]);
  });

  it('renders a figure with the photo, alt text and caption', async () => {
    const html = await render(Instax, {
      src: '/media/sample.jpg',
      alt: 'Děti u moře',
      caption: 'Borač 2026',
      fastener: 'tape',
    });
    expect(html).toContain('<figure');
    expect(html).toContain('m-instax');
    expect(html).toContain('alt="Děti u moře"');
    expect(html).toContain('<figcaption');
    expect(html).toContain('Borač 2026');
    expect(html).toContain('fastener-tape');
  });
});

describe('photo objects (review 2026-11-08)', () => {
  it("Instax: the caption is the figure's own figcaption, outside the frame", async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'x', caption: 'Borač 2026' });
    // …</div></div><figcaption: the lift and frame close before the caption starts
    expect(html).toMatch(/<\/div>\s*<\/div>\s*<figcaption[^>]*class="[^"]*m__caption/);
  });

  it('photo objects enforce the static rule like every material', async () => {
    await expect(render(Instax, { src: '/m.jpg', alt: 'x', lift: 4 })).rejects.toThrow(/static/);
    await expect(
      render(GoProShot, { src: '/m.jpg', alt: 'x', lift: 5, static: false }),
    ).rejects.toThrow(/static/);
  });

  it('Drone has compass ticks and no text', async () => {
    const drone = await render(DroneShot, { src: '/m.jpg', alt: 'x' });
    expect(drone).toContain('m__hud-ticks');
    expect(drone).not.toMatch(/<text/);
  });
});

describe('DroneShot and GoProShot', () => {
  it('a device is a heavy object: lift 4, static, unless it sits in a moving layer', async () => {
    for (const device of [DroneShot, GoProShot]) {
      const html = await render(device, { src: '/m.jpg', alt: 'x' });
      expect(html).toMatch(/class="[^"]*\blift-4\b/);
      expect(html).toMatch(/class="[^"]*\bcast-4\b/);
      expect(html).toMatch(/class="[^"]*\bstatic\b/);
    }
  });

  it('both devices have one thickness: a bottom and a left facet, the bottom painted first', async () => {
    for (const device of [DroneShot, GoProShot]) {
      const html = await render(device, { src: '/m.jpg', alt: 'x' });
      expect(html.indexOf('m__edge-bottom')).toBeGreaterThan(-1);
      expect(html.indexOf('m__edge-bottom')).toBeLessThan(html.indexOf('m__edge-left'));
    }
  });

  it('the GoPro charge has its own ink underlay', async () => {
    const html = await render(GoProShot, { src: '/m.jpg', alt: 'x' });
    expect(html.match(/m__hud-under/g)).toHaveLength(2);
  });

  it('the drone has a slot between buttons set wide apart', async () => {
    const html = await render(DroneShot, { src: '/m.jpg', alt: 'x' });
    expect(html).toContain('m-drone__slot');
    expect(html).toMatch(/m-drone__button" style="--device-x: 31"/);
    expect(html).toMatch(/m-drone__button" style="--device-x: 67"/);
  });

  it('GoProShot is the back of a camera: panel, screen, HUD pictograms, no lens, no words', async () => {
    const html = await render(GoProShot, { src: '/m.jpg', alt: 'x' });
    for (const part of [
      'm-gopro__case',
      'm-gopro__panel',
      'm-gopro__dot',
      'm-gopro__pill',
      'm__edge-left',
      'm__edge-bottom',
      'm__hud',
    ])
      expect(html).toContain(part);
    expect(html).not.toContain('m__lens');
    expect(html).not.toMatch(/<text/);
    expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
    expect(html).toMatch(/<svg[^>]*class="[^"]*m__hud[^"]*"[^>]*aria-hidden="true"/);
  });

  it('DroneShot is a phone in a clamp on a controller: no text, no brand', async () => {
    const html = await render(DroneShot, { src: '/m.jpg', alt: 'x' });
    for (const part of ['m-drone__clamp', 'm-drone__phone', 'm-drone__body'])
      expect(html).toContain(part);
    expect(html.match(/m-drone__well/g)).toHaveLength(2);
    expect(html.match(/m-drone__button/g)).toHaveLength(2);
    expect(html.match(/m-drone__led/g)).toHaveLength(4);
    expect(html).not.toMatch(/<text/);
    expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
  });

  it('DroneShot passes objectPosition to the screen', async () => {
    const html = await render(DroneShot, { src: '/m.jpg', alt: 'x', objectPosition: '50% 20%' });
    expect(html).toContain('--object-position: 50% 20%');
  });

  it('render quiet device frames without captions', async () => {
    const drone = await render(DroneShot, { src: '/media/drone.jpg', alt: 'Tábořiště z dronu' });
    expect(drone).toContain('m-drone');
    expect(drone).toContain('alt="Tábořiště z dronu"');
    expect(drone).not.toContain('<figcaption');
    const gopro = await render(GoProShot, { src: '/media/gopro.jpg', alt: 'Skok do vody' });
    expect(gopro).toContain('m-gopro');
    expect(gopro).toContain('alt="Skok do vody"');
  });
});

describe('PaperButton (review 2026-11-08: one shadow system, cut defined once, stitched inset)', () => {
  it('carries its paper and shadow on a static lift span with the cut polygon defined once', async () => {
    const html = await render(PaperButton, { href: '/x', seed: 3 });
    expect(html).toContain('paper-button__lift');
    expect(html).toMatch(/--btn-cut:\s*polygon\(/);
    expect(html).toContain('paper-button__stitch');
    expect(html).toMatch(/<rect [^>]*stroke-dasharray/);
    expect(html).toContain('vector-effect="non-scaling-stroke"');
  });
});

describe('Instax peg', () => {
  it('reads as a beech peg: four grain lines, a jaw, two steel wraps', async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'x', fastener: 'peg' });
    const grain = html.match(
      /class="m__peg-grain"[^>]*d="([^"]+)"|d="([^"]+)"[^>]*class="m__peg-grain"/,
    )!;
    expect((grain[1] ?? grain[2]).match(/M/g)).toHaveLength(4);
    expect(html).toContain('m__peg-jaw');
    expect(html.match(/m__fastener-spring/g)).toHaveLength(2);
    expect(html).toContain('m__peg-spring-gloss');
  });
});

describe('Instax tape', () => {
  it('takes washi: its own class, a tone and one of three prints', async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'x', fastener: 'washi', seed: 7 });
    expect(html).toContain('fastener-washi');
    expect(html).toContain('m__fastener--washi');
    expect(html).toMatch(/m__tape-print--(dots|stripes|waves)/);
    expect(html).toMatch(/--washi: var\(--paper-(sea|coral|palm|sand)\)/);
  });

  it('plain tape carries no tone and no print', async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'x', fastener: 'tape', seed: 7 });
    expect(html).not.toContain('--washi');
    expect(html).not.toContain('m__tape-print');
  });

  it('is a static lifted wrapper around the masked washi strip', async () => {
    const html = await render(Instax, { src: '/media/s.jpg', alt: 'x', fastener: 'tape' });
    expect(html).toMatch(/class="m__fastener m__fastener--tape"[^>]*>\s*<span class="m__tape"/);
  });
});

describe('PaperButton', () => {
  it('stitches with a thread and a 0.4 px highlight on its lit side (two rects)', async () => {
    const html = await render(PaperButton, {});
    expect(html.match(/<rect/g)?.length).toBe(2);
    expect(html).toContain('paper-button__stitch-light');
  });

  it('is a link when given href and stays unmasked so the focus ring survives', async () => {
    const html = await render(PaperButton, { href: '/prihlaska', variant: 'primary' });
    expect(html).toMatch(/^\s*<a /);
    expect(html).toContain('paper-button');
    expect(html).toContain('paper-button--primary');
    expect(html).not.toMatch(/style="[^"]*(mask|clip-path)/);
  });

  it('is a button otherwise', async () => {
    const html = await render(PaperButton, { variant: 'secondary', type: 'submit' });
    expect(html).toMatch(/^\s*<button /);
    expect(html).toContain('type="submit"');
  });
});

describe('relative lift (spec § 4.3)', () => {
  it('casts by the difference to the piece it lies on', async () => {
    expect(await render(Instax, { src: '/x.jpg', alt: 'a', lift: 3, onLift: 2 })).toMatch(
      /\bcast-1\b/,
    );
    expect(await render(Paper, { lift: 2 })).toMatch(/\bcast-2\b/);
    expect(await render(Cardboard, { lift: 4, static: true, onLift: 4 })).toMatch(/\bcast-0\b/);
  });

  it('keeps the lift class for z-order and depth', async () => {
    expect(await render(Instax, { src: '/x.jpg', alt: 'a', lift: 3, onLift: 2 })).toMatch(
      /\blift-3\b/,
    );
  });

  it('a piece cannot lie on something higher than itself', () => {
    expect(() => castLift(2, 4)).toThrow(/onLift/);
    expect(castLift(4, 3)).toBe(1);
    expect(castLift(2, 2)).toBe(0);
    expect(castLift(3)).toBe(3);
  });
});

describe('Rip (spec § 4.3: the table torn open over a sheet)', () => {
  it('renders the under-paper without lift, three band layers and both slots', async () => {
    const html = await container.renderToString(Rip, {
      props: { seed: 3 },
      slots: { default: 'pod', over: 'nad' },
    });
    // on-dark scopes the hole only: the over slot lies on the table and keeps gain 1 and the
    // table's focus ring (review: shadow-gain 1.6 and a paper-sun ring on cream)
    expect(html).toMatch(/class="[^"]*\brip__hole\b[^"]*\bon-dark\b/);
    expect(html).not.toMatch(/class="[^"]*\brip\b[^"]*\bon-dark\b/);
    expect(html).toMatch(
      /class="[^"]*\brip__under\b[^"]*\bcast-0\b|class="[^"]*\bcast-0\b[^"]*\brip__under\b/,
    );
    expect(html).toMatch(/\bedge-torn\b/);
    expect(html).toContain('rip__shade--near');
    expect(html).toContain('rip__shade--far');
    expect(html).toContain('rip__rim');
    expect(html).toContain('--rip-shade-near: var(--edge-rip-shade-near-top-1)'); // seed 3 → variant 1
    expect(html).toContain('--rip-rim: var(--edge-rip-rim-bottom-1)');
    expect(html).toContain('--paper-color: var(--paper-deep)');
    expect(html.indexOf('pod')).toBeLessThan(html.indexOf('rip__shade'));
    expect(html.indexOf('nad')).toBeGreaterThan(html.indexOf('rip__rim'));
  });

  it('is on-dark only for dark papers; the under-paper shares the rip seed and phase', async () => {
    const light = await container.renderToString(Rip, { props: { seed: 4, color: 'sand' } });
    expect(light).not.toMatch(/\bon-dark\b/);
    expect(light).toContain('--paper-color: var(--paper-sand)');
    const phases = [...light.matchAll(/--strip-x: (\d+)px/g)].map((m) => m[1]);
    expect(phases.length).toBeGreaterThanOrEqual(2);
    expect(new Set(phases).size, 'rip bands and the under-paper strips start at one phase').toBe(1);
    expect(light).toContain('--rip-shade-near: var(--edge-rip-shade-near-top-2)'); // seed 4 → variant 2
  });
});

describe('Paper dog-ear (spec § 4.3)', () => {
  it('folds the bottom-right corner of a cut sheet: class, flap polygon and a dog-eared clip', async () => {
    const html = await render(Paper, { dogEar: true, seed: 5 });
    expect(html).toMatch(/\bm-paper--dog-ear\b/);
    expect(html).toContain('--flap: polygon(');
    expect(html).toContain('calc(100% - 22px) calc(100% - 22px)');
  });

  it('refuses a dog-ear on shapes, cut-outs and non-cut edges', async () => {
    await expect(render(Paper, { dogEar: true, edge: 'torn' })).rejects.toThrow(/dogEar/);
    await expect(render(Paper, { dogEar: true, shape: 'cloud' })).rejects.toThrow(/dogEar/);
  });
});

describe('Instax as a link', () => {
  it('a linked print lies on lift 2 and refuses more', async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'Západ', href: '/galerie/1' });
    expect(html).toMatch(/class="[^"]*\blift-2\b[^"]*\bis-link\b/);
    expect(html).toContain('class="m__link" href="/galerie/1" aria-label="Západ"');
    await expect(render(Instax, { src: '/m.jpg', alt: 'x', href: '/a', lift: 3 })).rejects.toThrow(
      /lift ≤ 2/,
    );
  });

  it('a linked print must have an alt, because it names the link', async () => {
    await expect(render(Instax, { src: '/m.jpg', alt: ' ', href: '/a' })).rejects.toThrow(/alt/);
  });

  it('a print without href stays inert: lift 3, no link', async () => {
    const html = await render(Instax, { src: '/m.jpg', alt: 'Západ' });
    expect(html).toMatch(/class="[^"]*\blift-3\b/);
    expect(html).not.toContain('is-link');
    expect(html).not.toContain('m__link');
  });

  it('a pinned or clipped print knows where its fastener sits, for the axis', async () => {
    for (const fastener of ['pin', 'clip']) {
      const html = await render(Instax, { src: '/m.jpg', alt: 'x', href: '/a', fastener, seed: 3 });
      const figure = /<figure[^>]*style="([^"]*)"/.exec(html)![1];
      expect(figure, fastener).toMatch(/--hw-left: [\d.]+%/);
    }
  });
});

describe('DslrShot', () => {
  it('is a heavy object like the other devices: lift 4, static, with one thickness', async () => {
    const html = await render(DslrShot, { src: '/m.jpg', alt: 'x' });
    expect(html).toMatch(/class="[^"]*\bm-dslr\b/);
    expect(html).toMatch(/class="[^"]*\blift-4\b/);
    expect(html).toMatch(/class="[^"]*\bcast-4\b/);
    expect(html).toMatch(/class="[^"]*\btilt-xs\b/);
    expect(html).toMatch(/class="[^"]*\bstatic\b/);
    expect(html.indexOf('m__edge-bottom')).toBeGreaterThan(-1);
    expect(html.indexOf('m__edge-bottom')).toBeLessThan(html.indexOf('m__edge-left'));
    await expect(
      render(DslrShot, { src: '/m.jpg', alt: 'x', lift: 5, static: false }),
    ).rejects.toThrow(/static/);
  });

  it('has the back of a camera, in pictograms: no word, no brand', async () => {
    const html = await render(DslrShot, { src: '/m.jpg', alt: 'x' });
    for (const part of [
      'm-dslr__body',
      'm-dslr__bevel',
      'm-dslr__grip',
      'm-dslr__eyecup',
      'm-dslr__finder',
      'm-dslr__dial',
      'm-dslr__shoe',
      'm-dslr__panel',
      'm-dslr__wheel',
      'm-dslr__dot',
      'm__hud',
    ])
      expect(html, part).toContain(part);
    expect(html.match(/m-dslr__key\b/g)).toHaveLength(2);
    expect(html.match(/m-dslr__button\b/g)).toHaveLength(3);
    expect(html).not.toMatch(/<text/);
    expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
    expect(html).toMatch(/<svg[^>]*class="[^"]*m__hud[^"]*"[^>]*aria-hidden="true"/);
  });

  it('passes objectPosition to the screen', async () => {
    const html = await render(DslrShot, { src: '/m.jpg', alt: 'x', objectPosition: '20% 30%' });
    expect(html).toContain('--object-position: 20% 30%');
  });
});

describe('sweptHull', () => {
  const PATH = 'M0 0H10V10H0Z';
  const svg = (hull: string) =>
    decodeURIComponent(/^url\("data:image\/svg\+xml,(.*)"\)$/.exec(hull)![1]);

  it('sweeps one path 17 times from (dx, 0) to (0, dy)', () => {
    const uses = svg(sweptHull(PATH, 12, 12, 2, 2)).match(/<use[^>]*>/g)!;
    expect(uses).toHaveLength(17);
    expect(uses[0]).toContain(`x='2'`);
    expect(uses[0]).toContain(`y='0'`);
    expect(uses[8]).toContain(`x='1'`);
    expect(uses[8]).toContain(`y='1'`);
    expect(uses[16]).toContain(`x='0'`);
    expect(uses[16]).toContain(`y='2'`);
  });

  it('is deterministic, and fills the box it is given', () => {
    expect(sweptHull(PATH, 100, 70, 2, 2)).toBe(sweptHull(PATH, 100, 70, 2, 2));
    expect(svg(sweptHull(PATH, 100, 70, 2, 2))).toContain(`viewBox='0 0 100 70'`);
  });
});

describe('FilmStrip', () => {
  const frames = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ src: `/m${i}.jpg`, alt: `Políčko ${i + 1}` }));

  it('takes one to four frames', async () => {
    await expect(render(FilmStrip, { frames: [] })).rejects.toThrow(/1 to 4/);
    await expect(render(FilmStrip, { frames: frames(5) })).rejects.toThrow(/1 to 4/);
    expect(await render(FilmStrip, { frames: frames(4) })).toContain('m-film');
  });

  it('shows every frame with its own alt, lies on lift 2 by default', async () => {
    const html = await render(FilmStrip, { frames: frames(3) });
    expect(html.match(/<img/g)).toHaveLength(3);
    for (const i of [1, 2, 3]) expect(html).toContain(`alt="Políčko ${i}"`);
    expect(html).toMatch(/class="[^"]*\blift-2\b[^"]*\bcast-2\b[^"]*\btilt-sm\b/);
  });

  it('has one mask path over the strip: the outline and 16 holes per frame', async () => {
    const html = await render(FilmStrip, { frames: frames(3) });
    const url = /--film-mask:\s*url\((?:&quot;|&#34;|")data:image\/svg\+xml,([^&"]*)/.exec(
      html,
    )![1];
    const svg = decodeURIComponent(url);
    expect(svg).toContain(`viewBox='0 0 114 35'`);
    expect(svg).toContain(`fill-rule='evenodd'`);
    expect(svg.match(/<path/g)).toHaveLength(1);
    expect(svg.match(/M/g)).toHaveLength(1 + 16 * 3);
  });

  it('numbers its frames from the seed, with drawn digits and no text', async () => {
    const a = await render(FilmStrip, { frames: frames(2), seed: 7 });
    expect(await render(FilmStrip, { frames: frames(2), seed: 7 })).toBe(a);
    expect(await render(FilmStrip, { frames: frames(2), seed: 8 })).not.toBe(a);
    expect(a).not.toMatch(/<text/);
    expect(a.replace(/<[^>]*>/g, '').trim()).toBe('');
    expect(a.match(/m-film__triangle/g)).toHaveLength(2);
  });
});

describe('a page has one address for its seeds', () => {
  it('normalizePath drops the trailing slash, except on the root', () => {
    expect(normalizePath('/pro-rodice/')).toBe('/pro-rodice');
    expect(normalizePath('/pro-rodice')).toBe('/pro-rodice');
    expect(normalizePath('/')).toBe('/');
  });

  it('pageSeed gives the same seed with and without the slash', () => {
    const seed = (path: string) =>
      pageSeed({ url: new URL(`https://x${path}`), locals: {} as App.Locals });
    expect(seed('/pro-rodice/')).toBe(seed('/pro-rodice'));
    expect(seed('/kontakt/')).not.toBe(seed('/pro-rodice/'));
  });
});

describe('a classic print (plan 5A, task 4)', () => {
  /** the print laid out at a width of 1: its border on every side and its two sides */
  const measure = (width: number, height: number) => {
    const { ratio, border, frameRatio } = classicPrint(width, height);
    const inner = 1 - 2 * border;
    const printHeight = inner / ratio + 2 * border;
    return { ratio, border, frameRatio, shorter: Math.min(1, printHeight), printHeight };
  };

  it("keeps its picture's own shape, and prints a near 3 : 2 picture at 3 : 2", () => {
    // a camera's 3 : 2 that came out a few pixels off is printed at 3 : 2, a crop nobody sees
    expect(classicPrint(6000, 3992).ratio).toBe(1.5);
    expect(classicPrint(3992, 6000).ratio).toBeCloseTo(2 / 3, 10);
    // a phone's 4 : 3 or a drone's 16 : 9 is not squeezed or cut to 3 : 2: it keeps its shape
    expect(classicPrint(1600, 1200).ratio).toBeCloseTo(4 / 3, 10);
    expect(classicPrint(900, 1200).ratio).toBeCloseTo(3 / 4, 10);
    expect(classicPrint(1600, 900).ratio).toBeCloseTo(16 / 9, 10);
    expect(classicPrint(1200, 1200).ratio).toBe(1);
  });

  it('has one even border, 4 % of the shorter side of the print, and no chin', () => {
    for (const [w, h] of [
      [1500, 1000],
      [1000, 1500],
      [1600, 900],
      [900, 1200],
      [1200, 1200],
    ] as const) {
      const m = measure(w, h);
      expect(m.border, `${w}×${h}`).toBeCloseTo(0.04 * m.shorter, 10);
      expect(m.frameRatio, `${w}×${h}: the print's own shape`).toBeCloseTo(1 / m.printHeight, 10);
    }
    // a 10 × 15 print on its side: 4 mm of 100 mm, in parts of its 150 mm width
    expect(classicPrint(1500, 1000).border).toBeCloseTo(0.04 / 1.46, 10);
    expect(classicPrint(1000, 1500).border).toBe(0.04);
  });

  it("a classic print keeps its picture's shape and an even border", async () => {
    const html = await render(Instax, {
      src: photoFor('sample-drone.jpg'),
      alt: 'Ukázka',
      format: 'classic',
    });
    const figure = /<figure class="([^"]*)"[^>]*style="([^"]*)"/.exec(html)!;
    expect(figure[1]).toMatch(/\bm-instax\b/);
    expect(figure[1]).toMatch(/\bm-instax--classic\b/);
    // 1600 × 900: the picture's own 16 : 9, the border 4 % of the print's height
    expect(figure[2]).toContain('--print-ratio: 1.7778');
    expect(figure[2]).toMatch(/--print-border: 2\.33\d+;/);
    expect(figure[2]).toMatch(/--print-frame-ratio: 1\.7\d+/);
    expect(await render(Instax, { src: '/m.jpg', alt: 'x' })).not.toContain('m-instax--classic');
  });

  it('one helper gives the shape of every print, from its real borders', () => {
    // an instax: a square window inside 7 % sides and top and a 22 % chin, in parts of its width
    expect(INSTAX_BORDER).toEqual({ side: 0.07, top: 0.07, chin: 0.22 });
    expect(printFrameRatio('square', 1600, 900)).toBeCloseTo(1 / (0.07 + 0.86 + 0.22), 10);
    expect(printFrameRatio('square', 1200, 1200)).toBe(printFrameRatio('square', 900, 1200));
    for (const [w, h] of [
      [1500, 1000],
      [1000, 1500],
      [1600, 900],
    ] as const) {
      expect(printFrameRatio('classic', w, h)).toBe(classicPrint(w, h).frameRatio);
    }
  });

  it('the line of a caption under a classic print is what the styles give it', () => {
    // note: the last argument of the clamp of --text-note in tokens.generated.css (rem);
    // lineHeight: line-height of `.m-instax > .m__caption`; margin: margin-block-start of
    // `.m-instax--classic > .m__caption` (em), both by parseCss of materials.css
    const tokens = readFileSync('src/styles/tokens.generated.css', 'utf8');
    const clamp = tokens.match(/--text-note:\s*clamp\(([^;]*)\);/)![1]!;
    const note = parseFloat(clamp.split(',').pop()!);
    const { declarations } = parseCss(
      readFileSync('src/components/materials/materials.css', 'utf8'),
      'materials.css',
    );
    const own = (selector: string, prop: string) =>
      Number(
        declarations
          .find((d) => d.selector === selector && d.prop === prop)!
          .value.replace(/em$/, ''),
      );
    const lineHeight = own('.m-instax > .m__caption', 'line-height');
    const margin = own('.m-instax--classic > .m__caption', 'margin-block-start');
    expect(CLASSIC_CAPTION_LINE.endsWith('rem')).toBe(true);
    expect(parseFloat(CLASSIC_CAPTION_LINE)).toBeCloseTo(note * (lineHeight + margin), 5);
  });

  it('takes its shape from the picture, so it needs an imported photo', async () => {
    await expect(render(Instax, { src: '/m.jpg', alt: 'x', format: 'classic' })).rejects.toThrow(
      /classic/,
    );
  });

  it('a filter lies on the picture only', async () => {
    const html = await render(Instax, {
      src: photoFor('sample-drone.jpg'),
      alt: 'Ukázka',
      format: 'classic',
      filtr: 'teply',
    });
    expect(html).toMatch(/<div class="m__photo m__photo--teply"/);
    const figure = /<figure class="([^"]*)"/.exec(html)![1];
    expect(figure).not.toContain('teply');
    // no filter, no class
    const plain = await render(Instax, {
      src: photoFor('sample-drone.jpg'),
      alt: 'Ukázka',
      format: 'classic',
      filtr: 'zadny',
    });
    expect(plain).toContain('<div class="m__photo"');
  });

  it('no filter on a square print: an instax has its own look, a filter given to it is ignored', async () => {
    for (const filtr of ['teply', 'vybledly', 'cb']) {
      const html = await render(Instax, { src: '/m.jpg', alt: 'x', filtr });
      expect(html, filtr).not.toContain('m__photo--');
    }
  });

  it('the caption lies under the border, not on the print', async () => {
    const html = await render(Instax, {
      src: photoFor('sample-drone.jpg'),
      alt: 'Ukázka',
      caption: 'Borač',
      format: 'classic',
    });
    expect(html).toMatch(/<\/div>\s*<\/div>\s*<figcaption[^>]*class="[^"]*m__caption/);
  });
});
