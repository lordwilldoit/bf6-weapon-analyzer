import { useEffect, useState } from 'react';
import type { CategoryId, Weapon } from '../data/types';
import { PHOTOS, photoPage, photoUrl } from '../data/images';

/** Generic outlines used when no free photo exists or the photo can't load. */
const OUTLINE: Record<'rifle' | 'long' | 'pistol' | 'compact', string> = {
  rifle: 'M8 36h34l6-5h92l4-5h22v5h44v4h-44v6h-30l-4 4h-20l-7 20h-13l4-20h-16l-6 16h-12l4-16h-18l-12 13h-22l8-13H8z',
  long: 'M4 38h40l5-4h70l4-6h24v6h66v4h-66v6h-34l-4 4h-14l-6 18h-12l4-18h-18l-12 12h-24l8-12H4z',
  compact: 'M40 34h22l6-6h66l4-4h16v4h28v6h-28v8h-24l-4 4h-14l-8 22h-14l5-22h-14l-6 12h-12l4-12H60l-10 10H34l6-10z',
  pistol: 'M70 28h104v14h-60l-6 6-10 30H78l8-30-6-6H70z',
};
const SHAPE: Record<CategoryId, keyof typeof OUTLINE> = {
  'assault-rifle': 'rifle', carbine: 'rifle', lmg: 'rifle', dmr: 'long', sniper: 'long', shotgun: 'long', smg: 'compact', sidearm: 'pistol',
};

export function Outline({ category, className = '' }: { category: CategoryId; className?: string }) {
  return (
    <svg viewBox="0 0 240 80" className={className} aria-hidden>
      <path d={OUTLINE[SHAPE[category]]} fill="rgba(255,122,26,0.06)" stroke="rgba(255,122,26,0.55)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Photo of the real-world counterpart, or an outline when none is available.
 * Photos sit on a light plate with multiply blending so white studio backgrounds disappear.
 */
export function WeaponImage({ weapon, width = 960, className = '', plate = true }: { weapon: Weapon; width?: number; className?: string; plate?: boolean }) {
  const photo = PHOTOS[weapon.id];
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [weapon.id]);
  const show = photo?.file && !failed;
  return (
    <div className={`relative grid place-items-center overflow-hidden ${show && plate ? 'bg-[radial-gradient(ellipse_at_center,#e9e6e1_0%,#bdb8b1_100%)]' : ''} ${className}`}>
      {show ? (
        <img
          key={photo.file}
          src={photoUrl(photo.file!, width)}
          alt={`${photo.real}${photo.shows ? ` (photo shows ${photo.shows})` : ''}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`max-h-full max-w-full object-contain ${plate ? 'mix-blend-multiply' : ''}`}
        />
      ) : (
        <Outline category={weapon.category} className="h-full max-h-full w-full max-w-[88%]" />
      )}
    </div>
  );
}

/** Licence credit required for Creative Commons photos. */
export function PhotoCredit({ weapon }: { weapon: Weapon }) {
  const photo = PHOTOS[weapon.id];
  if (!photo?.file) return <p className="text-[11px] text-fg-faint">No free photo available for this weapon.</p>;
  return (
    <p className="text-[11px] leading-snug text-fg-faint">
      Photo{photo.shows ? ` shows ${photo.shows}` : ''}:{' '}
      <a href={photoPage(photo.file)} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-fg">
        {photo.author}
      </a>
      , {photo.license}, via Wikimedia Commons
    </p>
  );
}
