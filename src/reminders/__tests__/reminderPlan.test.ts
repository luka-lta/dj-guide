import type { Control } from '../../data/types';
import { REMINDER_DAYS_AHEAD, toReminderPlan, toReminderTips } from '../reminderPlan';
import type { ReminderTip } from '../reminderPlan';

const REMINDER_HOUR = 20;

function makeControl(id: string, zone: Control['zone'], hasTip: boolean): Control {
  return {
    id,
    zone,
    name: { de: `Regler ${id}`, en: `Control ${id}` },
    desc: { de: 'Beschreibung', en: 'Description' },
    ...(hasTip ? { tip: { de: `Tipp ${id}`, en: `Tip ${id}` } } : {}),
  };
}

const TIPS: ReminderTip[] = ['a', 'b', 'c'].map(id => ({
  controlId: id,
  title: { de: id, en: id },
  body: { de: id, en: id },
}));

describe('toReminderTips', () => {
  it('shouldUseOnlyControlsWithTip', () => {
    const controls = [makeControl('cue', 'deckL', true), makeControl('play', 'deckL', false)];

    expect(toReminderTips(controls).map(tip => tip.controlId)).toEqual(['cue']);
  });

  it('shouldSkipMirroredRightDeck', () => {
    const controls = [makeControl('cue', 'deckL', true), makeControl('cue-r', 'deckR', true)];

    expect(toReminderTips(controls).map(tip => tip.controlId)).toEqual(['cue']);
  });

  it('shouldReturnEmptyListWithoutTips', () => {
    expect(toReminderTips([])).toEqual([]);
  });
});

describe('toReminderPlan', () => {
  it('shouldStartTodayWhenHourIsAhead', () => {
    const now = new Date(2026, 11, 5, 9, 30);

    const plan = toReminderPlan(now, REMINDER_HOUR, TIPS);

    expect(plan[0].date).toEqual(new Date(2026, 11, 5, REMINDER_HOUR, 0));
  });

  it('shouldStartTomorrowWhenHourHasPassed', () => {
    const now = new Date(2026, 11, 5, 21, 0);

    const plan = toReminderPlan(now, REMINDER_HOUR, TIPS);

    expect(plan[0].date).toEqual(new Date(2026, 11, 6, REMINDER_HOUR, 0));
  });

  it('shouldStartTomorrowExactlyAtReminderTime', () => {
    const now = new Date(2026, 11, 5, REMINDER_HOUR, 0);

    const plan = toReminderPlan(now, REMINDER_HOUR, TIPS);

    expect(plan[0].date).toEqual(new Date(2026, 11, 6, REMINDER_HOUR, 0));
  });

  it('shouldPlanOneReminderPerDay', () => {
    const plan = toReminderPlan(new Date(2026, 11, 5, 9, 0), REMINDER_HOUR, TIPS);

    expect(plan).toHaveLength(REMINDER_DAYS_AHEAD);
    expect(plan[REMINDER_DAYS_AHEAD - 1].date).toEqual(new Date(2026, 11, 18, REMINDER_HOUR, 0));
  });

  it('shouldCrossMonthAndYearEnd', () => {
    const plan = toReminderPlan(new Date(2026, 11, 30, 9, 0), REMINDER_HOUR, TIPS, 3);

    expect(plan.map(reminder => reminder.date)).toEqual([
      new Date(2026, 11, 30, REMINDER_HOUR, 0),
      new Date(2026, 11, 31, REMINDER_HOUR, 0),
      new Date(2027, 0, 1, REMINDER_HOUR, 0),
    ]);
  });

  it('shouldRotateTipsByDay', () => {
    const plan = toReminderPlan(new Date(2026, 11, 5, 9, 0), REMINDER_HOUR, TIPS, 3);

    expect(new Set(plan.map(reminder => reminder.tip.controlId)).size).toBe(TIPS.length);
  });

  it('shouldKeepTipOfDayWhenRescheduled', () => {
    const planFromToday = toReminderPlan(new Date(2026, 11, 5, 9, 0), REMINDER_HOUR, TIPS);
    const planFromYesterday = toReminderPlan(new Date(2026, 11, 4, 9, 0), REMINDER_HOUR, TIPS);

    expect(planFromToday[0].tip).toBe(planFromYesterday[1].tip);
  });

  it('shouldPlanNothingWithoutTips', () => {
    expect(toReminderPlan(new Date(2026, 11, 5, 9, 0), REMINDER_HOUR, [])).toEqual([]);
  });
});
