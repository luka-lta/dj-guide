import { retry, toErrorCode } from '../retry';

describe('retry', () => {
  it('shouldResolveOnFirstSuccessfulAttempt', async () => {
    const task = jest.fn().mockResolvedValue('product');

    const result = await retry(task, 3, 0);

    expect(result).toBe('product');
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('shouldRetryUntilTaskSucceeds', async () => {
    const task = jest
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue('product');

    const result = await retry(task, 3, 0);

    expect(result).toBe('product');
    expect(task).toHaveBeenCalledTimes(3);
  });

  it('shouldRejectWithLastErrorWhenAllAttemptsFail', async () => {
    const lastError = { code: 'query-product' };
    const task = jest.fn().mockRejectedValueOnce(new Error('first')).mockRejectedValue(lastError);

    await expect(retry(task, 2, 0)).rejects.toBe(lastError);
    expect(task).toHaveBeenCalledTimes(2);
  });
});

describe('toErrorCode', () => {
  it.each([
    [{ code: 'query-product' }, 'query-product'],
    [{ code: 'user-cancelled', message: 'Cancelled' }, 'user-cancelled'],
    [{ code: '' }, 'unknown'],
    [{ code: 42 }, 'unknown'],
    [new Error('no code'), 'unknown'],
    [null, 'unknown'],
    [undefined, 'unknown'],
    ['query-product', 'unknown'],
  ])('shouldMap %p to %p', (error, expected) => {
    expect(toErrorCode(error)).toBe(expected);
  });
});
