import { useEffect, useMemo } from 'react';
import { Crosshair, Gamepad2, Monitor } from 'lucide-react';
import { DATA_META, WEAPONS } from './data/weapons';
import type { Platform, Weapon } from './data/types';
import { CATEGORIES, MAX_DISTANCE } from './lib/calc';
import { ADVANCED, PRIMARY, type Ctx } from './lib/metrics';
import { usePersistentState } from './hooks/usePersistentState';
import { Segmented } from './components/Segmented';
import { CategoryTabs, type CategoryFilter } from './components/CategoryTabs';
import { WeaponCombobox } from './components/WeaponCombobox';
import { WeaponList } from './components/WeaponList';
import { Showcase } from './components/Showcase';
import { StatsBoard } from './components/StatsBoard';
import { COLOR_B } from './components/CompareTable';
import { RangeChart, type ChartMetric } from './components/RangeChart';
import { AdvancedStats } from './components/AdvancedStats';

const byId = new Map(WEAPONS.map(w => [w.id, w]));
const isWeaponId = (v: unknown) => typeof v === 'string' && byId.has(v);
const isCategory = (v: unknown) => v === 'all' || CATEGORIES.some(c => c.id === v);

export default function App() {
  const [platform, setPlatform] = usePersistentState<Platform>('bf6wa.platform', 'pc', v => v === 'pc' || v === 'console');
  const [category, setCategory] = usePersistentState<CategoryFilter>('bf6wa.category', 'all', isCategory);
  const [aId, setAId] = usePersistentState<string>('bf6wa.a', WEAPONS[0].id, isWeaponId);
  const [bId, setBId] = usePersistentState<string | null>('bf6wa.b', null, v => v === null || isWeaponId(v));
  const [distance, setDistance] = usePersistentState<number>('bf6wa.distance', 20, v => typeof v === 'number' && v >= 0 && v <= MAX_DISTANCE);
  const [chart, setChart] = usePersistentState<ChartMetric>('bf6wa.chart', 'damage', v => v === 'damage' || v === 'ttk');
  const [advanced, setAdvanced] = usePersistentState<boolean>('bf6wa.advanced', false, v => typeof v === 'boolean');

  const a = byId.get(aId)!;
  const b = bId ? byId.get(bId) ?? null : null;
  const ctx: Ctx = { distance, platform };

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: WEAPONS.length };
    WEAPONS.forEach(w => { c[w.category] = (c[w.category] ?? 0) + 1; });
    return c;
  }, []);
  const filtered = useMemo(() => (category === 'all' ? WEAPONS : WEAPONS.filter(w => w.category === category)), [category]);
  const peers = useMemo(() => WEAPONS.filter(w => w.category === a.category), [a.category]);

  // Switching category moves the main weapon into it, so everything on screen matches the tab.
  useEffect(() => {
    if (category !== 'all' && a.category !== category && filtered[0]) setAId(filtered[0].id);
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickA = (w: Weapon) => { setAId(w.id); if (w.id === bId) setBId(null); };
  const pickB = (w: Weapon) => { if (w.id !== aId) setBId(w.id === bId ? null : w.id); };

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-accent-soft text-accent"><Crosshair size={19} aria-hidden /></span>
          <div>
            <h1 className="font-display text-[20px] font-semibold leading-tight tracking-tight sm:text-[22px]">Battlefield 6 Weapon Analyzer</h1>
            <p className="text-[12px] text-fg-muted">Game-file stats · verified for build {DATA_META.gameBuild}</p>
          </div>
        </div>
        <Segmented<Platform> label="Platform" value={platform} onChange={setPlatform}
          options={[{ value: 'pc', label: 'PC', icon: <Monitor size={14} aria-hidden /> }, { value: 'console', label: 'Console', icon: <Gamepad2 size={14} aria-hidden /> }]} />
      </header>

      <div className="mt-4"><CategoryTabs value={category} onChange={setCategory} counts={counts} /></div>

      <main className="mt-6 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)_340px] xl:grid-cols-[280px_minmax(0,1fr)_360px]">
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <WeaponList weapons={filtered} a={a} b={b} onPick={pickA} onCompare={pickB} />
        </div>

        <div key={a.id + (b?.id ?? '')} className="min-w-0 animate-[fadein_.25s_ease] space-y-6">
          <Showcase a={a} b={b} />
          <RangeChart a={a} b={b} distance={distance} onDistance={setDistance} metric={chart} onMetric={setChart} />
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start">
          <WeaponCombobox label="Compare with" swatch={COLOR_B} placeholder="Pick a rival weapon" weapons={WEAPONS.filter(w => w.id !== a.id)}
            value={b} onChange={pickB} onClear={() => setBId(null)} />
          <StatsBoard a={a} b={b} peers={peers} metrics={PRIMARY} ctx={ctx} />
        </div>
      </main>

      <div className="mt-10">
        <AdvancedStats open={advanced} onToggle={() => setAdvanced(o => !o)} a={a} b={b} metrics={ADVANCED} ctx={ctx} />
      </div>

      <footer className="mt-4 grid gap-2 border-t border-line pt-5 text-[12px] leading-relaxed text-fg-faint">
        <p>
          Stats come from Battlefield 6 game files via the <a className="underline decoration-white/20 underline-offset-2 hover:text-fg" href={DATA_META.sourceUrl} target="_blank" rel="noopener noreferrer">{DATA_META.sourceName}</a>,
          checked against build {DATA_META.gameBuild} on {DATA_META.verifiedOn}. Weapons without that check are marked Unverified.
        </p>
        <p>
          Time to kill, shots to kill and effective range are calculated: 100 health, every shot hits the chest, firing at the listed rate. Shotguns assume every pellet hits.
          Console only changes recoil, using the game's ×{DATA_META.consoleRecoilMultiplier} console multiplier.
        </p>
        <p>
          Photos show the real-world firearms these weapons are based on, matched from the game's internal weapon names, and come from Wikimedia Commons under the licences credited under each photo.
          Fan-made tool, not affiliated with Electronic Arts or DICE.
        </p>
      </footer>
    </div>
  );
}
