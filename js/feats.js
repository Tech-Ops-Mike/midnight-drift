'use strict';
/* What makes each route its own game: moving hazards, ramps, hooks and gates, plus the three challenges per route. No drawing in here. */
const CH={
  tatsu:[['loop3','Make 3 loops in one slide'],['cones','Send 25 cones or boxes flying in one race'],['clean','Finish without a crash'],['hoop','Fly through 3 hoops in one race']],
  shibuya:[['cams','Set off all 4 speed cameras in one race'],['tram','Pass within a metre of the tram at speed'],['splash','Slide through 4 puddles in one race'],['zone','Hold the slide through 10 drift zones in one race']],
  bayshore:[['truck','Drive up a moving truck and jump off the top'],['air','Fly 80 metres in one jump'],['top','Reach 280 km/h'],['zone','Hold the slide through 10 drift zones in one race']],
  kuro:[['hook','Hook 5 gutters in one race'],['rock','Slip past 2 falling boulders in one race'],['clean','Finish without a crash'],['zone','Hold the slide through 16 drift zones in one race']],
  gion:[['gates','Light all 8 lantern gates in one race'],['chain','Build a x5 chain'],['petal','Slide through 5 petal drifts in one race'],['zone','Hold the slide through 10 drift zones in one race']],
  hama:[['ball','Boot 14 beach balls in one race'],['zone','Hold the slide through 20 drift zones in one race'],['hoop','Fly through 6 hoops in one race'],['chain','Build a x5 chain']],
  cape:[['near','Squeeze past 4 cars at speed in one race'],['zone','Hold the slide through 20 drift zones in one race'],['hoop','Fly through 5 hoops in one race'],['chain','Build a x5 chain']],
};
const CHN=Object.values(CH).reduce((a,b)=>a+b.length,0);
const gapTo=(R,a,b)=>{let g=(a-b)%R.len;if(g<-R.len/2)g+=R.len;if(g>R.len/2)g-=R.len;return g};
// where everything goes. Runs once per route, right after the road is built
function placeFeats(T,R){const F=[],H=R.half,id=T.id,L=R.len,mv=(o)=>{R.obs.push(o);return o},K=s=>R.K[((Math.floor(s/R.ds)%R.N)+R.N)%R.N];
  // off limits: tunnels and the car park's spirals. Its roof is open when it is long enough
  const PK=(s,a=0,b=0)=>!!R.pk&&s>R.pk.fa*R.ds-a&&s<R.pk.fb*R.ds+b,deck=s=>[-62,0,130].every(q=>R.sec[Math.floor((s+q)/R.ds+R.N)%R.N]===2);
  const inT=(s,a,b)=>(!!R.tun&&s>R.tun[0]*R.ds-a&&s<R.tun[1]*R.ds+b)||(PK(s,a,b)&&!deck(s));
  const drop=(s0,s1,d0,d1)=>{for(let i=R.obs.length-1;i>=0;i--){const o=R.obs[i];if(!o.mover&&o.s>s0&&o.s<s1&&o.d+o.w>d0&&o.d-o.w<d1)R.obs.splice(i,1)}};
  // stretches where the bend stays below k for at least `need` metres
  const straights=(k,need)=>{const O=[];let a=-1;for(let i=0;i<R.N*1.2;i++){const ok=Math.abs(R.K[i%R.N])<k;if(ok&&a<0)a=i;if((!ok||i===Math.floor(R.N*1.2))&&a>=0){if((i-a)*R.ds>=need&&a<R.N)O.push([a*R.ds,i*R.ds]);a=-1}}return O};
  if(id==='shibuya'){const st=straights(.002,150).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
    const a=60,b=Math.min(430,st[0]&&st[0][0]<60?st[0][1]-25:300),d=H-2.3;drop(a-15,b+15,d-3.2,H);mv({k:'tram',mover:1,s:b,s0:b,d,d0:d,w:1.25,l:7.6,m:2,fly:0,yaw:0,a,b,sp:0,wait:0,dir:-1});F.push({t:'rail',a:a-9,b:b+9,d});
    const cams=[.19,.42,.62,.86].map((f,n)=>{let s=L*f;for(let q=0;q<80&&(Math.abs(K(s))>.003||Math.abs(K(s-60))>.004||PK(s,60,20)||F.some(z=>z.t==='cam'&&Math.abs(gapTo(R,z.s,s))<90));q++)s=(s+9)%L;return F.push({t:'cam',n,s,side:n%2?1:-1}),s});
    let k=0;for(let q=0;q<26;q++){const s=(L*(q+.45)/26)%L;if(s<100||Math.abs(K(s))>.006||Math.abs(K(s+22))>.008||(k%2===0&&s<b+20&&s>a-20))continue;const dd=[-.45,.35,-.1,.5,-.5,.1][k%6]*H,dn=s<b+20?-Math.abs(dd):dd;F.push({t:'pud',s,d:dn,w:2.3+(k%3)*.5,l:6.5+(k%2)*2.5});k++}}
  if(id==='bayshore'){
    [[.13,-1],[.47,0],[.80,1]].forEach(([f,ln],i)=>{const o=mv({k:'truck',mover:1,s:L*f,s0:L*f,d:ln*1.75,d0:ln*1.75,w:1.35,l:6,m:2,fly:0,yaw:0,sp:16+i%3,ramp:1,h:2.7});F.push({t:'ramp',o,l:6,w:1.35,h:2.7})});
    F.push({t:'wind',a:70,b:600,n:0},{t:'wind',a:L*.70,b:L*.82,n:1})}
  if(id==='kuro'){let a=-1,n=0;for(let i=0;i<=R.N;i++){const k=R.K[i%R.N],on=Math.abs(k)>1/56&&i<R.N;if(on&&a<0)a=i;if(!on&&a>=0){const len=(i-a)*R.ds;if(len>26&&!PK(i*R.ds,0,40)&&!PK(a*R.ds,40)){const sd=k<0||R.K[(a+i>>1)%R.N]<0?1:-1;F.push({t:'gut',a:a*R.ds-6,b:i*R.ds+4,sd,n:n++});drop(a*R.ds-14,i*R.ds+10,sd>0?H-4:-H,sd>0?H:-H+4)}a=-1}}
    const st=straights(.007,70);let c=0;for(const[a0,b0]of st){const s=(a0+b0)/2+8;if(s%L<130||c>5||inT(s%L,40,30))continue;F.push({t:'rock',s:s%L,n:c++,o:mv({k:'boulder',mover:1,s:s%L,s0:s%L,d:0,d0:0,w:1.15,l:1.15,m:2,fly:0,off:1,yaw:0,sp:0}),from:c%2?-1:1,cool:0,on:0});drop(s%L-16,s%L+16,-H,H)}
    F.push({t:'fog',a:L*.22,b:L*.34},{t:'fog',a:L*.70,b:L*.84})}
  if(id==='gion'){const C=[];let a=-1;for(let i=0;i<=R.N;i++){const on=Math.abs(R.K[i%R.N])>1/90&&i<R.N;if(on&&a<0)a=i;if(!on&&a>=0){if(!PK((a+i)/2*R.ds,30,30))C.push([(a+i)/2*R.ds,(i-a)*R.ds]);a=-1}}C.sort((x,y)=>y[1]-x[1]);C.slice(0,8).map(c=>c[0]).sort((x,y)=>x-y).forEach((s,n)=>F.push({t:'gate',s,n,lit:0}));
    for(const[f,sd]of[[.22,1],[.52,-1],[.80,1]])mv({k:'float',mover:1,s:L*f,s0:L*f,d:sd*(H-2.6),d0:sd*(H-2.6),w:1.6,l:2.7,m:2,fly:0,yaw:0,sp:4.2});
    for(let q=0;q<11;q++){const s=L*(q+.7)/11%L;if(s<80)continue;F.push({t:'petal',s,d:[-.4,.4,0][q%3]*H,w:2.8,l:7})}}
  if(id==='hama')for(let q=0;q<9;q++){const s=L*(q+.3)/9%L;if(s<110)continue;F.push({t:'pud',s,d:-[.55,.30,.62][q%3]*H,w:2.6+(q%2)*.6,l:8})}
  // drift zones: every real corner on the coast pays you for holding the slide from one end to the other
  if(id!=='tatsu'){const kz=1/({shibuya:90,bayshore:240,kuro:70,gion:105}[id]||92);let a=-1,n=0;for(let i=0;i<=R.N;i++){const on=i<R.N&&Math.abs(R.K[i])>kz;if(on&&a<0)a=i;if(!on&&a>=0){if((i-a)*R.ds>30){let k=0;for(let j=a;j<i;j++)k+=R.K[j];F.push({t:'zone',a:Math.max(0,a*R.ds-8),b:i*R.ds,sd:k<0?1:-1,n:n++});if(id!=='kuro')drop(a*R.ds-6,i*R.ds,k<0?H-2:-H,k<0?H:-H+2)}a=-1}}}
  for(let i=F.length-1;i>=0;i--)if((F[i].t==='pud'||F[i].t==='petal')&&PK(F[i].s,20,10))F.splice(i,1);
  // slow traffic to thread
  const tx={shibuya:[[.34,-2.1],[.78,2.1]],hama:[[.30,2.1],[.72,-2.1]],cape:[[.40,-2.0],[.90,2.0]]}[id]||[];
  tx.forEach(([f,d],i)=>mv({k:'taxi',mover:1,n:i,s:L*f,s0:L*f,d,d0:d,w:.98,l:2.3,m:2,fly:0,yaw:0,sp:15+i%3*1.5}));
  // pad, ramp, hoops: speed pads line you up, ramps throw you, hoops hang where a good jump goes
  const RP={tatsu:[3,.013,1.5,4.6,1.9],shibuya:[4,.0035,1.8,5.2,2.1],bayshore:[7,.0045,2.1,5.8,2.3],kuro:[4,.012,1.5,4.6,1.9],gion:[4,.006,1.7,5,2.1],hama:[5,.009,1.8,5.2,2.2],cape:[4,.011,1.6,4.8,2.0]}[id];
  if(RP){const[n,km,h,l,w]=RP,mk=(s,a,b)=>{let m=0;for(let q=-a;q<=b;q+=6)m=Math.max(m,Math.abs(K(s+q)));return m},roof=s=>id!=='tatsu'||R.sec[Math.floor(s/R.ds)%R.N]===4||(R.sec[Math.floor(s/R.ds)%R.N]===2&&T.y2-T.y1>9),
      gion=s=>id==='gion'&&s>L*.30-120&&s<L*.30+175,far=(s,g)=>F.every(f=>(f.t!=='gate'&&f.t!=='rock'&&f.t!=='rp'&&f.t!=='wall')||Math.abs(gapTo(R,f.s,s))>(f.t==='rp'?170:g));
    let c=[];for(let s=150;s<L-150;s+=8)if(roof(s)&&roof(s+45)&&!inT(s,130,40)&&!gion(s)&&mk(s,36,id==='tatsu'?135:78)<km&&!F.some(f=>f.t==='gate'&&gapTo(R,f.s,s)>-25&&gapTo(R,f.s,s)<75))c.push(s);
    for(let i=0,k=0;i<n;i++){const want=lerp(150,L-150,(i+.5)/n);let b=null;for(const s of c)if(far(s,55)&&(b===null||Math.abs(s-want)<Math.abs(b-want)))b=s;if(b===null)break;const lane=id==='shibuya'&&b<520?-1:k%2?1:-1,d=lane*(R.H[Math.floor(b/R.ds)%R.N]-w-.7),y=h/(2*l);k++;
      drop(b-46,b+105,d-w-1.3,d+w+1.3);F.push({t:'ramp',s:b,l,w,h,d,sp:0},{t:'rp',s:b},{t:'hoop',s:b+l+15,d,y:3.05,r:2.35});const top=id==='tatsu'?40:id==='kuro'||id==='cape'?46:54,g=36,ty=(g-1)/top,vy=Math.min(8.6,y*top*1.05),yy=h+vy*ty-7.5*ty*ty;F.push({t:'hoop',s:b+l+g,d,y:Math.max(2.4,yy+.8),r:2.0});
      if(mk(b-62,10,50)<km*2.4&&b>210)F.push({t:'boost',s:b-60,d,l:4.2,w:1.6})}
    // a few more pads on the way out of bends
    for(let i=0,m=0;i<9&&m<4;i++){const s=L*(i+.35)/9;let b=null;for(let q=0;q<140;q+=7){const u=s+q;if(u>140&&u<L-60&&!inT(u,40,10)&&mk(u,0,50)<km&&mk(u,55,0)>km*1.4&&far(u,70)&&F.every(f=>f.t!=='boost'||Math.abs(gapTo(R,f.s,u))>90)){b=u;break}}if(b===null)continue;m++;const p=at(R,b,{}),d=clamp(p.line*.8,-p.h+2.2,p.h-2.2);drop(b-14,b+22,d-2,d+2);F.push({t:'boost',s:b,d,l:4.2,w:1.6})}
    // crate walls: there to be smashed
    const cols=id==='tatsu'?3:4;let u=0;for(let i=0;i<5&&u<3;i++){let b=null;const s=L*(i+.72)/5;for(let q=0;q<200;q+=9){const v=(s+q)%L;if(v>150&&v<L-60&&mk(v,20,30)<km*1.3&&far(v,62)&&!inT(v,40,20)&&!PK(v,40,30)&&!gion(v)&&!F.some(f=>f.t==='boost'&&Math.abs(gapTo(R,f.s,v))<26)){b=v;break}}if(b===null)continue;const sd=id==='shibuya'&&b<520?-1:u%2?1:-1;u++;drop(b-26,b+20,sd>0?H-6.5:-H,sd>0?H:-H+6.5);F.push({t:'wall',s:b});
      for(let y=0;y<3;y++)for(let x=0;x<cols-(y===2?1:0);x++){const d=sd*(H-.95-x*1.06-(y===2?.53:0));R.obs.push({k:'box',s:b+(y%2)*.05,d,d0:d,w:.5,l:.5,m:0,fly:0,yaw:0,up:y*.74})}}
    // loose stones, with one boulder sitting among them
    if(id==='kuro'||id==='cape'){const q=rngOf(77);let m=0;for(let i=0;i<8&&m<4;i++){const v=(L*(i+.2)/8)%L;if(v<200||v>L-90||!far(v,48)||inT(v,40,20)||mk(v,30,20)>.02)continue;const sd=m%2?-1:1;m++;drop(v-14,v+16,-H,H);R.obs.push({k:'rock',s:v,d:sd*(H-1.6),d0:sd*(H-1.6),w:.8,l:.8,m:2,fly:0,yaw:1});for(let k=0;k<6;k++){const d=sd*(H-2.4-k*.9)+q()*.8;R.obs.push({k:'stone',s:v-6+q()*13,d,d0:d,w:.42,l:.42,m:1,fly:0,yaw:q()*6})}F.push({t:'rp',s:v})}}
    for(let i=F.length-1;i>=0;i--)if(F[i].t==='rp'||F[i].t==='wall')F.splice(i,1);let hn=0;for(const f of F)if(f.t==='hoop')f.n=hn++}
  R.obs.sort((a,b)=>a.s-b.s);R.ft=F}
const G_AIR=15;
class Feats{
  constructor(R){this.R=R;this.F=R.ft||[];this.reset()}
  reset(){this.t=0;this.ev=[];this.st={cams:0,camSet:new Set(),splash:0,petal:0,hook:0,rock:0,gates:0,cones:0,balls:0,hoop:0,near:0,zone:0,air:0,truck:0,tram:9};this.wind=0;this.gust=0;this.gustT=3;this.fog=0;this.gutT=0;this.gutN=-1;
    for(const o of this.R.obs)if(o.mover){o.s=o.s0;o.d=o.d0;o.off=o.k==='boulder'?1:0;if(o.k==='tram'){o.dir=-1;o.wait=0;o.sp=0}}
    for(const f of this.F){f.on=0;f.in=0;f.cool=f.t==='rock'&&f.n%2?45:0;f.last=undefined;if(f.t==='gate')f.lit=0;if(f.t==='hoop')f.hot=0;if(f.t==='zone'){f.tt=f.td=0;f.hot=0}}}
  emit(...a){if(this.ev.length<40)this.ev.push(a)}
  step(dt,p,rv,final){const R=this.R,L=p.loc,H=L.h,st=this.st;this.t+=dt;
    // ---- things that move
    for(const o of R.obs){if(!o.mover)continue;
      if(o.k==='tram'){if(o.wait>0){o.wait-=dt;o.sp=0}else{const v=11*Math.min(1,(Math.min(o.s-o.a,o.b-o.s)+2)/14+.12);o.sp=o.dir*v;o.s+=o.sp*dt;if(o.s<o.a||o.s>o.b){o.s=clamp(o.s,o.a,o.b);o.dir*=-1;o.wait=2.5}}
        const g=gapTo(R,o.s,L.s),side=Math.abs(L.d-o.d)-o.w-.95;if(Math.abs(g)<o.l){if(p.v>22&&p.hy<.5)o.near=Math.min(o.near??9,side);else o.near=9;o.hitNow=o.hitNow||p.stun>0}else if(o.near!==undefined){if(o.near<1.05&&!o.hitNow){st.tram=o.near;this.emit('tram',o.near)}o.near=undefined;o.hitNow=false}
        if(o.wait<=0&&g>0&&g<90&&!o.rung){o.rung=1;this.emit('bell',g)}if(g<-20||g>140)o.rung=0}
      else if(o.k==='truck'||o.k==='float'||o.k==='taxi'){o.s=(o.s+o.sp*dt)%R.len;o.d=o.d0*R.H[Math.floor(o.s/R.ds)%R.N]/R.half;
        if(o.k==='taxi'){const g=gapTo(R,o.s,L.s),side=Math.abs(L.d-o.d)-o.w-.95;if(Math.abs(g)<o.l+1){if(p.v>o.sp+12&&p.hy<1)o.near=Math.min(o.near??9,side);if(p.stun>0||p.hit>.6)o.hitNow=1}else if(o.near!==undefined){if(o.near<1.6&&!o.hitNow){st.near++;p.nos=Math.min(1,p.nos+.14);if(p.chain>0)p.chain+=250*p.mult;this.emit('near',st.near)}o.near=undefined;o.hitNow=0}}}}
    // ---- in the air
    if(p.hy>0||p.vy>0){p.airT+=dt;p.vy-=G_AIR*dt;p.hy+=p.vy*dt;if(p.hy<=0){const d=(p.prog-p.airS);p.hy=0;const vy=p.vy;p.vy=0;st.air=Math.max(st.air,d);if(p.airT>.25)this.emit('land',p.airT,d,-vy);p.airT=0;p.loose=Math.max(p.loose,.12)}}
    for(const r of rv){if(r.hy>0||r.vy>0){r.vy-=G_AIR*dt;r.hy=Math.max(0,r.hy+r.vy*dt);if(!r.hy)r.vy=0}}
    let ramp=null,gut=null,fog=0;this.wind=0;
    for(const f of this.F){
      if(f.t==='ramp'){const s=f.o?f.o.s:f.s,d=f.o?f.o.d:f.d,sp=f.o?f.o.sp:0;
        const g=gapTo(R,L.s,s)+f.l,dd=Math.abs(L.d-d),y=f.h*clamp(g/(2*f.l),0,1);
        if(g>0&&g<2*f.l&&dd<f.w+.35&&(p.hy>y-.75)){ramp=f;const vr=Math.max(0,p.v-sp);p.hy=Math.max(p.hy,y);p.vy=Math.max(p.vy,Math.min(f.o?9.2:8.6,f.h/(2*f.l)*vr*1.05+(f.o?1.6:0)));if(!p.rampOn){p.rampOn=f;p.airS=p.prog;p.airT=.001;this.emit('ramp',!!f.o)}}
        else if(!f.o&&g>0&&g<2*f.l&&dd<f.w+.9&&p.hy<y-.5){const sg=Math.sign(L.d-d)||1,m=(f.w+.92-dd)*sg;p.x-=L.tz*m;p.z+=L.tx*m;locate(R,p.x,p.z,L.i,L);p.v*=1-dt*1.2}
        for(const r of rv){const q=gapTo(R,r.s,s)+f.l;if(q>0&&q<2*f.l&&Math.abs(r.d-d)<f.w+.3){const yy=f.h*q/(2*f.l);if(r.hy>yy-.8){r.hy=Math.max(r.hy,yy);r.vy=Math.max(r.vy,Math.min(8,f.h/(2*f.l)*Math.max(0,r.v-sp)))}}}continue}
      if(f.t==='boost'){const g=Math.abs(gapTo(R,L.s,f.s));if(g<f.l&&Math.abs(L.d-f.d)<f.w+.75&&p.hy<.2&&!(p.spinT>0)&&p.v>4){if(!f.in){f.in=1;p.kick=Math.max(p.kick,.95);p.kickV=1.7;p.v=Math.min(p.car.top*1.12,p.v+4.5);p.nos=Math.min(1,p.nos+.06);this.emit('boost')}}else if(g>f.l+6)f.in=0;continue}
      if(f.t==='zone'){f.hot=Math.max(0,f.hot-dt);const g=gapTo(R,L.s,f.a),n=f.b-f.a;if(g>=0&&g<n&&!(p.spinT>0)){f.in=1;f.tt+=dt;if(p.drift&&Math.abs(p.slip)>.14){f.td+=dt;f.hot=Math.max(f.hot,.15);if(p.chain>0)p.chain+=dt*120*p.mult}}else if(f.in){const q=f.tt>.4?f.td/f.tt:0;f.in=0;f.tt=f.td=0;if(g>=n&&q>=.45){st.zone++;f.hot=1.2;p.nos=Math.min(1,p.nos+.12+.14*q);if(p.chain>0)p.chain+=(300+500*q)*p.mult;this.emit('zone',st.zone,q)}}continue}
      if(f.t==='hoop'){f.hot=Math.max(0,f.hot-dt);const g=gapTo(R,L.s,f.s);if(g>=0&&g<12&&f.last<0&&Math.abs(L.d-f.d)<f.r+.35&&Math.abs(p.hy+.7-f.y)<f.r+.25&&p.hy>.35){f.hot=.9;st.hoop++;p.nos=Math.min(1,p.nos+.16);if(p.chain>0)p.chain+=250*p.mult;this.emit('hoop',st.hoop,f)}f.last=g;continue}
      if(f.t==='cam'){const g=gapTo(R,L.s,f.s);if(g>=0&&g<12&&f.last<0&&!(p.spinT>0)&&p.v>8){if(p.v>38){st.camSet.add(f.n);st.cams=st.camSet.size;p.nos=Math.min(1,p.nos+.22);if(p.chain>0)p.chain+=300;this.emit('cam',p.v,f)}}f.last=g;continue}
      if(f.t==='pud'||f.t==='petal'){const g=Math.abs(gapTo(R,L.s,f.s)),dd=Math.abs(L.d-f.d),q=(g/f.l)**2+(dd/(f.w+.7))**2,on=q<1&&p.hy<.1;
        if(on){const pet=f.t==='petal';p.v-=p.v*dt*(pet?.10:.30);if(!p.ez||p.drift)p.loose=Math.min(1,p.loose+dt*(pet?1.0:1.6));if(!f.in){f.in=1;f.got=0;this.emit(f.t,p.v,f)}if(p.drift&&!f.got){f.got=1;st[pet?'petal':'splash']++;if(p.chain>0)p.chain+=(pet?250:200)*p.mult;this.emit(pet?'petalS':'splashS',st[pet?'petal':'splash'])}}else if(q>1.6)f.in=0;continue}
      if(f.t==='wind'){const u=L.s/1;if(u>f.a&&u<f.b)this.wind=f.n?-1:1;continue}
      if(f.t==='gut'){const g=gapTo(R,L.s,f.a);if(g>=0&&g<f.b-f.a)gut=f;continue}
      if(f.t==='fog'){const e=60;if(L.s>f.a-e&&L.s<f.b+e)fog=Math.max(fog,clamp(Math.min(L.s-f.a+e,f.b+e-L.s)/e,0,1));continue}
      if(f.t==='rock'){const o=f.o;f.cool-=dt;if(!f.on){const g=gapTo(R,f.s,L.s);if(f.cool<=0&&p.v>12&&g>20&&g/p.v<2.7){f.on=1;f.r=0;f.hit=p.crashes;f.past=0;o.off=0;o.av=-f.from;o.d=-f.from*-1*(H+7);this.emit('rock',f)}}
        else{f.r+=dt;o.d=f.from*(H+7)-f.from*f.r*6.8;o.off=Math.abs(o.d)>H-.2?1:0;o.y0=Math.abs(o.d)>H?(Math.sign(o.d)===f.from?(Math.abs(o.d)-H)*1.1:-(Math.abs(o.d)-H)*.9):Math.abs(Math.sin(f.r*5.2))*.7;const g=gapTo(R,f.s,L.s);if(!f.past&&g<-1.5){f.past=1;if(p.crashes===f.hit&&Math.abs(o.d)<H+1){st.rock++;this.emit('dodge',st.rock)}}if(Math.abs(o.d)>H+9&&Math.sign(o.d)!==f.from){f.on=0;o.off=1;f.cool=62}}continue}
      if(f.t==='gate'){const g=gapTo(R,L.s,f.s);if(g>=0&&g<12&&f.last<0&&!f.lit&&p.drift&&Math.abs(p.slip)>.16){f.lit=1;st.gates++;p.chain+=300*p.mult;p.nos=Math.min(1,p.nos+.08);this.emit('gate',st.gates,f);if(st.gates===8){p.nos=1;p.chain+=3000;this.emit('allgates')}}f.last=g}}
    if(!ramp){if(p.rampOn){if(p.rampOn.o){st.truck++;this.emit('truck')}p.rampOn=null}}
    // ---- crosswind on the bridge: a warning, then a shove
    this.gustT-=dt;if(this.gustT<=0){if(this.gust){this.gust=0;this.gustT=final?2.6:4.2}else if(this.wind){this.gust=this.wind*(this.t*7%2<1?1:-1);this.gustT=1.5;this.emit('gust',this.gust)}else this.gustT=.5}
    if(!this.wind)this.gust=0;if(this.gust&&p.v>10){const k=this.gust*(p.hy>.2?5:3.1)*Math.sin(clamp(this.gustT/1.5,0,1)*Math.PI)*dt;p.x-=L.tz*k;p.z+=L.tx*k}
    // ---- the gutter: drop the inside wheels in and it holds you round
    const band=gut&&L.d*gut.sd>H-2.75&&p.v>13&&p.v*p.v*Math.abs(L.k)<72&&!(p.spinT>0)&&!(p.stun>0);
    this.gutG=band&&p.steer*gut.sd>-.45?.22:Math.max(0,(this.gutG||0)-dt);if(gut&&L.d*gut.sd>H-3.1&&this.gutG>0&&p.v>13&&!(p.stun>0)){if(!this.gutT)this.emit('gutin');this.gutT+=dt;this.gutN=gut.n;const ta=Math.atan2(L.tx,L.tz);p.dir=wrapA(p.dir+wrapA(ta-p.dir)*Math.min(1,dt*7));const m=(gut.sd*(H-1.55)-L.d)*Math.min(1,dt*5);p.x-=L.tz*m;p.z+=L.tx*m;p.v+=dt*(p.v<p.car.top*.78?6.5*p.thr:0);if(p.drift)p.chain+=dt*160;p.gut=1}
    else{if(this.gutT>.75){st.hook++;p.nos=Math.min(1,p.nos+.16);if(p.chain>0)p.chain+=250;this.emit('hook',st.hook)}this.gutT=0;p.gut=0}
    this.fog+=((fog*(final?1.35:1))-this.fog)*Math.min(1,dt*1.5);locate(R,p.x,p.z,L.i,L)}
  // which of this route's challenges are done right now
  done(p,o){const s=this.st,id=this.R.T.id,t={loop3:p.maxLoops>=3,cones:s.cones>=25,clean:!!o.fin&&p.crashes===0,cams:s.cams>=4,tram:s.tram<1.05,splash:s.splash>=4,truck:s.truck>=1,air:s.air>=80,top:p.v*3.6>=280,hook:s.hook>=5,rock:s.rock>=2,gates:s.gates>=8,chain:p.mult>=5,petal:s.petal>=5,hoop:s.hoop>=({tatsu:3,bayshore:8,hama:6}[id]||5),near:s.near>=4,ball:s.balls>=14,zone:s.zone>=({hama:20,cape:20,kuro:16}[id]||10)};return CH[id].filter(c=>t[c[0]]).map(c=>c[0])}
  progress(p,k){const s=this.st;return{cones:[s.cones,25],cams:[s.cams,4],splash:[s.splash,4],hook:[s.hook,5],rock:[s.rock,2],gates:[s.gates,8],petal:[s.petal,5],hoop:[s.hoop,{tatsu:3,bayshore:8,hama:6}[this.R.T.id]||5],near:[s.near,4],ball:[s.balls,14],zone:[s.zone,{hama:20,cape:20,kuro:16}[this.R.T.id]||10]}[k]}
}
