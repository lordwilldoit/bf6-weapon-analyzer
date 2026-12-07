import type { Platform, Weapon } from '../data/types';
import { damageAt, maxDamageRange, recoilFor, shotDamage, shotsToKill, ttk } from './calc';

export interface Ctx { distance: number; platform: Platform }

export interface Metric {
  key: string;
  label: string;
  /** Short explanation shown under the label. */
  hint?: (ctx: Ctx, w?: Weapon) => string;
  unit?: string;
  better: 'higher' | 'lower' | 'none';
  /** Unit is only printed after numeric results, never after text such as "No drop". */
  /** Number used for bars and comparisons. */
  value: (w: Weapon, ctx: Ctx) => number;
  format: (v: number, w: Weapon, ctx: Ctx) => string;
  /** Calculated from source values rather than read directly. */
  derived?: boolean;
}

const fixed = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const dmg = (n: number) => (Number.isInteger(n) ? fixed(n) : fixed(n, 1));

/** The nine headline stats, in display order. */
export const PRIMARY: Metric[] = [
  { key: 'damage', label: 'Damage', hint: (_c, w) => (w?.pellets ? `per pellet × ${w.pellets}, point blank` : 'per bullet, point blank'), better: 'higher',
    value: w => damageAt(w, 0), format: v => dmg(v) },
  { key: 'ttk', label: 'Time to kill', hint: c => `at ${c.distance} m, body shots`, unit: 'ms', better: 'lower', derived: true,
    value: (w, c) => ttk(w, c.distance), format: v => fixed(v) },
  { key: 'rpm', label: 'Rate of fire', unit: 'RPM', better: 'higher', hint: (_c, w) => (w ? modeHint(w) : ''),
    value: w => w.rpm, format: v => fixed(v) },
  { key: 'magazine', label: 'Magazine', unit: 'rds', better: 'higher', value: w => w.magazine, format: v => fixed(v) },
  { key: 'reload', label: 'Reload', hint: () => 'tactical, round chambered', unit: 's', better: 'lower', value: w => w.reloadTactical, format: v => fixed(v, 2) },
  { key: 'range', label: 'Effective range', hint: () => 'distance before damage drops', unit: 'm', better: 'higher', derived: true,
    value: w => Math.min(maxDamageRange(w), 999), format: v => (v >= 999 ? 'No drop' : fixed(v)) },
  { key: 'velocity', label: 'Bullet velocity', unit: 'm/s', better: 'higher', value: w => w.velocity, format: v => fixed(v) },
  { key: 'recoil', label: 'Recoil', hint: c => `kick per shot, aiming${c.platform === 'console' ? ', console' : ''}`, unit: '°', better: 'lower',
    value: (w, c) => recoilFor(w, c.platform), format: v => fixed(v, 2) },
  { key: 'accuracy', label: 'Accuracy', hint: () => 'spread added per shot, aiming', unit: '°', better: 'lower',
    value: w => w.spread.adsPerShot, format: v => fixed(v, 2) },
];

/** Shown behind "More stats". */
export const ADVANCED: Metric[] = [
  { key: 'dmgAt', label: 'Damage at range', hint: c => `per shot at ${c.distance} m`, better: 'higher',
    value: (w, c) => shotDamage(w, c.distance), format: v => dmg(v) },
  { key: 'stk', label: 'Shots to kill', hint: c => `body, at ${c.distance} m`, better: 'lower', derived: true,
    value: (w, c) => shotsToKill(w, c.distance), format: v => fixed(v) },
  { key: 'stkHead', label: 'Shots to kill, headshots', hint: c => `at ${c.distance} m`, better: 'lower', derived: true,
    value: (w, c) => shotsToKill(w, c.distance, w.headshotMultiplier ?? 1), format: v => fixed(v) },
  { key: 'ttkHead', label: 'Time to kill, headshots', hint: c => `at ${c.distance} m`, unit: 'ms', better: 'lower', derived: true,
    value: (w, c) => ttk(w, c.distance, w.headshotMultiplier ?? 1), format: v => fixed(v) },
  { key: 'head', label: 'Headshot multiplier', unit: '×', better: 'higher', value: w => w.headshotMultiplier ?? NaN, format: v => (Number.isNaN(v) ? '—' : fixed(v, 2)) },
  { key: 'limb', label: 'Limb multiplier', unit: '×', better: 'higher', value: w => w.limbMultiplier ?? NaN, format: v => (Number.isNaN(v) ? '—' : fixed(v, 2)) },
  { key: 'reloadEmpty', label: 'Reload from empty', unit: 's', better: 'lower', value: w => w.reloadEmpty ?? NaN, format: v => (Number.isNaN(v) ? 'Not listed' : fixed(v, 2)) },
  { key: 'adsMin', label: 'Aiming spread, first shot', unit: '°', better: 'lower', value: w => w.spread.adsMin, format: v => fixed(v, 2) },
  { key: 'hipMin', label: 'Hipfire spread', unit: '°', better: 'lower', value: w => w.spread.hipMin, format: v => fixed(v, 2) },
  { key: 'hipInc', label: 'Hipfire spread per shot', unit: '°', better: 'lower', value: w => w.spread.hipPerShot, format: v => fixed(v, 2) },
  { key: 'recoilVar', label: 'Recoil variation', hint: () => 'random sideways range', unit: '°', better: 'lower', value: w => w.recoil.variation, format: v => `±${fixed(v, 1)}` },
  { key: 'recoilDir', label: 'Recoil direction', hint: () => 'from vertical', unit: '°', better: 'none', value: w => w.recoil.direction,
    format: v => (v === 0 ? 'Straight up' : `${fixed(Math.abs(v))}° ${v < 0 ? 'right' : 'left'}`) },
];

function modeHint(w: Weapon) {
  const names: Record<string, string> = { auto: 'Auto', single: 'Single', semi: 'Semi-auto', bolt: 'Bolt action', burst: 'Burst', pump: 'Pump' };
  return w.fireModes.map(m => names[m] ?? m).join(' · ');
}

/** Relative difference between two values, signed so positive means the winner is ahead. */
/** True when a formatted value is a number the unit can follow. */
export const numeric = (s: string) => /^[±\d]/.test(s);

export function compare(m: Metric, a: number, b: number) {
  if (m.better === 'none' || !Number.isFinite(a) || !Number.isFinite(b)) return { winner: null as 'a' | 'b' | null, pct: 0 };
  if (Math.abs(a - b) < 1e-9) return { winner: null, pct: 0 };
  const aWins = m.better === 'higher' ? a > b : a < b;
  const best = aWins ? a : b, worst = aWins ? b : a;
  const pct = worst === 0 ? 100 : Math.abs((best - worst) / worst) * 100;
  return { winner: (aWins ? 'a' : 'b') as 'a' | 'b', pct };
}
