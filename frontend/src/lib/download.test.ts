import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:assets', () => ({ getImage: vi.fn() }));

const { DOWNLOAD_WIDTH, downloadName, downloadSize } = await import('./download');

describe('downloadName', () => {
  it('is the name of the file without its folder, ending .jpg', () => {
    expect(downloadName('2026/IMG_0012.JPG')).toBe('IMG_0012.jpg');
    expect(downloadName('sample-drone.jpg')).toBe('sample-drone.jpg');
    expect(downloadName('2026/ohen.webp')).toBe('ohen.jpg');
  });
});

describe('downloadSize', () => {
  it('keeps a small photo as it is', () => {
    expect(downloadSize(1600, 1200)).toEqual({ width: 1600, height: 1200 });
  });

  it('narrows a big one to DOWNLOAD_WIDTH and keeps its shape', () => {
    expect(downloadSize(6000, 4000)).toEqual({ width: DOWNLOAD_WIDTH, height: 1600 });
  });
});
