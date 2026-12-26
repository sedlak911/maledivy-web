import { hash32 } from '../components/materials/types';
import { isComing, newsOrder } from './content';
import { pragueDay } from './format';
import { excerpt } from './rss';
import type { ArticleData, GalleryData } from './schemas';

export type BoardKind = 'note' | 'poster' | 'prints';
export type BoardFastener = 'pin' | 'tape' | 'none';
export interface BoardPhoto {
  soubor: string;
  alt: string;
}
export interface BoardItem {
  id: string;
  titulek: string;
  datum: string;
  stitek: ArticleData['stitek'];
  konani?: string;
  draft?: boolean;
  kind: BoardKind;
  coming: boolean;
  size: 'sm' | 'md' | 'lg';
  fastener: BoardFastener;
  seed: number;
  excerpt: string;
  photos: BoardPhoto[];
}

/** DESIGN.md § Hardware: what one screen may hold */
export const SCREEN_ITEMS = 8;
export const MAX_PIECES = 6;
export const MAX_PINS = 4;

const KIND: Record<ArticleData['stitek'], BoardKind> = {
  clanek: 'note',
  akce: 'poster',
  fotky: 'prints',
};
const NATURAL: Record<BoardKind, BoardFastener> = { note: 'pin', poster: 'pin', prints: 'tape' };
const NOTE_SHORT = 80;
const PHOTOS_PER_PILE = 3;

type Slot = BoardFastener | undefined;

/** the windows of SCREEN_ITEMS neighbours in a view of `length`; a short view is one window */
function windowStarts(length: number): number[] {
  const count = Math.max(1, length - SCREEN_ITEMS + 1);
  return Array.from({ length: count }, (_, s) => s);
}

function count(slots: Slot[], start: number): { pieces: number; pins: number } {
  let pieces = 0;
  let pins = 0;
  for (const f of slots.slice(start, start + SCREEN_ITEMS)) {
    if (f === 'pin') pins++;
    if (f === 'pin' || f === 'tape') pieces++;
  }
  return { pieces, pins };
}

/** does every window holding `index` stay in the budget? */
function fits(slots: Slot[], index: number): boolean {
  return windowStarts(slots.length)
    .filter((s) => s <= index && index < s + SCREEN_ITEMS)
    .every((s) => {
      const { pieces, pins } = count(slots, s);
      return pieces <= MAX_PIECES && pins <= MAX_PINS;
    });
}

/** an article's album: the one it names, or the camp of its year (plan 5A, ruling 3) */
const albumOf = (article: Pick<ArticleData, 'album' | 'datum'>) =>
  article.album ?? `tabor-${article.datum.slice(0, 4)}`;

export function boardItems(
  articles: (ArticleData & { id: string; body: string })[],
  albums: (Pick<GalleryData, 'fotky'> & { id: string })[],
  today: string = pragueDay(),
): BoardItem[] {
  const items: BoardItem[] = newsOrder(articles, today).map((article) => {
    const kind = KIND[article.stitek];
    const text = kind === 'prints' ? '' : excerpt(article.body, 140);
    const shown =
      kind === 'prints'
        ? (albums.find((album) => album.id === albumOf(article))?.fotky ?? []).slice(
            0,
            PHOTOS_PER_PILE,
          )
        : [];
    const photos = shown.map(({ soubor, alt }) => ({ soubor, alt }));
    // a pile that lays an unconfirmed photo on the board says so, as the article would
    const draft = article.draft || shown.some((photo) => photo.draft);
    return {
      id: article.id,
      titulek: article.titulek,
      datum: article.datum,
      stitek: article.stitek,
      ...(article.konani ? { konani: article.konani } : {}),
      ...(draft ? { draft: true } : {}),
      kind,
      coming: isComing(article, today),
      size: kind === 'poster' ? 'lg' : kind === 'prints' || text.length > NOTE_SHORT ? 'md' : 'sm',
      fastener: 'none',
      seed: hash32(`board/${article.id}`),
      excerpt: text,
      photos,
    };
  });

  // greedy: each piece takes its natural fastener, then tape, then none, as long as every
  // window that holds it (in the whole board and in its label's view) stays in the budget
  const all: Slot[] = items.map(() => undefined);
  type View = { slots: Slot[]; at: Map<number, number> };
  const views = new Map<string, View>();
  items.forEach((item, i) => {
    const view: View = views.get(item.stitek) ?? { slots: [], at: new Map() };
    view.at.set(i, view.slots.length);
    view.slots.push(undefined);
    views.set(item.stitek, view);
  });

  items.forEach((item, i) => {
    const view = views.get(item.stitek)!;
    const own = view.at.get(i)!;
    const options = [...new Set<BoardFastener>([NATURAL[item.kind], 'tape', 'none'])];
    const chosen =
      options.find((option) => {
        all[i] = option;
        view.slots[own] = option;
        return fits(all, i) && fits(view.slots, own);
      }) ?? 'none';
    all[i] = chosen;
    view.slots[own] = chosen;
    item.fastener = chosen;
  });
  return items;
}

/**
 * The pieces that take the whole width of the board (ADR 0048). Two hang side by side, so a year
 * with an odd number of them left half of its last row bare, and a year with one piece half of the
 * board. Its newest piece takes the row instead, and the rest pair up. What is still to come hangs
 * above the years and is a group of its own; without the strips of the years the board is one group.
 */
export function wideItems(
  items: Pick<BoardItem, 'id' | 'coming' | 'datum'>[],
  byYear: boolean,
): Set<string> {
  const groups = new Map<string, string[]>();
  for (const { id, coming, datum } of items) {
    const group = !byYear ? '' : coming ? 'coming' : datum.slice(0, 4);
    groups.set(group, [...(groups.get(group) ?? []), id]);
  }
  return new Set([...groups.values()].filter((ids) => ids.length % 2).map((ids) => ids[0]!));
}

/** every window of SCREEN_ITEMS neighbours, in the whole board and in each kind's own view */
export function boardWindows(items: BoardItem[]): { view: string; pieces: number; pins: number }[] {
  const views = new Map<string, Slot[]>([['all', items.map((i) => i.fastener)]]);
  for (const item of items) {
    const list = views.get(item.stitek) ?? [];
    list.push(item.fastener);
    views.set(item.stitek, list);
  }
  return [...views].flatMap(([view, slots]) =>
    windowStarts(slots.length).map((start) => ({ view, ...count(slots, start) })),
  );
}
