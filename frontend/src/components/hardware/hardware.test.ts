import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Instax from '../materials/Instax.astro';
import Clip from './Clip.astro';
import {
  clipStyle,
  pinStyle,
  seededHardwareColor,
  washiPalette,
  washiPrint,
  washiStyle,
} from './hardware';
import Pin from './Pin.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (
  component: Parameters<AstroContainer['renderToString']>[0],
  props: Record<string, unknown>,
) => container.renderToString(component, { props });

describe('washi (spec § 4.4)', () => {
  it('each page gets 2–3 washi tones, always the same ones', () => {
    for (const path of ['/', '/lab/paper', '/galerie', '/turnusy', '/kontakt']) {
      const palette = washiPalette(path);
      expect(palette.length).toBeGreaterThanOrEqual(2);
      expect(palette.length).toBeLessThanOrEqual(3);
      expect(new Set(palette).size).toBe(palette.length);
      expect(washiPalette(path)).toEqual(palette);
    }
  });

  it('a trailing slash is the same page: the dev server and the build agree', () => {
    expect(washiPalette('/lab/hardware/')).toEqual(washiPalette('/lab/hardware'));
    expect(washiStyle(5, '/galerie/')).toBe(washiStyle(5, '/galerie'));
  });

  it('pages do not all share one palette', () => {
    const paths = ['/', '/lab/paper', '/galerie', '/turnusy', '/kontakt', '/tym', '/pribeh'];
    expect(new Set(paths.map((p) => washiPalette(p).join())).size).toBeGreaterThan(1);
  });

  it('a page uses only its palette, and seeds reach every tone of it', () => {
    const palette = washiPalette('/lab/hardware');
    const seen = new Set(
      Array.from(
        { length: 60 },
        (_, s) => washiStyle(s, '/lab/hardware').match(/--washi: var\(--paper-(\w+)\)/)![1],
      ),
    );
    expect([...seen].sort()).toEqual([...palette].sort());
  });

  it('washi is 40–50 % wide and keeps off level on screen like plain tape', () => {
    for (let s = 0; s < 60; s++) {
      const style = washiStyle(s, '/', 2.5);
      const width = +style.match(/--tape-width: ([\d.]+)%/)![1];
      expect(width).toBeGreaterThanOrEqual(40);
      expect(width).toBeLessThanOrEqual(50);
      const rotate = +style.match(/--tape-rotate: (-?[\d.]+)deg/)![1];
      expect(Math.abs(2.5 + rotate)).toBeGreaterThanOrEqual(2);
    }
  });

  it('one page has one print per tone: a couple of rolls, not nine', () => {
    for (const path of ['/', '/lab/hardware', '/galerie', '/turnusy']) {
      const rolls = new Map<string, Set<string>>();
      for (let seed = 0; seed < 90; seed++) {
        const tone = washiStyle(seed, path).match(/--washi: var\(--paper-(\w+)\)/)![1];
        rolls.set(tone, (rolls.get(tone) ?? new Set()).add(washiPrint(seed, path)));
      }
      for (const prints of rolls.values()) expect(prints.size).toBe(1);
      const used = [...rolls.values()].map((p) => [...p][0]);
      expect(new Set(used).size, 'tones of a page differ in print too').toBe(used.length);
    }
  });

  it('all three prints occur across pages', () => {
    const paths = ['/', '/lab/hardware', '/galerie', '/turnusy', '/kontakt', '/tym', '/pribeh'];
    const seen = new Set(
      paths.flatMap((p) => Array.from({ length: 30 }, (_, s) => washiPrint(s, p))),
    );
    expect(seen.size).toBe(3);
  });
});

describe('pin and clip (spec § 4.4)', () => {
  it('the seeded default colour is never deep or sun', () => {
    const seen = new Set<string>();
    for (let s = 0; s < 200; s++) seen.add(seededHardwareColor(s));
    expect([...seen].sort()).toEqual(['coral', 'palm', 'sea', 'wine']);
  });

  it('pins sit near the middle, clips off-centre and leaning, always the same for a seed', () => {
    for (let s = 0; s < 60; s++) {
      const pin = +pinStyle(s).match(/--hw-left: ([\d.]+)%/)![1];
      expect(pin >= 40 && pin <= 60).toBe(true);
      const clip = +clipStyle(s).match(/--hw-left: ([\d.]+)%/)![1];
      expect((clip >= 20 && clip <= 35) || (clip >= 65 && clip <= 80)).toBe(true);
      const rotate = +clipStyle(s).match(/--hw-rotate: (-?[\d.]+)deg/)![1];
      expect(Math.abs(rotate)).toBeLessThanOrEqual(6);
      expect(pinStyle(s)).toBe(pinStyle(s));
      expect(clipStyle(s)).toBe(clipStyle(s));
    }
  });

  it('Pin and Clip refuse sun', async () => {
    await expect(render(Pin, { color: 'sun' })).rejects.toThrow(/colour/i);
    await expect(render(Clip, { color: 'sun' })).rejects.toThrow(/colour/i);
  });

  it('a pin has a head, a needle shadow and a shadow, hidden from assistive tech', async () => {
    const html = await render(Pin, { color: 'coral', seed: 3 });
    for (const part of ['hw-pin__head', 'hw-pin__needle', 'hw-pin__shadow'])
      expect(html).toContain(part);
    expect(html).toMatch(/class="[^"]*\bhw\b[^"]*\bhw-pin\b/);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('--hw-color: var(--paper-coral)');
  });

  it('a pin takes a seeded colour when none is given', async () => {
    const html = await render(Pin, { seed: 3 });
    expect(html).toMatch(/--hw-color: var\(--paper-(coral|sea|palm|wine)\)/);
  });

  it('a clip is steel unless told otherwise, one wire with a body, shade and gloss', async () => {
    const html = await render(Clip, { seed: 3 });
    for (const part of ['hw-clip__body', 'hw-clip__gloss', 'hw-clip__shade', 'hw-clip--steel'])
      expect(html).toContain(part);
    expect(html).toContain('--hw-color: var(--color-metal-steel)');
    expect(html).not.toMatch(/<text/);
  });

  it('two clips with one seed share no id: nothing on the page can unclip them', async () => {
    const html = await render(Clip, { seed: 3 });
    expect(html).not.toMatch(/\bid="/);
    expect(html).not.toContain('clipPath');
  });

  it('the short leg of the wire stops at the paper edge, y 12', async () => {
    const html = await render(Clip, { seed: 3 });
    expect(html).toMatch(/d="M11 12V6/);
  });

  it('the free end runs past the paper edge, so it does not stop exactly on it', async () => {
    const html = await render(Clip, { seed: 3 });
    expect(html).toMatch(/V15"/);
  });

  it('without a seed each piece takes its own from its place on the page', async () => {
    const renderAt = (component: Parameters<AstroContainer['renderToString']>[0], index: number) =>
      container.renderToString(component, { locals: { seedIndex: index } });
    const styles = async (component: Parameters<AstroContainer['renderToString']>[0]) =>
      new Set(
        await Promise.all(
          [1, 2, 3, 4, 5, 6].map(
            async (i) => (await renderAt(component, i)).match(/--hw-left: [\d.]+%/)![0],
          ),
        ),
      );
    expect((await styles(Pin)).size).toBeGreaterThan(1);
    expect((await styles(Clip)).size).toBeGreaterThan(1);
  });

  it('a clip can be PVC', async () => {
    const html = await render(Clip, { color: 'sea', seed: 3 });
    expect(html).toContain('--hw-color: var(--paper-sea)');
    expect(html).not.toContain('hw-clip--steel');
  });

  it('Instax takes a pin or a clip as its fastener', async () => {
    const pin = await render(Instax, { src: '/m.jpg', alt: 'x', fastener: 'pin', seed: 4 });
    expect(pin).toContain('fastener-pin');
    expect(pin).toContain('hw-pin');
    expect(pin).not.toContain('m__fastener--tape');
    expect(pin).toContain('--hw-left');
    const clip = await render(Instax, {
      src: '/m.jpg',
      alt: 'x',
      fastener: 'clip',
      fastenerColor: 'wine',
      seed: 4,
    });
    expect(clip).toContain('fastener-clip');
    expect(clip).toContain('hw-clip');
    expect(clip).toContain('--hw-color: var(--paper-wine)');
    expect(clip).not.toContain('m__fastener--tape');
  });
});
