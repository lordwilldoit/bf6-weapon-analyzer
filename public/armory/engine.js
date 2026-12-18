// Existing Armory optimizer and game recoil/stat calculations, extracted from the original page.
let DATA, KEYS, W, DESC, K;
export function initEngine(data) { DATA=data; KEYS=data.keys; W=data.weapons; DESC=data.desc; K=Object.fromEntries(KEYS.map((k,i)=>[k,i])); RELOAD_TIERS=data.reloadTiers||[1,1.13,1.277]; VEL_LADDER=data.velLadder||.8; }
const ORDER = ["Assault Rifle","Carbine","LMG","SMG","Shotgun","DMR","Sniper Rifle","Sidearm"];
const BY_CLASS = {"Assault Rifle":"Low Recoil",Carbine:"Low Recoil",LMG:"Low Recoil",SMG:"Fast Handling",Shotgun:"Fast Handling",Sidearm:"Fast Handling",DMR:"Long Range","Sniper Rifle":"Long Range"};
const WEIGHTS = {
  "Low Recoil":   {recoil:10,variation:4,decay:5,spreadinc:4,moving:3,hip:.5,adstime:1.5,movespeed:1,deploy:.5,vel:2,sway:1,reload:1,stealth:2,utility:1,headshot:20,mag:.08},
  "Fast Handling":{recoil:4,variation:1,decay:3,spreadinc:2,moving:6,hip:5,adstime:6,movespeed:5,deploy:3,vel:.5,sway:.5,reload:2,stealth:2,utility:1,headshot:15,mag:.05},
  "Long Range":   {recoil:6,variation:3,decay:3,spreadinc:5,moving:1,hip:0,adstime:2,movespeed:1,deploy:.5,vel:8,sway:4,reload:1,stealth:2,utility:1,headshot:30,mag:.1},
};
const SMALL_MAG = {"Low Recoil":15,"Fast Handling":12,"Long Range":5};
const BANDS = {dot:[1,1.25],low:[1.5,2],mid:[2.5,4.5],high:[5,99]};
const AUTO_BAND = {"Low Recoil":"low","Fast Handling":"dot","Long Range":"mid"};
const SLOTS = ["muzzle","barrel","grip","laser","light","ergo"];
const SLOT_LABEL = {sight:"Sight",muzzle:"Muzzle",barrel:"Barrel",grip:"Grip",laser:"Laser",light:"Light",ergo:"Ergo",mag:"Mag",ammo:"Ammo"};
const GAIN = [["recoil","Recoil control"],["moving","Moving aim"],["hip","Hipfire"],["adstime","Aim speed"],["movespeed","Aim walk speed"],["vel","Bullet speed"]];
const DEFAULTS = {style:"auto",sup:"any",sight:"auto",budget:100,bigmag:false,hidden:false,nobug:false,ammo:"std",cls:"All"};

let S = {...DEFAULTS};
const dot = (s, wv) => s.reduce((a, v, i) => a + v * wv[i], 0);

/* the plain round: Standard, #01 Buck on shotguns, or the cheapest when a gun has neither */
const stdAmmo = w => w.ammo.find(a => a.id === "standard") || w.ammo.find(a => a.id === "buckshot") || [...w.ammo].sort((a, b) => a.p - b.p)[0] || null;
function pickSight(w, profile) {
  let pool = w.sights;
  const mode = S.sight === "auto" ? (w.cls === "Sniper Rifle" ? "high" : AUTO_BAND[profile]) : S.sight;
  if (S.nobug) pool = pool.filter(o => !o.b) .length ? pool.filter(o => !o.b) : pool;
  let cand, target;
  if (mode === "iron") cand = pool.filter(o => o.id === "iron");
  else if (mode === "thermal") cand = pool.filter(o => o.th);
  else {
    const [lo, hi] = BANDS[mode]; target = w.cls === "Sniper Rifle" && S.sight === "auto" ? 8 : (lo + Math.min(hi, 10)) / 2;
    const plain = pool.filter(o => !o.th && o.id !== "iron");
    cand = plain.filter(o => o.m >= lo && o.m <= hi && o.s[K.movespeed] >= 0);
    if (!cand.length) cand = plain.filter(o => o.m >= lo && o.m <= hi);
    if (!cand.length) cand = [...plain].sort((a,b) => Math.abs(a.m-target) - Math.abs(b.m-target)).slice(0, 1);
  }
  if (!cand.length) cand = pool;
  target = target || 1;
  return [...cand].sort((a,b) => a.p - b.p || Math.abs(a.m-target) - Math.abs(b.m-target))[0];
}

function build(w, style, lock) {
  const L = lock || {}, hasLock = Object.keys(L).length > 0;
  const st = style || S.style, profile = st === "auto" ? BY_CLASS[w.cls] : st;
  const wt = WEIGHTS[profile], wv = KEYS.map(k => wt[k]);
  const sight = (L.sight && w.sights.find(o => o.id === L.sight)) || pickSight(w, profile);
  const canSup = SLOTS.some(sl => (w.slots[sl]||[]).some(o => o.sup));
  const needSup = S.sup === "yes" && canSup && L.muzzle === undefined;
  const okBug = o => !(S.nobug && o.b);
  let mags = w.mags.filter(okBug).length ? w.mags.filter(okBug) : w.mags;
  let ammos = w.ammo.filter(okBug).length ? w.ammo.filter(okBug) : w.ammo;
  if (L.mag){ const m = w.mags.find(o => o.id === L.mag); if (m) mags = [m]; }
  if (S.ammo === "std"){ const st = stdAmmo(w); if (st) ammos = [st]; }
  if (L.ammo){ const a = w.ammo.find(o => o.id === L.ammo); if (a) ammos = [a]; }
  let best = null;
  for (const mag of mags.length ? mags : [null]) for (const am of ammos.length ? ammos : [null]) {
    let fp = sight ? sight.p : 0, fs = sight ? dot(sight.s, wv) : 0;
    if (mag) {
      fp += mag.p; fs += dot(mag.s, wv);
      if (w.defMag) {
        const diff = mag.size - w.defMag;
        const pen = SMALL_MAG[profile] * (S.bigmag ? 3 : 1);
        fs += wt.mag * (diff >= 0 ? Math.min(diff, 30) * (S.bigmag ? 4 : 1) : diff * pen);
      }
    }
    if (am) { fp += am.p; fs += dot(am.s, wv); }
    if (fp > S.budget) continue;
    // knapsack over the optional slots; state = points spent + whether a suppressor is on
    let dp = new Map([["0|0", {v:0, pick:{}}]]);
    for (const sl of SLOTS) {
      const opts = [{p:0, v:0, o:null, sup:false}];
      for (const o of w.slots[sl] || []) {
        if (!okBug(o)) continue;
        if (S.hidden && o.vis) continue;
        if (S.sup === "no" && o.sup) continue;
        if (o.req && !(mag && o.req.includes(mag.id))) continue;
        const v = dot(o.s, wv);
        if (v > 0 || (needSup && o.sup)) opts.push({p:o.p, v, o, sup:!!o.sup});
      }
      if (L[sl] !== undefined){
        const lo = L[sl] === "none" ? null : (w.slots[sl] || []).find(o => o.id === L[sl]);
        opts.length = 0;
        if (!lo) opts.push({p:0, v:0, o:null, sup:false});
        else if (!(lo.req && !(mag && lo.req.includes(mag.id)))) opts.push({p:lo.p, v:dot(lo.s, wv), o:lo, sup:!!lo.sup});
      }
      const nd = new Map();
      for (const [key, st] of dp) {
        const [p, s] = key.split("|").map(Number);
        for (const op of opts) {
          const np = p + op.p; if (np + fp > S.budget) continue;
          const ns = s || (op.sup ? 1 : 0), nk = np + "|" + ns, nv = st.v + op.v;
          const cur = nd.get(nk);
          if (!cur || nv > cur.v + 1e-9) nd.set(nk, {v:nv, pick: op.o ? {...st.pick, [sl]: op.o} : st.pick});
        }
      }
      dp = nd;
    }
    for (const [key, st] of dp) {
      const [p, s] = key.split("|").map(Number);
      if (needSup && !s) continue;
      const total = st.v + fs, pts = p + fp;
      if (!best || total > best.total + 1e-9 || (Math.abs(total - best.total) < 1e-9 && pts < best.pts))
        best = {total, pts, sight, mag, am, pick: st.pick};
    }
  }
  if (!best && hasLock){
    // Locked parts alone exceed the budget: show them anyway, flagged as over budget.
    const mag = (L.mag && w.mags.find(o => o.id === L.mag)) || w.mags.find(o => o.id === w.defMagId) || w.mags[0] || null;
    const am = (L.ammo && w.ammo.find(o => o.id === L.ammo)) || [...w.ammo].sort((a, b) => a.p - b.p)[0] || null;
    const pick = {};
    for (const sl of SLOTS) if (L[sl] && L[sl] !== "none"){ const o = (w.slots[sl] || []).find(x => x.id === L[sl]); if (o && (!o.req || (mag && o.req.includes(mag.id)))) pick[sl] = o; }
    const all = [sight, mag, am, ...Object.values(pick)].filter(Boolean);
    best = {total:all.reduce((a, o) => a + dot(o.s, wv), 0), pts:all.reduce((a, o) => a + o.p, 0), sight, mag, am, pick, over:true};
  }
  return {profile, best, canSup, custom:hasLock};
}

let RELOAD_TIERS = [1, 1.13, 1.277], VEL_LADDER = .8;
const partsOfBest = b => b ? [b.sight, ...SLOTS.map(sl => b.pick[sl]), b.mag, b.am].filter(Boolean) : [];
function firstDrop(w){ const c = w.dmg || []; for (let i = 1; i < c.length; i++) if (c[i][1] < c[i - 1][1]) return c[i - 1][0]; return Infinity; }
function statsFor(w, best){
  const P = w.sim ? recoilParams(w, partsOfBest(best)) : null;
  const barrel = best && best.pick.barrel, ergo = best && best.pick.ergo, mag = best && best.mag;
  const em = (ergo && ergo.rsm) || 1;
  let reload = w.rl || null;
  if (reload && mag){ reload = mag.ro ? mag.ro / 1000 / em : reload / ((RELOAD_TIERS[mag.rt || 0] || 1) * (mag.rm || 1) * em); }
  return {
    damage: w.dmg && w.dmg.length ? w.dmg[0][1] * (w.pel || 1) : null,
    rpm: w.rpm,
    magazine: mag?.size ?? w.defMag ?? null,
    recoil: P ? P.amount : null,
    accuracy: P ? P.inc : null,
    velocity: w.vel ? w.vel * Math.pow(VEL_LADDER, -((barrel && barrel.vt) || 0)) : null,
    reload,
    range: firstDrop(w),
  };
}
const fx = (n, d) => Number(n).toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d});
const KSTAT = [
  {k:"magazine",label:"Magazine",unit:" rounds",better:1,f:v=>fx(v,0),hint:()=> "capacity"},
  {k:"damage", label:"Damage", unit:"", better:1, f:v => fx(v, v % 1 ? 1 : 0), hint:w => w.pel ? `${w.pel} pellets, all hit` : "per bullet, close range"},
  {k:"rpm", label:"Fire rate", unit:"RPM", better:1, f:v => fx(v, 0), hint:w => ({auto:"Auto", single:"Single shot", semi:"Semi-auto", bolt:"Bolt action", burst:"Burst", pump:"Pump"}[w.mode] || "")},
  {k:"recoil", label:"Recoil", unit:"°", better:-1, f:v => fx(v, 3), hint:() => "kick per shot, aiming"},
  {k:"accuracy", label:"Accuracy", unit:"°", better:-1, f:v => fx(v, 2), hint:() => "spread added per shot"},
  {k:"velocity", label:"Velocity", unit:"m/s", better:1, f:v => fx(v, 0), hint:() => "muzzle velocity"},
  {k:"reload", label:"Reload", unit:"s", better:-1, f:v => fx(v, 2), hint:() => "tactical reload"},
  {k:"range", label:"Effective range", unit:"m", better:1, f:v => v === Infinity ? "No drop" : fx(v, 0), hint:() => "before damage drops"},
];
function rng(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const RECOVERY_SCALE = .865;
function recoilParams(w, parts){
  const m = w.sim; let amtT = 0, varT = 0, dm = 1, dur = m.du || .025, dAdd = 0, si = 1, fc = 1, fo = 1, sb = 0, df = m.df, dte = m.dt;
  for (const o of parts){
    amtT += o.s[K.recoil] || 0; varT += o.s[K.variation] || 0;
    const x = o.x || {};
    if (x.dm) dm *= x.dm; if (x.rd) dur = x.rd; if (x.ra) dAdd += x.ra; if (x.si) si *= x.si;
    if (x.fc) fc *= x.fc; if (x.fo) fo *= x.fo; if (x.sb) sb += x.sb; if (x.df) df = x.df; if (x.dx) dte = x.dx;
  }
  const r3 = v => Math.round(v * 1000) / 1000;
  return { amount:r3(m.v * Math.pow(m.rm, amtT)), variation:r3(m.dv * Math.pow(m.dvm, (m.dve || 0) + varT)), dir:m.dir,
    duration:Math.max(0, dur + dAdd), decExp:m.de, decTimeExp:dte, decFactor:df * dm * RECOVERY_SCALE,
    smin:m.smin, smax:m.smax, inc:m.inc * si, sc:m.fc * fc, se:m.fe, so:m.fo * fo * (1 + sb), distExp:m.dx || .5 };
}
function runSpray(w, P, shots, control, seed){
  const rr = rng(seed), interval = 60 / Math.max(1, w.rpm), STEP = .001, deg = Math.PI / 180;
  let x = 0, y = 0, spread = P.smin; const out = [], imp = [];
  const recover = (a, k) => {
    if (!a) return 0;
    if (P.decExp === 1) return a * Math.exp(-k);
    const d = Math.pow(Math.abs(a), P.decExp) * k; return Math.abs(a) <= d ? 0 : a - Math.sign(a) * d;
  };
  const direction = -P.dir;
  for (let i = 0; i < shots; i++){
    const sr = spread * Math.pow(rr(), P.distExp), sa = rr() * Math.PI * 2;
    out.push({ cx:x, cy:y, hx:x + Math.cos(sa) * sr, hy:y + Math.sin(sa) * sr, spread });
    const dev = (rr() * 2 - 1) * P.variation, a = (direction + dev) * deg;
    const dx = Math.sin(a) * P.amount - Math.sin(direction * deg) * P.amount * control;
    const dy = Math.cos(a) * P.amount - Math.cos(direction * deg) * P.amount * control;
    if (P.duration > 0) imp.push({ vx:dx / P.duration, vy:dy / P.duration, left:P.duration }); else { x += dx; y += dy; }
    spread = Math.min(P.smax, spread + P.inc);
    if (i === shots - 1) break;
    let t = 0;
    while (t < interval - 1e-9){
      const h = Math.min(STEP, interval - t);
      for (const p of imp){ const d = Math.min(h, p.left); if (d > 0){ x += p.vx * d; y += p.vy * d; p.left -= d; } }
      for (let k = imp.length - 1; k >= 0; k--) if (imp[k].left <= 1e-9) imp.splice(k, 1);
      const k = P.decFactor * (Math.pow(t + h, P.decTimeExp + 1) - Math.pow(t, P.decTimeExp + 1)) / (P.decTimeExp + 1);
      x = recover(x, k); y = recover(y, k);
      const delta = Math.max(spread - P.smin, 0);
      spread = Math.min(P.smax, Math.max(P.smin, spread - h * (P.sc * Math.pow(delta, P.se) + P.so)));
      t += h;
    }
  }
  return { shots:out, interval };
}

export const slotList = w => ["sight", ...SLOTS.filter(sl => (w.slots[sl] || []).length), "mag", "ammo"].filter(sl => sl === "sight" ? w.sights.length : sl === "mag" ? w.mags.length : sl === "ammo" ? w.ammo.length : true);
export const optionsFor = (w, sl) => sl === "sight" ? [...w.sights].sort((a,b)=>a.m-b.m||a.p-b.p) : sl === "mag" ? w.mags : sl === "ammo" ? w.ammo : (w.slots[sl] || []);
export function toBest(w, locks) { const pick={}; const lookup=sl=>optionsFor(w,sl).find(o=>o.id===locks[sl])||null; const sight=lookup("sight"),mag=lookup("mag"),am=lookup("ammo"); for(const sl of SLOTS){ const o=lookup(sl); if(o)pick[sl]=o; } return {sight,mag,am,pick,pts:[sight,mag,am,...Object.values(pick)].filter(Boolean).reduce((a,o)=>a+o.p,0)}; }
export function stock(w) { const lock={}; for(const sl of slotList(w)){const opts=optionsFor(w,sl); const o=sl==="sight"?opts.find(o=>o.id==="iron")||[...opts].sort((a,b)=>a.p-b.p)[0]:sl==="mag"?opts.find(o=>o.id===w.defMagId)||[...opts].sort((a,b)=>a.p-b.p)[0]:sl==="ammo"?stdAmmo(w):null; if(o)lock[sl]=o.id; } return lock; }
export function solve(w, style, budget=100){S={...DEFAULTS,budget:Math.min(100,Math.max(0,budget))};const r=build(w,style);if(!r.best||r.best.over)return null;const lock={}; for(const sl of slotList(w)){const o=sl==="sight"?r.best.sight:sl==="mag"?r.best.mag:sl==="ammo"?r.best.am:r.best.pick[sl];if(o)lock[sl]=o.id;}return lock;}
export const effects=(o)=>KEYS.map((k,i)=>[k,o.s[i]]).filter(([,v])=>Math.abs(v)>=.05).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);
export const partsOfLocks=(w,locks)=>slotList(w).map(sl=>[sl,optionsFor(w,sl).find(o=>o.id===locks[sl])]).filter(([,o])=>o);
export { KSTAT, SLOT_LABEL, statsFor, recoilParams, runSpray, partsOfBest };
