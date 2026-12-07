import type { CategoryId } from '../data/types';
import { CATEGORIES } from '../lib/calc';

export type CategoryFilter = CategoryId | 'all';

/** Horizontal category switch. Scrolls sideways on small screens. */
export function CategoryTabs({ value, onChange, counts }: {
  value: CategoryFilter; onChange: (c: CategoryFilter) => void; counts: Record<string, number>;
}) {
  const items: { id: CategoryFilter; label: string }[] = [{ id: 'all', label: 'All' }, ...CATEGORIES];
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="tablist" aria-label="Weapon category" className="flex min-w-max gap-1 border-b border-line">
        {items.map(c => {
          const on = c.id === value;
          return (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => onChange(c.id)}
              className={`relative -mb-px whitespace-nowrap px-3 py-2.5 text-[13px] font-medium transition-colors ${
                on ? 'text-fg' : 'text-fg-muted hover:text-fg'
              }`}
            >
              {c.label}
              <span className="num ml-1.5 text-[11px] text-fg-faint">{counts[c.id] ?? 0}</span>
              <span className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-transparent'}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
