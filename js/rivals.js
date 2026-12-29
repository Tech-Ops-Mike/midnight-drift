'use strict';
/* Rival drivers live in track space (distance along, distance across), so they can never leave the road or get stuck. */
class Rival{
  constructor(R,car,s,d,skill,seed){this.R=R;this.car=car;this.s=s;this.d=d;this.v=0;this.skill=skill;this.slip=0;this.p={};this.vd=0;this.bias=((seed*7919)%100/100-.5)*2.4;this.phase=seed*1.7;this.t=0;this.done=0;this.score=0;this.bumpT=0;this.drift=0;this.hy=0;this.vy=0;this.back=[8,14,-4,22,30][seed%5];
    this.prof=speedProfile(R,car.slide*.74,24,car.top);at(R,s,this.p);this.heading=Math.atan2(this.p.tx,this.p.tz)}
  step(dt,others,rub){const R=this.R,p=this.p,c=this.car;this.spinT=Math.max(0,(this.spinT||0)-dt);this.t+=dt;this.bumpT=Math.max(0,this.bumpT-dt);
    const mood=1+.018*Math.sin(this.t*.31+this.phase);let target=Math.min(this.prof[p.i],c.top)*this.skill*rub*mood;
    let want=clamp(p.line*.85+this.bias,-p.h+1.6,p.h-1.6);
    for(const o of others){if(o===this)continue;const gap=o.s-this.s;if(gap>0&&gap<18+this.v*.15){const dd=o.d-this.d;if(Math.abs(o.d-want)<2.5&&o.v<target+2){const room=o.d>0?-1:1;want=clamp(o.d+room*2.7,-p.h+1.4,p.h-1.4)}
      if(gap<7&&Math.abs(dd)<2&&this.v>o.v)target=Math.min(target,o.v)}
      else if(Math.abs(gap)<4.6&&Math.abs(o.d-this.d)<2.3)want=clamp(o.d+(this.d>=o.d?2.5:-2.5),-p.h+1.4,p.h-1.4)}
    for(const o of R.obs||[]){if(o.fly||o.off)continue;let g=(o.s-this.s)%R.len;if(g<-R.len/2)g+=R.len;if(g>R.len/2)g-=R.len;if(g<-o.l-2||g>16+this.v*.75)continue;const w=o.w+1.5;if(Math.abs(o.d-want)<w||o.av)want=clamp((o.av||o.d)>0?Math.min(want,o.d-w):Math.max(want,o.d+w),-p.h+1.3,p.h-1.3);if(g<this.v*.5&&Math.abs(o.d-this.d)<o.w+1.05&&o.m>1)target=Math.min(target,o.k==='truck'||o.k==='taxi'?o.sp:11)}
    if(this.spinT>0)target=Math.min(target,7);if(target>this.v)this.v+=Math.min(target-this.v,c.acc*1.02*rub*Math.max(0,1-Math.pow(this.v/(c.top*Math.max(1,this.skill*rub)),2.2))*dt);else this.v+=Math.max(target-this.v,-30*dt);
    const vd=clamp((want-this.d)*1.5,-1,1)*Math.min(7.5,this.v*.2);this.vd+=(vd-this.vd)*Math.min(1,dt*4);this.d=clamp(this.d+this.vd*dt,-p.h+1.1,p.h-1.1);
    this.s+=this.v*dt/clamp(1+p.k*this.d,.6,1.4);at(R,this.s,p);
    const lat=-p.lk*this.v*this.v,ex=Math.abs(lat)-c.grip*.62,ws=ex>0?Math.sign(lat)*Math.min(.62,.2+ex*.028):0;if(this.spinT>0){this.rot=(this.rot||0)+this.spinD*dt*6.2;this.slip+=(0-this.slip)*Math.min(1,dt*3)}else{if(this.rot){this.rot=wrapA(this.rot);this.rot*=Math.max(0,1-dt*4);if(Math.abs(this.rot)<.02)this.rot=0}this.slip+=(ws-this.slip)*Math.min(1,dt*2.6)}this.drift=Math.abs(this.slip)>.22?Math.sign(this.slip):0;this.lat=lat;if(this.drift)this.score+=Math.abs(this.slip)*this.v*dt*9*1.25;
    this.x=p.x-p.tz*this.d;this.z=p.z+p.tx*this.d;this.y=p.y+this.hy;this.heading=wrapA(Math.atan2(p.tx,p.tz)-Math.atan2(this.vd,Math.max(this.v,8))-this.slip+(this.rot||0))}
  knock(sg){if(this.spinT>0||(this.kcd||0)>this.t)return false;this.kcd=this.t+7;this.spinT=1.5;this.spinD=sg||1;this.v*=.62;return true}
}
const canOut=pl=>{if((pl.clock||0)<(pl.outAt||0))return false;if((pl.clock||0)<7)return false;pl.outAt=(pl.clock||0)+9;return true};
// player against rival. Returns {f: how hard, out: rival spun out}
function touch(pl,rv){const R=pl.R,L=pl.loc;let ds=rv.s-pl.prog;const dd=rv.d-L.d,mp=clamp(pl.car.mass/rv.car.mass,.6,1.7);if(Math.abs(rv.hy-pl.hy)>1.15)return null;if(Math.abs(ds)>4.3||Math.abs(dd)>1.95)return null;
  const oL=4.3-Math.abs(ds),oD=1.95-Math.abs(dd),sg=dd>=0?1:-1,rel=wrapA(pl.dir-Math.atan2(L.tx,L.tz)),pv=-Math.sin(rel)*pl.v,cl=Math.max(0,(pv-rv.vd)*sg)+Math.abs(pl.om)*.8*Math.abs(pl.slip);let f=0,out=false;
  if(oD<oL*.75){const ms=clamp(1/mp,.65,1.5),mv=-sg*oD*.55*ms;pl.x+=-L.tz*mv;pl.z+=L.tx*mv;rv.d=clamp(rv.d+sg*oD*.45,-R.H[L.i]+1.1,R.H[L.i]-1.1);f=1.2+cl*1.15;rv.vd=sg*(2.4+cl*.8)*mp;pl.dir=wrapA(pl.dir+sg*Math.min(.16,.02+cl*.016)*ms);pl.om-=sg*Math.min(1.5,cl*.16)*ms;if(cl>3)pl.loose=Math.max(pl.loose,.45);pl.v*=1-Math.min(.16,cl*.014);if(cl*mp>7.5||(cl*mp>5.5&&ds>1.2))out=canOut(pl)&&rv.knock(sg)}
  else if(ds>=0){const dv=Math.max(0,pl.v-rv.v);f=dv*1.05;if(dv>0){pl.v=rv.v+dv*.30;rv.v+=dv*.6;pl.om+=(dd>0?-1:1)*Math.min(1.8,dv*.09);if(dv>5)pl.loose=Math.max(pl.loose,.5);if(dv*mp>11||(dv*mp>7&&Math.abs(dd)>.7))out=canOut(pl)&&rv.knock(sg)}pl.x-=L.tx*oL*.5;pl.z-=L.tz*oL*.5;rv.s+=oL*.5}
  else{const dv=Math.max(0,rv.v-pl.v);f=dv*.95;if(dv>0){rv.v=pl.v+dv*.05;pl.v+=dv*.35;if(dv>4){pl.om+=(dd>0?1:-1)*Math.min(2.2,dv*.16);pl.loose=Math.max(pl.loose,.6)}}rv.s-=oL*.8}
  locate(R,pl.x,pl.z,L.i,L);if(rv.bumpT>0&&!out)return null;if(f>0)rv.bumpT=.45;if(f>9.5&&pl.imm<=0){pl.hurt(f*.8);pl.imm=.6;pl.stun=Math.max(pl.stun,.05);if(!out)pl.loseChain()}else if(f>3)pl.hurt(f*.25);return f>0?{f,out,sg,rear:ds<0}:null}
// player against things in the road. Calls hit(o, force, solid)
function strike(pl,dt,hit){const R=pl.R,L=pl.loc,sl=Math.abs(Math.sin(pl.slip)),hw=.95+sl*1.05,hl=2.1-sl*.7;
  for(const o of R.obs){if(o.off||o.k==='girl')continue;if(o.mv){o.t=(o.t||o.ph)+dt;const k=sst(0,1,clamp(Math.sin(o.t*.75)*1.4+.5,0,1));o.d=o.d0-Math.sign(o.d0)*k*4.1}
    let g=(o.s-L.s)%R.len;if(g<-R.len/2)g+=R.len;if(g>R.len/2)g-=R.len;if(o.fly){if(g<-70||g>140){o.fly=0;o.back=1}continue}
    if(Math.abs(g)>o.l+hl||Math.abs(o.d-L.d)>o.w+hw)continue;if(pl.hy>(o.k==='tram'||o.k==='float'?4:o.m<2?.9:o.k==='truck'?1.2:1.5)||(o.ramp&&(pl.rampOn||pl.hy>.3||(g>o.l*.5&&Math.abs(o.d-L.d)<o.w+.4))))continue;const v=o.mover?Math.max(6,Math.abs(pl.v-o.sp)):Math.abs(pl.v);
    if(o.m<2||o.k==='barrier'){o.fly=1;const k=o.k==='barrier'?.72:o.m?.80:o.k==='box'?.95:o.k==='ball'?.985:o.k==='stone'?.93:.975;const cl=pl.clock||0,q=cl-(pl.boxAt??-9)<.35;pl.boxAt=cl;pl.v*=q?1-(1-k)*.2:k;if(o.m){pl.om+=(o.d>L.d?1:-1)*Math.min(1.1,v*.035)*(o.k==='stone'?.6:1);pl.loose=Math.max(pl.loose,.4);pl.hurt(2)}hit(o,o.k==='barrier'?v*1.2:v,false);continue}
    // solid: hit square and you stop, clip it and you are thrown round
    const dd=o.d-L.d;let sg=dd>=0?1:-1;if(L.h+sg*o.d-o.w<2.3)sg=-sg;const oD=o.w+hw-sg*dd,oL=o.l+hl-Math.abs(g),square=clamp(oD/(o.w+.9),0,1);if(oD<oL*.55||g<0){const mv=-sg*(oD+.02);pl.x+=-L.tz*mv;pl.z+=L.tx*mv;if(pl.imm<=0&&v>12){pl.crash(v*.32,-sg,.25);hit(o,v*.4,true)}else pl.v*=Math.exp(-dt*1.5)}
    else{const push=Math.min(2.2,oD+.05);pl.x-=L.tx*(oL+.05);pl.z-=L.tz*(oL+.05);pl.x+=-L.tz*-sg*push*.35;pl.z+=L.tx*-sg*push*.35;if(pl.imm<=0){const f=v*(.35+.65*square);pl.crash(f*.62,-sg,.35+.6*square);hit(o,f,true)}pl.v=Math.max(Math.min(pl.v,v*.7),Math.min(12,v));pl.dir=wrapA(Math.atan2(L.tx,L.tz)+sg*.16)}
    locate(R,pl.x,pl.z,L.i,L);const lim=L.h-1.05;if(Math.abs(L.d)>lim){const s=Math.sign(L.d);pl.x=L.cx-L.tz*lim*s;pl.z=L.cz+L.tx*lim*s;L.d=lim*s}}}
const LEVELS={easy:{name:'Easy',skill:.77,wait:.30,chase:.50,bold:.9},normal:{name:'Normal',skill:.90,wait:.18,chase:.50,bold:.45},hard:{name:'Hard',skill:.98,wait:.09,chase:.36,bold:.1}};
// rivals ease off when they get away and push when they fall behind, so there is nearly always one in view
const rubber=(rv,pl,lv)=>{const L=LEVELS[lv],g=rv.s-pl.prog,cf=pl.R.T.rub||1;const go=Math.sin(rv.t*.33+rv.phase*2.1)>L.bold&&rv.t>12,back=go?-22:rv.back; // each driver takes turns lunging past you
  return g>-back?1-Math.min(1,Math.max(0,g-Math.max(12,-back))/90)*L.wait*(cf<1?2.4:1):1+Math.min(1,(-g-back)/(go?26:45))*L.chase*cf};
