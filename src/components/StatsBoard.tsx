import type { Weapon } from '../data/types';
import { categorySingular } from '../lib/calc';
import { compare, numeric, type Ctx, type Metric } from '../lib/metrics';
import { COLOR_A, COLOR_B } from './CompareTable';
import { VerifiedTag } from './StatsPanel';

/**
 * Right-hand stats panel. Bars rank the weapon within its class (full = best).
 * With a rival selected, a blue tick marks the rival on the same bar and the gap is shown in the winner's colour.
 */
export function StatsBoard({ a, b, peers, metrics, ctx }: { a: Weapon; b: Weapon | null; peers: Weapon[]; metrics: Metric[]; ctx: Ctx }) {
  const pool = b ? [...new Set([...peers, b])] : peers;
  const wins = b ? metrics.map(m => compare(m, m.value(a, ctx), m.value(b, ctx)).winner) : [];
  return (
    <section aria-label="Stats" className="min-w-0 rounded-lg bg-ink-2/80 p-4 ring-1 ring-white/[0.05] sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-bold uppercase tracking-wide">Stats</h2>
        {b && (
          <p className="text-[12px] text-fg-muted">
            <span style={{ color: COLOR_A }}>{wins.filter(w => w === 'a').length}</span> – <span style={{ color: COLOR_B }}>{wins.filter(w => w === 'b').length}</span> wins
          </p>
        )}
      </div>
      <ul className="mt-3">
        {metrics.map(m => <Row key={m.key} m={m} a={a} b={b} pool={pool} ctx={ctx} />)}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-fg-faint">
        <span>Bars rank within {b && b.category !== a.category ? 'both classes' : `${categorySingular[a.category].toLowerCase()}s`}. Full is best.</span>
        <VerifiedTag weapon={a} />
      </div>
    </section>
  );
}

function Row({ m, a, b, pool, ctx }: { m: Metric; a: Weapon; b: Weapon | null; pool: Weapon[]; ctx: Ctx }) {
  const va = m.value(a, ctx), vb = b ? m.value(b, ctx) : NaN;
  const vals = pool.map(p => m.value(p, ctx)).filter(Number.isFinite);
  const min = Math.min(...vals), max = Math.max(...vals);
  const pos = (v: number) => (max > min ? (m.better === 'higher' ? (v - min) / (max - min) : (max - v) / (max - min)) : 1);
  const fa = m.format(va, a, ctx), fb = b ? m.format(vb, b, ctx) : '';
  const { winner, pct } = b ? compare(m, va, vb) : { winner: null, pct: 0 };
  return (
    <li className="border-t border-line py-2.5 first:border-t-0">
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13.5px] text-fg">{m.label}</div>
          {m.hint && <div className="truncate text-[11.5px] text-fg-faint">{m.hint(ctx, a)}</div>}
        </div>
        <div className="shrink-0 text-right">
          <div className="num font-display text-[19px] font-semibold leading-none">
            {fa}{m.unit && numeric(fa) && <span className="ml-1 text-[11px] font-medium text-fg-muted">{m.unit}</span>}
            {winner && (
              <span className="ml-2 text-[12px] font-semibold" style={{ color: winner === 'a' ? COLOR_A : COLOR_B }}>
                {winner === 'a' ? '▲' : '▼'} {pct < 10 ? pct.toFixed(1) : Math.round(pct)}%
              </span>
            )}
          </div>
          {b && <div className="num mt-1 text-[11.5px]" style={{ color: COLOR_B }}>{fb}{m.unit && numeric(fb) ? ` ${m.unit}` : ''}</div>}
        </div>
      </div>
      <div className="relative mt-2 h-[3px] rounded-full bg-white/[0.07]">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(3, pos(va) * 100)}%`, background: COLOR_A }} />
        {b && Number.isFinite(vb) && (
          <span className="absolute -top-[3px] h-[9px] w-[3px] rounded-sm transition-[left] duration-500" style={{ left: `calc(${Math.max(1.5, pos(vb) * 100)}% - 1.5px)`, background: COLOR_B }} />
        )}
      </div>
    </li>
  );
}
