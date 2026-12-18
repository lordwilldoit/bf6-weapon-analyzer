#!/usr/bin/env python3
"""Swap fresh weapon data into public/armory/data.json.

Usage: python3 scripts/update-armory.py armory-data.json
Fails (and changes nothing) if the data looks wrong, so a format change upstream
can never publish a broken site.
"""
import json, pathlib, sys

page = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'armory' / 'data.json'
data = json.load(open(sys.argv[1]))
weapons = data.get('weapons') or []
if len(weapons) < 50:
    sys.exit(f'only {len(weapons)} weapons in the new data; refusing to update')
for key in ('keys', 'desc', 'reloadTiers', 'velLadder'):
    if key not in data:
        sys.exit(f'new data is missing "{key}"; refusing to update')
for w in weapons:
    for field in ('id', 'name', 'cls', 'slots', 'mags', 'ammo', 'sights', 'dmg'):
        if field not in w:
            sys.exit(f'weapon {w.get("id", "?")} is missing "{field}"; refusing to update')

blob = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
tmp = page.with_suffix('.tmp')
tmp.write_text(blob)
tmp.replace(page)
print(f'Armory: {len(weapons)} weapons')
