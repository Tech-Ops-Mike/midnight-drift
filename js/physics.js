'use strict';
/* The player's car. `dir` is where it travels, `slip` is how far the nose points inside that, `om` is how fast that angle is changing.
   `loose` is how broken-away the rear tyres are. The handbrake only raises `loose`; throttle, angle and steering decide what happens next. */
const PHYS={maxTurn:1.75,brake:34,push:3.1,hbPush:5.4,power:1.75,hold:1.7,spin:1.32};
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
class Player{
  constructor(R,car,s,d){this.R=R;this.car=car;this.loc={};const p=at(R,s,{});this.x=p.x-p.tz*d;this.z=p.z+p.tx*d;this.dir=Math.atan2(p.tx,p.tz);this.slip=0;this.om=0;this.loose=0;this.v=0;this.steer=0;
    locate(R,this.x,this.z,p.i,this.loc);this.prog=0;this.lastS=this.loc.s;this.drift=0;this.driftT=0;this.nos=.35;this.nosOn=0;this.kick=0;this.kickV=0;this.draft=0;this.heat=0;
    this.chain=0;this.mult=1;this.chainT=0;this.score=0;this.hit=0;this.hitSide=0;this.hits=0;this.crashes=0;this.spins=0;this.lat=0;this.yaw=0;this.thr=0;this.brk=0;this.bestChain=0;this.ev=[];this.stuck=0;this.spin=0;this.loops=0;this.loopsTot=0;this.assist=0;
    this.spinT=0;this.stun=0;this.damage=0;this.lastSgn=0;this.sgnT=9;this.imm=0;this.ez=false;this.ezD=0;this.ezC=0;this.hy=0;this.vy=0;this.airT=0;this.airS=0;this.gut=0;this.rampOn=null;this.maxLoops=0}
  get y(){return this.loc.y+this.hy}
  get heading(){return this.dir-this.slip}
  emit(t,a,b){if(this.ev.length<30)this.ev.push([t,a,b])}
  hurt(n){this.damage=Math.min(35,this.damage+n*.28)}
  loseChain(){if(this.chain>0){this.emit('lost',this.chain);this.chain=0;this.mult=1;this.chainT=0}}
  startSpin(t,sg){if(this.spinT>0)return;this.spinT=t;this.spinSg=sg||1;this.spinV=this.v;this.spins++;this.drift=0;this.emit('spin');this.loseChain()}
  step(dt,inp){
    this.clock=(this.clock||0)+dt;const c=this.car,L=this.loc,v=this.v,dead=this.stun>0||this.spinT>0;this.stun=Math.max(0,this.stun-dt);this.imm=Math.max(0,this.imm-dt);this.damage=Math.max(0,this.damage-dt*1.6);
    const air=this.hy>.12,st=dead?0:clamp(inp.steer,-1,1)*(air?.2:1),hb=!dead&&!air&&inp.drift&&v>7&&!(this.wT>.9);
    // hands: a steering wheel takes time to wind on; unwinding into a slide is quicker
    this.steer+=clamp((st-this.steer)*Math.min(1,dt*(st*this.slip<0?13:9)),-7*dt,7*dt);const s=this.steer;
    this.thr+=((dead?0:inp.thr||0)-this.thr)*Math.min(1,dt*7);this.brk=dead?0:inp.brk||0;const thr=this.thr*(this.brk>.1?.2:1);
    let A=Math.abs(this.slip),sg=Math.sign(this.slip)||0,rate=0;const sf=clamp(v/20,0,1);
    if(this.spinT>0){ // ---- spinning: just a passenger
      this.spinT-=dt;this.loose=1;this.om=this.spinSg*lerp(3,7.5,clamp(this.v/26,0,1));this.slip+=this.om*dt;this.v=Math.max(0,this.v-(15+this.v*.45)*dt);
      if(this.spinT<=0||this.v<2.5){this.spinT=0;this.slip=wrapA(this.slip);const ta=Math.atan2(L.tx,L.tz);const h=this.heading;this.dir=ta;this.slip=clamp(wrapA(ta-h),-1.1,1.1);this.om=0;this.loose=.25;this.v=Math.max(this.v,5);this.stun=.12;this.imm=1}}
    else{
      // ---- rear tyres: handbrake breaks them loose, throttle and angle keep them loose, everything else lets them bite
      if(this.ez){if(hb&&(this.ezD||Math.abs(st)>.2))this.loose+=dt*4.2;else this.loose-=dt*(A>.10?1.15:3)}
      else if(hb)this.loose+=dt*(1.5+1.7*Math.min(1,Math.abs(s)*1.3));
      else{const alive=thr*sst(.12,.42,A),trail=this.brk>.3&&Math.abs(s)>.55&&v>20?1.5:0;this.loose+=dt*(trail-(lerp(1.75,.16,alive)+(this.brk>.1?.9*(1-Math.abs(s)):0)+(thr<.12?.55:0)))}
      this.loose=clamp(this.loose,0,1);const lo=this.loose,lk=sst(.12,.7,lo);
      // ---- the nose swings: steering pushes it, power widens it, grip pulls it straight, momentum carries it on
      let acc=s*(hb?PHYS.hbPush:PHYS.push)*lo*sf*(c.ctl/4.2)+thr*sg*PHYS.power*lo*sst(.05,.3,A)-this.slip*lerp(26,PHYS.hold,lk)-this.om*lerp(6.2,1.9,lk);
      if(this.assist&&lo>.2&&!hb&&A>.12){const tg=sg*clamp(.50+.16*s*sg,.2,.66);acc+=this.assist*((tg-this.slip)*3.2-this.om*1.5)*lk*(s*sg<-.3?.25:1)}
      if(this.ez){ // easy: holding Drift carries the slide, steering sets its angle, letting go eases it straight
        if(hb){if(!this.ezD&&Math.abs(st)>.2){this.ezD=Math.sign(st);this.ezC=0}if(this.ezD&&s*this.ezD<-.22){this.ezC+=dt*clamp((-s*this.ezD-.15)/.55,.1,1)*(Math.abs(L.d)>L.h-1.5?4:1);if(this.ezC>.32){this.ezD=-this.ezD;this.ezC=0}}else this.ezC=0}else if(A<.08)this.ezD=0;
        const w=s*this.ezD,tg=this.ezD?(hb?this.ezD*(.46+.25*w):this.ezD*.34*clamp(w,0,1)*thr*lk):0;acc=lerp(20,hb?13:7.5,lk)*(tg-this.slip)-lerp(8,hb?5.6:4.6,lk)*this.om}
      else acc+=s*.9*(1-lo)*sf;this.om+=acc*dt;this.slip+=this.om*dt;const s2=Math.sign(this.slip)||0;A=Math.abs(this.slip);
      // crossing straight-ahead with the tail still swinging: the tyres bite and throw it the other way
      this.sgnT+=dt;if(s2&&this.lastSgn&&s2!==this.lastSgn){if(this.ez){if(hb&&v>13){this.emit('flick');if(this.chain>0)this.chain+=150*this.mult}}else if(Math.abs(this.om)>(this.assist?2.5:1.7)&&v>13){this.loose=Math.max(this.loose,.62);if(this.sgnT>.5)this.emit(this.drift||this.chain>150?'flick':'snap');this.sgnT=0;if(this.chain>150)this.chain+=150*this.mult}}if(A>.05)this.lastSgn=s2;sg=s2;
      if(!this.ez&&A>PHYS.spin+(this.assist?.12:0)&&v>9)this.startSpin(.85,sg);
      // ---- where the car goes: angle turns it, not the wheel
      const on=lo*sst(.05,.28,A),bite=sst(.04,.52,A)*(1-.35*sst(.85,1.3,A)),gripR=s*Math.min(PHYS.maxTurn,c.grip/Math.max(v,10))*clamp(v/7,0,1)*(1-.45*lo),slideR=sg*Math.min(PHYS.maxTurn,c.slide/Math.max(v,10))*bite*(.80+.20*thr)*(1+(.16+.26*this.assist)*s*sg);
      rate=lerp(gripR,slideR,on);if(this.ez&&on>.3){const w=clamp(-L.k*v+wrapA(this.dir-Math.atan2(L.tx,L.tz))*1.1,-PHYS.maxTurn,PHYS.maxTurn);if(w*sg>0)rate=lerp(rate,w,.30*on)}
      const was=this.drift;if(!was&&lo>.3&&A>.2&&v>10){this.drift=sg;this.driftT=0;this.spin=0;this.loops=0;this.emit('drift')}
      else if(was){this.driftT+=dt;if(sg!==was&&A>.16){this.drift=sg;this.spin=0;this.loops=0}else if(A<.11||lo<.14||v<8){const t=this.driftT;this.drift=0;if(t>1.1&&Math.abs(this.om)<1.7){const lv=t>2.4?2:1;this.kick=lv===2?.9:.5;this.kickV=lv===2?1.1:.8;this.emit('kick',lv)}}}}
    if(this.assist&&Math.abs(st)<.08&&this.loose<.15&&v>8&&!dead){const off=wrapA(Math.atan2(L.tx,L.tz)-this.dir);if(Math.abs(off)<.5)this.dir+=off*Math.min(1,dt*1.5*this.assist)*clamp(1-Math.abs(L.k)/.006,0,1)}
    if(v>14&&!dead){const rel=wrapA(this.dir-Math.atan2(L.tx,L.tz)-L.k*v*.22),pd=L.d-Math.sin(rel)*v*.45,ov=Math.abs(pd)-(Math.min(L.h,this.R.H[(L.i+Math.round(Math.max(0,v)*.5/this.R.ds))%this.R.N])-(this.ez?2.3:1.6));if(ov>0&&pd*-Math.sin(rel)>0&&Math.abs(rel)<1.2){const sl=this.loose>.3&&(this.ez||this.drift*Math.sign(pd)<0),w=sl?1:clamp(.10-st*Math.sign(pd)*1.5,.10,1),q=Math.min(1,ov*(this.ez?.6:.4))*(.6+.7*this.loose)*(.22+(this.ez?2.4:1.3)*this.assist)*w*dt;this.dir=wrapA(this.dir+Math.sign(pd)*q);this.v*=1-Math.min(.05,q*(sl?.12:.75))}}
    if(air)rate=clamp(-L.k*v*.95,-1,1);this.yaw=rate;this.dir=wrapA(this.dir-rate*dt);this.lat=rate*v;
    // ---- speed
    let top=c.top,acc=c.acc;
    if(this.nosOn>0){this.nosOn-=dt;this.nos=Math.max(0,this.nos-dt*.42);top*=1.2;acc*=1.9;if(this.nos<=0||!inp.nos||dead)this.nosOn=0}else if(inp.nos&&!dead&&this.nos>.08&&v>5&&!this.nosLock){this.nosOn=9;this.emit('nos')}
    this.nosLock=inp.nos&&this.nosOn<=0;if(this.kick>0){this.kick-=dt;top*=1.08;acc*=1+this.kickV}if(this.draft>.3)top*=1.05;
    if(!(this.spinT>0)){let a=0;if(air)a=0;else if(this.brk>0){a=this.v>.5?-PHYS.brake*this.brk*(1-.4*this.loose):-9*this.brk}else if(thr>.02)a=this.v<0?22:acc*thr*Math.max(-.6,1-Math.pow(Math.max(0,this.v)/top,2.2));else a=-Math.sign(this.v)*(2.2+Math.abs(this.v)*.05);
      a-=this.loose*(1.2+A*A*15)*clamp(v/28,.2,1.2)*(this.nosOn>0?.5:1)+(hb?6.5*clamp(v/20,0,1):0)+(1-this.loose)*Math.abs(s)*Math.max(0,v-20)*.09;a-=L.sl*7;
      let nv=this.v+a*dt;if(this.brk>0&&this.v>0&&nv<0)nv=0;if(!this.brk&&thr<.02&&this.v*nv<0)nv=0;this.v=clamp(nv,-9,c.top*1.32)}
    this.x+=Math.sin(this.dir)*this.v*dt;this.z+=Math.cos(this.dir)*this.v*dt;locate(this.R,this.x,this.z,L.i,L);
    // ---- walls: how hard depends on the speed going into them
    this.hit=Math.max(0,this.hit-dt*3);const lim=L.h-1.05;this.wT=Math.abs(L.d)>lim-.12?Math.min(1.3,(this.wT||0)+dt):Math.max(0,(this.wT||0)-dt*2.2);if(this.wT>.9){this.loose=Math.max(0,this.loose-dt*5);this.ezD=0} // ground along the wall too long: the slide is over, the tyres grip
    if(Math.abs(L.d)>lim){const side=Math.sign(L.d),ta=Math.atan2(L.tx,L.tz),back=this.v<0;this.x=L.cx-L.tz*lim*side;this.z=L.cz+L.tx*lim*side;L.d=lim*side;const rel=wrapA(this.dir-ta),sinr=Math.sin(rel)*(back?-1:1),into=-sinr*side;
      if(into>0){const sp=Math.abs(this.v),imp=into*sp,fwd=Math.cos(rel)>=0,sgn=(back?-1:1)*(fwd?1:-1)*side,lvl=imp>9.5?2:imp>(this.ez?5.6:3.4)&&this.hit<.4?1:0;
        this.dir=wrapA(ta+(fwd?0:Math.PI)+sgn*(lvl===2?Math.min(.30,.09+into*.22):Math.min(.13,into*.3)));
        if(lvl===2&&this.imm<=0){this.crash(imp,-side,into);this.hitSide=side;this.emit('crash',imp,{side,wall:1})}
        else if(lvl===1){this.v*=clamp(.94-into*.95,.45,.92);this.nos=Math.max(0,this.nos-.12);this.hit=1;this.hitSide=side;this.hits++;this.hurt(imp*.7);this.om-=side*imp*.16*Math.sign(this.v||1);this.loose=Math.max(this.loose,.5);this.emit('wall',imp,{side});this.loseChain()}
        else{if(this.v>15)this.v=Math.max(15,this.v*Math.exp(-dt*(.9+into*3)));if(sp>12){this.nos=Math.max(0,this.nos-dt*.14);if(this.chain>0&&(this.scT=(this.scT||0)+dt)>.35){this.scT=0;this.loseChain()}}if(this.loose>.3&&this.hit<.2)this.loose=Math.max(.3,this.loose-dt*2.5);if(imp>.4)this.emit('scrape',imp)}}}
    // ---- progress, circles, chain, nitro
    let ds=L.s-this.lastS;if(ds>this.R.len/2)ds-=this.R.len;if(ds<-this.R.len/2)ds+=this.R.len;this.prog+=ds;this.lastS=L.s;
    if(this.drift){this.spin+=Math.max(0,rate*this.drift)*dt;if(this.spin>=Math.PI*2*(this.loops+1)){this.loops++;this.loopsTot++;this.maxLoops=Math.max(this.maxLoops,this.loops);this.chain+=500*this.loops*this.mult;this.nos=Math.min(1,this.nos+.22);this.emit('loop',this.loops)}}
    this.heat=clamp(this.heat+(this.drift?dt*.45:-dt*.4),0,1);
    if(this.drift){const q=Math.min(1,Math.abs(this.slip))*this.v;this.chain+=q*dt*10*this.mult;this.nos=Math.min(1,this.nos+q*dt*.0075*c.nos*(this.nosOn>0?0:1));this.chainT=1.5;const m=Math.min(5,1+Math.floor(this.chain/1800));if(m>this.mult){this.mult=m;this.emit('mult',m)}}
    else if(this.chain>0){this.chainT-=dt;if(this.chainT<=0){const b=Math.round(this.chain);this.score+=b;this.bestChain=Math.max(this.bestChain,b);this.emit('bank',b);this.chain=0;this.mult=1}}
    const wrong=Math.cos(wrapA(this.dir-Math.atan2(L.tx,L.tz)))<-.3&&this.v>4&&!(this.spinT>0);this.wrongT=wrong?(this.wrongT||0)+dt:0;this.stuck=(this.thr>.5&&Math.abs(this.v)<2.5&&!this.brk&&!dead)?this.stuck+dt:0;if(this.wrongT>2.2||this.stuck>1.5)this.reset();
  }
  // a heavy blow: most of the speed goes, the nose is knocked round, the driver is dazed for a moment
  crash(imp,knock,square=.6){this.v*=clamp(.74-square*.40,.36,.66);this.nos=Math.max(0,this.nos-.30);this.nosOn=0;this.om=knock*Math.min(1.5,.4+imp*.05);this.loose=Math.max(this.loose,.45);this.stun=.09;this.hit=1;this.hits++;this.crashes++;this.imm=1.1;this.kick=0;this.hurt(3+imp*.4);this.loseChain()}
  bankNow(){if(this.chain>0){const b=Math.round(this.chain);this.score+=b;this.bestChain=Math.max(this.bestChain,b);this.chain=0;this.mult=1}}
  reset(){const L=this.loc,ob=this.R.obs||[];this.hy=this.vy=0;this.rampOn=null;let d=0;for(const o of ob)if(!o.fly&&!o.off&&o.m>=2){let g=o.s-L.s;if(g>-3-o.l&&g<9+o.l&&Math.abs(o.d-d)<o.w+1.4)d=o.d>0?o.d-o.w-1.7:o.d+o.w+1.7}d=clamp(d,-L.h+1.3,L.h-1.3);this.x=L.cx-L.tz*d;this.z=L.cz+L.tx*d;this.dir=Math.atan2(L.tx,L.tz);this.slip=0;this.om=0;this.loose=0;this.drift=0;this.spinT=0;this.stun=0;this.imm=1;this.v=11;this.wrongT=0;this.stuck=0;this.chain=0;this.mult=1;locate(this.R,this.x,this.z,L.i,L);this.lastS=L.s;this.emit('reset')}
}
/* Bot that drives a Player through the same inputs a person has. */
class Bot{
  constructor(p,useDrift=true){this.p=p;this.ud=useDrift;this.vp=speedProfile(p.R,useDrift?p.car.slide*.70:p.car.grip*.86,24,p.car.top*1.2);this.a={};this.b={};this.c2={};this.hold=0}
  think(dt){const p=this.p,R=p.R,s=p.loc.s,v=Math.max(p.v,5),look=clamp(v*.46,9,34),T=at(R,s+look,this.a);let ln=T.line;
    for(const o of R.obs||[]){if(o.fly||o.off)continue;let g=o.s-s;if(g<-R.len/2)g+=R.len;if(g>R.len/2)g-=R.len;if(g>-2-o.l&&g<look+16+(o.mover&&o.k!=='boulder'?v*.7:0)){const w=o.w+1.5+Math.abs(p.slip)*.8;if(Math.abs(o.d-ln)<w||o.av)ln=(o.av||o.d)>0?Math.min(ln,o.d-w):Math.max(ln,o.d+w)}}ln=clamp(ln,-T.h+1.5,T.h-1.5);
    const tx=T.x-T.tz*ln,tz=T.z+T.tx*ln,want=wrapA(p.dir-Math.atan2(tx-p.x,tz-p.z)),dist=Math.hypot(tx-p.x,tz-p.z),n1=2*Math.sin(want)*v/dist,F=at(R,s+v*.62,this.b),n2=-F.lk*v,G=at(R,s+v*.36,this.c2),n3=-G.lk*v,n4=clamp(n1,-1.6,1.6),need=p.loose>.2||p.drift?n4*.62+n3*.38:n1,gm=Math.min(PHYS.maxTurn,p.car.grip/v),sm=Math.min(PHYS.maxTurn,p.car.slide/v)*.97,inp={thr:1,brk:0,steer:0,drift:false,nos:false},lim=this.vp[p.loc.i];
    if(p.v>lim*1.04&&!p.drift){inp.brk=clamp((p.v-lim)/6,.2,1);inp.thr=0}
    const go=Math.max(Math.abs(n1)>gm*.9?Math.abs(n1):0,Math.abs(n2)>gm*.9&&n1*n2>=-.02?Math.abs(n2):0),init=this.ud&&go&&p.v>15&&p.v<=lim*1.25&&!p.drift;if(p.ez){const sg=p.ezD||Math.sign(n2||need),nd=init?(Math.abs(n2)>Math.abs(n1)?n2:n1):need,x=nd*sg/sm;if(init&&!p.ezD){inp.drift=true;inp.steer=Math.sign(nd);this.hold=.3}else if(p.ezD){this.hold=Math.max(0,this.hold-dt);inp.steer=sg*clamp((x-.70)/.38,-1,1);inp.drift=x>.24||this.hold>0;if(!inp.drift)inp.steer=clamp(need/gm,-1,1)}else inp.steer=clamp(need/gm,-1,1)}
    else if(p.loose<.2&&!init&&this.hold<=0)inp.steer=clamp(need/gm,-1,1);
    else{this.hold=Math.max(this.hold-dt,0);const nd=init?(Math.abs(n2)>Math.abs(n1)?n2:n1):need,x=clamp(Math.abs(nd)/sm,0,1),q=.5-Math.sin(Math.asin(1-2*x)/3),tg=Math.sign(nd)*(x<.16?0:clamp(.04+.48*q+(x>.97?.10:0),0,.74)),sg=Math.sign(p.slip)||0,A=Math.abs(p.slip);
      if(this.ud&&Math.abs(tg)>.2&&A<.24&&p.loose<.75){inp.drift=true;this.hold=.12}else if(this.ud&&Math.abs(tg)>.3&&p.loose<.55)inp.drift=true;
      const lo=Math.max(p.loose,.25),g=(inp.drift?PHYS.hbPush:PHYS.push)*lo*(p.car.ctl/4.2),u=9*(tg-p.slip)-4.4*p.om-inp.thr*sg*PHYS.power*lo*sst(.05,.3,A)+p.slip*PHYS.hold;inp.steer=clamp(u/g,-1,1);if(A>.95)inp.thr=.2}
    if(p.nos>.45&&Math.abs(need)<.12&&!p.drift&&p.v<p.car.top||(p.nosOn>0&&Math.abs(need)<.3))inp.nos=true;return inp}
}
