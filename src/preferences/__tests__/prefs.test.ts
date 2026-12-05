import {
  DEFAULT_PREFERENCES,
  isExistingInstall,
  parseDeviceId,
  parseDjLevel,
  parsePreferences,
  parseReminderHour,
} from '../prefs';

const ONBOARDED_AT = 1_800_000_000_000;

describe('parsePreferences', () => {
  it('shouldReturnNullWithoutStoredValue', () => {
    expect(parsePreferences(null)).toBeNull();
  });

  it.each(['', '{', 'null', '42', '"text"'])('shouldReturnNullForUnreadableValue %p', raw => {
    expect(parsePreferences(raw)).toBeNull();
  });

  it('shouldReadCompleteValue', () => {
    const raw = JSON.stringify({ onboardedAt: ONBOARDED_AT, device: 'flx4', level: 'some', reminderHour: 20 });

    expect(parsePreferences(raw)).toEqual({
      onboardedAt: ONBOARDED_AT,
      device: 'flx4',
      level: 'some',
      reminderHour: 20,
    });
  });

  it('shouldFallBackToDefaultsForBrokenFields', () => {
    const raw = JSON.stringify({ onboardedAt: 'yesterday', device: 'cdj3000', level: 'pro', reminderHour: 25 });

    expect(parsePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
  });

  it('shouldFallBackToDefaultsForEmptyObject', () => {
    expect(parsePreferences('{}')).toEqual(DEFAULT_PREFERENCES);
  });
});

describe('parseDeviceId', () => {
  it.each([['rx3', 'rx3'], ['flx4', 'flx4'], ['RX3', null], ['', null], [null, null], [3, null]])(
    'shouldParse %p as %p',
    (raw, expected) => {
      expect(parseDeviceId(raw)).toBe(expected);
    },
  );
});

describe('parseDjLevel', () => {
  it.each([
    ['beginner', 'beginner'],
    ['some', 'some'],
    ['performing', 'performing'],
    ['Beginner', null],
    ['', null],
    [undefined, null],
  ])('shouldParse %p as %p', (raw, expected) => {
    expect(parseDjLevel(raw)).toBe(expected);
  });
});

describe('parseReminderHour', () => {
  it.each([
    [0, 0],
    [20, 20],
    [23, 23],
    [24, null],
    [-1, null],
    [20.5, null],
    [Number.NaN, null],
    ['20', null],
    [null, null],
  ])('shouldParse %p as %p', (raw, expected) => {
    expect(parseReminderHour(raw)).toBe(expected);
  });
});

describe('isExistingInstall', () => {
  it.each([
    [null, false],
    ['0', false],
    ['', false],
    ['abc', false],
    ['1', true],
    ['37', true],
  ])('shouldTreatAppOpenCount %p as existing install: %p', (raw, expected) => {
    expect(isExistingInstall(raw)).toBe(expected);
  });
});
