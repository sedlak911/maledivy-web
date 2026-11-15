import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retryHung } from './retry';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('retryHung', () => {
  it('an attempt that hangs is tried again, and its late answer goes to onLate', async () => {
    const late: string[] = [];
    let n = 0;
    const attempt = () => {
      n += 1;
      if (n === 1)
        return new Promise<string>((resolve) => setTimeout(() => resolve('late'), 20_000));
      return Promise.resolve('ok');
    };
    const result = retryHung(attempt, {
      label: 'launch',
      ms: 15_000,
      onLate: (value) => late.push(value),
    });
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await result).toBe('ok');
    await vi.advanceTimersByTimeAsync(5_000);
    expect(late).toEqual(['late']);
    expect(console.warn).toHaveBeenCalledWith('[launch] attempt 1 hung, trying again');
  });

  it("Playwright's own timeout is tried again, any other error is thrown at once", async () => {
    let calls = 0;
    const timeoutOnce = () => {
      calls += 1;
      return calls === 1 ? Promise.reject({ name: 'TimeoutError' }) : Promise.resolve('ok');
    };
    expect(await retryHung(timeoutOnce, { label: 'launch' })).toBe('ok');
    expect(calls).toBe(2);

    let boomCalls = 0;
    const boom = () => {
      boomCalls += 1;
      return Promise.reject(new Error('boom'));
    };
    await expect(retryHung(boom, { label: 'launch' })).rejects.toThrow(/boom/);
    expect(boomCalls).toBe(1);
  });

  it('three hangs give up with the label', async () => {
    const promise = retryHung(() => new Promise<string>(() => {}), { label: 'launch' });
    const assertion = expect(promise).rejects.toThrow('launch: hung 3 times');
    await vi.advanceTimersByTimeAsync(50_000);
    await assertion;
  });
});
