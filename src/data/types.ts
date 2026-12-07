export type CategoryId =
  | 'assault-rifle' | 'carbine' | 'smg' | 'lmg' | 'dmr' | 'sniper' | 'shotgun' | 'sidearm';

export interface Weapon {
  id: string;
  name: string;
  category: CategoryId;
  caliber: string;
  description: string;
  /** Rounds per minute in the default fire mode. */
  rpm: number;
  magazine: number;
  /** Seconds, reload with a round still chambered. */
  reloadTactical: number;
  /** Seconds, reload from empty. Null when the game files don't list one (tube-fed shotguns). */
  reloadEmpty: number | null;
  /** Muzzle velocity, metres per second. */
  velocity: number;
  fireMode: string;
  fireModes: string[];
  /** Shotguns only: projectiles per shot. */
  pellets?: number;
  burstRounds?: number;
  /** Damage curve: [distance in metres, damage per projectile] points, linear between points, flat after the last. */
  damage: [number, number][];
  headshotMultiplier?: number;
  limbMultiplier?: number;
  recoil: {
    /** Degrees of kick per shot, aiming down sights, PC. */
    perShot: number;
    /** Degrees from vertical, as stored in the game files; negative kicks to the right. */
    direction: number;
    /** Degrees of random direction variation either side. */
    variation: number;
  };
  spread: {
    adsMin: number; adsMax: number; adsPerShot: number;
    hipMin: number; hipPerShot: number;
  };
  /** True when the source marks the damage values as checked against game files. */
  verified: boolean;
  source?: string;
}

export interface DataMeta {
  gameBuild: string | null;
  verifiedOn: string | null;
  consoleRecoilMultiplier: number;
  sourceName: string;
  sourceUrl: string;
}

export type Platform = 'pc' | 'console';
