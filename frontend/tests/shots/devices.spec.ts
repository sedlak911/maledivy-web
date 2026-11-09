import sharp from 'sharp';
import { expect, type Locator, type Page, test } from './base';
import { contrastRatio } from '../../tools/lib/contrast';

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
        slot: box('.m-drone__slot'),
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
    expect(Math.abs(r.body.w / u - 0.98), 'body and its 2 cqi facet fill the figure').toBeLessThan(
      0.005,
    );
    expect(Math.abs(r.slot.w / u - 0.06), 'slot between the buttons').toBeLessThan(0.005);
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
    phoneShade: getComputedStyle(el.querySelector('.m-drone__body > .m-drone__shade')!).boxShadow,
    bodyMask: getComputedStyle(el.querySelector('.m-drone__body')!).maskImage,
    overlap:
      el.querySelector('.m-drone__phone')!.getBoundingClientRect().bottom -
      el.querySelector('.m-drone__body')!.getBoundingClientRect().top,
    width: el.getBoundingClientRect().width,
    capRim: getComputedStyle(el.querySelector('.m-drone__cap')!, '::before').backgroundImage,
    capShadow: getComputedStyle(el.querySelector('.m-drone__cap')!).boxShadow,
  }));
  expect(s.lift).toContain('drop-shadow');
  expect(s.frame, 'three rounded boxes are one shape, no box-shadow on the frame').toBe('none');
  expect(s.ledShadow).toBe('none');
  expect(s.ledAnimation).toBe('none');
  expect(s.ledOpacity).toBe('0.8');
  expect(s.phoneShade, 'the phone shades the body, inside its mask, never the table').toMatch(
    /rgba\(12, 13, 14/,
  );
  expect(s.bodyMask, 'a shaped body with grip lobes, not a bar').toContain('svg');
  expect(Math.abs(s.overlap / s.width - 0.03), 'the phone overlaps the body').toBeLessThan(0.003);
  expect(s.capRim, 'a knurled rim').toContain('conic-gradient');
  expect(
    parseFloat(s.capShadow.split(') ').pop()!) / s.width,
    'the stick stands up: 1.1 cqi of throw, not .5',
  ).toBeGreaterThan(0.005);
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

test('the GoPro keeps the spec geometry at any width, and nothing blinks', async ({ page }) => {
  await open(page);
  const figure = page.locator('#devices .m-gopro');
  for (const width of [160, 320, 640]) {
    const r = await figure.evaluate((el, w) => {
      (el as HTMLElement).style.inlineSize = `${w}px`;
      const px = (sel: string, prop: 'width' | 'height' | 'borderTopLeftRadius') =>
        parseFloat(getComputedStyle(el.querySelector(sel)!)[prop]);
      const pill = el.querySelector('.m-gopro__pill')!;
      return {
        containerType: getComputedStyle(el).containerType,
        figure: parseFloat(getComputedStyle(el).width),
        caseRadius: px('.m-gopro__case', 'borderTopLeftRadius'),
        panelRadius: px('.m-gopro__panel', 'borderTopLeftRadius'),
        screenW: px('.m__photo', 'width'),
        screenH: px('.m__photo', 'height'),
        dot: px('.m-gopro__dot', 'width'),
        pill: pill.getBoundingClientRect().height,
        pillFill: getComputedStyle(pill).fill,
        animations: [...el.querySelectorAll('*')].filter(
          (n) => getComputedStyle(n).animationName !== 'none',
        ).length,
      };
    }, width);
    const u = r.figure;
    expect(r.containerType).toBe('inline-size');
    expect(Math.abs(r.caseRadius / u - 0.07), 'case corner').toBeLessThan(0.002);
    expect(Math.abs(r.panelRadius / u - 0.054), 'panel corner').toBeLessThan(0.002);
    expect(Math.abs(r.screenW / u - 0.76), 'screen width').toBeLessThan(0.005);
    expect(Math.abs(r.screenH / u - 0.57), 'screen height').toBeLessThan(0.005);
    expect(r.screenW / r.screenH, 'screen 4:3').toBeCloseTo(4 / 3, 1);
    expect(Math.abs(r.dot / u - 0.018), 'recording dot').toBeLessThan(0.002);
    expect(Math.abs(r.pill / u - 0.06), 'recording pill').toBeLessThan(0.004);
    expect(r.pillFill).toBe('rgb(216, 69, 58)');
    expect(r.animations, 'nothing blinks').toBe(0);
  }
});

test('the GoPro shadow follows the whole block, facets and shutter included', async ({ page }) => {
  await open(page);
  const s = await page.locator('#devices .m-gopro').evaluate((el) => ({
    frame: getComputedStyle(el.querySelector('.m__frame')!).boxShadow,
    lift: getComputedStyle(el.querySelector('.m__lift')!).filter,
  }));
  expect(s.frame).toBe('none');
  expect(s.lift).toContain('drop-shadow');
});

for (const device of ['.m-drone', '.m-gopro', '.m-dslr']) {
  test(`${device} is one block: a hull with tangents, grain, no seam at the mitre`, async ({
    page,
  }) => {
    await open(page);
    const s = await page.locator(`#devices ${device}`).evaluate((el) => {
      const left = el.querySelector('.m__edge-left')!;
      const bottom = el.querySelector('.m__edge-bottom')!;
      return {
        leftMask: getComputedStyle(left).maskImage,
        bottomMask: getComputedStyle(bottom).maskImage,
        leftClip: getComputedStyle(left).clipPath,
        bottomClip: getComputedStyle(bottom).clipPath,
        leftGrain: getComputedStyle(left, '::before').backgroundImage,
        bottomGrain: getComputedStyle(bottom, '::before').backgroundImage,
        leftTranslate: getComputedStyle(left).translate,
      };
    });
    expect(s.leftMask, 'the hull is one drawn shape').toContain('svg');
    expect(s.bottomMask).toBe(s.leftMask);
    expect(s.bottomClip, 'unclipped under the left facet, so no table shows at the mitre').toBe(
      'none',
    );
    expect(s.leftClip).toContain('polygon');
    expect(s.leftGrain).toContain('plastic-1024');
    expect(s.bottomGrain).toContain('plastic-1024');
    expect(s.leftTranslate, 'not an offset copy').toBe('none');
  });
}

test('the shutter sits on the case without notching its lit edge, clamp and shutter catch light', async ({
  page,
}) => {
  await open(page);
  const s = await page.evaluate(() => {
    const read = (root: string) => {
      const q = (sel: string) => getComputedStyle(document.querySelector(`${root} ${sel}`)!);
      return {
        clampImage: q('.m-drone__clamp').backgroundImage,
        clampBevel: q('.m-drone__clamp').boxShadow,
        shutterImage: q('.m-gopro__shutter').backgroundImage,
        shutterBevel: q('.m-gopro__shutter').boxShadow,
        panelEdge: q('.m-gopro__panel').boxShadow,
      };
    };
    const gopro = document.querySelector('#devices .m-gopro')!;
    return {
      day: read('#devices'),
      flip: read('#flip-devices'),
      shutterHeight: parseFloat(getComputedStyle(gopro.querySelector('.m-gopro__shutter')!).height),
      width: parseFloat(getComputedStyle(gopro).width),
      glass: getComputedStyle(gopro.querySelector('.m-gopro__panel')!, '::after').backgroundImage,
    };
  });
  const firstX = (shadow: string) => parseFloat(shadow.match(/(-?[\d.]+)px/)![1]);
  expect(s.shutterHeight / s.width, 'no overlap with the case').toBeCloseTo(0.014, 3);
  expect(s.day.clampImage).toContain('linear-gradient');
  expect(s.day.shutterImage).toContain('linear-gradient');
  expect(firstX(s.day.clampBevel)).toBeGreaterThan(0);
  expect(firstX(s.flip.clampBevel), 'the bevel turns').toBeLessThan(0);
  expect(firstX(s.flip.shutterBevel)).toBeLessThan(0);
  expect(firstX(s.day.panelEdge), 'a catch-light on the lit edge of the glass').toBeGreaterThan(0);
  expect(firstX(s.flip.panelEdge)).toBeLessThan(0);
  expect(s.glass, 'glass is the glossy thing').toContain('0.16');
});

for (const device of ['.m-drone', '.m-gopro', '.m-dslr']) {
  test(`${device} keeps its size and a readable alt when the photo is broken`, async ({ page }) => {
    await open(page);
    const figure = page.locator(`#devices ${device}`);
    const size = () =>
      figure.evaluate((el) => {
        const c = getComputedStyle(el);
        return [parseFloat(c.width), parseFloat(c.height)];
      });
    const before = await size();
    await setPhoto(figure, '/does-not-exist.jpg');
    await page.waitForTimeout(100);
    const after = await size();
    expect(Math.abs(after[0] - before[0])).toBeLessThan(0.5);
    expect(Math.abs(after[1] - before[1])).toBeLessThan(0.5);
    const c = await figure.evaluate((el) => {
      const toHex = (v: string) =>
        `#${v
          .match(/\d+/g)!
          .slice(0, 3)
          .map((n) => (+n).toString(16).padStart(2, '0'))
          .join('')}`;
      return {
        text: toHex(getComputedStyle(el.querySelector('img')!).color),
        screen: toHex(getComputedStyle(el.querySelector('.m__photo')!).backgroundColor),
      };
    });
    expect(contrastRatio(c.text, c.screen)).toBeGreaterThanOrEqual(4.5);
    if (device === '.m-dslr') {
      // the strip lies along the foot of the screen: what the first line has to clear are the
      // focus brackets in the middle, and at the smallest size this device is used
      const room = await figure.evaluate((el) => {
        (el as HTMLElement).style.inlineSize = '240px';
        const screen = el.querySelector('.m__photo')!.getBoundingClientRect();
        const img = getComputedStyle(el.querySelector('img')!);
        const tops = [...el.querySelectorAll('.m__hud path')].map(
          (n) => n.getBoundingClientRect().top - screen.top,
        );
        return {
          lineFoot: parseFloat(img.lineHeight) / 2 + parseFloat(img.fontSize) / 2,
          brackets: Math.min(...tops),
        };
      });
      expect(room.lineFoot, 'the alt clears the brackets').toBeLessThan(room.brackets);
      return;
    }
    const alt = await figure.evaluate((el) => {
      const screen = el.querySelector('.m__photo')!.getBoundingClientRect();
      const marks = [...el.querySelectorAll('.m__hud rect, .m__hud-ticks')].map(
        (n) => n.getBoundingClientRect().bottom - screen.top,
      );
      return {
        firstLine: parseFloat(getComputedStyle(el.querySelector('img')!).lineHeight) / 2,
        hudBottom: Math.max(...marks),
      };
    });
    expect(alt.firstLine, 'the alt clears the HUD').toBeGreaterThan(alt.hudBottom);
  });
}

test('devices flip with the light', async ({ page }) => {
  await open(page);
  const s = await page.evaluate(() => {
    const read = (root: string) => {
      const q = (sel: string, pseudo?: string) =>
        getComputedStyle(document.querySelector(`${root} ${sel}`)!, pseudo);
      return {
        well: q('.m-drone__well').boxShadow,
        cap: q('.m-drone__cap').backgroundImage,
        bevel: q('.m-gopro__case', '::after').boxShadow,
        phoneGlass: q('.m-drone__phone', '::after').backgroundImage,
        panelGlass: q('.m-gopro__panel', '::after').backgroundImage,
        dot: q('.m-gopro__dot').backgroundImage,
        left: q('.m-gopro .m__edge-left').filter,
        bottom: q('.m-gopro .m__edge-bottom').filter,
      };
    };
    return { day: read('#devices'), flip: read('#flip-devices') };
  });
  const firstX = (shadow: string) => parseFloat(shadow.match(/(-?[\d.]+)px/)![1]);
  const brightness = (f: string) => +f.match(/brightness\(([\d.]+)\)/)![1];
  expect(firstX(s.day.well)).toBeGreaterThan(0);
  expect(firstX(s.flip.well), 'the well shades the other side').toBeLessThan(0);
  expect(firstX(s.day.bevel)).toBeGreaterThan(0);
  expect(firstX(s.flip.bevel), 'the bevel moves to the other edge').toBeLessThan(0);
  expect(s.flip.cap, 'the concave cap turns').not.toBe(s.day.cap);
  expect(s.flip.phoneGlass, 'the phone hotspot moves').not.toBe(s.day.phoneGlass);
  expect(s.flip.panelGlass, 'the panel hotspot moves').not.toBe(s.day.panelGlass);
  expect(s.flip.dot, 'the dot catch-light moves').not.toBe(s.day.dot);
  expect(brightness(s.day.left), 'the left facet is lit by day').toBeGreaterThan(1.2);
  expect(brightness(s.flip.left), 'and turned away from a light on the right').toBeLessThan(1);
  expect(brightness(s.day.bottom)).toBeLessThan(1);
});

test('the DSLR keeps its geometry at any width', async ({ page }) => {
  await open(page);
  const figure = page.locator('#devices .m-dslr');
  for (const width of [160, 320, 640]) {
    const r = await figure.evaluate((el, w) => {
      (el as HTMLElement).style.inlineSize = `${w}px`;
      const box = (sel: string) => {
        const c = el.querySelector(sel)!.getBoundingClientRect();
        return { width: c.width, height: c.height };
      };
      const f = el.getBoundingClientRect();
      return {
        width: f.width,
        height: f.height,
        screen: box('.m__photo'),
        panel: box('.m-dslr__panel'),
        wheel: box('.m-dslr__wheel'),
        ring: box('.m-dslr__wheel-ring'),
        hub: box('.m-dslr__wheel-button'),
        shoe: box('.m-dslr__shoe'),
        container: getComputedStyle(el).containerType,
      };
    }, width);
    const tilt = Math.abs(Math.sin((0.5 * Math.PI) / 180)) * 1.5; // the box of a tilted figure
    expect(r.container).toBe('inline-size');
    expect(r.height / width, `height at ${width}`).toBeGreaterThan(0.72 - 0.015);
    expect(r.height / width).toBeLessThan(0.72 + 0.015 + tilt);
    expect(r.screen.width / width, 'screen').toBeCloseTo(0.6, 1);
    expect(r.screen.width / r.screen.height, 'the sensor 3:2').toBeCloseTo(1.5, 0);
    expect(r.panel.width / width, 'panel').toBeCloseTo(0.64, 1);
    expect(r.wheel.width / width, 'wheel').toBeCloseTo(0.21, 2);
    expect(r.ring.width / width, 'a narrow toothed rim').toBeCloseTo(0.165, 2);
    expect(r.hub.width / width, 'hub').toBeCloseTo(0.065, 2);
    expect(r.shoe.height / width, 'a low shoe').toBeCloseTo(0.015, 2);
    const share = (r.screen.width * r.screen.height) / (r.width * r.height);
    expect(share, 'the photo takes a third of the camera').toBeGreaterThan(0.31);
    expect(share).toBeLessThan(0.35);
  }
});

test('the DSLR shadow follows the hump, the dial and the shoe', async ({ page }) => {
  await open(page);
  const s = await page.locator('#devices .m-dslr').evaluate((el) => ({
    frame: getComputedStyle(el.querySelector('.m__frame')!).boxShadow,
    lift: getComputedStyle(el.querySelector('.m__lift')!).filter,
    bodyMask: getComputedStyle(el.querySelector('.m-dslr__body')!).maskImage,
  }));
  expect(s.frame).toBe('none');
  expect(s.lift).toContain('drop-shadow');
  expect(s.bodyMask, 'the silhouette is a drawn shape').toContain('svg');
});

test('the grip lies inside the body, clear of the keys and the small buttons', async ({ page }) => {
  await open(page);
  const s = await page.locator('#devices .m-dslr').evaluate((el) => {
    const r = (sel: string) => el.querySelector(sel)!.getBoundingClientRect();
    const rs = (sel: string) => [...el.querySelectorAll(sel)].map((n) => n.getBoundingClientRect());
    const grip = r('.m-dslr__grip');
    const frame = r('.m__frame');
    return {
      gripLeft: grip.left,
      gripTop: grip.top,
      gripRightMargin: frame.right - grip.right,
      gripFootMargin: frame.bottom - grip.bottom,
      keysRight: Math.max(...rs('.m-dslr__key').map((k) => k.right)),
      buttonsFoot: Math.max(...rs('.m-dslr__button').map((b) => b.bottom)),
    };
  });
  expect(s.keysRight).toBeLessThan(s.gripLeft);
  expect(s.buttonsFoot).toBeLessThan(s.gripTop);
  expect(s.gripRightMargin, 'a rim of plain body round it').toBeGreaterThan(0);
  expect(s.gripFootMargin).toBeGreaterThan(0);
});

test('the small buttons stand out from the rubber they sit on', async ({ page }) => {
  await open(page);
  const s = await page.locator('#devices .m-dslr').evaluate((el) => ({
    button: getComputedStyle(el.querySelector('.m-dslr__button')!).backgroundColor,
    grip: getComputedStyle(el.querySelector('.m-dslr__grip')!).backgroundColor,
    shadow: getComputedStyle(el.querySelector('.m-dslr__button')!).boxShadow,
  }));
  expect(s.button).not.toBe(s.grip);
  expect(s.shadow.split('inset').length, 'one cast, one lit edge').toBe(2);
  expect(s.shadow.startsWith('rgb')).toBe(true);
});

test('its bevel, glass and wheel turn with the light', async ({ page }) => {
  await open(page);
  const read = (root: string) =>
    page.evaluate((r) => {
      const q = (sel: string, pseudo?: string) =>
        getComputedStyle(document.querySelector(`${r} .m-dslr ${sel}`)!, pseudo);
      return {
        bevel: q('.m-dslr__bevel').translate,
        glass: q('.m-dslr__panel', '::after').backgroundImage,
        wheel: q('.m-dslr__wheel').boxShadow,
        spot: q('.m-dslr__dot').backgroundImage,
      };
    }, root);
  const day = await read('#devices');
  const flip = await read('#flip-devices');
  const firstX = (value: string) => parseFloat(value.match(/(-?[\d.]+)px/)![1]);
  expect(firstX(day.bevel), 'the bevel sits on the lit side').toBeGreaterThan(0);
  expect(firstX(flip.bevel)).toBeLessThan(0);
  expect(day.glass, 'the hotspot moves').not.toBe(flip.glass);
  expect(firstX(day.wheel), 'the wheel casts away from the light').toBeGreaterThan(0);
  expect(firstX(flip.wheel)).toBeLessThan(0);
});

test.describe('film', () => {
  /** the strip's own layout boxes: not the box around a tilted figure */
  const measure = (figure: Locator, width: number) =>
    figure.evaluate((el, w) => {
      (el as HTMLElement).style.inlineSize = `${w}px`;
      (el as HTMLElement).style.maxInlineSize = 'none';
      const size = (sel: string) => {
        const c = getComputedStyle(el.querySelector(sel)!);
        return [parseFloat(c.width), parseFloat(c.height)];
      };
      return {
        frame: size('.m__frame'),
        photo: size('.m__photo'),
        count: el.querySelectorAll('.m__photo').length,
      };
    }, width);

  test('the film keeps real proportions at any width and frame count', async ({ page }) => {
    await open(page);
    for (const strip of ['#film .m-film >> nth=0', '#film .m-film >> nth=1']) {
      for (const width of [160, 320, 640]) {
        const r = await measure(page.locator(strip), width);
        const pitch = width / r.count;
        expect(r.frame[0], 'the whole width').toBeCloseTo(width, 0);
        expect(r.frame[1] / width, `35 / (38 × ${r.count})`).toBeCloseTo(35 / (38 * r.count), 2);
        expect(r.photo[0] / r.photo[1], '3 : 2').toBeCloseTo(1.5, 1);
        expect(r.photo[0] / pitch, '36 of 38').toBeCloseTo(36 / 38, 2);
      }
    }
  });

  test('the perforations are holes: the table shows through them', async ({ page }) => {
    await open(page);
    const figure = page.locator('#film .m-film').first();
    await figure.evaluate((el) => {
      (el as HTMLElement).style.rotate = 'none';
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    const box = await figure.locator('.m__frame').evaluate((el) => {
      const r = el.getBoundingClientRect();
      const n = el.querySelectorAll('.m__photo').length;
      return { x: r.x, y: r.y, width: r.width, height: r.height, u: r.width / (38 * n) };
    });
    const buffer = await page.screenshot({
      clip: { x: box.x, y: box.y, width: box.width, height: box.height },
    });
    const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
    const scale = info.width / box.width;
    const brightness = (u: [number, number]) => {
      const x = Math.round(u[0] * box.u * scale);
      const y = Math.round(u[1] * box.u * scale);
      const at = (y * info.width + x) * info.channels;
      return (data[at] + data[at + 1] + data[at + 2]) / 3;
    };
    // 160, not the plan's 200: on a phone a hole is 8 × 6 px and the strip's own shadow falls into
    // it, and the birch table (ADR 0012, mean 205) is darker than the paper one was
    expect(brightness([0.975 + 1.4, 1.99]), 'in a hole').toBeGreaterThanOrEqual(160);
    expect(
      brightness([0.975 + 1.4, 35 - 1.99]),
      'in a hole of the lower row',
    ).toBeGreaterThanOrEqual(160);
    // the film's sheen follows --light-x, so dark is all this can promise
    expect(brightness([4.75, 1.99]), 'between two holes').toBeLessThanOrEqual(60);
  });

  test('the rim marks sit clear of the photo above and the holes below', async ({ page }) => {
    await open(page);
    const boxes = await page
      .locator('#film .m-film')
      .first()
      .evaluate((el) =>
        [...el.querySelectorAll<SVGPathElement>('.m-film__rim path')].map((path) => {
          const transform = path.getAttribute('transform')!;
          const y = Number(/translate\([\d.]+ ([\d.]+)\)/.exec(transform)![1]);
          const scale = Number(/scale\(([\d.]+)\)/.exec(transform)?.[1] ?? 1);
          const box = path.getBBox();
          const stroke = path.classList.contains('m-film__triangle') ? 0 : 0.14 * scale;
          return {
            top: y + box.y * scale - stroke,
            bottom: y + (box.y + box.height) * scale + stroke,
          };
        }),
      );
    const [photoFoot, holeTop] = [5.5 + 24, 35 - 1 - 1.98];
    for (const { top, bottom } of boxes) {
      expect(top - photoFoot, 'under the photo').toBeGreaterThanOrEqual(0.2);
      expect(holeTop - bottom, 'over the holes').toBeGreaterThanOrEqual(0.2);
    }
  });

  test('a strip is one scale of film, whatever its frame count, and asks for the right photo', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const s = await page.locator('#film .m-film').evaluateAll((strips) =>
      strips.map((el) => ({
        perFrame: el.getBoundingClientRect().width / el.querySelectorAll('.m__photo').length,
        sizes: el.querySelector('img')!.getAttribute('sizes'),
        count: el.querySelectorAll('.m__photo').length,
      })),
    );
    expect(Math.abs(s[0].perFrame - s[1].perFrame), 'same film').toBeLessThan(12);
    expect(s[0].sizes).toContain(`${Math.round(90 / s[0].count)}vw`);
    expect(s[1].sizes).toContain(`${Math.round(90 / s[1].count)}vw`);
  });

  test('the shadow is a drop-shadow, the hotspot turns with the light', async ({ page }) => {
    await open(page);
    const read = (root: string) =>
      page.evaluate((r) => {
        const fig = document.querySelector(`${r} .m-film`)!;
        const frame = fig.querySelector('.m__frame')!;
        return {
          lift: getComputedStyle(fig.querySelector('.m__lift')!).filter,
          frame: getComputedStyle(frame).boxShadow,
          hotspot: getComputedStyle(frame, '::after').backgroundImage,
        };
      }, root);
    const day = await read('#film');
    const flip = await read('#flip-film');
    expect(day.lift).toContain('drop-shadow');
    expect(day.frame.split('inset').length, 'the frame only has its lit edge').toBe(2);
    expect(day.hotspot).toContain('radial-gradient');
    expect(day.hotspot).not.toBe(flip.hotspot);
    const firstX = (v: string) => parseFloat(v.match(/(-?[\d.]+)px/)![1]);
    expect(firstX(day.frame)).toBeGreaterThan(0);
    expect(firstX(flip.frame)).toBeLessThan(0);
  });

  test('a broken frame keeps its size and shows its alt', async ({ page }) => {
    await open(page);
    const figure = page.locator('#film .m-film').first();
    const before = await measure(figure, 640);
    // a lazy image far off screen would never finish decoding
    await figure.scrollIntoViewIfNeeded();
    await setPhoto(figure, '/does-not-exist.jpg');
    await page.waitForTimeout(100);
    expect(await measure(figure, 640)).toEqual(before);
    const c = await figure.evaluate((el) => {
      const toHex = (v: string) =>
        `#${v
          .match(/\d+/g)!
          .slice(0, 3)
          .map((n) => (+n).toString(16).padStart(2, '0'))
          .join('')}`;
      return {
        alt: el.querySelector('img')!.alt,
        text: toHex(getComputedStyle(el.querySelector('img')!).color),
        screen: toHex(getComputedStyle(el.querySelector('.m__photo')!).backgroundColor),
      };
    });
    expect(c.alt.length).toBeGreaterThan(0);
    expect(contrastRatio(c.text, c.screen)).toBeGreaterThanOrEqual(4.5);
  });
});
