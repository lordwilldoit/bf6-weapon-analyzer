import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Weapon } from '../data/types';
import { MAX_DISTANCE, shotDamage, shotsToKill, ttk, ttkLeads } from '../lib/calc';
import { Segmented } from './Segmented';
import { COLOR_A, COLOR_B } from './CompareTable';

export type ChartMetric = 'damage' | 'ttk';

/** Damage or TTK across distance for one or two weapons, with a distance cursor. */
export function RangeChart({ a, b, distance, onDistance, metric, onMetric }: {
  a: Weapon; b: Weapon | null; distance: number; onDistance: (d: number) => void; metric: ChartMetric; onMetric: (m: ChartMetric) => void;
}) {
  const data = useMemo(() => {
    const f = (w: Weapon, d: number) => (metric === 'damage' ? +shotDamage(w, d).toFixed(2) : Math.round(ttk(w, d)));
    return Array.from({ length: MAX_DISTANCE + 1 }, (_, d) => ({ d, a: f(a, d), b: b ? f(b, d) : undefined }));
  }, [a, b, metric]);

  const leads = useMemo(() => (b ? ttkLeads(a, b).filter(s => s.winner !== 'even') : []), [a, b]);
  const unit = metric === 'damage' ? '' : ' ms';

  return (
    <section aria-label="Range analysis" className="rounded-lg bg-ink-2 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Range</h2>
          <p className="text-[12px] text-fg-muted">{metric === 'damage' ? 'Damage per shot over distance' : 'Time to kill over distance, body shots'}</p>
        </div>
        <Segmented label="Chart metric" value={metric} onChange={onMetric} options={[{ value: 'damage', label: 'Damage' }, { value: 'ttk', label: 'TTK' }]} />
      </div>

      <div className="mt-4 h-[240px] sm:h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
            onClick={e => { if (e && typeof e.activeLabel === 'number') onDistance(e.activeLabel); }}>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="d" type="number" domain={[0, MAX_DISTANCE]} ticks={[0, 25, 50, 75, 100, 125, 150]} tickFormatter={v => `${v} m`}
              stroke="#5d636c" tick={{ fontSize: 11, fill: '#8c929b' }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
            <YAxis stroke="#5d636c" tick={{ fontSize: 11, fill: '#8c929b' }} tickLine={false} axisLine={false} width={48}
              domain={metric === 'damage' ? [0, 'auto'] : [0, 'auto']} />
            <Tooltip content={<ChartTip a={a} b={b} unit={unit} />} cursor={{ stroke: 'rgba(255,255,255,0.15)' }} />
            <ReferenceLine x={distance} stroke={COLOR_A} strokeOpacity={0.5} strokeDasharray="3 3" />
            <Line type="linear" dataKey="a" stroke={COLOR_A} strokeWidth={2} dot={false} isAnimationActive={false} />
            {b && <Line type="linear" dataKey="b" stroke={COLOR_B} strokeWidth={2} strokeDasharray="6 4" dot={false} isAnimationActive={false} />}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[12px] text-fg-muted">
          <label htmlFor="distance">Engagement distance</label>
          <span className="num font-display text-[15px] font-semibold text-fg">{distance} m</span>
        </div>
        <input id="distance" type="range" min={0} max={MAX_DISTANCE} step={1} value={distance}
          onChange={e => onDistance(+e.target.value)} className="mt-1.5 w-full" />
      </div>

      <table className="mt-3 w-full text-[13px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-fg-faint">
            <th className="pb-1.5 font-medium">At {distance} m</th>
            <th className="pb-1.5 text-right font-medium">Damage</th>
            <th className="pb-1.5 text-right font-medium">Shots</th>
            <th className="pb-1.5 text-right font-medium">TTK</th>
          </tr>
        </thead>
        <tbody>
          {[{ w: a, c: COLOR_A }, ...(b ? [{ w: b, c: COLOR_B }] : [])].map(({ w, c }) => {
            const other = w === a ? b : a;
            const faster = other ? ttk(w, distance) < ttk(other, distance) - 0.5 : false;
            return (
              <tr key={w.id + c} className="border-t border-line">
                <td className="py-2"><span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: c }} />{w.name}</td>
                <td className="num py-2 text-right">{+shotDamage(w, distance).toFixed(1)}</td>
                <td className="num py-2 text-right">{shotsToKill(w, distance)}</td>
                <td className={`num py-2 text-right font-semibold ${faster ? 'text-fg' : 'text-fg-muted'}`}>{Math.round(ttk(w, distance))} ms</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {b && leads.length === 1 && leads[0].from === 0 && leads[0].to >= MAX_DISTANCE && (
        <p className="mt-3 text-[12.5px] text-fg-muted">
          <span style={{ color: leads[0].winner === 'a' ? COLOR_A : COLOR_B }}>{leads[0].winner === 'a' ? a.name : b.name}</span> kills faster at every distance up to {MAX_DISTANCE} m.
        </p>
      )}
      {b && leads.length > 0 && !(leads.length === 1 && leads[0].from === 0 && leads[0].to >= MAX_DISTANCE) && (
        <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">
          Faster kill:{' '}
          {leads.map((s, i) => (
            <span key={i} className="whitespace-nowrap">
              {i > 0 && <span className="mx-1 text-fg-faint">·</span>}
              <span style={{ color: s.winner === 'a' ? COLOR_A : COLOR_B }}>{s.winner === 'a' ? a.name : b.name}</span>{' '}
              {s.to >= MAX_DISTANCE ? `${s.from} m+` : `${s.from}–${s.to} m`}
            </span>
          ))}
        </p>
      )}
      {b && leads.length === 0 && <p className="mt-3 text-[12.5px] text-fg-muted">Both kill equally fast at every distance up to {MAX_DISTANCE} m.</p>}
    </section>
  );
}

function ChartTip({ active, payload, label, a, b, unit }: {
  active?: boolean; payload?: { dataKey: string; value: number }[]; label?: number; a: Weapon; b: Weapon | null; unit: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md bg-ink-3 px-3 py-2 text-[12px] shadow-xl ring-1 ring-line">
      <div className="mb-1 text-fg-muted">{label} m</div>
      {payload.map(p => (
        <div key={p.dataKey} className="num flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.dataKey === 'a' ? COLOR_A : COLOR_B }} />
          <span className="text-fg-muted">{p.dataKey === 'a' ? a.name : b?.name}</span>
          <span className="ml-auto pl-3 font-semibold text-fg">{p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}
