// IMA depth-mesh 3D relief (Ori 2026-12-23 11:16): she herself becomes a
// rotatable 3D character, not a picture out of a pink circle. Free route:
// depth estimated from her image (luminance+center prior) displaces a WebGL
// plane mesh; drag yaw/pitch. GLB slot + hologram + WebXR feature-detect.
// Honest tier: animated 2.5D depth mesh today; rigged GLB and true
// holographic display PLANNED until asset/hardware exist.
export const GLB_SLOT={url:null,status:'PLANNED',note:'rigged GLB drops in here; needs HeyGen export + rights'};
export function depthAt(u,v,lum=0.5){const r=Math.min(1,Math.hypot(u-.5,v-.5)*2);const sphere=Math.sqrt(Math.max(0,1-r*r));return Math.max(0,Math.min(1,sphere*.86+lum*.14));} // spherical cap: a ball, never a coin
export function meshGrid(n=48){const p=[];for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const u=x/n,v=y/n;p.push(u,v,depthAt(u,v));}return p;}
export function detectTech(nav=globalThis.navigator||{},win=globalThis){
  return {webgl:!!win.WebGLRenderingContext,webxr:!!nav.xr,
    hologramDisplay:false,glb:!!GLB_SLOT.url,
    tier:GLB_SLOT.url?'rigged-3d':'depth-mesh-2.5d'};}
export function mountDepthMesh(canvas,imgSrc,{yaw=0,pitch=0,hologram=false,onReady}={}){
  const gl=canvas.getContext?.('webgl',{preserveDrawingBuffer:true,alpha:true,antialias:true}) /* preserve: Android clears buffer seconds later = she disappeared */; if(!gl) return {ok:false,reason:'no-webgl',fallback:'css-3d-layers'};
  const vs=`attribute vec3 p;attribute vec2 uv;varying vec2 v;varying vec3 nrm;uniform float yaw;uniform float pitch;
  void main(){v=uv;vec2 d=(p.xy-.5)*2.;float r2=dot(d,d);
  /* Spherical wrap (Ori 2026-12-29): image lives on a ball surface,
     not a flat coin. Disc points lift to z=sqrt(1-r^2), then the whole
     ball rotates in every direction; shading follows the normal. */
  vec3 q=vec3(d.x*.5,d.y*.5,sqrt(max(0.,1.-r2))*.5);
  vec3 n=normalize(vec3(d.x,d.y,sqrt(max(0.,1.-r2))));
  float cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
  q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);
  q=vec3(q.x,q.y*cx-q.z*sx,q.y*sx+q.z*cx);n=vec3(n.x,n.y*cx-n.z*sx,n.y*sx+n.z*cx);
  nrm=n;gl_Position=vec4(q.x*1.96,q.y*1.96,q.z*.5,1.);}`;
  const fs=`precision mediump float;varying vec2 v;varying vec3 nrm;uniform sampler2D t;uniform float holo;
  void main(){vec4 c=texture2D(t,v);float light=.58+.42*max(0.,dot(normalize(nrm),normalize(vec3(-.45,.65,.75))));float rim=pow(1.-abs(nrm.z),2.)*.28;c.rgb*=light;c.rgb+=rim*vec3(.55,.45,.85);if(nrm.z<0.)c.rgb*=.62; /* back approximated darker, honest */if(holo>0.5){float s=.92+.08*sin(v.y*420.);
  c=vec4(mix(c.rgb,vec3(.45,.85,1.),.45)*s,c.a*.82);}
  /* Ori 2026-12-29: rotating the plane shrinks it and exposed a sharp
     square inside her circle. Fade mesh edges into the same photo
     underneath so no square edge can ever show. */
  float d=distance(v,vec2(.5,.5));
  c.a*=1.-smoothstep(.47,.5,d);
  gl_FragColor=c;}`;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const n=48,pts=meshGrid(n),idx=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*(n+1)+x;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
  const buf=(data,ty)=>{const b=gl.createBuffer();gl.bindBuffer(ty,b);gl.bufferData(ty,data,gl.STATIC_DRAW);return b;};
  buf(new Float32Array(pts),gl.ARRAY_BUFFER);
  const pa=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(pa);gl.vertexAttribPointer(pa,3,gl.FLOAT,false,0,0);
  const uvs=[];for(let i=0;i<pts.length;i+=3)uvs.push(pts[i],1-pts[i+1]);
  buf(new Float32Array(uvs),gl.ARRAY_BUFFER);
  const ua=gl.getAttribLocation(pr,'uv');gl.enableVertexAttribArray(ua);gl.vertexAttribPointer(ua,2,gl.FLOAT,false,0,0);
  buf(new Uint16Array(idx),gl.ELEMENT_ARRAY_BUFFER);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const img=new Image();let ready=false;img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);ready=true;draw();onReady?.(true);};img.onerror=()=>onReady?.(false);img.src=imgSrc;
  const U=n=>gl.getUniformLocation(pr,n);let Y=yaw,P=pitch,H=hologram?1:0;
  function draw(){if(!ready)return;gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U('yaw'),Y);gl.uniform1f(U('pitch'),P);gl.uniform1f(U('holo'),H);
    gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);}
  let raf=0,alive=true;const loop=()=>{if(!alive)return;draw();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
  canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault();onReady?.(false)});
  canvas.addEventListener?.('webglcontextrestored',()=>{draw();onReady?.(true)});
  return {ok:true,tier:'depth-mesh-2.5d',draw,setYawPitch(y,p){Y=Math.max(-.85,Math.min(.85,y));P=Math.max(-.65,Math.min(.65,p));draw();},
    setHologram(h){H=h?1:0;draw();},destroy(){alive=false;cancelAnimationFrame(raf);ready=false;}/* never loseContext: canvas is reused on remount, lost context = blank character */};
}
