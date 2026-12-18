import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {parseData,blank,validateWeapon,validateLoadout,encodeLoadout,decodeLoadout,options} from '../public/armory/model.js';
import {initEngine,stock,solve,statsFor,toBest} from '../public/armory/engine.js';
const root=new URL('../public/armory/',import.meta.url);
const dataText=fs.readFileSync(new URL('data.json',root),'utf8');
const data=parseData(JSON.parse(dataText));
initEngine(data);
test('Every weapon has a valid stock build and all three optimizer profiles validate',()=>{
 for(const w of data.weapons){
  assert.equal(validateWeapon(w,{weaponId:w.id,attachments:stock(w)}),null,w.id);
  for(const profile of ['Low Recoil','Fast Handling','Long Range']){
   const attachments=solve(w,profile);
   assert.ok(attachments,w.id+' '+profile);
   assert.equal(validateWeapon(w,{weaponId:w.id,attachments}),null,w.id+' '+profile);
   const stats=statsFor(w,toBest(w,attachments));assert.ok(Number.isFinite(stats.rpm));
  }
 }
});
test('Share round trip, invalid data, attachment mismatch, and gear rules',()=>{
 const w=data.weapons[0],l=blank();l.name='Café setup 🎮';l.primary={weaponId:w.id,attachments:stock(w)};
 assert.deepEqual(decodeLoadout(encodeLoadout(l),data.weapons),l);
 assert.throws(()=>decodeLoadout('not-valid',data.weapons));
 const b={weaponId:w.id,attachments:{...stock(w),muzzle:'incompatible'}};
 assert.match(validateWeapon(w,b),/not compatible/);
 assert.match(validateLoadout({...l,gadget1:'Defibrillator'},data.weapons),/not available/);
 const dependency=data.weapons.flatMap(w=>Object.entries(w.slots).flatMap(([slot,os])=>os.filter(o=>o.req).map(o=>({w,slot,o})))).find(({w,o})=>w.mags.some(m=>!o.req.includes(m.id)));
 if(dependency){const {w,slot,o}=dependency;const mag=w.mags.find(m=>!o.req.includes(m.id));assert.match(validateWeapon(w,{weaponId:w.id,attachments:{...stock(w),mag:mag.id,[slot]:o.id}}),/compatible magazine/)}
});
test('Loadout UI: selection, validation, live stats, save, duplicate, reorder, compare, share, image, reset/undo',async()=>{
 const dom=new JSDOM(fs.readFileSync(new URL('index.html',root),'utf8'),{url:'https://example.test/bf6-weapon-analyzer/armory/',pretendToBeVisual:true});
 const win=dom.window;let copied='',downloads=0;
 for(const k of ['window','document','location','localStorage','HTMLElement','HTMLImageElement','HTMLDialogElement','Event','MouseEvent'])Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:k==='window'?win:win[k]});
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async s=>{copied=s}}}});
 Object.assign(globalThis,{fetch:async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL(url,root),'utf8'))}),confirm:()=>true,matchMedia:()=>({matches:true}),devicePixelRatio:1,requestAnimationFrame:fn=>setTimeout(()=>fn(performance.now()),1),cancelAnimationFrame:clearTimeout});
 win.scrollTo=()=>{};win.HTMLDialogElement.prototype.showModal=function(){this.open=true};win.HTMLDialogElement.prototype.close=function(){this.open=false};
 win.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},fillText(){},set fillStyle(v){},set font(v){}});
 win.HTMLCanvasElement.prototype.toBlob=fn=>fn(new Blob(['test'],{type:'image/png'}));
 win.HTMLAnchorElement.prototype.click=function(){downloads++};
 const $=s=>win.document.querySelector(s),click=s=>{const el=$(s);assert.ok(el,s);assert.equal(el.disabled===true,false,s);el.click()},input=(s,value)=>{const el=$(s);assert.ok(el,s);el.value=value;el.dispatchEvent(new win.Event('input',{bubbles:true}))};
 const wait=async()=>{await new Promise(r=>setTimeout(r,20))};
 await import('../public/armory/app.js');await wait();
 assert.match($('#main').textContent,/M433/);
 click('[data-pick="secondary"]');input('#pickerSearch','P18');click('[data-option="p18"]');await wait();assert.match($('#main').textContent,/P18/);
 click('[data-editweapon="primary"]');click('[data-pick="attachment:muzzle"]');
 const pick=[...win.document.querySelectorAll('#pickerResults [data-option]')].find(el=>!el.disabled&&el.dataset.option!=='__none');assert.ok(pick);const id=pick.dataset.option;pick.click();assert.ok(JSON.parse(localStorage.getItem('armory-draft-v2')).primary.attachments.muzzle===id);
 click('[data-action="undo"]');assert.notEqual(JSON.parse(localStorage.getItem('armory-draft-v2')).primary.attachments.muzzle,id);
 click('[data-pick="class"]');click('[data-option="Support"]');click('[data-pick="gadget1"]');click('[data-option="Defibrillator"]');
 click('[data-pick="gadget2"]');assert.ok($('[data-option="Defibrillator"]').disabled);click('#closePicker');
 input('#buildName','Test loadout A');click('[data-action="save"]');assert.equal(JSON.parse(localStorage.getItem('armory-loadouts-v2')).length,1);
 win.location.hash='#saved';await wait();assert.match($('#main').textContent,/Test loadout A/i);click('[data-saved^="duplicate:"]');assert.equal(JSON.parse(localStorage.getItem('armory-loadouts-v2')).length,2);
 click('[data-saved^="rename:"]');input('#renameInput','Test loadout B');$('#nameForm').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));assert.match($('#main').textContent,/Test loadout B/i);
 const second=[...win.document.querySelectorAll('[data-saved^="up:"]')].find(el=>!el.disabled);second.click();assert.notEqual(JSON.parse(localStorage.getItem('armory-loadouts-v2'))[0].name,'Test loadout B');
 win.location.hash='#compare';await wait();assert.match($('#main').textContent,/Primary weapons/i);assert.match($('#main').textContent,/M433/);
 win.location.hash='#builder';await wait();click('[data-action="share"]');await wait();assert.ok(copied.includes('/bf6-weapon-analyzer/armory/#share:'));const shared=decodeLoadout(copied.split('#share:')[1],data.weapons);assert.equal(shared.primary.weaponId,'m433');
 click('[data-action="image"]');assert.equal(downloads,1);
 click('[data-action="reset"]');assert.match($('#main').textContent,/No primary selected/i);click('[data-action="undo"]');assert.match($('#main').textContent,/M433/);
 click('[data-action="random"]');assert.equal(validateLoadout(JSON.parse(localStorage.getItem('armory-draft-v2')),data.weapons),null);
 win.location.hash=new URL(copied).hash;await wait();assert.match($('#main').textContent,/Shared loadout opened/);
 dom.window.close();
});
