import type { ReactNode } from 'react';
import type { Weapon } from '../data/types';
import { PHOTOS } from '../data/images';
import { categoryLabel, categorySingular } from '../lib/calc';
import { PhotoCredit, WeaponImage } from './WeaponImage';
import { COLOR_A, COLOR_B } from './CompareTable';

const modeName: Record<string, string> = { auto: 'Auto', single: 'Single', semi: 'Semi-auto', bolt: 'Bolt action', burst: 'Burst', pump: 'Pump' };

/** Centre stage: name, real-world counterpart and the photo with spec callouts. */
export function Showcase({ a, b }: { a: Weapon; b: Weapon | null }) {
  const real = PHOTOS[a.id]?.real;
  return (
    <section aria-label={`${a.name} overview`} className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-fg-faint">Arsenal <span className="mx-1">/</span> {categoryLabel(a.category)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="rounded-sm bg-accent px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink">{categorySingular[a.category]}</span>
        {real && !/Unknown|Fictional/.test(real) && <span className="rounded-sm border border-white/15 px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-fg-muted">Based on {real}</span>}
      </div>
      <h2 className="mt-2 font-display text-[40px] font-bold uppercase leading-none tracking-tight sm:text-[48px]">
        {a.name}
        {b && <span className="ml-3 align-middle text-[20px] font-semibold normal-case text-fg-faint">vs <span style={{ color: COLOR_B }}>{b.name}</span></span>}
      </h2>
      <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-fg-muted">{a.description}</p>

      <div className={`mt-5 grid gap-3 ${b ? 'sm:grid-cols-2' : ''}`}>
        <Stage weapon={a} color={COLOR_A} big={!b} />
        {b && <Stage weapon={b} color={COLOR_B} big={false} />}
      </div>
    </section>
  );
}

function Stage({ weapon, color, big }: { weapon: Weapon; color: string; big: boolean }) {
  return (
    <div className="min-w-0">
      <div className="relative">
        <WeaponImage weapon={weapon} className={`w-full rounded-md ${big ? 'aspect-[16/8]' : 'aspect-[16/9]'}`} />
        <Corners color={color} />
        {big && (
          <>
            <Callout className="left-3 top-3" label="Caliber" value={weapon.caliber} />
            <Callout className="right-3 top-3 text-right" label="Fire modes" value={weapon.fireModes.map(m => modeName[m] ?? m).join(' · ')} />
            <Callout className="bottom-3 left-3" label="Magazine" value={`${weapon.magazine} rounds`} />
            <Callout className="bottom-3 right-3 text-right" label="Muzzle velocity" value={`${weapon.velocity} m/s`} />
          </>
        )}
        {!big && <span className="absolute left-2 top-2 rounded-sm bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold" style={{ color }}>{weapon.name}</span>}
      </div>
      <div className="mt-1.5"><PhotoCredit weapon={weapon} /></div>
    </div>
  );
}

function Callout({ label, value, className }: { label: string; value: ReactNode; className: string }) {
  return (
    <div className={`absolute hidden max-w-[45%] rounded-sm bg-ink/85 px-2.5 py-1.5 ring-1 ring-white/10 backdrop-blur-sm sm:block ${className}`}>
      <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-accent">{label}</div>
      <div className="truncate text-[12.5px] font-medium text-fg">{value}</div>
    </div>
  );
}

function Corners({ color }: { color: string }) {
  const c = 'pointer-events-none absolute h-4 w-4 border-[1.5px]';
  return (
    <>
      <span className={`${c} -left-1 -top-1 border-b-0 border-r-0`} style={{ borderColor: color }} />
      <span className={`${c} -right-1 -top-1 border-b-0 border-l-0`} style={{ borderColor: color }} />
      <span className={`${c} -bottom-1 -left-1 border-r-0 border-t-0`} style={{ borderColor: color }} />
      <span className={`${c} -bottom-1 -right-1 border-l-0 border-t-0`} style={{ borderColor: color }} />
    </>
  );
}
