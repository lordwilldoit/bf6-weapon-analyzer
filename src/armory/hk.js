import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
let cache;
async function load(){
 const url=file=>new URL(file,import.meta.url).href;
 const res=await fetch(url('hk.glb.gz'));
 if(!res.ok)throw Error();
 let bytes=await res.arrayBuffer();
 if(new Uint8Array(bytes)[0]===31)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const loader=new T.TextureLoader();
 await Promise.all(['Gun','Scope'].map(async name=>{
 const mesh=scene.getObjectByName(name);
 const [map,normalMap,orm]=await Promise.all(['baseColor','normal','occlusionRoughnessMetallic'].map(t=>loader.loadAsync(url(name+'_'+t+'.webp'))));
 for(const tex of [map,normalMap,orm])tex.flipY=false;
 map.colorSpace=T.SRGBColorSpace;
 mesh.material=new T.MeshStandardMaterial({map,normalMap,roughnessMap:orm,aoMap:orm,metalnessMap:orm,metalness:1,roughness:1});
 }));
 scene.position.sub(new T.Box3().setFromObject(scene).getCenter(new T.Vector3()));
 return scene;
}
export async function show(host){
 const msg=host.querySelector('p'),img=host.querySelector('img');
 const canvas=document.createElement('canvas');
 let renderer,controls,observer,env;
 const stop=()=>{observer?.disconnect();controls?.dispose();env?.dispose();renderer?.dispose();canvas.remove()};
 try{
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))throw Error();
 const model=(await (cache??=load().catch(e=>{cache=null;throw e}))).clone();
 if(!host.isConnected)return;
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,100);
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
 env=pm.fromScene(room);scene.environment=env.texture;pm.dispose();room.dispose();
 scene.add(model);const rim=new T.DirectionalLight(0xffac64,3);rim.position.set(0,4,-3);scene.add(rim);
 controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.minDistance=3;controls.maxDistance=42;
 const draw=()=>renderer.render(scene,camera);
 function reset(){const w=host.clientWidth,h=Math.max(230,Math.min(440,w*.54));camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);camera.position.set(.17,.16,1).multiplyScalar(Math.max(9,18/camera.aspect));controls.update();draw()}
 reset();controls.addEventListener('change',draw);
 observer=new ResizeObserver(reset);observer.observe(host);
 const watch=new MutationObserver(()=>{if(!host.isConnected){watch.disconnect();stop()}});watch.observe(document.body,{childList:true,subtree:true});
 img.hidden=true;img.before(canvas);msg.remove();
 const bar=host.querySelector('.actions');bar.hidden=false;bar.style.display='flex';
 const scope=model.getObjectByName('Scope');
 bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cmd==='scope'){scope.visible=!scope.visible;b.textContent=scope.visible?'Hide optic':'Show optic'}else if(b.dataset.cmd==='reset')reset();else camera.position.multiplyScalar(b.dataset.cmd==='in'?.8:1.25);controls.update();draw()};
 }catch{stop();img.hidden=false;msg.textContent='Showing the Blender render. Interactive inspection requires WebGL 2 and a compatible browser.'}
}
