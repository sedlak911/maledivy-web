import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEXTURE_KINDS, TEXTURE_OUTPUT, TEXTURE_SIZE } from './generate-textures';
import { RELIEF, RELIEF_TILES } from './generate-relief';
import { TEXTURE_SOURCES } from './import-texture';
import { cssDeclarations } from './lib/css-walk';
import { liftRamp } from './lib/lift-table';
import { TOKEN_GROUPS } from '../stylelint.config.js';

const DESIGN_MD = resolve(__dirname, '../../DESIGN.md');

/** textures a generator writes and no token reads, each with the reason (DESIGN.md decides) */
export const UNREAD_TEXTURES: Record<string, string> = {
  'relief-light-1024.webp':
    'the light half of the paper relief: a sheet has one free pseudo-element and it carries the shade (DESIGN.md § Reliéf papíru)',
};

const css = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf8');

function token(name: string): string {
  const m = css.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`token ${name} missing`);
  return m[1].replace(/\s+/g, ' ').trim();
}

/** the numbers that define one shadow layer list, independent of drop-shadow() vs box-shadow */
function shadowNumbers(value: string): string[] {
  return [
    ...value.matchAll(
      /calc\(var\(--light-d[xy]\) \* ([\d.]+)px \* var\(--light-length, 1\)\)|(?<!\w)([\d.]+)px|\/ calc\(([\d.]+) \* var\(--shadow-gain, 1\)\)\)/g,
    ),
  ].map((m) => m[1] ?? m[2] ?? m[3]);
}

describe('the shade on device plastic', () => {
  it('lives with the table shadow, in the block a night lighting replaces', () => {
    const day = css.slice(css.indexOf("html[data-lighting='day']"));
    expect(day.slice(0, day.indexOf('}'))).toContain('--plastic-shade-rgb');
  });

  it('is the stated exception to the warm shadow rule', () => {
    const rules = readFileSync(resolve(__dirname, '../../CLAUDE.md'), 'utf8');
    expect(rules).toContain('--plastic-shade-rgb');
  });

  it('leaves the comment on the device corners next to those tokens', () => {
    expect(css).toMatch(/YAML \*\/\s+--rounded-device: 7cqi/);
  });
});

describe('elevation tokens (DESIGN.md § Elevation & Depth)', () => {
  it('drop-shadow and box-shadow twins share offsets and alphas; drop-shadow blur is half', () => {
    // Chromium's drop-shadow() blur is a standard deviation, box-shadow's is the box kernel:
    // the same number renders twice as soft in drop-shadow (review 2, B6)
    for (const n of [1, 2, 3, 4, 5]) {
      const drop = shadowNumbers(token(`--lift-${n}`));
      const box = shadowNumbers(token(`--sheet-lift-${n}`));
      expect(drop.length).toBe(box.length);
      expect(drop.length).toBeGreaterThan(0);
      // layer 1: contact "0 0|y blur alpha" → [blur?, y?, blur, alpha]; layer 2: [D, D, blur, alpha]
      const alphas = (xs: string[]) =>
        xs.filter((_, i) => i === xs.length - 1 || i === xs.length - 5);
      expect(alphas(drop), `lift ${n} alphas`).toEqual(alphas(box));
      const dropAmbientBlur = +drop[drop.length - 2];
      const boxAmbientBlur = +box[box.length - 2];
      expect(dropAmbientBlur, `lift ${n} ambient blur`).toBeCloseTo(boxAmbientBlur / 2, 5);
      expect(drop[drop.length - 3], `lift ${n} D`).toBe(box[box.length - 3]);
    }
  });

  it('every shadow alpha is scaled by --shadow-gain so dark papers can deepen their shadows', () => {
    for (const n of [0, 1, 2, 3, 4, 5]) {
      for (const name of [`--lift-${n}`, `--sheet-lift-${n}`]) {
        const value = token(name);
        expect(value, name).not.toMatch(/\/ [\d.]+\)/);
        expect(value, name).toContain('* var(--shadow-gain, 1)');
      }
    }
    const base = readFileSync(resolve(__dirname, '../src/styles/base.css'), 'utf8');
    expect(base).toMatch(/\.on-dark :is\(\.m, \.paper-button\) \{\s*--shadow-gain: 1\.6;/);
    // var() inside a custom property resolves where that property is declared, so the lift
    // tokens are declared on every element, not on :root (else the gain is always the fallback)
    const universal = css.search(/\*,\s*::before,\s*::after \{/);
    expect(universal).toBeGreaterThan(-1);
    expect(css.indexOf('--lift-0:')).toBeGreaterThan(universal);
    expect(css.indexOf('--sheet-lift-5:')).toBeGreaterThan(universal);
  });

  it('ambient σ stays ≤ 0.8 × its offset from lift 3 up: no halo on the lit side', () => {
    for (const n of [3, 4, 5]) {
      const drop = shadowNumbers(token(`--lift-${n}`));
      const D = +drop[drop.length - 3];
      const sigma = +drop[drop.length - 2];
      expect(sigma, `lift ${n}: σ ${sigma} vs D ${D}`).toBeLessThanOrEqual(0.8 * D + 1e-6);
    }
  });

  it('ambient offsets read the light direction instead of hard-coding it', () => {
    for (const n of [1, 2, 3, 4, 5]) {
      expect(token(`--lift-${n}`)).toContain('var(--light-dx)');
      expect(token(`--lift-${n}`)).toContain('var(--light-dy)');
    }
    expect(token('--light-dx')).toBe('0.55');
    expect(token('--light-dy')).toBe('0.85');
  });

  it('every lift casts the ambient shadow the table in DESIGN.md gives it, in both twins', () => {
    for (const { n, D, blur, alpha } of liftRamp(readFileSync(DESIGN_MD, 'utf8'))) {
      for (const name of [`--lift-${n}`, `--sheet-lift-${n}`]) {
        expect(token(name), `${name} D`).toContain(`var(--light-dx) * ${D}px`);
        expect(token(name), `${name} α`).toContain(`calc(${alpha} * var(--shadow-gain, 1))`);
      }
      expect(token(`--sheet-lift-${n}`), `lift ${n} blur`).toContain(`1)) ${blur}px`);
    }
  });

  it('the ramp is readable: ambient distance and blur grow with every lift', () => {
    const distance = (n: number) =>
      +token(`--lift-${n}`).match(
        /calc\(var\(--light-dx\) \* ([\d.]+)px \* var\(--light-length, 1\)\)/,
      )![1];
    // only the ambient layer reads "…, 1)) <blur>px rgb"; the contact layer has no calc() before it
    const blur = (n: number) => +token(`--lift-${n}`).match(/1\)\) ([\d.]+)px rgb/)![1];
    for (let n = 1; n < 5; n++) {
      expect(distance(n + 1)).toBeGreaterThan(distance(n));
      expect(blur(n + 1)).toBeGreaterThan(blur(n));
    }
  });

  it('lift 0 still has an edge (a flat sheet is not invisible)', () => {
    expect(token('--lift-0')).not.toBe('none');
    // review 6: a sheet glued flat still shows its thickness away from the light
    expect(token('--lift-0')).toContain('var(--light-dx)');
    expect(token('--lift-0')).toContain('var(--light-dy)');
    expect(token('--sheet-lift-0')).toMatch(/0 0 0 0\.5px/);
  });

  it('body text measure is 28em (≈ 65 Czech characters in Nunito)', () => {
    expect(token('--measure')).toBe('28em');
  });
});

describe('light contract (spec § 4.2)', () => {
  it('declares the light colour, gloss and length on the day lighting', () => {
    const day = css.match(/html\[data-lighting='day'\] \{([^}]*)\}/)![1];
    expect(day).toContain('--light-rgb: 253 252 247;');
    expect(day).toContain('--light-gloss: 1;');
    expect(day).toContain('--light-length: 1;');
  });

  it('derives angle, specular point, hover shift and face brightness on every element', () => {
    const universal = css.slice(css.search(/\*,\s*::before,\s*::after \{/)).replace(/\s+/g, ' ');
    expect(universal).toContain(
      '--light-angle: atan2(var(--light-dx), calc(-1 * var(--light-dy)));',
    );
    expect(universal).toContain('--spec-x: calc(50% - var(--light-dx) * 22%);');
    expect(universal).toContain('--spec-y: calc(50% - var(--light-dy) * 22%);');
    expect(universal).toContain(
      '--lift-shift: calc(var(--light-dx) * -2px) calc(var(--light-dy) * -2px);',
    );
    expect(universal).toContain('--face-left-light: calc(0.78 + 0.2 * var(--light-dx));');
    expect(universal).toContain('--face-bottom-light: calc(0.78 - 0.2 * var(--light-dy));');
  });

  it('every ambient offset is scaled by --light-length', () => {
    for (const n of [0, 1, 2, 3, 4, 5]) {
      for (const name of [`--lift-${n}`, `--sheet-lift-${n}`]) {
        if (name === '--sheet-lift-0') continue; // the flat sheet twin has no ambient layer
        expect(token(name), name).toMatch(
          /calc\(var\(--light-dx\) \* [\d.]+px \* var\(--light-length, 1\)\)/,
        );
      }
    }
  });
});

describe('cardboard and rim tokens (review 2: B4, B8)', () => {
  it('the torn rim is the paper core tinted 30 % toward the paper colour, declared on .m', () => {
    // on .m, not :root: var(--paper-color) must resolve where the property is declared
    const materials = readFileSync(
      resolve(__dirname, '../src/components/materials/materials.css'),
      'utf8',
    );
    const rule = materials.match(/\n {2}\.m \{([^}]*)\}/)![1];
    expect(rule).toContain(
      '--edge-rim-color: color-mix(in oklab, var(--paper-color) 30%, var(--paper-rim));',
    );
    expect(css).not.toContain('--edge-rim-color:');
  });
});

describe('texture files', () => {
  // named: every url('/textures/<file>') a declaration under src/ holds
  const named = cssDeclarations()
    .flatMap((d) => [...d.value.matchAll(/url\(['"]?\/textures\/([^'")]+)['"]?\)/g)])
    .map((m) => m[1]);
  const written = [
    ...TEXTURE_KINDS.map((k) => `${k}-${TEXTURE_SIZE}.${TEXTURE_OUTPUT[k].format}`),
    ...Object.entries(TEXTURE_SOURCES).map(
      ([name, spec]) => `${name}-${spec.size}.${spec.output.format}`,
    ),
    ...RELIEF_TILES.map((tile) => `${tile}-${RELIEF.size}.webp`),
  ];

  it('every texture a token names is a file the generators write', () => {
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((f) => !written.includes(f))).toEqual([]);
    // dot files (.DS_Store from Finder) are not in git and never deployed
    const onDisk = readdirSync(resolve(__dirname, '../public/textures')).filter(
      (f) => !f.startsWith('.'),
    );
    expect([...written, 'SOURCES.md'].sort()).toEqual(onDisk.sort());
  });

  it('every texture in public/textures is read by a token or says why not', () => {
    expect(written.filter((f) => !named.includes(f) && !(f in UNREAD_TEXTURES))).toEqual([]);
    expect(Object.keys(UNREAD_TEXTURES).filter((f) => named.includes(f))).toEqual([]);
  });
});

describe('custom property prefixes', () => {
  it('every prefix stylelint allows is used by a custom property in src', () => {
    const names = new Set<string>();
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const path = resolve(dir, e.name);
        if (e.isDirectory()) walk(path);
        else if (/\.(css|astro|ts|js)$/.test(e.name))
          for (const m of readFileSync(path, 'utf8').matchAll(/(?<![\w-])--([a-z][a-z0-9-]*)/g))
            names.add(m[1]);
      }
    };
    walk(resolve(__dirname, '../src'));
    const usedBy = (group: string) =>
      [...names].some((n) => n === group || n.startsWith(`${group}-`));
    expect(TOKEN_GROUPS.filter((group) => !usedBy(group))).toEqual([]);
  });
});
