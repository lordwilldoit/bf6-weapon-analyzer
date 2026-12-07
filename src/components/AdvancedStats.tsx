import { ChevronDown } from 'lucide-react';
import type { Weapon } from '../data/types';
import { numeric, type Ctx, type Metric } from '../lib/metrics';
import { CompareTable } from './CompareTable';

/** Secondary stats, folded away by default. */
export function AdvancedStats({ open, onToggle, a, b, metrics, ctx }: {
  open: boolean; onToggle: () => void; a: Weapon; b: Weapon | null; metrics: Metric[]; ctx: Ctx;
}) {
  return (
    <section className="border-t border-line">
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls="advanced"
        className="flex w-full items-center justify-between py-4 text-left text-[14px] font-medium text-fg-muted transition-colors hover:text-fg">
        <span>More stats <span className="ml-1 text-fg-faint">headshots, spread, damage drop-off</span></span>
        <ChevronDown size={18} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id="advanced" className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="grid gap-x-10 gap-y-8 pb-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              {b ? <CompareTable a={a} b={b} metrics={metrics} ctx={ctx} showSummary={false} /> : <SingleTable w={a} metrics={metrics} ctx={ctx} />}
            </div>
            <div className="grid content-start gap-6">
              <DropOff w={a} color="#ff7a1a" />
              {b && <DropOff w={b} color="#8fb4da" />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SingleTable({ w, metrics, ctx }: { w: Weapon; metrics: Metric[]; ctx: Ctx }) {
  return (
    <table className="w-full text-[14px]">
      <tbody>
        {metrics.map(m => (
          <tr key={m.key} className="border-t border-line first:border-t-0">
            <th scope="row" className="py-2.5 pr-3 text-left font-normal">
              <span className="text-fg">{m.label}</span>
              {m.hint && <span className="ml-2 text-[12px] text-fg-faint">{m.hint(ctx, w)}</span>}
            </th>
            <td className="num py-2.5 text-right font-display text-[17px] font-semibold">
              {m.format(m.value(w, ctx), w, ctx)}
              {m.unit && numeric(m.format(m.value(w, ctx), w, ctx)) && <span className="ml-1 text-[11px] font-medium text-fg-faint">{m.unit}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The source damage curve as plain distance bands. */
function DropOff({ w, color }: { w: Weapon; color: string }) {
  const marks = w.damage.filter((p, i, all) => i === 0 || p[1] !== all[i - 1][1]);
  const bands = marks.map((m, i) => ({ from: m[0], to: marks[i + 1]?.[0] ?? null, dmg: m[1] }));
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-[13px] font-medium">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        {w.name} damage bands{w.pellets ? <span className="text-fg-faint"> · per pellet, {w.pellets} pellets</span> : null}
      </h3>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
        {bands.map((b, i) => (
          <div key={i} className="num">
            <span className="text-fg-muted">{b.to == null ? `${b.from} m+` : `${b.from}–${b.to} m`}</span>
            <span className="ml-2 font-display text-[16px] font-semibold">{+b.dmg.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
