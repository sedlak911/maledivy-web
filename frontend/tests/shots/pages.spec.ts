import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';

async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

for (const path of ['/', '/404.html']) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await open(page, path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the 404 heading keeps its spacing: the padding of the marker clip is not added to it', async ({
  page,
}) => {
  await open(page, '/404.html');
  // layout offsets: the sheet is tilted, and bounding boxes would grow with it
  const gap = await page.evaluate(() => {
    const h1 = document.querySelector('h1')!;
    const next = h1.nextElementSibling as HTMLElement;
    const pad = parseFloat(getComputedStyle(h1).paddingBlockEnd);
    const probe = document.createElement('i');
    probe.style.marginBottom = 'var(--space-s)';
    document.body.append(probe);
    const space = parseFloat(getComputedStyle(probe).marginBottom);
    probe.remove();
    return { gap: next.offsetTop - (h1.offsetTop + h1.offsetHeight - pad), space };
  });
  expect(Math.abs(gap.gap - gap.space)).toBeLessThanOrEqual(2);
});

test('an address without its slash goes to the one with it, as on the server', async ({
  request,
}) => {
  const bare = await request.get('/lab/paper', { maxRedirects: 0 });
  expect(bare.status()).toBe(301);
  expect(bare.headers().location).toBe('/lab/paper/');
  const slash = await request.get('/lab/paper/', { maxRedirects: 0 });
  expect(slash.status()).toBe(200);
});

test('the 404 sends you to an address that keeps its slash', async ({ page }) => {
  await open(page, '/404.html');
  await expect(page.locator('a[href="/galerie/"]')).toHaveCount(1);
});

test('the tests see the content-security-policy the server sends', async ({ request }) => {
  const conf = readFileSync(new URL('../../../ops/nginx/security-headers.conf', import.meta.url));
  const policy = conf.toString().match(/add_header Content-Security-Policy "([^"]+)"/)![1];
  const res = await request.get('/');
  expect(res.headers()['content-security-policy']).toBe(policy);
});
