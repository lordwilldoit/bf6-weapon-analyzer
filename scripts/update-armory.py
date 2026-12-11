#!/usr/bin/env python3
"""Swap fresh weapon data into public/armory/index.html.

Usage: python3 scripts/update-armory.py armory-data.json
Fails (and changes nothing) if the data looks wrong, so a format change upstream
can never publish a broken site.
"""
import json, pathlib, re, sys

page = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'armory' / 'index.html'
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

html = page.read_text()
pat = re.compile(r'const DATA = \{.*?\};\n', re.S)
if len(pat.findall(html)) != 1:
    sys.exit('could not find the data block in the Armory page')
blob = json.dumps(data, separators=(',', ':'))
page.write_text(pat.sub(lambda _: f'const DATA = {blob};\n', html, count=1))
print(f'Armory: {len(weapons)} weapons')
