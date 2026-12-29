'use strict';
/* Concrete you can read as concrete, broken tarmac, light from every big sign, a computed night sky, city haze and rain on the lens. */
// ---------------------------------------------------------------- area lights: the biggest signs near the camera, as glowing rectangles
const NS=8,AREA={uNa:{value:0},uSp:{value:Array.from({length:NS},()=>new THREE.Vector4(0,-99,0,1))},uSn:{value:Array.from({length:NS},()=>new THREE.Vector4(0,0,1,1))},uSk:{value:Array.from({length:NS},()=>new THREE.Vector3())}};
const AREA_F=`uniform int uNa;uniform vec4 uSp[${NS}],uSn[${NS}];uniform vec3 uSk[${NS}];
vec3 areaD(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${NS};i++){if(i>=uNa)break;vec3 L=uSp[i].xyz-p;float d2=dot(L,L),d=sqrt(d2),A=uSp[i].w*uSn[i].w;float f=max(-dot(L,uSn[i].xyz)/d,0.);if(f>0.)s+=uSk[i]*A*f*max(dot(n,L)/d*.8+.2,0.)/(d2+A*2.+1.);}return s;}
vec3 areaS(vec3 p,vec3 r,float ro){vec3 s=vec3(0.);for(int i=0;i<${NS};i++){if(i>=uNa)break;vec3 N=uSn[i].xyz,L=uSp[i].xyz-p;float c=dot(r,N);if(c>-.02)continue;float t=dot(L,N)/c;if(t<=0.)continue;vec3 h=r*t-L;vec2 q=vec2(abs(dot(h,vec3(N.z,0.,-N.x))),abs(h.y)),e=vec2(uSp[i].w,uSn[i].w);float b=.05+t*ro*.9;vec2 m=1.-smoothstep(e-b,e+b,q);s+=uSk[i]*m.x*m.y*min(1.,e.x*e.y/((e.x+b)*(e.y+b))*1.6);}return s;}`;
class AreaLights{
  constructor(){this.l=[];this.t=[]}
  // average colour of a piece of the sign picture, kept saturated
  static pick(map){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(map.image,0,0,64,64);const D=g.getImageData(0,0,64,64).data,lin=v=>Math.pow(v/255,2.2);return uv=>{const a=Math.max(0,Math.floor(uv[0]*64)),b=Math.min(64,Math.max(a+1,Math.ceil(uv[2]*64))),e=Math.max(0,Math.floor((1-uv[3])*64)),f=Math.min(64,Math.max(e+1,Math.ceil((1-uv[1])*64)));let r=0,q=0,s=0,n=0;for(let y=e;y<f;y++)for(let x=a;x<b;x++){const k=(y*64+x)*4;r+=lin(D[k]);q+=lin(D[k+1]);s+=lin(D[k+2]);n++}r/=n;q/=n;s/=n;const m=(r+q+s)/3;return[r,q,s].map(v=>Math.max(0,m+(v-m)*1.35))}}
  add(x,y,z,nx,nz,w,h,c,I){this.l.push({x,y,z,nx,nz,w:w/2,h:h/2,c,I,s:Math.sqrt(w*h)})}
  // nearest eight in front of the lens; each fades by rank, so nothing pops
  update(p,fx,fz,lv){const n=AREA.uNa.value=lv>=3?8:lv>=2?5:0;if(!n)return;const T=this.t;T.length=0;const x=p.x+fx*14,z=p.z+fz*14;for(const l of this.l){const dx=l.x-x,dz=l.z-z;if(dx>75||dx<-75||dz>75||dz<-75)continue;const f=(p.x-l.x)*l.nx+(p.z-l.z)*l.nz;T.push([Math.sqrt(dx*dx+dz*dz)-l.s*3.2+(f<0?26:0),l])}T.sort((a,b)=>a[0]-b[0]);const last=T.length>n?T[n][0]:60;
    for(let i=0;i<NS;i++){const q=T[i];if(!q){AREA.uSk.value[i].set(0,0,0);AREA.uSp.value[i].set(0,-99,0,1);continue}const l=q[1],k=l.I*clamp((last-q[0])/14,0,1);AREA.uSp.value[i].set(l.x,l.y,l.z,l.w);AREA.uSn.value[i].set(l.nx,0,l.nz,l.h);AREA.uSk.value[i].set(l.c[0]*k,l.c[1]*k,l.c[2]*k)}}
  static off(){AREA.uNa.value=0}}
// ---------------------------------------------------------------- cast concrete: formwork panels 2.4 x 1.2 m, tie holes, rain stains, hairline cracks
// sets q (where the photograph is read, in metres along the wall) and changes gPn (tint) and gPe (slope)
const CRACK_F=`float cn(vec2 q){vec2 i=floor(q),e=fract(q);e=e*e*e*(e*(e*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),e.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),e.x),e.y);}
// thin wandering lines: where a warped soft noise crosses its middle value
float crack(vec2 p,float s,float wd){vec2 w=vec2(cn(p*1.7+3.),cn(p*1.7+11.))*.55+vec2(cn(p*6.+5.),cn(p*6.+17.))*.13;float n=cn(p*s+w)-.5,g=max(fwidth(n),1e-4),px=length(fwidth(p));float d=abs(n)/g;return (1.-smoothstep(.35,1.25,d*px/max(wd,px*.9)))*min(1.,wd/px*1.6);}`;
const PANEL_F=CRACK_F+`float gPn=1.;vec2 gPe=vec2(0.);
void panels(vec2 m,float far,sampler2D G,float wall){vec2 ps=vec2(2.4,1.2),c=m/ps,id=floor(c),f=(c-id)*ps,d=min(f,ps-f);float px=max(fwidth(m.x),fwidth(m.y));float w=max(.011,px*.75),k=min(1.,.011/w*1.25);
 vec2 g=1.-smoothstep(w*.5,w*1.6,d);float gr=max(g.x,g.y);vec2 sd=vec2(f.x<1.2?1.:-1.,f.y<.6?1.:-1.);gPe+=sd*g*.9*k;gPn*=1.-gr*.62*k;
 gPn*=.90+.20*h21(id+3.7);
 vec2 hq=vec2(abs(f.x-1.2)-.72,abs(f.y-.6)-.30);float hr=length(hq),hw=max(.004,px);float ho=1.-smoothstep(.020,.020+hw,hr);gPe+=hq/max(hr,.003)*(1.-smoothstep(.0,.012+hw,abs(hr-.024)))*.7*k;gPn*=1.-ho*.55*min(1.,.03/px);
 if(wall>.5){float st=texture2D(G,vec2(m.x*.31,m.y*.022)).r,s2=texture2D(G,vec2(m.x*.09,m.y*.013)+.37).r;gPn*=1.-.34*smoothstep(.50,.80,st)*smoothstep(1.2,.0,ps.y-f.y+.35*s2)-.16*smoothstep(.5,.75,s2);}
 if(far>.02){float z=cn(m*.23+5.);if(z>.52)gPn*=1.-crack(m,.42,.007)*.62*smoothstep(.52,.62,z)*far;}}`;
// ---------------------------------------------------------------- tarmac: cracks, sealed cracks, square repairs, a joint between lanes
const TARMAC_F=CRACK_F+`float gCk=0.,gSl=0.,gPt=0.;
void tarmac(inout vec3 a,vec2 p,vec2 ru,float W,sampler2D G,float ds){float near=1.-smoothstep(12.,38.,ds);
 vec2 r=vec2(ru.x*W,ru.y*12.),c=vec2(3.1,7.),id=floor(r/c),f=r-id*c;float h=h21(id+9.1);
 if(h>.86){vec2 lo=vec2(.3+.5*h21(id+2.),.8),hi=c-vec2(.3+.6*h21(id+5.),.6+2.5*h21(id+7.)),e=min(f-lo,hi-f);float d=min(e.x,e.y),w=max(.03,fwidth(r.x)*1.2);gPt=smoothstep(-w,w,d);a=mix(a,a*.68,gPt);gSl=(1.-smoothstep(.02,.02+w,abs(d)))*.8;}
 if(near>.01){float z=cn(p*.11+2.),z2=cn(p*.07+31.);if(z>.50)gCk=max(crack(p,.55,.012),crack(p+40.,1.3,.007)*smoothstep(.62,.75,z))*smoothstep(.50,.60,z)*(1.-gPt)*near;if(z2>.54)gSl=max(gSl,crack(p+90.,.16,.045)*smoothstep(.54,.62,z2)*(1.-gPt)*near);}
 a*=1.-gCk*.66;a=mix(a,vec3(.014),gSl*.62);}`;
// ---------------------------------------------------------------- night sky, computed: gradient, stars, cloud lit from below by the city
const SKIES={
  shibuya:{z:'#050a24',m:'#1d1440',h:'#6a2f63',g:'#ff5aa0',g2:'#2fb4d8',st:.45,cl:.85,cg:1,mw:0,I:.62},
  tatsu:{z:'#060c2a',m:'#1b1a48',h:'#4a3566',g:'#ff8a5a',g2:'#3aa0d8',st:.6,cl:.6,cg:.8,mw:0,I:.8},
  kuro:{z:'#040a20',m:'#101c46',h:'#26365e',g:'#ffae6a',g2:'#6f9be8',st:1.25,cl:.42,cg:.14,mw:1,I:.85,moon:[-.45,.42,-.5]}};
function nightSky(id,th){const S=SKIES[id],v=h=>C(h),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,defines:S.moon?{MOON:1}:{},uniforms:{z:{value:v(S.z)},mi:{value:v(S.m)},ho:{value:v(S.h)},g:{value:v(S.g)},g2:{value:v(S.g2)},f:{value:v(th.fog)},fc:{value:C('#56657c')},fk:{value:0},p:{value:new THREE.Vector4(S.st,S.cl,S.cg,S.mw)},I:{value:S.I},t:{value:0},mo:{value:new THREE.Vector3(...(S.moon||[0,1,0])).normalize()}},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`uniform vec3 z,mi,ho,g,g2,f,fc,mo;uniform float fk,I,t;uniform vec4 p;varying vec3 d;
  float h2(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.y*1.7);}float h3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
  float vn(vec2 q){vec2 i=floor(q),e=fract(q);e=e*e*(3.-2.*e);return mix(mix(h2(i),h2(i+vec2(1,0)),e.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),e.x),e.y);}
  float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;a*=.5;}return s;}
  float stars(vec3 n,float s,float th){vec3 q=n*s,i=floor(q);float r=h3(i);if(r<th)return 0.;vec3 c=i+.25+.5*vec3(h3(i+7.),h3(i+13.),h3(i+29.));float e=length(q-c),w=max(fwidth(q.x)+fwidth(q.y)+fwidth(q.z),.02)*.42;float b=pow(fract(r*917.3),5.)*3.+.25;return b*smoothstep(w+.06,.0,e)*min(1.,.10/w);}
  void main(){vec3 n=normalize(d);float e=max(n.y,0.),az=atan(n.z,n.x);vec3 c=mix(ho*.55,mi,smoothstep(0.,.26,e));c=mix(c,z,smoothstep(.16,.78,e));
   vec3 cg=mix(g,g2,smoothstep(-.35,.75,sin(az*2.+1.2)+.35*sin(az*5.+.4)));float gl=exp(-e*8.5);
   vec2 q=n.xz/(n.y+.16);float cd=n.y>0.?smoothstep(.47,.80,fb(q*1.15+t*.004)+.10*vn(q*7.)):0.;cd*=p.y*smoothstep(.02,.14,e);
   float cv=1.-cd;if(p.w>0.){float b=dot(n,normalize(vec3(.55,.35,.75))),mw=exp(-b*b*16.);c+=vec3(.055,.06,.10)*mw*(.35+1.1*fb(q*2.6))*smoothstep(.05,.4,e)*p.w;}
   float s=stars(n,95.,.955)+stars(n,190.,.965)*.55;c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.70),h3(floor(n*95.)+5.))*s*p.x*smoothstep(.06,.42,e)*cv*cv;
   c+=cg*gl*.30*p.z+ho*exp(-e*3.2)*.22;
   vec3 lit=mix(mi*1.25+z,cg*.34+ho*.45,p.z*exp(-e*1.9))*(.55+.75*fb(q*2.3+4.));c=mix(c,lit,cd*.80);
   #ifdef MOON
   float md=dot(n,mo),r=acos(clamp(md,-1.,1.));vec3 mu=normalize(cross(mo,vec3(0.,1.,0.)));vec2 mq=vec2(dot(n,mu),n.y-mo.y)/.026;float disc=1.-smoothstep(.0245,.0262,r);c=mix(c,vec3(1.5,1.55,1.6)*(.62+.5*vn(mq*2.3+7.)*vn(mq*5.)+.2),disc*(1.-cd*.6));c+=vec3(.45,.55,.85)*(exp(-r*26.)*.45+exp(-r*5.)*.085)*(1.+cd);
   #endif
   c*=I;c=mix(f,c,smoothstep(-.02,.07,n.y));c=mix(c,mix(f,fc,fk*.8),fk*(.45+.53*exp(-e*3.5)));gl_FragColor=vec4(max(c+(h2(gl_FragCoord.xy)-.5)*.0016,0.),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});const o=new THREE.Mesh(new THREE.SphereGeometry(100,48,24),m);o.renderOrder=50;o.frustumCulled=false;return o}
// ---------------------------------------------------------------- haze that carries the colour of the city: pink one way, blue the other. Only purple fog does this
(()=>{const S=THREE.ShaderChunk;S.fog_pars_vertex=S.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;');S.fog_vertex=S.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth=-mvPosition.z;vFogW=mvPosition.xyz*mat3(viewMatrix);');
  S.fog_pars_fragment=S.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;');
  S.fog_fragment=`#ifdef USE_FOG
  #ifdef FOG_EXP2
  float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  #else
  float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
  #endif
  vec3 fogC=fogColor;if(fogColor.r>fogColor.g*1.3&&fogColor.b>fogColor.r){float fa=atan(vFogW.z,vFogW.x);float fu=vFogW.y/max(length(vFogW),.01);fogC*=mix(vec3(1.75,.72,1.02),vec3(.52,1.15,1.35),smoothstep(-.35,.75,sin(fa*2.+1.2)+.35*sin(fa*5.+.4)))*(1.-.55*smoothstep(.03,.45,fu));}
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC,fogFactor);
  #endif`})();
// ---------------------------------------------------------------- rain on the lens: beads that sit, drops that run and leave a trail
const LENS_F=`float lh(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.y*1.7);}
vec3 lensRain(vec2 u,float as,float t,float k){vec2 o=vec2(0.);float m=0.;
 for(int j=0;j<2;j++){float s=j==0?9.:17.;vec2 g=vec2(u.x*as,u.y)*s,i=floor(g),f=fract(g)-.5;float r=lh(i+float(j)*31.),life=fract(t*(.05+.06*r)+r*7.);if(r>.72){vec2 c=(vec2(lh(i+3.),lh(i+8.))-.5)*.55,d=f-c;d.x*=1.15;float R=(.045+.10*lh(i+5.))*smoothstep(0.,.05,life)*smoothstep(1.,.75,life),l=length(d);float a=smoothstep(R,R*.35,l);o+=-d/max(R,.01)*a*.016/(1.+float(j)*.6);m=max(m,a*.7);}}
 {vec2 g=vec2(u.x*as*6.5,u.y*1.15);float c=floor(g.x),r=lh(vec2(c,4.));if(r>.45){float v=t*(.16+.22*r)+r*9.,y=fract(g.y+v+.05*sin(t*1.7+r*30.)),n=floor(g.y+v);float x=fract(g.x)-.5-(lh(vec2(c,n))-.5)*.5-.05*sin(u.y*22.+r*17.);float a=smoothstep(.10,.045,length(vec2(x,(y-.10)*5.6*.9))),tr=smoothstep(.045,.015,abs(x))*smoothstep(.10,.16,y)*smoothstep(.95,.25,y)*(.45+.55*step(.35,lh(vec2(c,floor(u.y*70.)))));o+=vec2(-x*.15,-(y-.10)*.22)*a+vec2(-x*.13,0.)*tr*.5;m=max(m,max(a,tr*.45));}}
 return vec3(o,m)*k;}`;

// building fronts: slab lines at every floor, a joint each bay, and rain marks under the sills
const FACE_F=`void faceSeams(inout vec3 col,inout vec3 n,vec3 N,vec2 m,vec2 cs,float st){vec2 f=fract(m/cs)*cs,d=min(f,cs-f);float px=max(fwidth(m.x),fwidth(m.y)),w=max(.022,px*.8),k=min(1.,.03/w);vec2 g=1.-smoothstep(w*.5,w*1.5,d);vec2 sd=vec2(f.x<cs.x*.5?1.:-1.,f.y<cs.y*.5?1.:-1.);n=normalize(n+(vec3(N.z,0.,-N.x)*sd.x*g.x+vec3(0.,sd.y*g.y,0.))*.8*k);col*=1.-max(g.x*.8,g.y)*.5*k;float s=texture2D(uG,vec2(m.x*.43,m.y*.03)).r;col*=1.-.30*smoothstep(.5,.8,s);}`;
