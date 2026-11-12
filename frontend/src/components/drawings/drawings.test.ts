import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Beach from './Beach.astro';
import Campfire from './Campfire.astro';
import Tent from './Tent.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const drawings = { Beach, Tent, Campfire };

describe('drawings', () => {
  it('drawings paint only with tokens, so the night turns them too', async () => {
    const seen = new Set<string>();
    for (const [name, component] of Object.entries(drawings)) {
      const html = await container.renderToString(component);
      expect(html, name).toContain('viewBox="0 0 100 100"');
      expect(html, name).toContain('aria-hidden="true"');
      expect(html, name).toMatch(/class="[^"]*\bdrawing\b/);
      const values = [...html.matchAll(/\b(?:fill|stroke)\s*[:=]\s*"?([^;"]+)/g)].map((m) =>
        m[1].trim(),
      );
      expect(values.length, name).toBeGreaterThan(3);
      for (const v of values) {
        expect(v, `${name}: ${v}`).toMatch(/^(var\(--(paper-|ink)[a-z-]*\)|none)$/);
      }
      expect(html, name).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
      seen.add(html);
    }
    expect(seen.size).toBe(3);
  });
});
