/**
 * Shared by the site*.spec.ts files: what the site is built from, and how a test opens a page.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { expect, type Page } from './base';

/**
 * What the site is built from right now. Tests about real pages read it, so confirming a text or
 * opening registration (docs/obsah-chybi.md) does not turn them red; states the real content lacks
 * today are tested on the fixtures in lab/sections.
 */
export const cs = JSON.parse(readFileSync('src/i18n/cs.json', 'utf8'));
export const content = (name: string) =>
  JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'));
export const camp = content('events/tabor-2027');
export const site = content('site').main;
export const landing = content('landing').main;
export const team = Object.values(content('team')) as {
  funkce: string;
  foto?: string;
  dopis?: string[];
}[];
export const anyDraft = (items: { draft?: boolean }[]) => items.some((item) => item.draft);
export const articleCount = readdirSync('src/content/articles').length;
export const documentsOfTheYear = (
  Object.values(content('documents')) as { rocnik: number }[]
).filter((doc) => doc.rocnik === camp.rok).length;
export const preparing = camp.stav === 'pripravujeme';
export const noticeShown = Boolean(
  site.notice && (!site.notice.kdyzStav || site.notice.kdyzStav === camp.stav),
);
export type Album = {
  nazev: string;
  typ: 'tabor' | 'vikendovka';
  rok: number;
  externi?: string;
  fotky: { soubor: string; id?: string; alt: string; ramecek?: string; draft?: boolean }[];
};
export const albumOf = (id: string) => (content('gallery') as Record<string, Album>)[id]!;
export const draftPhotos = (id: string) => anyDraft(albumOf(id).fotky);
/** the first of the published articles, newest first, as loadArticles() orders them */
export const newestArticle = () => {
  const items = readdirSync('src/content/articles').map((file) => {
    const head = readFileSync(`src/content/articles/${file}`, 'utf8').split('---')[1]!;
    const get = (key: string) => head.match(new RegExp(`^${key}: '?([^'\\n]*)'?$`, 'm'))?.[1];
    return {
      id: file.replace(/\.md$/, ''),
      titulek: get('titulek')!,
      datum: get('datum')!,
      stitek: get('stitek')!,
      draft: get('draft') === 'true',
    };
  });
  return items.filter((a) => !a.draft).sort((a, b) => b.datum.localeCompare(a.datum))[0]!;
};
export const noNotice =
  'only while the real pages carry a notice (site.json); lab/sections has the fixtures';

/** The real pages: what a parent gets, on the paths production serves. */
export async function open(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** the landing page opens on its scene: the bar comes in with the first bit of scrolling (P30) */
export async function openWithBar(page: Page, path = '/') {
  await open(page, path);
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
  await expect
    .poll(() =>
      page.evaluate(() => document.querySelector('.site-nav')!.getBoundingClientRect().top),
    )
    .toBe(0);
}

/** whether the browser tells assistive technology that a button's popover is open */
export async function expanded(page: Page, selector: string): Promise<boolean> {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', {
    nodeId,
    fetchRelatives: false,
  });
  const state = nodes[0]?.properties?.find((p) => p.name === 'expanded')?.value.value;
  await cdp.detach();
  return state === true;
}

/**
 * The integration puts no-break spaces into text and joins the letter to its hyphen (e-mail,
 * tools/nbsp.ts): a parent sees neither, so a text is compared without them.
 */
export const plain = (text: string | null) =>
  (text ?? '').replace(/\u00a0/g, ' ').replace(/\u2060/g, '');

export const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/** a note on the big sheet (Note.astro); `.note` alone is the handwriting role */
export const NOTE = '.paper-note';
