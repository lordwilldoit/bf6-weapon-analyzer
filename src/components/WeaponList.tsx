import { useMemo, useState } from 'react';
import { GitCompareArrows, Search } from 'lucide-react';
import type { Weapon } from '../data/types';
import { PHOTOS } from '../data/images';
import { CATEGORIES, categorySingular } from '../lib/calc';
import { WeaponImage } from './WeaponImage';
import { COLOR_A, COLOR_B } from './CompareTable';

/** Left rail: searchable weapon list with thumbnails. Click picks the main weapon; the compare icon picks the rival. */
export function WeaponList({ weapons, a, b, onPick, onCompare }: {
  weapons: Weapon[]; a: Weapon; b: Weapon | null; onPick: (w: Weapon) => void; onCompare: (w: Weapon) => void;
}) {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const order = CATEGORIES.map(c => c.id);
    return weapons
      .filter(w => !s || `${w.name} ${PHOTOS[w.id]?.real ?? ''} ${w.caliber} ${categorySingular[w.category]}`.toLowerCase().includes(s))
      .sort((x, y) => order.indexOf(x.category) - order.indexOf(y.category) || x.name.localeCompare(y.name));
  }, [q, weapons]);

  return (
    <aside className="min-w-0">
      <label htmlFor="weapon-search" className="mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-fg-faint">Weapon info</label>
      <div className="flex h-10 items-center gap-2 rounded-md bg-ink-3 px-3 ring-1 ring-transparent focus-within:ring-accent/60">
        <Search size={15} className="text-fg-faint" aria-hidden />
        <input id="weapon-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search weapons or real names"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-fg placeholder:text-fg-faint focus:outline-none" autoComplete="off" />
      </div>
      <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 lg:max-h-[calc(100vh-220px)] lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:pb-0">
        {list.length === 0 && <li className="px-1 py-3 text-[13px] text-fg-muted">No weapon matches “{q}”.</li>}
        {list.map(w => {
          const isA = w.id === a.id, isB = w.id === b?.id;
          return (
            <li key={w.id} className="w-[220px] shrink-0 lg:w-auto">
              <div className={`group relative flex items-center gap-3 rounded-md border p-2 pr-10 transition-colors ${
                isA ? 'border-accent/70 bg-accent-soft' : isB ? 'border-rival/60 bg-rival-soft' : 'border-transparent bg-ink-2 hover:border-white/10'}`}>
                <button type="button" onClick={() => onPick(w)} className="absolute inset-0 rounded-md" aria-label={`Show ${w.name}`} aria-pressed={isA} />
                <WeaponImage weapon={w} width={240} className="pointer-events-none h-10 w-[72px] shrink-0 rounded-[4px]" />
                <div className="pointer-events-none min-w-0">
                  <div className="truncate text-[13.5px] font-semibold leading-tight" style={isA ? { color: COLOR_A } : isB ? { color: COLOR_B } : undefined}>{w.name}</div>
                  <div className="truncate text-[11.5px] text-fg-faint">{PHOTOS[w.id]?.real && !/Unknown|Fictional/.test(PHOTOS[w.id].real) ? PHOTOS[w.id].real : categorySingular[w.category]}</div>
                </div>
                {!isA && (
                  <button type="button" onClick={() => onCompare(w)} title={`Compare with ${w.name}`} aria-label={`Compare with ${w.name}`}
                    className={`absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded p-1.5 transition-colors ${isB ? 'text-rival' : 'text-fg-faint opacity-70 hover:bg-white/5 hover:text-fg group-hover:opacity-100'}`}>
                    <GitCompareArrows size={15} />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
