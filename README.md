# BF6 Weapon Analyzer

A clean, fast Battlefield 6 weapon stats and comparison tool.
React + TypeScript + Tailwind CSS + Recharts + Lucide.

## Run it

```sh
npm install
npm run dev            # local dev server
npm run build          # static site in dist/
npm run build:single   # everything inlined into one dist/index.html
```

## Where things live

| Path | What it is |
|---|---|
| `src/data/weapons.ts` | All weapon stats. Generated, typed, one entry per weapon. |
| `src/data/types.ts` | The `Weapon` shape. |
| `scripts/generate-data.py` | Rebuilds `weapons.ts` from the BF6 Weapon Analyzer `data/` folder. |
| `src/lib/calc.ts` | Damage at range, shots to kill, TTK, effective range, platform recoil. |
| `src/lib/metrics.ts` | Which stats are shown, their labels, units and which direction is better. |
| `src/components/` | Header controls, weapon picker, stats panel, comparison table, range chart, more stats. |

## Updating the data

1. `git clone https://github.com/raymdl/BF6-Weapon-Analyzer`
2. `python3 scripts/generate-data.py path/to/BF6-Weapon-Analyzer/data`

To add or change a weapon by hand, edit its entry in `src/data/weapons.ts`. Set `verified: false`
for anything not taken from game files; the UI then marks it **Unverified**.

To add a stat, add one entry to `PRIMARY` or `ADVANCED` in `src/lib/metrics.ts`.

## Data and assumptions

- Source: Battlefield 6 game files as extracted and checked by the
  [BF6 Weapon Analyzer](https://github.com/raymdl/BF6-Weapon-Analyzer) (raymdl), verified through build 2.1.2.5.
  That repository has no license file; ask the author before redistributing the data publicly.
- Calculated, not read from files: time to kill, shots to kill and effective range.
  They assume 100 health, every shot hitting the chest, and firing at the listed rate. Shotguns assume every pellet hits.
- Console differs only in recoil, using the game's 0.95 console recoil multiplier.
- Fan-made. Not affiliated with Electronic Arts or DICE.
