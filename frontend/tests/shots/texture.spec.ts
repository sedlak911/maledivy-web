import { expect, test } from '@playwright/test';
import sharp from 'sharp';

/**
 * The texture must not shift the colour of a paper (review 2026-11-08: the CTA yellow rendered
 * as #E7B840 under a multiplied grain). The lab carries a text-free probe sheet in paper-sun;
 * its average colour has to stay within a few units of the token #F6C445.
 */
test('textured paper keeps the token colour on average', async ({ page }) => {
  await page.goto('/lab/paper', { waitUntil: 'networkidle' });
  const probe = page.locator('.lab-probe > .m__lift > .m__paper');
  const png = await probe.screenshot();
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // skip a 6 px border so the clip-path edge and shadow do not enter the average
  const margin = 6 * 2;
  const sum = [0, 0, 0];
  let n = 0;
  for (let y = margin; y < info.height - margin; y++) {
    for (let x = margin; x < info.width - margin; x++) {
      const i = (y * info.width + x) * 3;
      sum[0] += data[i];
      sum[1] += data[i + 1];
      sum[2] += data[i + 2];
      n++;
    }
  }
  const mean = sum.map((s) => s / n);
  const token = [0xf6, 0xc4, 0x45];
  for (let c = 0; c < 3; c++) {
    expect(
      Math.abs(mean[c] - token[c]),
      `channel ${c}: ${mean.map(Math.round)}`,
    ).toBeLessThanOrEqual(4);
  }
});
