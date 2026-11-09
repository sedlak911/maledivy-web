import { describe, expect, it } from 'vitest';
import { checkBuiltImages, checkBuiltSite } from './site-check';

const page = (path: string, html: string) => ({ path, html });
const nothingElse = () => false;

describe('checkBuiltSite: what must never reach a visitor', () => {
  it('finds the note on an unconfirmed text', () => {
    const found = checkBuiltSite(
      [page('/', '<p class="draft-note">Návrh, čeká na potvrzení</p>')],
      nothingElse,
    );
    expect(found).toEqual(['/: unconfirmed text']);
  });

  it('finds a sample picture', () => {
    const found = checkBuiltSite(
      [page('/', '<img src="/_astro/sample-drone.abc.jpg" alt="x">')],
      () => true,
    );
    expect(found).toEqual(['/: sample picture']);
  });

  it('finds the sample theme', () => {
    const found = checkBuiltSite([page('/', '<div data-theme-sample>x</div>')], nothingElse);
    expect(found).toEqual(['/: sample theme']);
  });

  it('finds a link into the lab', () => {
    const found = checkBuiltSite([page('/', '<a href="/lab/paper/">x</a>')], nothingElse);
    expect(found).toContain('/: link into the lab');
  });

  it('finds a link to a page that was not built', () => {
    const pages = [
      page('/', '<a href="/kontakt/">x</a><a href="/clanky/">y</a>'),
      page('/clanky/', ''),
    ];
    expect(checkBuiltSite(pages, nothingElse)).toEqual(['/: dead link /kontakt/']);
  });

  it('finds an anchor to nothing, on the same page and on another', () => {
    const pages = [
      page(
        '/',
        '<a href="#den">x</a><a href="/kontakt/#mapa">y</a><section id="o-tabore"></section>',
      ),
      page('/kontakt/', '<a href="/#o-tabore">z</a>'),
    ];
    expect(checkBuiltSite(pages, nothingElse)).toEqual([
      '/: dead anchor /#den',
      '/: dead anchor /kontakt/#mapa',
    ]);
  });

  it('a file on disk is a target, and the outside world is none of its business', () => {
    const html =
      '<a href="/rss.xml">x</a><a href="https://example.org/a">y</a>' +
      '<a href="tel:+420">z</a><a href="mailto:a@b.cz">e</a><link href="/_astro/a.css">';
    const onDisk = (path: string) => path === '/rss.xml' || path === '/_astro/a.css';
    expect(checkBuiltSite([page('/', html)], onDisk)).toEqual([]);
  });

  it('a file that is not there is reported too', () => {
    expect(checkBuiltSite([page('/', '<a href="/rss.xml">x</a>')], nothingElse)).toEqual([
      '/: dead link /rss.xml',
    ]);
  });

  it('a clean site passes', () => {
    const pages = [page('/', '<a href="/#a">x</a><i id="a"></i>')];
    expect(checkBuiltSite(pages, nothingElse)).toEqual([]);
  });
});

describe('checkBuiltImages: what a photo must not carry to a visitor', () => {
  const image = (path: string, hash: string, hasExif = false) => ({ path, hash, hasExif });

  it('passes a clean image', () => {
    expect(checkBuiltImages([image('/_astro/a.webp', 'small')], new Set(['big']))).toEqual([]);
  });

  it('flags an image that keeps its EXIF: a phone writes where the child was', () => {
    expect(checkBuiltImages([image('/_astro/a.jpg', 'small', true)], new Set())).toEqual([
      '/_astro/a.jpg: keeps its EXIF',
    ]);
  });

  it('flags a copy of an original', () => {
    expect(checkBuiltImages([image('/_astro/a.jpg', 'big')], new Set(['big']))).toEqual([
      '/_astro/a.jpg: a copy of an original from media/',
    ]);
  });
});
