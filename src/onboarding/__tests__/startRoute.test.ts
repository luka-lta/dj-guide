import { toStartRoute } from '../startRoute';

describe('toStartRoute', () => {
  it.each([
    ['beginner', '/(tabs)/grundlagen'],
    ['some', '/(tabs)/pult'],
    ['performing', '/(tabs)/tools'],
    [null, '/(tabs)/pult'],
  ] as const)('shouldStartLevel %p in %p', (level, expected) => {
    expect(toStartRoute(level)).toBe(expected);
  });
});
