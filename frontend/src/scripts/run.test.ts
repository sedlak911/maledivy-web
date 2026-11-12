import { afterEach, describe, expect, it, vi } from 'vitest';
import { run } from './run';

describe('run', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a step that throws does not stop the next', () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const ran: string[] = [];
    run([
      ['first', () => void ran.push('first')],
      [
        'broken',
        () => {
          throw new Error('no hero today');
        },
      ],
      ['last', () => void ran.push('last')],
    ]);
    expect(ran).toEqual(['first', 'last']);
    expect(told).toHaveBeenCalledOnce();
    expect(String(told.mock.calls[0]![0])).toContain('broken');
  });

  it('a step that rejects does not stop the next', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const ran: string[] = [];
    run([
      ['broken', () => Promise.reject(new Error('no weather today'))],
      ['last', () => void ran.push('last')],
    ]);
    expect(ran).toEqual(['last']);
    // the rejection is told once it has come, and nothing is left unhandled
    await new Promise((settle) => setTimeout(settle));
    expect(told).toHaveBeenCalledOnce();
    expect(String(told.mock.calls[0]![0])).toContain('broken');
  });
});
