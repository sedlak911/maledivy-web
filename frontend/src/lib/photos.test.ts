import { describe, expect, it } from 'vitest';
import { photoFor } from './photos';

describe('photoFor', () => {
  it('finds a photo by its file name', () => {
    expect(photoFor('sample-instax.jpg').format).toBe('jpg');
  });

  it('stops the build on a file that does not exist', () => {
    expect(() => photoFor('neni.jpg')).toThrow(/neni\.jpg/);
  });
});
