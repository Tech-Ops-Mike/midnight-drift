'use strict';
/* Fits the game to the graphics chip it finds: a first guess from its name, and scenery that thins out with distance. */
// Smoke, sparks and flames are drawn after the motion blur, on layer 1. That picture has no depth of its own, so they check the first one themselves,
// fading where they touch things instead of ending in a hard line.
const OVER={uOz:{value:null},uOk:{value:new THREE.Vector4()}},OVER_P='uniform sampler2D uOz;uniform vec4 uOk;float overF(float s){if(uOk.x<=0.)return 1.;vec2 nf=vec2(.3,2600.);float d=texture2D(uOz,gl_FragCoord.xy*uOk.yz).r;float a=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)),b=nf.x*nf.y/(nf.y-gl_FragCoord.z*(nf.y-nf.x));return clamp((a-b)/s+.02,0.,1.);}\n';
const overMat=(m,s)=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,OVER);q.fragmentShader=OVER_P+q.fragmentShader.replace('#include <tonemapping_fragment>',`gl_FragColor.a*=overF(${s});\n#include <tonemapping_fragment>`)};m.customProgramCacheKey=()=>'over'+s;return m};
const QL={lv:3};// the level now in use
// 3 gaming cards, 2 good laptops and new phones, 1 everyday laptops, 0 old or software-only
function gpuName(gl){try{const x=gl.getExtension('WEBGL_debug_renderer_info');return String((x&&gl.getParameter(x.UNMASKED_RENDERER_WEBGL))||gl.getParameter(gl.RENDERER)||'')}catch(e){return''}}
function gpuLevel(name,coarse){const n=name.toLowerCase(),num=r=>{const m=n.match(r);return m?+m[1]:0};let k;
  if(/swiftshader|llvmpipe|softpipe|software|basic render/.test(n))return 0;
  if(/adreno/.test(n)){k=num(/adreno[^0-9]*(\d{3})/);return k>=730?2:k>=618?1:k?0:1}
  if(/mali|immortalis/.test(n)){if(/immortalis/.test(n))return 2;k=num(/mali-g(\d+)/);return k>=700||(k>=77&&k<100)?2:k>=57?1:0}
  if(/powervr|sgx|videocore|vivante|tegra/.test(n))return 0;
  if(/xclipse/.test(n))return 2;
  if(/apple/.test(n))return coarse?2:/apple m\d/.test(n)?3:2;
  if(/nvidia|geforce|quadro|nouveau/.test(n)){if(/rtx/.test(n))return 3;k=num(/gtx\s*(\d{3,4})/);if(k)return k>=1060||(k>=970&&k<1000)?3:k>=950||(k>=770&&k<800)?2:1;if(/\bmx\s?\d/.test(n))return 1;k=num(/\bgt\s*(\d{3,4})/);if(k)return k>=1030?1:0;return/quadro|\bt\d{3,4}\b/.test(n)?2:1}
  if(/arc/.test(n)&&/intel/.test(n))return/\b[ab]\d{3}\b/.test(n)?3:2;
  if(/intel|iris/.test(n)){if(/iris.*xe|xe graphics/.test(n))return 1;if(/iris/.test(n))return 1;k=num(/hd graphics\s*(\d{3,4})/);return k>=700&&k<1000?1:0}
  if(/amd|radeon|ati /.test(n)){k=num(/rx\s*(\d{3,4})/);if(k)return k>=5500||(k>=570&&k<600)?3:2;if(/vega\s*(56|64)|radeon vii/.test(n))return 3;if(/\b(6[68]0|7[468]0|8[4-9]0)m\b/.test(n))return 2;if(/vega|radeon(\(tm\))? graphics/.test(n))return 1;k=num(/r9\s*(\d{3})/);return k?2:0}
  return coarse?1:2}

// Many laptops hold two chips and the browser picks the weak one; say which is in use and how to change it.
function gpuNote(name,lv){const m=name.match(/(NVIDIA GeForce [^(,]*|GeForce [^(,]*|AMD Radeon[^(,]*(\(TM\) Graphics)?|Radeon[^(,]*|Intel\(R\)[^,]*?Graphics( \d+)?|Apple M\d[^,]*|Apple GPU|Adreno[^,]*|Mali[^,]*)/),n=m?m[1].replace(/\((R|TM)\)/g,'').replace(/\s*Direct3D.*$/,'').trim():'',weak=/intel/i.test(name)&&!/arc.*[ab]\d{3}/i.test(name)||/radeon\(tm\) graphics|vega \d+ graphics/i.test(name),soft=gpuLevel(name)===0&&/swiftshader|llvmpipe|basic render/i.test(name);
  return(lv?`Auto picked ${lv}${n?' for your '+n:''}. `:n?`Running on your ${n}. `:'')+(soft?'Your browser is drawing without the graphics chip. Turn on hardware acceleration in its settings.':weak?'If this computer also has a graphics card, set your browser to High performance in Windows Settings, System, Display, Graphics.':'')}

// One big set of copies spread over the whole route is always "in view". Cut it into neighbourhoods so the ones behind you are skipped.
function splitCopies(scene){const add=[],del=[],M=new THREE.Matrix4(),c=new THREE.Color();
  for(const o of scene.children){if(!o.isInstancedMesh||!o.frustumCulled||o.count<10||o.userData.k==='scatter'||o.userData.k==='grass'||o.instanceMatrix.usage===THREE.DynamicDrawUsage||o.geometry.isInstancedBufferGeometry)continue;const g=o.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;if(!o.boundingSphere)o.computeBoundingSphere();if(o.boundingSphere.radius<170||t*o.count<7000)continue;
    const by=new Map(),e=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const k=Math.floor(e[i*16+12]/170)+'|'+Math.floor(e[i*16+14]/170);let a=by.get(k);if(!a)by.set(k,a=[]);a.push(i)}if(by.size<2)continue;
    for(const a of by.values()){const m=new THREE.InstancedMesh(g,o.material,a.length);a.forEach((i,j)=>{o.getMatrixAt(i,M);m.setMatrixAt(j,M);if(o.instanceColor){o.getColorAt(i,c);m.setColorAt(j,c)}});m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;Object.assign(m.userData,o.userData);if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial;add.push(m)}del.push(o)}
  for(const o of del){scene.remove(o);o.dispose()}for(const o of add)scene.add(o);return new Map(del.map(o=>[o,1]))}

// Copies too small to make out are skipped, and distant trees switch to their light shape.
const FAR_K=[70,110,170,240],FAR_T=[-1e3,20,70,130];
class Thinner{
  constructor(scene){this.L=[];for(const o of scene.children){if(!o.isInstancedMesh||!o.frustumCulled||o.userData.k==='scatter'||o.userData.k==='grass'||!o.boundingSphere)continue;const g=o.geometry,e=o.instanceMatrix.array;if(!g.boundingSphere)g.computeBoundingSphere();let s=0;for(let i=0;i<o.count;i++)s=Math.max(s,Math.hypot(e[i*16+4],e[i*16+5],e[i*16+6]),Math.hypot(e[i*16],e[i*16+1],e[i*16+2]));this.L.push({o,c:o.boundingSphere.center,R:o.boundingSphere.radius,r:g.boundingSphere.radius*s,hi:g,lo:o.userData.lo||null});if(o.userData.lo)o.userData.hi=g}}
  run(p,lv,k=1){const K=FAR_K[lv]*k,T=FAR_T[lv]*k;for(const q of this.L){const d=Math.hypot(q.c.x-p.x,q.c.y-p.y,q.c.z-p.z)-q.R;q.o.visible=d<q.r*K;if(q.lo){const g=d>T?q.lo:q.hi;if(q.o.geometry!==g)q.o.geometry=g}}}
}

// Build every shader side by side before the first picture needs them. They differ by what they draw into, so say which.
async function warm(r,scene,cam,to){r.setRenderTarget(to);let p;try{p=r.compileAsync(scene,cam)}finally{r.setRenderTarget(null)}await Promise.race([p.catch(()=>{}),new Promise(y=>setTimeout(y,8000))])}
