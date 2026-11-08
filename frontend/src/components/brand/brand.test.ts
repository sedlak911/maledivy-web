import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import meta from '../../assets/brand/logo.generated.json';
import Logo from './Logo.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (props: Record<string, unknown>) => container.renderToString(Logo, { props });
const css = readFileSync(resolve(__dirname, 'brand.css'), 'utf8');

describe('Logo', () => {
  it('nav: a lift 3 static cardboard plate tilted +1.25° with the spray label on it', async () => {
    const html = await render({ variant: 'nav' });
    expect(html).toMatch(/class="[^"]*\bm-cardboard\b[^"]*\blift-3\b[^"]*\bcast-3\b/);
    expect(html).toMatch(/class="[^"]*\btilt-sm\b[^"]*\bstatic\b[^"]*\blogo--nav\b/);
    expect(html).toContain('--tilt-sign: 1');
    expect(html).toContain('logo__label');
    expect(html).toContain('logo__lift');
  });

  it('nav image: AVIF before WebP, WebP fallback, alt, intrinsic size, eager, no fetchpriority', async () => {
    const html = await render({ variant: 'nav' });
    expect(html.indexOf('type="image/avif"')).toBeGreaterThan(-1);
    expect(html.indexOf('type="image/avif"')).toBeLessThan(html.indexOf('type="image/webp"'));
    expect(html).toContain('/brand/logo-nav-480.avif 480w');
    expect(html).toContain('/brand/logo-nav-720.webp 720w');
    const img = html.match(/<img[^>]*>/)![0];
    expect(img).toContain('alt="Maledivy"');
    expect(img).toMatch(/src="\/brand\/logo-nav-720\.webp"/);
    expect(img).toContain('width="720"');
    expect(img).toContain(`height="${Math.round(720 / meta.nav.aspect)}"`);
    expect(img).toContain('loading="eager"');
    expect(img).not.toContain('fetchpriority');
  });

  it('hero: lift 4, the whole lockup in the alt, fetchpriority high and no 3 px override inline', async () => {
    const html = await render({ variant: 'hero', priority: true });
    expect(html).toMatch(/class="[^"]*\bm-cardboard\b[^"]*\blift-4\b[^"]*\bcast-4\b/);
    const img = html.match(/<img[^>]*>/)![0];
    expect(img).toContain('alt="Dětský tábor Maledivy"');
    expect(img).toContain('fetchpriority="high"');
    expect(img).toMatch(/src="\/brand\/logo-hero-1760\.webp"/);
    expect(img).toContain('width="1760"');
    expect(img).toContain(`height="${Math.round(1760 / meta.hero.aspect)}"`);
  });

  it('is phrasing content: it may sit in an h1 or a link, no div inside', async () => {
    for (const variant of ['nav', 'hero']) {
      const html = await render({ variant });
      expect(html).not.toMatch(/<div\b/);
      expect(html).toMatch(/^\s*(<!--[\s\S]*?-->\s*)*<span\b/);
    }
  });

  it('carries no text but the alt', async () => {
    const html = await render({ variant: 'nav', alt: 'Zpět na úvod' });
    expect(html).toContain('alt="Zpět na úvod"');
    expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
  });

  it('brand.css: 3 px board edge and 58 px plate in the nav, the spec clamp on the hero, polygon shadow', () => {
    expect(css).toMatch(/\.logo--nav\s*{[^}]*--edge-cardboard:\s*3px/);
    expect(css).toMatch(/block-size:\s*46px/);
    expect(css).toContain('padding: 6px 10px');
    expect(css).toContain('clamp(18.75rem, 62vw, 52rem)');
    expect(css).toContain('padding: 3.5%');
    // follows the label's silhouette, not its box
    expect(css).toMatch(/\.logo__lift\s*{[^}]*filter:\s*var\(--lift-1\)/);
    expect(css).not.toContain('box-shadow');
  });
});
