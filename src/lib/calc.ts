import type { CategoryId, Platform, Weapon } from '../data/types';
import { DATA_META } from '../data/weapons';

/** Soldier health used for shots-to-kill and TTK. */
export const HEALTH = 100;
/** Furthest distance the range chart and slider cover. */
export const MAX_DISTANCE = 150;

export const CATEGORIES: { id: CategoryId; label: string; short: string }[] = [
  { id: 'assault-rifle', label: 'Assault Rifles', short: 'AR' },
  { id: 'carbine', label: 'Carbines', short: 'Carbine' },
  { id: 'smg', label: 'SMGs', short: 'SMG' },
  { id: 'lmg', label: 'LMGs', short: 'LMG' },
  { id: 'dmr', label: 'DMRs', short: 'DMR' },
  { id: 'sniper', label: 'Sniper Rifles', short: 'Sniper' },
  { id: 'shotgun', label: 'Shotguns', short: 'Shotgun' },
  { id: 'sidearm', label: 'Sidearms', short: 'Sidearm' },
];
export const categoryLabel = (id: CategoryId) => CATEGORIES.find(c => c.id === id)?.label ?? id;
export const categorySingular: Record<CategoryId, string> = {
  'assault-rifle': 'Assault rifle', carbine: 'Carbine', smg: 'SMG', lmg: 'LMG', dmr: 'DMR', sniper: 'Sniper rifle', shotgun: 'Shotgun', sidearm: 'Sidearm',
};

/** Damage of one projectile at a distance. The source curve is linear between points and flat after the last. */
export function damageAt(w: Weapon, distance: number): number {
  const c = w.damage;
  if (distance <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) {
    const [r0, v0] = c[i - 1];
    const [r1, v1] = c[i];
    if (distance < r1) return v0 + ((v1 - v0) * (distance - r0)) / (r1 - r0);
  }
  return c[c.length - 1][1];
}

/** Damage of one trigger pull. Shotguns assume every pellet hits. */
export const shotDamage = (w: Weapon, distance: number) => damageAt(w, distance) * (w.pellets ?? 1);

export function shotsToKill(w: Weapon, distance: number, multiplier = 1): number {
  const d = shotDamage(w, distance) * multiplier;
  return d > 0 ? Math.ceil(HEALTH / d - 1e-9) : Infinity;
}

/** Milliseconds from first to killing shot at the weapon's listed fire rate. */
export function ttk(w: Weapon, distance: number, multiplier = 1): number {
  const stk = shotsToKill(w, distance, multiplier);
  return ((stk - 1) * 60000) / w.rpm;
}

/** Distance where damage starts to fall. Infinity when the curve never drops. */
export function maxDamageRange(w: Weapon): number {
  const c = w.damage;
  for (let i = 1; i < c.length; i++) if (c[i][1] < c[i - 1][1]) return c[i - 1][0];
  return Infinity;
}

export const recoilFor = (w: Weapon, platform: Platform) =>
  w.recoil.perShot * (platform === 'console' ? DATA_META.consoleRecoilMultiplier : 1);

/** Splits 0..MAX_DISTANCE into stretches where each weapon kills faster. */
export function ttkLeads(a: Weapon, b: Weapon) {
  const out: { from: number; to: number; winner: 'a' | 'b' | 'even' }[] = [];
  for (let d = 0; d <= MAX_DISTANCE; d++) {
    const ta = ttk(a, d), tb = ttk(b, d);
    const winner = Math.abs(ta - tb) < 0.5 ? 'even' : ta < tb ? 'a' : 'b';
    const last = out[out.length - 1];
    if (last && last.winner === winner) last.to = d;
    else out.push({ from: d, to: d, winner });
  }
  return out;
}
