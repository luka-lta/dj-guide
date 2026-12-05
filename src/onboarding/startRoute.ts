import type { DjLevel } from '../preferences/prefs';

export type StartRoute = '/(tabs)/grundlagen' | '/(tabs)/pult' | '/(tabs)/tools';

/**
 * First tab after launch: beginners start with the theory, DJs with some experience at their controller, and those
 * who already play out with the tools they use during a set.
 */
export function toStartRoute(level: DjLevel | null): StartRoute {
  if (level === 'beginner') return '/(tabs)/grundlagen';
  if (level === 'performing') return '/(tabs)/tools';
  return '/(tabs)/pult';
}
