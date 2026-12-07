import { ShieldCheck, TriangleAlert } from 'lucide-react';
import type { Weapon } from '../data/types';
import { categorySingular } from '../lib/calc';
import { numeric, type Ctx, type Metric } from '../lib/metrics';

export function VerifiedTag({ weapon }: { weapon: Weapon }) {
  return weapon.verified ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-fg-muted" title={weapon.source}>
      <ShieldCheck size={13} className="text-fg-faint" aria-hidden /> Game-file data
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-medium text-accent">
      <TriangleAlert size={12} aria-hidden /> Unverified
    </span>
  );
}

export function WeaponHeading({ weapon, swatch }: { weapon: Weapon; swatch?: string }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2.5">
        {swatch && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: swatch }} />}
        <h2 className="truncate font-display text-[26px] font-semibold leading-none tracking-tight">{weapon.name}</h2>
      </div>
      <p className="mt-2 text-[13px] text-fg-muted">
        {categorySingular[weapon.category]} · {weapon.caliber}
      </p>
    </div>
  );
}

/** One weapon's headline stats with bars scaled against the rest of its class. */
export function StatsPanel({ weapon, peers, metrics, ctx }: { weapon: Weapon; peers: Weapon[]; metrics: Metric[]; ctx: Ctx }) {
  return (
    <section aria-label={`${weapon.name} statistics`}>
      <div className="flex items-start justify-between gap-4">
        <WeaponHeading weapon={weapon} />
        <VerifiedTag weapon={weapon} />
      </div>
      <p className="mt-3 line-clamp-2 max-w-prose text-[13px] leading-relaxed text-fg-faint">{weapon.description}</p>
      <ul className="mt-5">
        {metrics.map(m => <StatRow key={m.key} metric={m} weapon={weapon} peers={peers} ctx={ctx} />)}
      </ul>
      <p className="mt-3 text-[12px] text-fg-faint">Bars rank against the other {peers.length} {categorySingular[weapon.category].toLowerCase()}s. A full bar is the best in class.</p>
    </section>
  );
}

function StatRow({ metric, weapon, peers, ctx }: { metric: Metric; weapon: Weapon; peers: Weapon[]; ctx: Ctx }) {
  const v = metric.value(weapon, ctx);
  const vals = peers.map(p => metric.value(p, ctx)).filter(Number.isFinite);
  const min = Math.min(...vals), max = Math.max(...vals);
  let frac = 1;
  if (max > min && metric.better !== 'none') frac = metric.better === 'higher' ? (v - min) / (max - min) : (max - v) / (max - min);
  const best = Math.abs(frac - 1) < 1e-9 && peers.length > 1;
  return (
    <li className="border-t border-line py-2.5 first:border-t-0">
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[14px] text-fg">{metric.label}</span>
          {metric.hint && <span className="ml-2 text-[12px] text-fg-faint">{metric.hint(ctx, weapon)}</span>}
        </div>
        <div className="num shrink-0 font-display text-[19px] font-semibold leading-none">
          {metric.format(v, weapon, ctx)}
          {metric.unit && numeric(metric.format(v, weapon, ctx)) && <span className="ml-1 text-[12px] font-medium text-fg-muted">{metric.unit}</span>}
        </div>
      </div>
      <div className="mt-2 h-[3px] rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${best ? 'bg-accent' : 'bg-fg/70'}`}
          style={{ width: `${Math.max(4, frac * 100)}%` }}
        />
      </div>
    </li>
  );
}
