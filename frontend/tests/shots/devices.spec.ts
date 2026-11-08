import sharp from 'sharp';
import { expect, type Locator, type Page, test } from '@playwright/test';

/** Spec § 4.6: the drone and the GoPro read as real objects; every number is in cqi of the figure. */
const WHITE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect width="800" height="400" fill="#fff"/></svg>',
  );
const PORTRAIT =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="900"><rect width="300" height="900" fill="#2F8FB0"/></svg>',
  );

async function open(page: Page) {
  await page.goto('/lab/hardware', { waitUntil: 'networkidle' });
}

/** swap the photo inside a device, sources and all, and wait until it has been decoded */
async function setPhoto(figure: Locator, src: string) {
  await figure.evaluate(async (el, url) => {
    el.querySelectorAll('source').forEach((s) => s.remove());
    const img = el.querySelector('img')!;
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = url;
    await img.decode().catch(() => undefined);
  }, src);
}

test('the drone keeps the spec geometry at any width', async ({ page }) => {
  await open(page);
  const figure = page.locator('#devices .m-drone');
  for (const width of [160, 320, 640]) {
    const r = await figure.evaluate((el, w) => {
      (el as HTMLElement).style.inlineSize = `${w}px`;
      const box = (sel: string) => {
        const c = getComputedStyle(el.querySelector(sel)!);
        return { w: parseFloat(c.width), h: parseFloat(c.height) };
      };
      const fig = getComputedStyle(el);
      return {
        containerType: fig.containerType,
        figure: { w: parseFloat(fig.width), h: parseFloat(fig.height) },
        clamp: box('.m-drone__clamp'),
        phone: box('.m-drone__phone'),
        screen: box('.m__photo'),
        body: box('.m-drone__body'),
        well: box('.m-drone__well'),
        cap: box('.m-drone__cap'),
        button: box('.m-drone__button'),
        led: box('.m-drone__led'),
      };
    }, width);
    const u = r.figure.w;
    expect(r.containerType).toBe('inline-size');
    expect(u).toBeCloseTo(width, 0);
    expect(r.phone.w / u, 'phone width').toBeCloseTo(0.84, 2);
    expect(r.phone.h / u, 'phone height').toBeCloseTo(0.436, 2);
    expect(r.screen.w / r.screen.h, 'screen 2:1').toBeCloseTo(2, 1);
    expect(Math.abs(r.clamp.w / u - 0.3), 'clamp ≈ 30 % of the body').toBeLessThan(0.005);
    expect(Math.abs(r.body.w / u - 1), 'body as wide as the figure').toBeLessThan(0.005);
    expect(Math.abs(r.well.w / u - 0.15), 'well').toBeLessThan(0.005);
    expect(Math.abs(r.cap.w / u - 0.09), 'cap').toBeLessThan(0.005);
    expect(Math.abs(r.button.w / u - 0.035), 'button').toBeLessThan(0.005);
    expect(Math.abs(r.led.w / u - 0.011), 'led').toBeLessThan(0.005);
    expect(Math.abs(r.figure.h / u - 0.712), 'figure height').toBeLessThan(0.015);
    const share = (r.screen.w * r.screen.h) / (r.figure.w * r.figure.h);
    expect(Math.abs(share - 0.46), 'the photo is 46 % of the figure').toBeLessThan(0.02);
  }
});

test('the drone casts one shadow around its silhouette, its LEDs do not glow', async ({ page }) => {
  await open(page);
  const s = await page.locator('#devices .m-drone').evaluate((el) => ({
    lift: getComputedStyle(el.querySelector('.m__lift')!).filter,
    frame: getComputedStyle(el.querySelector('.m__frame')!).boxShadow,
    ledShadow: getComputedStyle(el.querySelector('.m-drone__led')!).boxShadow,
    ledAnimation: getComputedStyle(el.querySelector('.m-drone__led')!).animationName,
    ledOpacity: getComputedStyle(el.querySelector('.m-drone__led')!).opacity,
    contact: getComputedStyle(el.querySelector('.m-drone__body')!).boxShadow,
    bottomRadius: getComputedStyle(el.querySelector('.m-drone__body')!).borderBottomLeftRadius,
  }));
  expect(s.lift).toContain('drop-shadow');
  expect(s.frame, 'three rounded boxes are one shape, no box-shadow on the frame').toBe('none');
  expect(s.ledShadow).toBe('none');
  expect(s.ledAnimation).toBe('none');
  expect(s.ledOpacity).toBe('0.8');
  expect(s.contact, 'one contact inset on the body top lip').toContain('inset');
  expect(parseFloat(s.bottomRadius), 'real rounded bottom corners').toBeGreaterThan(3);
});

test('a portrait photo never changes the 2:1 screen and is cropped, not squeezed', async ({
  page,
}) => {
  await open(page);
  const figure = page.locator('#devices .m-drone');
  await setPhoto(figure, PORTRAIT);
  const s = await figure.evaluate((el) => {
    const screen = getComputedStyle(el.querySelector('.m__photo')!);
    const img = getComputedStyle(el.querySelector('img')!);
    return {
      screen: parseFloat(screen.width) / parseFloat(screen.height),
      imgHeight: parseFloat(img.height),
      screenHeight: parseFloat(screen.height),
      fit: img.objectFit,
    };
  });
  expect(s.screen).toBeCloseTo(2, 1);
  expect(s.fit).toBe('cover');
  expect(Math.abs(s.imgHeight - s.screenHeight), 'the image fills the screen').toBeLessThan(1);
});

test('the HUD reads over a white photo', async ({ page }) => {
  await open(page);
  const figure = page.locator('#devices .m-drone');
  await figure.scrollIntoViewIfNeeded();
  await setPhoto(figure, WHITE);
  const rect = await figure.evaluate((el) => {
    const r = el.querySelector('.m__photo')!.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width };
  });
  // the top-left corner mark of the HUD sits at 5 % of the screen width on both axes
  const cx = rect.x + rect.width * 0.05;
  const cy = rect.y + rect.width * 0.05;
  const shot = await page.screenshot({ clip: { x: cx - 6, y: cy - 6, width: 12, height: 12 } });
  const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const levels: number[] = [];
  for (let i = 0; i < data.length; i += 3)
    levels.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  expect(Math.min(...levels), 'the ink underlay shows (≈ 250 without it)').toBeLessThanOrEqual(225);
  expect(Math.max(...levels), 'on a white photo').toBeGreaterThanOrEqual(235);
});
