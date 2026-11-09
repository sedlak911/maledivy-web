/**
 * What a production build must never hand to a visitor, read from the finished HTML: every test
 * in the suite runs against a build with the lab on, so this is what guards the build without it.
 */
export interface BuiltPage {
  /** as it is linked: `/`, `/kontakt/`, `/404` */
  path: string;
  html: string;
}

const attribute = (html: string, name: string) =>
  [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1]!);

export function checkBuiltSite(
  pages: BuiltPage[],
  fileExists: (path: string) => boolean,
): string[] {
  const problems: string[] = [];
  const byPath = new Map(pages.map((page) => [page.path, page]));
  const idsOf = new Map(pages.map((page) => [page.path, new Set(attribute(page.html, 'id'))]));

  for (const { path, html } of pages) {
    if (html.includes('Návrh, čeká na potvrzení')) problems.push(`${path}: unconfirmed text`);
    if (/sample-(instax|drone|gopro)/.test(html)) problems.push(`${path}: sample picture`);
    if (html.includes('data-theme-sample')) problems.push(`${path}: sample theme`);

    for (const href of new Set(attribute(html, 'href'))) {
      if (href.startsWith('/lab/')) {
        problems.push(`${path}: link into the lab`);
        continue;
      }
      if (href !== '' && !href.startsWith('/') && !href.startsWith('#')) continue;
      if (href.startsWith('//')) continue;
      const [target = '', hash] = href.split('#');
      const clean = target.split('?')[0]! || path;
      if (!byPath.has(clean) && !fileExists(clean)) {
        problems.push(`${path}: dead link ${clean}`);
      } else if (hash && !idsOf.get(clean)?.has(hash)) {
        problems.push(`${path}: dead anchor ${clean}#${hash}`);
      }
    }
  }
  return problems;
}
