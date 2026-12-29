'use strict';
/* The parking tower on every route but Tatsumaki: wind up one spiral, cross the roof, wind down the other. */
const PKS={
  shibuya:{con:'#b9b7b1',cap:'#cfcdc6',a:'#d8b21c',b:'#17171a',band:['#7c2318','#223e66'],lamp:'#eefaf4',bulb:'#dff2e6',sign:'#0b46a6',jp:'渋谷立体駐車場'},
  bayshore:{con:'#a9b0bc',cap:'#d3d8e0',a:'#ff8a1f',b:'#e8edf4',band:['#1d4f86','#d5dde8'],lamp:'#eef4ff',bulb:'#dce8ff',sign:'#00703c',jp:'湾岸パーキング'},
  kuro:{con:'#8d928c',cap:'#a3a79f',a:'#d8b21c',b:'#22241f',band:['#5a4a30','#33463c'],lamp:'#ffc070',bulb:'#ffb060',sign:'#8c1d24',jp:'黒峠駐車場'},
  gion:{deck:'#a59a8c',under:'#5a3020',con:'#a83822',cap:'#3a261a',a:'#e9dcc0',b:'#a83822',band:['#e9dcc0','#8a2f20'],lamp:'#ffc080',bulb:'#ffa860',sign:'#7a1d18',jp:'祇園駐車場'},
  hama:{con:'#f6f5f0',cap:'#ffffff',a:'#ff7a5a',b:'#ffffff',band:['#1fb0b8','#ff9d8a'],lamp:'#fff6e0',bulb:'#fff0d0',sign:'#0a86c8',jp:'日向浜パーキング'},
  cape:{con:'#f2d3a0',cap:'#fff4e2',a:'#c8643c',b:'#fff4e2',band:['#ef9a86','#f7d58c'],lamp:'#ffe2b0',bulb:'#ffd9a0',sign:'#c2542c',jp:'PARCHEGGIO'}};
// is there road here for a car to drive through? True if anything standing at x,z between heights y0 and y1 would block it
function roadThrough(R,x,z,y0,y1,m=.12){const P=R.pk,N=R.N;for(let k=P.a-50;k<=P.b+50;k++){const j=(k+N)%N,dx=x-R.X[j],dz=z-R.Z[j];if(dx*dx+dz*dz>260)continue;if(Math.abs(dx*R.TX[j]+dz*R.TZ[j])<R.ds*.62&&Math.abs(-dx*R.TZ[j]+dz*R.TX[j])<R.H[j]+m&&y1>R.Y[j]+.06&&y0<R.Y[j]+4.7)return true}return false}
function carPark(o){
  const{R,T,id,th,scene,B,rnd,fr,S,ribbon,bas,N,half,bulb}=o,rh=o.R.pk.h,P=R.pk,st=PKS[id],[c1,c2]=P.tw,roofY=i=>R.G[i]+P.rise,sea=id==='bayshore',nt=th.night,lm=nt?3.4:1.5;
  // height gained in one turn, each spiral
  const run=k=>{let a=-1,b=-1;for(let i=0;i<N;i++)if(R.sec[i]===k){if(a<0)a=i;b=i}return[a,b]},A=run(1),D=run(3),M=run(2),pit=[P.rise/((A[1]-A[0])*R.ds/(6.28319*c1[2])),P.rise/((D[1]-D[0])*R.ds/(6.28319*c2[2]))];
  const spiral=i=>R.sec[i]===1?0:R.sec[i]===3?1:-1,inRing=(x,z,m)=>P.tw.some(t=>{const d=Math.hypot(x-t[0],z-t[1]);return d<t[2]+rh+m});
  for(let i=P.a;i<P.b;i++){const e={a:i,b:i+1},k=spiral(i),h=R.Y[i]-R.G[i],pt=k<0?0:pit[k],cov=k>=0&&h+pt<P.rise+.9,low=k>=0&&h<pt;
    for(const s of[-1,1]){const f=s>0;ribbon('flat',s*half,0,s*half,.34,{...e,col:C(i%2?st.a:st.b),flip:!f});ribbon('flat',s*half,.34,s*half,.98,{...e,col:C(st.cap),flip:!f});ribbon('flat',s*half,.98,s*(half+.32),.98,{...e,col:C(st.cap),flip:!f});ribbon('flat',s*(half+.32),.98,s*(half+.32),-.6,{...e,col:C(st.con),flip:!f});
      // the lowest turn stands on a solid plinth
      if(low&&h>.3){const p=fr(i,s*(half+.3)),q=fr(i+1,s*(half+.3)),b=R.G[i]-(sea?1.8:1.4),v=[[p[0],b,p[2]],[q[0],b,q[2]],[q[0],q[1]-.55,q[2]],[p[0],p[1]-.55,p[2]]];let open=false;for(const t of[0,.5,1])open=open||roadThrough(R,lerp(p[0],q[0],t),lerp(p[2],q[2],t),b,p[1]-.55);if(!open)f?B.quad('flat2',v[0],v[1],v[2],v[3],undefined,C(st.con).multiplyScalar(.82)):B.quad('flat2',v[1],v[0],v[3],v[2],undefined,C(st.con).multiplyScalar(.82))}}
    if(h>.5)ribbon('flat',half+.32,-.6,-half-.32,-.6,{...e,col:C(st.under||st.con)});
    if(k<0)continue;const so=R.K[i]<0?-1:1;
    if(cov&&i%3===0)for(const d of[so*half*.25]){const p=fr(i,d,pt-.74);B.box('glow',p[0],p[1],p[2],1.5,.08,.2,R.A[i],{col:C(st.lamp).multiplyScalar(lm),bot:true});if(nt||id==='gion')bulb(p[0],p[1]-.25,p[2],st.bulb,17,16)}
    if(cov&&i%5===0)for(const s of[1,-1]){const p=fr(i,s*(half+.72));if(roadThrough(R,p[0],p[2],p[1]-.5,p[1]+pt-.4,.75))continue;B.box('flat',p[0],p[1]-.5,p[2],.72,pt+.1,.72,R.A[i],{col:C(st.con)})}
    if(!cov&&i%8===0){const p=fr(i,so*(half+.6));if(!roadThrough(R,p[0],p[2],p[1],p[1]+5,.4)){B.box('flat',p[0],p[1],p[2],.14,5,.14,0,{col:C('#5a5e66')});B.box('glow',p[0],p[1]+5,p[2],.9,.12,.5,R.A[i],{col:C(st.lamp).multiplyScalar(lm),bot:true});if(nt)bulb(p[0],p[1]+4.6,p[2],st.bulb,90,28)}}
    if(sea&&low&&i%8===0){const p=fr(i,0);B.box('flat',p[0],-3,p[2],rh*1.5,R.G[i]+1.6,2.4,R.A[i],{col:C('#6b7484')})}}
  // the core of each spiral, painted floor by floor, with a lit sign on top
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256;{const g=cv.getContext('2d');g.fillStyle=st.sign;g.fillRect(0,0,1024,256);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(12,12,1000,232);g.fillStyle='#fff';g.fillRect(34,34,188,188);g.fillStyle=st.sign;g.textAlign='center';g.textBaseline='middle';g.font='900 180px sans-serif';g.fillText('P',128,136);g.fillStyle='#fff';let z=120;do{z-=4;g.font=`900 ${z}px ${JP}`}while(g.measureText(st.jp).width>740);g.fillText(st.jp,620,134)}
  B.mat('pks',bas({map:tex(cv,false)}));B.mats.pks.color.setScalar(nt?1.7:1);if(B.area)B.area.pk=C(st.sign).toArray().map(v=>v*.7+.12);
  P.tw.forEach((t,n)=>{const i0=n?D[1]:A[0],g0=R.G[i0]-(sea?2:1.6),Rr=t[2]-rh-.6,top=g0+P.rise+6.2,K=30,q=(u,y)=>[t[0]+Math.sin(u)*Rr,y,t[1]+Math.cos(u)*Rr];
    for(let y=g0,l=0;y<top-.1;l++){const y1=Math.min(top,y+(l%2?1.5:4.15)),c=l%2?C(st.band[(l>>1)%2]):C(st.cap).multiplyScalar(.9);for(let k=0;k<K;k++){const a=k/K*6.28319,b=(k+1)/K*6.28319;B.quad('flat',q(a,y),q(b,y),q(b,y1),q(a,y1),undefined,c)}y=y1}
    for(let k=0;k<K;k++){const a=k/K*6.28319,b=(k+1)/K*6.28319,c=[t[0],top,t[1]];B.quad('flat2',q(a,top),q(b,top),c,c,undefined,C(st.con))}
    if(sea)B.box('flat',t[0],-3,t[1],Rr*1.3,g0+3.4,Rr*1.3,.4,{col:C('#6b7484')});
    const w=Math.min(17,Rr*1.7),h=w/4;for(let k=0;k<4;k++){const a=k*1.5708+.4,nx=Math.sin(a),nz=Math.cos(a),d=w/2+.1;B.panel('pks',t[0]+nx*d,top+.6+h/2,t[1]+nz*d,nx,nz,w,h,[0,0,1,1],WHITE)}
    B.box('flat',t[0],top,t[1],w-.3,h+1.1,w-.3,.4,{col:C('#2a2b2f')});if(nt)for(let k=0;k<4;k++){const a=k*1.5708+.4;bulb(t[0]+Math.sin(a)*(w/2+3),top+1,t[1]+Math.cos(a)*(w/2+3),'#cfe0ff',50,30)}});
  // the roof: a parking deck either side of the road, open floors under it
  const mid=(M[0]+M[1])>>1,hl=Math.min((M[1]-M[0])>>1,S(72)),W=13,cars=[],off=(i,s,d)=>{const p=fr(i,s*(half+d));return inRing(p[0],p[2],2.5)};
  for(let i=M[0];i<M[1];i++){const dk=Math.abs(i-mid)<=hl,g=R.G[i],y=R.Y[i];
    if(i%8===0){const n=dk?[-half-W+1,-half-.8,half+.8,half+W-1]:[-half+1.2,half-1.2];for(const d of n){const p=fr(i,d);if(inRing(p[0],p[2],1.2)||roadThrough(R,p[0],p[2],-9,y-.6,.7))continue;const b=sea?-3:g-5;B.box('flat',p[0],b,p[2],1,y-.5-b,1,R.A[i],{col:C(st.con)})}}
    if(i%9===0)for(const s of[1,-1]){const p=fr(i,s*(half+.55));B.box('flat',p[0],p[1],p[2],.13,5.4,.13,0,{col:C('#6a6e74')});B.box('glow',p[0],p[1]+5.4,p[2],.7,.1,.35,R.A[i],{col:C(st.lamp).multiplyScalar(nt?4:1.4),bot:true});if(nt)bulb(p[0],p[1]+5.1,p[2],st.bulb,70,26)}
    if(!dk)continue;
    for(const s of[-1,1]){if([0,2,4,6,8,10,W].some(d=>off(i,s,d)||off(i+1,s,d)||[i,i+1].some(n=>{const z=fr(n,s*(half+d+.6));return roadThrough(R,z[0],z[2],y-P.rise*.5-.7,y-1,1.6)})))continue;const f=s>0,e={a:i,b:i+1};
      ribbon('flat',s*(half+.32),-.02,s*(half+W),-.02,{...e,col:C(st.deck||st.con).multiplyScalar(nt?.62:.8),flip:!f});ribbon('flat',s*(half+.32),-.6,s*(half+W),-.6,{...e,col:C(st.con),flip:f});ribbon('flat2',s*(half+W),-.75,s*(half+W),1.0,{...e,col:C(st.cap),flip:f});
      // one open floor below, lit
      const m=-P.rise*.5;for(const[a,b]of[[half+W,[0,.4,.8,1].some(u=>[i,i+1].some(n=>{const z=fr(n,s*half*u);return roadThrough(R,z[0],z[2],y+m-.7,y-1,1.6)}))?half+.6:0]]){ribbon('flat',s*b,m,s*a,m,{...e,col:C(st.deck||st.con).multiplyScalar(.7),flip:!f});ribbon('flat',s*b,m-.5,s*a,m-.5,{...e,col:C(st.con),flip:f});ribbon('flat2',s*a,m-.6,s*a,m+.95,{...e,col:C(st.cap),flip:f})}
      if(i%4===0)for(const y0 of[-.85,m-.75]){const p=fr(i,s*(half+W*.5),y0);B.box('glow',p[0],p[1],p[2],1.4,.08,.2,R.A[i],{col:C(st.lamp).multiplyScalar(lm),bot:true})}
      if(nt&&i%8===4)bulb(...fr(i,s*(half+W*.6),-1.4),st.bulb,24,16);
      const p=fr(i,s*(half+7.6));if(!off(i,s,W+2)&&!off(i,s,4)){const a=R.A[i]+Math.PI/2*s,q=[p[0]+R.TX[i]*1.5,p[2]+R.TZ[i]*1.5];B.box('flat',q[0],p[1]-.012,q[1],.1,.012,4.8,a,{col:C('#e8e8e4')});if(rnd()<.55)cars.push([p[0],p[1]-.02,p[2],a+(rnd()<.35?Math.PI:0)+(rnd()-.5)*.05]);const w=fr(i,s*(half+W-3),m);if(rnd()<.4)cars.push([w[0],w[1],w[2],a])}}}
  if(cars.length)parkedCars(scene,cars,rnd)}
