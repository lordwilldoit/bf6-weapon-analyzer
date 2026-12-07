import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { Weapon } from '../data/types';
import { CATEGORIES, damageAt } from '../lib/calc';

/** Searchable weapon dropdown. Type to filter by name, caliber or category. */
export function WeaponCombobox({ weapons, value, onChange, label, swatch, placeholder = 'Choose a weapon', onClear }: {
  weapons: Weapon[];
  value: Weapon | null;
  onChange: (w: Weapon) => void;
  label: string;
  swatch: string;
  placeholder?: string;
  onClear?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hits = q
      ? weapons.filter(w => `${w.name} ${w.caliber} ${CATEGORIES.find(c => c.id === w.category)?.label}`.toLowerCase().includes(q))
      : weapons;
    const order = CATEGORIES.map(c => c.id);
    return [...hits].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name));
  }, [query, weapons]);

  useEffect(() => {
    const close = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  useEffect(() => { setActive(0); }, [query, open]);
  useEffect(() => {
    if (!open) return;
    const el = list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const pick = (w: Weapon) => { onChange(w); setOpen(false); setQuery(''); input.current?.blur(); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(a => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && open && results[active]) { e.preventDefault(); pick(results[active]); }
    else if (e.key === 'Escape') { setOpen(false); setQuery(''); }
  };

  let lastCat = '';
  return (
    <div ref={box} className="relative min-w-0 flex-1">
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-fg-muted">
        <span className="h-2 w-2 rounded-full" style={{ background: swatch }} />
        {label}
      </label>
      <div className={`flex h-11 items-center gap-2 rounded-md bg-ink-3 px-3 ring-1 transition-shadow ${open ? 'ring-accent/60' : 'ring-transparent hover:ring-line'}`}>
        <Search size={15} className="shrink-0 text-fg-faint" aria-hidden />
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          value={open ? query : value?.name ?? ''}
          placeholder={value ? value.name : placeholder}
          onFocus={() => setOpen(true)}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onKeyDown={onKey}
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-fg placeholder:text-fg-faint focus:outline-none"
        />
        {onClear && value && !open ? (
          <button type="button" onClick={onClear} aria-label={`Remove ${value.name}`} className="rounded p-1 text-fg-faint hover:text-fg">
            <X size={15} />
          </button>
        ) : (
          <ChevronDown size={16} className={`shrink-0 text-fg-faint transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        )}
      </div>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-1.5 max-h-80 overflow-y-auto rounded-md bg-ink-3 py-1 shadow-2xl shadow-black/60 ring-1 ring-line"
        >
          {results.length === 0 && <li className="px-3 py-3 text-sm text-fg-muted">No weapon matches “{query}”.</li>}
          {results.map((w, i) => {
            const header = w.category !== lastCat ? CATEGORIES.find(c => c.id === w.category)?.label : null;
            lastCat = w.category;
            const on = i === active;
            return (
              <li key={w.id} role="presentation">
                {header && <div className="px-3 pb-1 pt-2.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-fg-faint">{header}</div>}
                <div
                  role="option"
                  aria-selected={value?.id === w.id}
                  data-i={i}
                  onPointerDown={e => e.preventDefault()}
                  onClick={() => pick(w)}
                  onPointerMove={() => setActive(i)}
                  className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2 text-sm ${on ? 'bg-white/[0.06]' : ''}`}
                >
                  <span className={value?.id === w.id ? 'font-semibold text-accent' : 'text-fg'}>{w.name}</span>
                  <span className="num text-[12px] text-fg-faint">{Math.round(w.rpm)} rpm · {+damageAt(w, 0).toFixed(1)} dmg</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
