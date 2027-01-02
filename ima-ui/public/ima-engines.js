/* IMA engine adapters + true device detection (Ori 2026-12-30).
   Honest: native C++ engines are NOT embedded in browser; web-feasible
   equivalents run, others are capability-detected adapter stubs. */
(function(){
const ua=navigator.userAgent||'';
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const w=innerWidth,h=innerHeight;
const kind=/Quest|Oculus|VR/i.test(ua)?'vr':/SmartTV|Tizen|webOS|BRAVIA/i.test(ua)?'tv':
 /PlayStation|Xbox|Nintendo/i.test(ua)?'console':(touch&&Math.min(w,h)>=600)?'tablet':
 touch?'phone':'desktop';
let gpu='unknown';try{const c=document.createElement('canvas');const gl=c.getContext('webgl2')||c.getContext('webgl');
 if(gl){const e=gl.getExtension('WEBGL_debug_renderer_info');gpu=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'webgl'}}catch { /* best-effort */ }
const device={kind,touch,width:w,height:h,dpr:devicePixelRatio||1,
 orientation:w>=h?'landscape':'portrait',gpu,webgl2:!!window.WebGL2RenderingContext,
 webgpu:!!navigator.gpu,webxr:!!navigator.xr,gamepad:!!navigator.getGamepads,
 memory:navigator.deviceMemory||null,cores:navigator.hardwareConcurrency||null,
 network:(navigator.connection||{}).effectiveType||null,
 saveData:!!(navigator.connection||{}).saveData,
 lang:navigator.language||'he',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone};
const tier=(device.saveData||device.memory&&device.memory<=2||device.network==='2g')?'low':
 (kind==='desktop'||kind==='console'||kind==='vr'||device.memory>=8)?'high':'auto';
device.tier=tier;
const ENGINES=[
 ['Wicked Engine','lighting/shadows','equivalent: Three.js WebGL2 ACES+PCF shadows','running'],
 ['Jolt Physics','physics','equivalent: simple collision; WASM Jolt candidate','adapter'],
 ['Effekseer','VFX particles','equivalent: Three.js Points bursts','running'],
 ['Terrain3D','terrain','equivalent: Three.js hill/terrain meshes','running'],
 ['Voxel Tools','voxels','adapter stub: build mode candidate','adapter'],
 ['Material Maker','materials','equivalent: procedural canvas materials','running'],
 ['Recast Navigation','navmesh','equivalent: yellow-brick routed path around buildings','running'],
 ['ozz-animation','animation','adapter stub: until rigged model','adapter'],
 ['meshoptimizer','mesh compression','adapter stub: for future GLB','adapter'],
 ['FastNoise Lite','noise','equivalent: JS value-noise for nature/water','running']];
device.capabilities={screen:w>40&&h>40,tinyScreen:Math.min(w,h)<300,voice:!!(window.SpeechRecognition||window.webkitSpeechRecognition),speech:!!window.speechSynthesis,camera:!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),haptics:!!navigator.vibrate,spatial:device.webxr};
device.formFactor=device.capabilities.tinyScreen?'watch/ring/glasses-class':kind;
window.IMA_DEVICE=device;window.IMA_ENGINES=ENGINES.map(e=>({name:e[0],role:e[1],web:e[2],status:e[3],device:kind,tier}));
document.documentElement.dataset.imaDevice=kind;document.documentElement.dataset.imaTier=tier;
document.documentElement.style.setProperty('--ima-ui-scale',kind==='tv'?'1.35':kind==='phone'?'1':'1.12');
addEventListener('resize',()=>{device.width=innerWidth;device.height=innerHeight;
 device.orientation=innerWidth>=innerHeight?'landscape':'portrait'});
if(navigator.getBattery)navigator.getBattery().then(b=>{device.battery={level:b.level,charging:b.charging}}).catch(()=>{});
})();
