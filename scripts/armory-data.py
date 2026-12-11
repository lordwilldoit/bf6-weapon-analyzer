#!/usr/bin/env python3
"""Convert the BF6 Weapon Analyzer data folder into the compact JSON Armory uses.

Usage: python3 scripts/armory-data.py path/to/BF6-Weapon-Analyzer/data out.json
"""
import json, math, re, sys
D = sys.argv[1]
J = lambda f: json.load(open(f"{D}/{f}"))
W = J('weapons.json'); HZ = J('hit_zones.json')['weapons']; A = J('attachments.json'); AM = J('ammo.json'); B = J('balance_tables.json'); T = J('attachment-tooltips.json')
KEYS = ["recoil","variation","decay","spreadinc","moving","hip","adstime","movespeed","deploy","vel","sway","reload","stealth","utility","headshot"]
CAT = {'muzzle':'MUZZLES','barrel':'BARRELS','grip':'GRIPS','laser':'LASERS','light':'LIGHTS','ergo':'ERGOS','sight':'SIGHTS'}
IDX = {k:{o['id']:o for o in A[v]} for k,v in CAT.items()}
AMMO = {o['id']:o for o in AM['AMMO']}

def resolve(o, wid):
    r = {k:v for k,v in o.items() if k not in ('weaponOverrides','frostyModifiers')}
    for k in list(r):
        if k.endswith('ByWeapon') and isinstance(r[k], dict):
            base = k[:-len('ByWeapon')]
            if wid in r[k]: r[base] = r[k][wid]
            del r[k]
    fm = (o.get('frostyModifiers') or {}).get(wid)
    if fm: r.update(fm)
    ov = (o.get('weaponOverrides') or {}).get(wid)
    if ov: r.update(ov)
    return r

def steps(r, cls=None, semi=False):
    s = dict.fromkeys(KEYS, 0.0)
    g = lambda k, d=0: r.get(k, d) if isinstance(r.get(k, d), (int, float)) else d
    s['recoil'] += g('adsRecoilTierMod')
    s['variation'] += g('adsRecoilVariationTierMod')
    dm = g('adsRecoilDecayMult', 1) or 1
    if dm != 1: s['decay'] += round(math.log(dm) / math.log(1.2), 2)
    if g('adsSpreadDecayBoost'): s['decay'] += 0  # spread recovery, not recoil
    si = g('adsSpreadIncMult', 1) or 1
    if si != 1: s['spreadinc'] += round(-math.log(si) / math.log(1.5), 2)
    s['moving'] += g('movingAdsSpreadTierMod')
    s['hip'] += -g('hipSpreadTierMod')
    hm = g('hipSpreadIncMult', 1) or 1
    if hm < 1: s['hip'] += 1
    s['adstime'] += g('adsTimeTierMod') - g('adsTimeTierShift')
    s['movespeed'] += -g('adsMoveSpeedTierShift')
    s['deploy'] += -g('deployTimeTierShift')
    s['vel'] += g('velTierMod')
    sw = g('weaponSwayMult', 1) or 1
    if sw != 1: s['sway'] += round(-math.log2(sw), 3)
    s['reload'] += g('reloadSpeedTier')
    rm = g('reloadSpeedMult', 1) or 1
    if rm > 1: s['reload'] += round(math.log(rm) / math.log(1.13), 2)
    if r.get('suppressor') or g('worldSpotMult', 1) < 1: s['stealth'] = 1
    if r.get('utilities') or r.get('healthRegenDelayAddS'): s['utility'] = 1
    if g('worldSpotMult', 1) > 1: s['stealth'] = -1
    if semi and isinstance(r.get('semiAuto'), dict):
        sa = r['semiAuto']; s['recoil'] += sa.get('adsRecoilTierMod', 0)
        if sa.get('recoilDecreaseFactorMult', 1) != 1: s['decay'] += round(math.log(sa['recoilDecreaseFactorMult']) / math.log(1.2), 2)
    return [round(s[k], 3) for k in KEYS]

def phys(r, semi=False):
    """raw recoil inputs the simulator needs"""
    x = {}
    if r.get('recoilDurationOverride'): x['rd'] = r['recoilDurationOverride']
    if r.get('recoilDurationAdd'): x['ra'] = r['recoilDurationAdd']
    if (r.get('adsRecoilDecayMult') or 1) != 1: x['dm'] = r['adsRecoilDecayMult']
    if (r.get('adsSpreadIncMult') or 1) != 1: x['si'] = r['adsSpreadIncMult']
    for k, kk in (('adsSpreadFiringDecCoefMult','fc'),('adsSpreadFiringDecOffsetMult','fo'),('adsSpreadDecayBoost','sb')):
        if r.get(k) and r[k] != (0 if kk == 'sb' else 1): x[kk] = r[k]
    if semi and isinstance(r.get('semiAuto'), dict) and r['semiAuto'].get('recoilDecreaseFactorMult', 1) != 1:
        x['dm'] = x.get('dm', 1) * r['semiAuto']['recoilDecreaseFactorMult']
    if r.get('recoilDecreaseFactorOverride'): x['df'] = r['recoilDecreaseFactorOverride']
    if r.get('recoilDecreaseTimeExponentOverride'): x['dx'] = r['recoilDecreaseTimeExponentOverride']
    return x

DESC = {}
tips = T.get('descriptions', {})
def tip(slot, aid, wid):
    bw = (T.get('byWeapon') or {}).get(wid, {}) or {}
    h = (bw.get(slot) or {}).get(aid) if isinstance(bw.get(slot), dict) else None
    v = tips.get(h) if h else None
    return v if isinstance(v, str) else (v or {}).get('text') if isinstance(v, dict) else None

BUGS = {}
for b in A['GAME_BUGS']:
    for wid in b['weapons']:
        for aid in b['attachments']:
            BUGS[(wid, b['slot'], aid)] = b['note']

def mag_of(name):
    m = re.search(r'(\d+(?:\.\d+)?)\s*x', name.lower()); return float(m.group(1)) if m else None

out = []
for w in W:
    wid = w['id']; wa = A['WEAPON_ATTS'].get(wid, {})
    semi = w.get('fireMode') in ('single', 'semi') or (w.get('fireModes', {}).get(w.get('fireMode'), {}).get('mechanism') in ('semi', 'bolt', 'pump'))
    def opt(slot, aid, extra=None):
        base = IDX[slot].get(aid)
        if not base: return None
        r = resolve(base, wid)
        o = {'id': aid, 'n': r.get('name', aid), 'p': r.get('pts', 0), 's': steps(r, w['cls'], semi)}
        ph = phys(r, semi)
        if ph: o['x'] = ph
        if r.get('suppressor'): o['sup'] = True
        if r.get('laserVisible'): o['vis'] = True
        if slot == 'ergo' and r.get('reloadSpeedMult') not in (None, 1): o['rsm'] = r['reloadSpeedMult']
        if slot == 'barrel' and isinstance(r.get('velTierMod'), int) and r['velTierMod']: o['vt'] = r['velTierMod']
        bug = BUGS.get((wid, slot, aid))
        if bug: o['b'] = bug
        d = tip(slot, aid, wid)
        if d: DESC.setdefault(f"{slot}:{aid}", d)
        if extra: o.update(extra(r))
        return o
    slots = {}
    for sl in ('muzzle', 'barrel', 'grip', 'laser', 'light'):
        lst = [opt(sl, a) for a in wa.get(sl, []) if a != 'none']
        lst = [o for o in lst if o]
        if lst: slots[sl] = lst
    erg = [opt('ergo', a) for a in (A['WEAPON_ERGO'].get(wid, {}) or {}).get('avail', []) if a != 'none']
    erg = [o for o in erg if o]
    if erg: slots['ergo'] = erg
    # dependencies -> req on grips needing a magazine
    for dep in wa.get('dependencies', []):
        need = [x['attachment'] for x in dep.get('requiresAny', []) if x.get('slot') == 'mag']
        if need and dep.get('slot') in slots:
            for o in slots[dep['slot']]:
                if o['id'] == dep.get('attachment'): o['req'] = need
    sights = []
    for a in wa.get('sight', []):
        o = opt('sight', a, lambda r: {'m': r.get('magnification') or mag_of(r.get('name', '')) or 1.0, **({'th': True} if 'thermal' in (str(r.get('category', '')) + r.get('name', '')).lower() else {})})
        if o:
            if a == 'iron': o['m'] = 1.5 if o['m'] == 1.0 else o['m']
            sights.append(o)
    wm = A['WEAPON_MAG'].get(wid, {})
    mags = []
    for mid, m in (wm.get('mags') or {}).items():
        mm = dict(m); mm.setdefault('name', mid)
        o = {'id': mid, 'n': mm['name'], 'p': mm.get('pts', 0), 'size': mm.get('mag'), 's': steps(mm, w['cls'], semi)}
        if mm.get('reloadSpeedTier'): o['rt'] = mm['reloadSpeedTier']
        if mm.get('reloadSpeedMult') not in (None, 1): o['rm'] = mm['reloadSpeedMult']
        if mm.get('tacRldOverrideMs'): o['ro'] = mm['tacRldOverrideMs']
        bug = BUGS.get((wid, 'mag', mid));  o.update({'b': bug} if bug else {})
        ph = phys(mm, semi); o.update({'x': ph} if ph else {})
        mags.append(o)
    ammo = []
    for aid, pts in ((AM['WEAPON_AMMO'].get(wid) or {}).get('ammo') or {}).items():
        r = resolve(AMMO.get(aid, {'id': aid, 'name': aid}), wid)
        s = steps(r, w['cls'], semi)
        hz = HZ.get(wid, {}); hs = ((hz.get('ammo') or {}).get(aid) or {}).get('headshot')
        if hs and hz.get('headshot'): s[KEYS.index('headshot')] = round(hs - hz['headshot'], 3)
        o = {'id': aid, 'n': r.get('name', aid), 'p': pts, 's': s}
        d = tip('ammo', aid, wid)
        if d: DESC.setdefault('ammo:' + aid, d)
        bug = BUGS.get((wid, 'ammo', aid)); o.update({'b': bug} if bug else {})
        ammo.append(o)
    ra = w['recoil']['ads']; sp = w['spreadDyn']['ads']
    sim = {'v': w['recoilV'], 'rm': B['RECOIL_MULT'].get(wid, ra.get('amountMult', 1)), 'dir': ra['dir'], 'dv': ra['dirVar'], 'dvm': ra['dirVarMult'], 'dve': ra.get('dirVarExp', 0),
           'de': ra['decExp'], 'dt': ra['decTimeExp'], 'df': ra['decFactor'], 'du': ra.get('duration') or .025,
           'smin': w['spread']['adsStand'][0], 'smax': w['spread']['adsStand'][1], 'inc': sp['inc'], 'fc': sp['firingCoef'], 'fe': sp['firingExp'], 'fo': sp['firingOffset'], 'dx': sp.get('distExp', .5)}
    out.append({'id': wid, 'name': w['name'], 'cls': w['cls'], 'rpm': round(w['rpm']), 'mode': w.get('fireMode'), 'vel': w.get('bulletVel'),
                'slots': slots, 'sights': sights, 'mags': mags, 'ammo': ammo, 'defMag': (wm.get('mags') or {}).get(wm.get('def'), {}).get('mag') or w.get('mag'), 'defMagId': wm.get('def'), 'sim': sim,
                'dmg': [[p['r'], round(p['d'], 2)] for p in w['dmg']], 'rl': w.get('tacRld'), 'rle': w.get('emptyRld'), 'cal': w.get('cal'), **({'pel': w['pellets']} if w.get('pellets') else {})})
json.dump({'keys': KEYS, 'weapons': out, 'desc': DESC, 'reloadTiers': B['RELOAD_SPEED_MULTIPLIERS'], 'velLadder': B['VELOCITY_LADDER']}, open(sys.argv[2], 'w'), separators=(',', ':'))
print(len(out), 'weapons', len(DESC), 'descs', sum(len(v) for w in out for v in w['slots'].values()), 'slot options')
