import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { expect, type Locator, type Page, test } from './base';
import { contrastRatio, relativeLuminance } from '../../tools/lib/contrast';

const meta = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/assets/brand/logo.generated.json'), 'utf8'),
) as { nav: { polygon: Array<[number, number]> } };

const PARCHMENT_MINUS_GRAIN = '#F0E0BC'; // parchment #F3E3BF with the grain's worst −3

const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const lightness = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

async function grab(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ fullPage: true, clip });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, scale: info.width / clip.width };
}

async function open(page: Page) {
  await page.goto('/lab/brand', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** the viewport rect of one character of a text node inside `el` */
async function glyphRect(el: Locator, char: string) {
  return el.evaluate((node, c) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      const at = text.data.indexOf(c);
      if (at >= 0) {
        const range = document.createRange();
        range.setStart(text, at);
        range.setEnd(text, at + 1);
        const r = range.getBoundingClientRect();
        return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
      }
    }
    throw new Error(`no ${c} in heading`);
  }, char);
}

test('nav logo: the plate fits the 72 px strip; alt, loaded image, shadow on the static wrapper', async ({
  page,
}) => {
  await open(page);
  const strip = page.locator('.lab-brand__strip').first();
  const board = strip.locator('.logo--nav').first();
  expect((await strip.boundingBox())!.height).toBe(72);
  expect((await board.boundingBox())!.height).toBeLessThanOrEqual(64);
  const img = board.locator('img');
  await expect(img).toHaveAttribute('alt', 'Maledivy');
  expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const box = await img.boundingBox();
  // 46 px label, tilted a little
  expect(box!.height).toBeGreaterThanOrEqual(46);
  expect(box!.height).toBeLessThanOrEqual(50);
  const filter = await board.locator('.logo__lift').evaluate((el) => getComputedStyle(el).filter);
  expect(filter).toContain('drop-shadow');
});

test('nav logo: the label is cut along its polygon, the board shows right outside it', async ({
  page,
}) => {
  await open(page);
  const board = page.locator('.lab-brand__strip .logo--nav').first();
  const img = board.locator('img');
  const { w, h, cx, cy } = await img.evaluate((el: HTMLImageElement) => {
    const r = el.getBoundingClientRect();
    return {
      w: el.offsetWidth,
      h: el.offsetHeight,
      cx: r.x + r.width / 2 + scrollX,
      cy: r.y + r.height / 2 + scrollY,
    };
  });
  // board +1.25°, label −0.5°: both turn around their own centre, the image's centre stays put
  const turn = ((1.25 - 0.5) * Math.PI) / 180;
  const toPage = (x: number, y: number): [number, number] => {
    const dx = x - w / 2;
    const dy = y - h / 2;
    return [
      cx + dx * Math.cos(turn) - dy * Math.sin(turn),
      cy + dx * Math.sin(turn) + dy * Math.cos(turn),
    ];
  };

  const area = (await board.boundingBox())!;
  const shot = await grab(page, area);
  const at = (px: number, py: number) => {
    const x = Math.round((px - area.x) * shot.scale);
    const y = Math.round((py - area.y) * shot.scale);
    const i = (y * shot.width + x) * 3;
    return lightness(shot.data[i], shot.data[i + 1], shot.data[i + 2]);
  };

  // the board colour: the left end of the plate, away from the label's shadow
  let boardLightness = 0;
  const patch = await grab(page, {
    x: area.x + area.width - 12,
    y: area.y + area.height - 14,
    width: 6,
    height: 6,
  });
  for (let i = 0; i < patch.data.length; i += 3) {
    boardLightness += lightness(patch.data[i], patch.data[i + 1], patch.data[i + 2]);
  }
  boardLightness /= patch.data.length / 3;

  // edges long enough to probe; the 12 longest, one probe at the middle of each
  const polygon = meta.nav.polygon.map(([x, y]) => [(x / 100) * w, (y / 100) * h]);
  const signedArea = polygon.reduce((sum, [x, y], i) => {
    const [nx, ny] = polygon[(i + 1) % polygon.length];
    return sum + x * ny - nx * y;
  }, 0);
  const edges = polygon
    .map(([x, y], i) => {
      const [nx, ny] = polygon[(i + 1) % polygon.length];
      return { x, y, dx: nx - x, dy: ny - y, length: Math.hypot(nx - x, ny - y) };
    })
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);
  expect(edges).toHaveLength(12);

  for (const e of edges) {
    const mx = e.x + e.dx / 2;
    const my = e.y + e.dy / 2;
    // outward normal from the polygon's orientation
    const sign = signedArea > 0 ? 1 : -1;
    const nx = (sign * e.dy) / e.length;
    const ny = (-sign * e.dx) / e.length;
    const inside = at(...toPage(mx - nx * 2.5, my - ny * 2.5));
    const outside = at(...toPage(mx + nx * 2.5, my + ny * 2.5));
    expect(inside, 'paper inside the cut').toBeGreaterThan(boardLightness + 8);
    // one pixel of the board: a speck of its grain is up to 12 lighter, the paper of the label 190
    expect(outside, 'board, at most in shadow, outside the cut').toBeLessThan(boardLightness + 20);
  }
});

test('the hero logo is the one h1 and names the camp', async ({ page }) => {
  await open(page);
  await expect(page.locator('h1')).toHaveCount(1);
  const logo = page.locator('h1 .logo--hero');
  await expect(logo).toHaveAttribute('aria-label', 'Dětský tábor Maledivy');
});

test('display headings carry the marker texture and their children stay readable', async ({
  page,
}) => {
  await open(page);
  const style = (el: Locator) =>
    el.evaluate((node) => {
      const s = getComputedStyle(node);
      return {
        stroke: parseFloat(s.webkitTextStrokeWidth),
        clip: s.backgroundClip,
        image: s.backgroundImage,
        color: s.color,
      };
    });
  const heading = await style(page.locator('#type .display-hero').first());
  expect(heading.stroke).toBeGreaterThan(0);
  expect(heading.clip).toContain('text');
  expect(heading.image).toContain('marker-1024');
  expect(heading.color).toBe('rgba(0, 0, 0, 0)');

  const small = await style(page.locator('#type > h2 small'));
  expect(small.color).not.toBe('rgba(0, 0, 0, 0)');
  expect(small.stroke).toBe(0);

  // a heading on dark paper and .flat-ink stay flat, without anybody having to remember
  const flat = await style(page.locator('#type .flat-ink'));
  expect(flat.image).toBe('none');
  expect(flat.color).not.toBe('rgba(0, 0, 0, 0)');
});

test('headings read on dark paper, and on a light card lying on dark paper', async ({ page }) => {
  await open(page);
  const hexOf = (rgb: string) => {
    const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
    return hex(r, g, b);
  };
  const colourOf = (el: Locator) => el.evaluate((node) => getComputedStyle(node).color);
  const onDark = page.locator('#type .lab-brand__deep > .m__lift > .m__paper > .display-sm');
  expect(contrastRatio(hexOf(await colourOf(onDark)), '#173F5F')).toBeGreaterThanOrEqual(7);
  expect(await onDark.evaluate((n) => getComputedStyle(n).backgroundImage)).toBe('none');
  const onCard = page.locator('#type .lab-brand__card .display-sm');
  expect(contrastRatio(hexOf(await colourOf(onCard)), '#FBF3E0')).toBeGreaterThanOrEqual(7);
});

test('the nav logo keeps its proportions when its row is too narrow', async ({ page }) => {
  await open(page);
  const img = page.locator('.lab-brand__strip .logo--nav img').first();
  const before = await img.evaluate((i: HTMLImageElement) => i.offsetWidth / i.offsetHeight);
  await img.evaluate((i) => {
    const row = i.closest('.logo--nav')!.parentElement!;
    row.style.inlineSize = '150px';
    const neighbour = document.createElement('span');
    neighbour.style.cssText = 'display:block;inline-size:170px;flex:none';
    row.append(neighbour);
  });
  const after = await img.evaluate((i: HTMLImageElement) => i.offsetWidth / i.offsetHeight);
  expect(after).toBeCloseTo(before, 1);
  expect(after).toBeGreaterThan(3.5);
});

for (const [name, media] of [
  ['forced colours', { forcedColors: 'active' }],
  ['print', { media: 'print' }],
] as const) {
  test(`${name} falls back to solid headings`, async ({ page }) => {
    await open(page);
    await page.emulateMedia(media);
    const s = await page
      .locator('#type .display-hero')
      .first()
      .evaluate((node) => {
        const c = getComputedStyle(node);
        return {
          image: c.backgroundImage,
          color: c.color,
          stroke: parseFloat(c.webkitTextStrokeWidth),
        };
      });
    expect(s.image).toBe('none');
    expect(s.color).not.toBe('rgba(0, 0, 0, 0)');
    expect(s.stroke).toBe(0);
  });
}

test('heading pixels: Ř, ď, ů, ý at display-hero stay above 7 : 1 and show the strokes', async ({
  page,
}) => {
  // four full-page screenshots of a heavy page: past 30 s when other specs share the CPU
  test.slow();
  await open(page);
  const heading = page.locator('#type .lab-brand__parchment .display-hero').first();
  for (const char of ['Ř', 'ď', 'ů', 'ý']) {
    const r = await glyphRect(heading, char);
    const { data, width, height } = await grab(page, r);
    const L = (x: number, y: number) => {
      const i = (y * width + x) * 3;
      return lightness(data[i], data[i + 1], data[i + 2]);
    };
    // core ink: dark pixels with only dark pixels within 2 px, so no antialiased edge counts
    const core: number[] = [];
    const ratios: number[] = [];
    // one expect for all of them: an expect per pixel was most of the test, past its timeout when
    // other specs share the CPU
    let brightest = 0;
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        let solid = true;
        for (let dy = -2; dy <= 2 && solid; dy++) {
          for (let dx = -2; dx <= 2 && solid; dx++) solid = L(x + dx, y + dy) < 120;
        }
        if (!solid) continue;
        const i = (y * width + x) * 3;
        core.push(L(x, y));
        const c = hex(data[i], data[i + 1], data[i + 2]);
        ratios.push(contrastRatio(c, PARCHMENT_MINUS_GRAIN));
        brightest = Math.max(brightest, relativeLuminance(c));
      }
    }
    expect(core.length, `${char}: enough ink to judge`).toBeGreaterThan(200);
    expect(brightest, `${char}: the core ink stays dark`).toBeLessThan(0.1);
    const mean = core.reduce((a, b) => a + b, 0) / core.length;
    const sd = Math.sqrt(core.reduce((a, b) => a + (b - mean) ** 2, 0) / core.length);
    expect(Math.min(...ratios), `${char}: worst pixel`).toBeGreaterThanOrEqual(7);
    expect(sd, `${char}: the strokes show`).toBeGreaterThanOrEqual(1);
  }
});

test('selection keeps the heading legible', async ({ page }) => {
  await open(page);
  const heading = page.locator('#type .lab-brand__parchment .display-hero').first();
  const r = await glyphRect(heading, 'Ř');
  await heading.evaluate((node) => getSelection()!.selectAllChildren(node));
  const { data } = await grab(page, r);
  let light = 0;
  let sum = 0;
  let dark = 0;
  for (let i = 0; i < data.length; i += 3) {
    const l = lightness(data[i], data[i + 1], data[i + 2]);
    if (l > 180) {
      light++;
      sum += l;
    } else if (l < 90) dark++;
  }
  const total = data.length / 3;
  expect(light / total, 'cream glyph').toBeGreaterThan(0.05);
  expect(dark / total, 'navy selection box').toBeGreaterThan(0.4);
  expect(sum / light).toBeGreaterThan(200);
});
