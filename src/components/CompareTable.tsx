import type { Weapon } from '../data/types';
import { compare, numeric, type Ctx, type Metric } from '../lib/metrics';

export const COLOR_A = '#ff7a1a';
export const COLOR_B = '#8fb4da';

/** Side-by-side table. The better value in each row is bright with a dot in its weapon's colour. */
export function CompareTable({ a, b, metrics, ctx, showSummary = true }: { a: Weapon; b: Weapon; metrics: Metric[]; ctx: Ctx; showSummary?: boolean }) {
  const rows = metrics.map(m => {
    const va = m.value(a, ctx), vb = m.value(b, ctx);
    return { m, va, vb, ...compare(m, va, vb) };
  });
  const aWins = rows.filter(r => r.winner === 'a').length;
  const bWins = rows.filter(r => r.winner === 'b').length;
  const even = rows.filter(r => r.m.better !== 'none' && !r.winner).length;

  return (
    <div>
      {showSummary && (
        <p className="mb-3 text-[13px] text-fg-muted">
          <Lead color={COLOR_A} name={a.name} n={aWins} /> <span className="mx-1.5 text-fg-faint">·</span>
          <Lead color={COLOR_B} name={b.name} n={bWins} />
          {even > 0 && <><span className="mx-1.5 text-fg-faint">·</span>{even} even</>}
        </p>
      )}
      <table className="w-full table-fixed text-[14px]">
        <thead>
          <tr className="text-left text-[11px] font-medium uppercase tracking-[0.12em] text-fg-faint">
            <th className="w-[38%] pb-2 font-medium">Stat</th>
            <th className="pb-2 text-right font-medium"><span className="sr-only">{a.name}</span><Dot color={COLOR_A} /></th>
            <th className="pb-2 text-right font-medium"><span className="sr-only">{b.name}</span><Dot color={COLOR_B} /></th>
            <th className="hidden w-[22%] pb-2 text-right font-medium sm:table-cell">Edge</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ m, va, vb, winner, pct }) => (
            <tr key={m.key} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-2 text-left font-normal">
                <span className="text-fg">{m.label}</span>
                {m.hint && <span className="block text-[11.5px] leading-snug text-fg-faint">{m.hint(ctx)}</span>}
              </th>
              <Cell value={m.format(va, a, ctx)} unit={m.unit} win={winner === 'a'} color={COLOR_A} pct={pct} />
              <Cell value={m.format(vb, b, ctx)} unit={m.unit} win={winner === 'b'} color={COLOR_B} pct={pct} />
              <td className="num hidden py-2.5 text-right text-[12.5px] sm:table-cell">
                {winner ? (
                  <span style={{ color: winner === 'a' ? COLOR_A : COLOR_B }}>{pct >= 999 ? 'much better' : `${pct < 10 ? pct.toFixed(1) : Math.round(pct)}% better`}</span>
                ) : (
                  <span className="text-fg-faint">{m.better === 'none' ? '' : 'Even'}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ value, unit, win, color, pct }: { value: string; unit?: string; win: boolean; color: string; pct: number }) {
  return (
    <td className="py-2.5 text-right align-top">
      <span className={`num inline-flex items-center justify-end gap-1.5 font-display text-[17px] font-semibold ${win ? 'text-fg' : 'text-fg-muted'}`}>
        {win && <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-label="better" />}
        {value}
        {unit && numeric(value) && <span className="text-[11px] font-medium text-fg-faint">{unit}</span>}
      </span>
      {win && <span className="num block text-[11px] sm:hidden" style={{ color }}>{pct < 10 ? pct.toFixed(1) : Math.round(pct)}% better</span>}
    </td>
  );
}

const Dot = ({ color }: { color: string }) => <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />;
const Lead = ({ color, name, n }: { color: string; name: string; n: number }) => (
  <span className="whitespace-nowrap"><span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: color }} /><span className="text-fg">{name}</span> leads {n}</span>
);
