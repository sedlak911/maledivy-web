import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  SHAPE_NAMES,
  seaTileDataUri,
  shapeDataUri,
  shapeRimDataUri,
  shapeRimSvg,
  shapeSvg,
  svgDataUri,
} from './shapes';
import { svgMask, svgUrl, sweptHull } from './types';

/** the SVG a data URI holds, undone by hand: only these four are escaped */
const decode = (uri: string) =>
  uri
    .replace(/^data:image\/svg\+xml,/, '')
    .replace(/%3C/g, '<')
    .replace(/%3E/g, '>')
    .replace(/%23/g, '#')
    .replace(/%25/g, '%');

const bare = (css: string) => css.replace(/^url\("/, '').replace(/"\)$/, '');
const squash = (svg: string) => svg.replace(/"/g, "'").replace(/\s+/g, ' ').trim();

const uris: [string, string, string][] = [
  ...SHAPE_NAMES.flatMap((name) => [
    [`${name} cut`, shapeDataUri(name, 'cut', 1), shapeSvg(name, 'cut', 1)] as [
      string,
      string,
      string,
    ],
    [`${name} torn`, shapeDataUri(name, 'torn'), shapeSvg(name, 'torn')] as [
      string,
      string,
      string,
    ],
    [`${name} rim`, shapeRimDataUri(name), shapeRimSvg(name)] as [string, string, string],
  ]),
  ['sea tile', seaTileDataUri('front'), ''],
];

describe('svgDataUri: every reserved character', () => {
  it('escapes % # < > exactly, turns " into \' and squashes white space', () => {
    const svg = '<svg a="50%"\n  b="#fff">x</svg> ';
    const uri = svgDataUri(svg);
    expect(uri).toBe("data:image/svg+xml,%3Csvg a='50%25' b='%23fff'%3Ex%3C/svg%3E");
    expect(decode(uri)).toBe(squash(svg));
  });
  it('escapes % before the escapes it writes, so a literal %23 survives the round trip', () => {
    const svg = '<svg a="%23 %3C"/>';
    const uri = svgDataUri(svg);
    expect(uri).toContain('%2523 %253C');
    expect(decode(uri)).toBe(squash(svg));
  });
  it('throws on a single quote, which the swap of " for \' would turn into a broken value (Z90)', () => {
    expect(() => svgDataUri('<svg a=\'1\' b="2"/>')).toThrow(/single quote/);
    expect(() => svgDataUri("<svg><text>it's</text></svg>")).toThrow(/it's/);
  });
});

describe.each(uris)('the mask %s', (_label, uri, svg) => {
  it('a mask data URI decodes back to its SVG', () => {
    const back = decode(uri);
    expect(back.startsWith('<svg')).toBe(true);
    expect(back.endsWith('</svg>')).toBe(true);
    if (svg) expect(back).toBe(squash(svg));
  });
  it('it carries no double quote', () => {
    expect(uri).not.toContain('"');
  });
  it('sharp renders it', async () => {
    const info = await sharp(Buffer.from(decode(uri)))
      .png()
      .toBuffer({ resolveWithObject: true });
    expect(info.info.width).toBeGreaterThan(0);
  });
  it('it is data:image/svg+xml, with only % # < > escaped', () => {
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
    const body = uri.slice('data:image/svg+xml,'.length);
    expect(body).not.toMatch(/[<>#]/);
    expect(body.replace(/%(25|23|3C|3E)/g, '')).not.toContain('%');
  });
});

describe('svgUrl', () => {
  const urls: [string, string][] = [
    ['svgMask', svgMask('M0 0L10 0L10 10Z', 10, 10)],
    ['svgMask evenodd', svgMask('M0 0H9V9ZM2 2H5V5Z', 10, 10, 'evenodd')],
    ['sweptHull', sweptHull('M0 0H9V9Z', 10, 10, 3, 4)],
  ];
  it.each(urls)('%s: decodes back, no double quote inside, sharp renders it', async (_n, css) => {
    expect(css.startsWith('url("data:image/svg+xml,')).toBe(true);
    const uri = bare(css);
    expect(uri).not.toContain('"');
    const svg = decode(uri);
    expect(svg).toMatch(/^<svg .*<\/svg>$/);
    expect(uri.slice(0, 40)).toBe("data:image/svg+xml,%3Csvg xmlns='http://");
    await sharp(Buffer.from(svg)).png().toBuffer();
  });
  it('is exported', () => {
    expect(svgUrl(1, 2, '')).toContain("viewBox='0 0 1 2'");
  });
});
