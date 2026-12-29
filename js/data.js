'use strict';
/* Cars, routes, and the pure maths that turns a route into a drivable track. No drawing in here. */

// top = m/s, acc = m/s2, grip / slide = sideways m/s2 a car can hold gripping / drifting, ctl = how fast the slide answers, nos = nitro fill rate
const CARS = [
  { id:'hachi', name:'Hachi 86', jp:'ハチ', role:'Light coupe. Forgiving, slides at a touch.', top:65, acc:15.5, grip:25, slide:45, ctl:4.4, nos:1.15, mass:0.9, eng:'i4',
    colors:[['#f2f2ee','#17181b'],['#d23a2a','#17181b'],['#e7b92f','#17181b'],['#5a86a8','#f2f2ee']],
    shape:{under:'#38e0ff',f:.86,m:.93,r:1.7,sx:.78,roof:.17,hood:.06,tail:.05,wr:.96,ww:.86,wing:'duck',wingBody:1,lamp:'block',livery:2,lv:.40,eye:0,ex:1,rim:'#d6d8da',seat:'#20242a'} },
  { id:'kitsune', name:'Kitsune S', jp:'キツネ', role:'All-rounder. No weak spot on any route.', top:67.5, acc:16.5, grip:26.5, slide:44.5, ctl:4, nos:1, mass:1, eng:'i4',
    colors:[['#2456c8','#101216'],['#e9e9ec','#101216'],['#e46a1f','#101216'],['#1f7a58','#101216']],
    shape:{under:'#2a6bff',f:.95,m:.97,r:1.9,sx:.83,roof:.13,hood:.03,tail:.03,wr:.99,ww:.94,wing:'gt',lamp:'split',livery:0,eye:0,rim:'#9c7a3c',seat:'#14233f',cal:'#c8a020'} },
  { id:'raijin', name:'Raijin R4', jp:'雷神', role:'All-wheel drive. Huge launch and grip, heavy slides.', top:69, acc:19, grip:29.5, slide:42, ctl:3.1, nos:.9, mass:1.3, eng:'i6',
    colors:[['#8f979e','#14161a'],['#1b2f63','#14161a'],['#b3202c','#14161a'],['#22252b','#c9a14a']],
    shape:{under:'#b048ff',f:1.12,m:1.02,r:2.3,sx:.87,roof:.22,hood:.10,tail:.09,wr:1.02,ww:1,wing:'gt',lamp:'quad',livery:0,eye:2,rim:'#2a2c30',seat:'#15161a'} },
  { id:'suzume', name:'Suzume K', jp:'スズメ', role:'Tiny kei car. Slowest flat out, turns on a coin.', top:61, acc:17.5, grip:29, slide:48.5, ctl:5.4, nos:1.35, mass:.7, eng:'i3',
    colors:[['#8fd0c0','#f4f1e6'],['#f3c5cf','#f4f1e6'],['#f0cf4a','#2a2a2a'],['#d9402f','#f4f1e6']],
    shape:{under:'#ff5fb0',f:.55,m:.86,r:.7,sx:.74,roof:.36,hood:.15,tail:.10,wr:.94,ww:.8,wing:'roof',wingBody:1,lamp:'block',livery:2,lv:.46,eye:1,ex:1,rim:'#e8e8e4',seat:'#6a4a2c'} },
  { id:'orochi', name:'Orochi RX', jp:'大蛇', role:'High-revving. The best at long slides, fills nitro fast.', top:67.5, acc:15.5, grip:25.5, slide:47.5, ctl:4.9, nos:1.3, mass:.95, eng:'rotary',
    colors:[['#e8b400','#101216'],['#c22431','#101216'],['#5b2e86','#101216'],['#f0f0f0','#101216']],
    shape:{under:'#ffb020',f:1.0,m:1.0,r:1.3,sx:.86,roof:.07,hood:0,tail:0,wr:.99,ww:1,wing:'low',lamp:'bar',livery:3,eye:0,rim:'#c9ccd0',seat:'#40100c',cal:'#d8b010'} },
  { id:'ronin', name:'Ronin GT', jp:'浪人', role:'Monster top speed. Needs a brave right foot.', top:72.5, acc:17, grip:24.5, slide:42.5, ctl:3.5, nos:.95, mass:1.15, eng:'i6',
    colors:[['#e0561c','#101216'],['#0f6b55','#101216'],['#e6e4de','#8c1d24'],['#2b2d33','#d9402f']],
    shape:{under:'#ff3a20',f:1.18,m:1.05,r:1.9,sx:.88,roof:.10,hood:.04,tail:.05,wr:1.02,ww:1.08,wing:'low',wingBody:1,lamp:'quad',livery:1,eye:3,rim:'#1c1d20',seat:'#1a1a1c',cal:'#e0561c'} },
  { id:'tengu', name:'Tengu Wagon', jp:'天狗', role:'Long-roof family wagon with a wild streak. Planted, easy to hold sideways.', top:67, acc:16.5, grip:27.5, slide:46, ctl:3.7, nos:1.05, mass:1.2, eng:'i5',
    colors:[['#24483a','#e9e4d4'],['#d9d2c0','#24201c'],['#5c1f24','#d8b070'],['#2a3a52','#e2e2de']],
    shape:{under:'#38ff9a',f:1.0,m:1.04,r:2.7,sx:.85,roof:.22,hood:.08,tail:.02,brake:.30,wr:.99,ww:.94,wing:'roof',lamp:'bar',livery:2,lv:.40,eye:2,rim:'#c9a45a',seat:'#6a4a2c'} },
  { id:'oni', name:'Oni Bosozoku', jp:'鬼', role:'Street-gang special. Sky-high pipes, no manners, enormous slides.', top:68, acc:17, grip:24.5, slide:49.5, ctl:4.7, nos:1.2, mass:1.05, eng:'v8',
    colors:[['#5b1fa8','#ffd23a'],['#f2f2ee','#c01818'],['#101114','#ff4a14'],['#d8359a','#ffffff']],
    shape:{under:'#c040ff',f:1.06,m:1.0,r:1.6,sx:.84,roof:.12,hood:.05,tail:.03,flare:.13,wr:.95,ww:1.35,wing:'none',kit:'boso',lamp:'quad',livery:3,eye:0,ex:0,rim:'#e8d48a',seat:'#5a1a6a',cal:'#ffd23a'} },
  { id:'gekko', name:'Gekko EV', jp:'月光', role:'Silent electric. Savage launch, glued down, reluctant to slide.', top:64.5, acc:22, grip:29, slide:43.5, ctl:4.3, nos:1.1, mass:1.25, eng:'ev',
    colors:[['#e4e8ec','#0c1014'],['#0d1b2c','#19ffe0'],['#8a93a0','#0c1014'],['#1c4a44','#d8f0e8']],
    shape:{under:'#19ffe0',f:.82,m:1.06,r:1.5,sx:.85,roof:.24,hood:.10,tail:.10,wr:1.03,ww:.95,wing:'none',kit:'ev',lamp:'bar',livery:0,eye:0,ex:0,rim:'#30343a',seat:'#d8dce0',cal:'#19ffe0'} },
  { id:'baku', name:'Baku Deko', jp:'獏', role:'Rolling light show. Heavy, slow to turn, impossible to push around.', top:63, acc:18, grip:27, slide:44, ctl:3.0, nos:1.25, mass:1.9, eng:'i6',
    colors:[['#c8202a','#f0c040'],['#1a3f9a','#f0f0ee'],['#f0f0ee','#d8303a'],['#12633c','#f0c040']],
    shape:{under:'#ff40a0',f:.70,m:.98,r:3.4,sx:.90,roof:.34,hood:.16,tail:.0,wr:1.0,ww:1.0,wing:'none',kit:'deko',lamp:'quad',livery:2,lv:.42,eye:3,rim:'#e2e4e8',seat:'#7a1218'} },
  { id:'hayate', name:'Hayate LM', jp:'疾風', role:'Long-tail endurance racer. Fastest thing here, and the least forgiving.', top:75, acc:17.5, grip:28, slide:42.5, ctl:3.6, nos:.85, mass:.95, eng:'rotary',
    colors:[['#f4f4f0','#1460d8'],['#ff6a13','#1c5a3a'],['#12305c','#e8322a'],['#d9dde2','#111418']],
    shape:{under:'#ffffff',f:1.30,m:1.06,r:5.2,sx:.90,roof:-.02,hood:-.03,tail:-.02,flare:.05,wr:1.0,ww:1.1,wing:'none',kit:'lm',lamp:'split',livery:1,eye:3,rim:'#d8b030',seat:'#141416',cal:'#ffe04a'} },
];

// v = [x, z, corner radius, height]
const TRACKS = [
  { id:'tatsu', name:'Tatsumaki', jp:'竜巻', sub:'Car-park gauntlet', song:'Strobe Room', music:'night', bpm:140, w:12.6, laps:2, sign:'#0b46a6', start:.035, pitch:5.4,
    desc:'Climb, slalom the pillar hall, climb again, cross the roof, then plunge. Mind the cones.',
    // x, z, radius, which way it turns, extra full turns, what comes after it (S-bend size, number of half waves)
    tw:[[-112,0,24,1,0],[112,0,25,1,1],[34,-268,31,-1,2]],
    // three towers of ramps joined by the ground floor, the pillar hall and the roof
    path(){const P=[],tw=this.tw,n=3,link=(a,b)=>{const D=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...D),k=a[2]*a[3]-b[2]*b[3],t=Math.atan2(D[1],D[0])+Math.asin(k/L),u=[Math.cos(t),Math.sin(t)],N=[u[1],-u[0]];return{u,a:[a[0]+N[0]*a[2]*a[3],a[1]+N[1]*a[2]*a[3]],b:[b[0]+N[0]*b[2]*b[3],b[1]+N[1]*b[2]*b[3]]}};
      const K=[0,1,2].map(i=>link(tw[i],tw[(i+1)%n])),ang=(c,p)=>Math.atan2(p[1]-c[1],p[0]-c[0]),arc=(i,extra)=>{const c=tw[i],a0=ang(c,K[(i+2)%n].b),a1=ang(c,K[i].a);let w=(a1-a0)*c[3]%(2*Math.PI);if(w<0)w+=2*Math.PI;return{c,a0,w:w+extra*2*Math.PI}};
      const B=arc(1,tw[1][4]),C=arc(2,tw[2][4]),y1=B.w/(2*Math.PI)*this.pitch,y2=y1+C.w/(2*Math.PI)*this.pitch;let A=arc(0,0),k=0;while((A.w/(2*Math.PI))*5.75<y2){A=arc(0,++k)}
      const ln=(L,y,amp,wv,sec)=>{const len=Math.hypot(L.b[0]-L.a[0],L.b[1]-L.a[1]),q=Math.round(len);for(let i=0;i<q;i++){const t=i/q,o=amp*Math.sin(wv*Math.PI*t)*Math.sin(Math.PI*t);P.push([lerp(L.a[0],L.b[0],t)-L.u[1]*o,lerp(L.a[1],L.b[1],t)+L.u[0]*o,y,sec])}},ar=(R,ya,yb,sec)=>{const q=Math.round(R.w*R.c[2]);for(let i=0;i<q;i++){const a=R.a0+R.c[3]*R.w*i/q;P.push([R.c[0]+Math.cos(a)*R.c[2],R.c[1]+Math.sin(a)*R.c[2],lerp(ya,yb,i/q),sec])}};
      ln(K[0],0,0,1,0);ar(B,0,y1,1);ln(K[1],y1,6,2,2);ar(C,y1,y2,3);ln(K[2],y2,11,3,4);ar(A,y2,0,5);this.y1=y1;this.y2=y2;return P} },
  { id:'shibuya', pk:[5,26,28,2,1], name:'Shibuya', jp:'渋谷', sub:'Midnight rain', song:'Strobe Room', music:'night', bpm:132, w:20, laps:2, sign:'#0b46a6',
    desc:'Wide slides round the block, then up and over the car park. Mind the tram, the taxis and the puddles.', start:.13,
    v:[[-388,0,71,0],[604,0,68,0],[604,294,53,0],[349,294,50,0],[349,542,74,0],[-31,542,53,0],[-31,349,53,0],[-388,372,62,0]] },
  { id:'bayshore', pk:[1,28,30,2,1], name:'Bayshore', jp:'湾岸', sub:'Blue hour', song:'Low Ceiling', music:'low', bpm:124, rub:.14, w:22.5, laps:2, sign:'#00703c',
    desc:'Spiral up a car park over the sea, then fast sweepers. Launch off ramps and moving trucks, and brace for crosswinds.', start:.06,
    v:[[-676,0,188,16],[676,0,182,16],[845,442,166,12],[377,676,138,9],[312,1066,166,9],[-208,1131,166,14],[-325,676,144,12],[-832,533,182,12]] },
  { id:'kuro', pk:[11,25,27,2,1], name:'Kuro Pass', jp:'黒峠', sub:'Moonlight', song:'Low Ceiling', music:'low', bpm:156, w:13.5, laps:2, sign:'#0b46a6',
    desc:'Hairpins in the dark and a spiral car park at the top. Hold the slide, or drop a wheel in the gutter. Watch for boulders and fog.', start:.07,
    v:[[-420,-10,46,0],[300,0,36,3],[310,86,36,8],[70,100,36,20],[60,190,37,25],[290,215,42,36],[285,320,46,44],[110,335,40,51],[100,425,40,57],[330,450,42,66],[325,560,44,75],[90,590,60,84],[-90,520,60,88],[-250,600,44,82],[-330,500,40,74],[-130,400,38,64],[-140,290,38,53],[-330,370,36,43],[-370,270,36,37],[-130,185,36,29],[-140,95,36,21],[-330,175,40,14],[-480,150,44,7]] },
  { id:'gion', pk:[7,26,28,2,1], name:'Gion', jp:'祇園', sub:'Petal sunset', song:'Rooftop Heat', music:'sun', bpm:172, w:17, laps:2, sign:'#0b46a6',
    desc:'Take the old town sideways and spiral over its red car park. Slide through all eight lantern gates to set off the festival.', start:.07,
    v:[[-406,0,84,0],[261,0,72,0],[362,188,67,2],[594,246,70,6],[609,536,90,11],[334,609,64,13],[218,435,58,11],[14,362,61,8],[-72,580,70,10],[-362,594,84,7],[-508,290,96,2]] },
  { id:'hama', pk:[23,26,28,2,1], name:'Hinata', jp:'日向浜', sub:'High noon', song:'Rooftop Heat', music:'sun', bpm:112, w:17, laps:2, sign:'#0a86c8',
    desc:'Link the S-bends round the lagoon, then spiral up over the beach. Hold it through every drift zone, and boot the beach balls.', start:.06,
    v:[[-310,0,58,3],[290,0,50,3],[430,70,44,3],[420,165,40,4],[245,175,42,5],[240,275,42,6],[440,285,46,6],[570,385,50,6],[500,515,46,5],[335,475,42,5],[215,395,40,5],[105,445,40,5],[95,570,42,4],[235,650,44,4],[185,775,46,4],[25,770,44,4],[-65,650,42,4],[-45,490,42,5],[-140,350,46,6],[-290,385,42,6],[-315,525,42,5],[-470,550,46,4],[-560,420,46,4],[-440,275,44,4],[-555,130,50,3]] },
  { id:'cape', pk:[15,25,27,2,1], name:'Costa Limone', jp:'檸檬', sub:'Golden hour', song:'Rooftop Heat', music:'sun', bpm:118, w:16, laps:2, sign:'#c2542c',
    desc:'A Riviera resort at golden hour. Hairpins up through the pastel town, over the clifftop car park, then switchbacks to the harbour.', start:.06,
    v:[[-300,0,56,12],[230,0,46,12],[345,75,38,16],[215,160,34,24],[225,250,34,31],[400,245,38,40],[505,340,44,48],[430,465,40,52],[275,415,36,52],[165,500,36,48],[260,615,38,42],[115,700,38,36],[10,600,34,31],[-35,435,36,27],[-150,440,34,24],[-165,590,38,21],[-320,625,42,19],[-405,505,36,18],[-285,405,34,17],[-325,285,34,15],[-485,260,42,13],[-500,115,48,12]] },
];

const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI}, smooth=t=>t*t*(3-2*t);
function rngOf(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// Things in the road. m: 0 light (flies), 1 medium (flies, costs speed), 2 solid. w, l = half width and half length in metres.
const OB={cone:{w:.24,l:.24,m:0},box:{w:.5,l:.5,m:0},barrel:{w:.36,l:.36,m:1},barrier:{w:1.05,l:.35,m:2},rock:{w:.8,l:.8,m:2},car:{w:.98,l:2.25,m:2},stone:{w:.42,l:.42,m:1},ball:{w:.75,l:.75,m:0}};
function makeObstacles(T,R){const O=[],H=R.half,r=rngOf(T.id.length*31+T.bpm),add=(k,s,d,x={})=>{const o=OB[k];s=((s%R.len)+R.len)%R.len;d=clamp(d,-H+o.w+.15,H-o.w-.15);O.push({k,s,d,d0:d,w:o.w,l:o.l,m:o.m,fly:0,yaw:(r()-.5)*(o.m<2?1.2:.12),...x})},side=i=>i%2?1:-1;
  const taper=(s,sd,to,n=5)=>{for(let i=0;i<n;i++)add('cone',s+i*4.5,sd*lerp(H-.5,H-to,i/(n-1)))},gate=(s,d,g)=>{add('cone',s,d-g);add('cone',s,d+g)};
  if(T.id==='tatsu'){const S=[];for(let i=0;i<R.N;i++)S.push(R.sec[i]);const rg=k=>{let a=-1,b=-1;for(let i=0;i<R.N;i++)if(S[i]===k){if(a<0)a=i;b=i}return[a*R.ds,b*R.ds]};
    const inner=s=>{const k=R.K[Math.floor(s/R.ds)%R.N];return k<0?1:-1}; // +d is right; a right-hand turn has its inside on the right
    let[a,b]=rg(1);for(let s=a+30,i=0;s<b-14;s+=27,i++){if(i%3===2)add('barrel',s,-inner(s)*(H-.8));else add('cone',s,inner(s)*(i%2?H-.6:H-1.9))} // single cones: learn to look
    [a,b]=rg(2);const hall=b-a;for(let i=0;i<3;i++){const s=a+hall*(.16+.28*i),sd=side(i);taper(s-20,sd,4.4,4);add('barrier',s,sd*(H-1.25));add('barrier',s,sd*(H-3.4));add('barrel',s+.5,-sd*(H-.6))} // the slalom
    [a,b]=rg(3);for(let s=a+26,i=0;s<b-12;s+=31,i++){if(i%4===3)add('car',s,-inner(s)*(H-1.15),{yaw:.12});else if(i%2)gate(s,0,3.0);else{for(let k=0;k<3;k++)add('box',s+k*.9,inner(s)*(H-.8)-inner(s)*(k%2)*.9)}} // gates, boxes, a badly parked car
    [a,b]=rg(4);const rf=b-a;add('car',a+rf*.27,H-1.1,{mv:1,ph:0,yaw:Math.PI/2,w:1.6,l:1.1});for(let i=0;i<4;i++)add('barrel',a+rf*.46+i*1.6,-(H-1.2)+i*.5);add('car',a+rf*.68,-H+1.1,{mv:-1,ph:2.4,yaw:Math.PI/2,w:1.6,l:1.1});taper(a+rf*.82,1,3.6,5) // cars reversing out across the roof
    ;[a,b]=rg(5);for(let s=a+34,i=0;s<b-60;s+=36,i++){if(i%3===1){add('barrel',s,-inner(s)*(H-.8));add('barrel',s+1.5,-inner(s)*(H-1.7))}else if(i%3===2)for(let k=0;k<4;k++)add('box',s+(k>>1)*1.1,-inner(s)*(H-.8-(k%2)*1.1));else gate(s,inner(s)*1.2,2.9)} // the plunge; the last turn stays clear
  }else{const n={shibuya:11,bayshore:12,kuro:11,gion:12,hama:9,cape:10}[T.id]||0;let last=-99;for(let q=0;q<n;q++){let s=R.len*((q+.6)/n),t=0;while(t++<60){const i=Math.floor(s/R.ds)%R.N,j=Math.floor((s+34)/R.ds)%R.N;if(Math.abs(R.LK[i])<.007&&Math.abs(R.LK[j])<.01)break;s+=9}if(s>R.len-70||s<110||s-last<70)continue;last=s;const sd=side(q),f=q%4;
    if(T.id==='kuro'){if(f===0)add('rock',s,sd*(H-1.2)),add('cone',s-9,sd*(H-1.6)),add('cone',s-16,sd*(H-.8));else if(f===1)gate(s,sd*.8,2.6);else if(f===2)taper(s-14,sd,3,4),add('barrier',s+6,sd*(H-1.3));else for(let k=0;k<3;k++)add('barrel',s+k*1.4,sd*(H-.8))}
    else if(T.id==='gion'){if(f%2)for(let k=0;k<5;k++)add('box',s+(k>>1)*1.1,sd*(H-.8-(k%2)*1.1));else if(f)add('barrel',s,sd*(H-.8)),add('barrel',s+1.1,sd*(H-1.6)),add('barrel',s+2.2,sd*(H-.8));else gate(s,-sd*.6,2.8)}
    else if(T.id==='hama'&&f!==1){for(let k=0;k<7;k++)add('ball',s+k*3.4+r()*2,sd*(H-1.4)*(1-k*.17)+r()-.5)}
    else if(T.id==='cape'&&f===2){for(let k=0;k<5;k++)add('stone',s+k*2.6,sd*(H-1-r()*3.2))}
    else if(f===0||f===2){taper(s-22,sd,T.w*.36,6);add('barrier',s+6,sd*(H-1.3));add('barrier',s+6,sd*(H-3.5))}else if(f===1){for(let k=0;k<4;k++)add('barrel',s+k*1.5,sd*(H-1-k*.35))}else{for(let k=0;k<4;k++)add('box',s+(k>>1)*1.1,sd*(H-.9-(k%2)*1.1));gate(s+22,-sd*1,3)}}}
  return O.sort((a,b)=>a.s-b.s)}
// two painted looks for every car, after its plain colours: [paint, trim, artwork]
{const A={hachi:[['#f2f2ee','#17181b','manga'],['#17181b','#e8e8e4','sakura']],kitsune:[['#16181d','#101216','graffiti'],['#f1efe8','#101216','wave']],raijin:[['#e9e9e6','#14161a','dragon'],['#14161c','#c9a14a','oni']],suzume:[['#f7d7df','#f4f1e6','sakura'],['#ffffff','#2a2a2a','stickers']],orochi:[['#101216','#e8b400','dragon'],['#f0b400','#101216','manga']],ronin:[['#0e1420','#101216','koi'],['#e8e4da','#8c1d24','oni']],tengu:[['#e8e2d2','#24201c','koi'],['#1c1d20','#e9e4d4','stickers']],oni:[['#f4f2ea','#c01818','yankee'],['#0f0f12','#ff4a14','oni']],gekko:[['#0a0f14','#19ffe0','circuit'],['#eef0f2','#0c1014','graffiti']],baku:[['#c8202a','#f0c040','dragon'],['#123a78','#f0f0ee','wave']],hayate:[['#0d0f12','#e8322a','circuit'],['#f4f4f0','#1460d8','stickers']]};for(const c of CARS)c.colors.push(...A[c.id],['#e2a81c','#101216'])}
function buildTrack(T){
  const V=T.v?T.v.slice():[],n=V.length,raw=T.path?T.path():[],STEP=1;
  // fillet each corner of the polygon with an arc
  // a car park on the way: wind up at one corner, cross the roof, wind down at the next. pk = [corner, radius up, radius down, extra turns up, extra turns down]
  const pk=T.pk;if(pk){V[pk[0]]=[...V[pk[0]]];V[pk[0]+1]=[...V[pk[0]+1]];V[pk[0]][2]=pk[1];V[pk[0]+1][2]=pk[2]}let rise=0;
  const cor=V.map((p,i)=>{const a=V[(i+n-1)%n],b=V[(i+1)%n];let ux=a[0]-p[0],uz=a[1]-p[1],vx=b[0]-p[0],vz=b[1]-p[1];const lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz);ux/=lu;uz/=lu;vx/=lv;vz/=lv;
    const ang=Math.acos(clamp(ux*vx+uz*vz,-1,1)),t=p[2]/Math.tan(ang/2);let bx=ux+vx,bz=uz+vz;const bl=Math.hypot(bx,bz);bx/=bl;bz/=bl;const h=p[2]/Math.sin(ang/2);
    return{in:[p[0]+ux*t,p[1]+uz*t],out:[p[0]+vx*t,p[1]+vz*t],c:[p[0]+bx*h,p[1]+bz*h],r:p[2],t,lv,y:p[3]}});
  if(pk){const th=i=>{const c=cor[i];return Math.abs(wrapA(Math.atan2(c.out[1]-c.c[1],c.out[0]-c.c[0])-Math.atan2(c.in[1]-c.c[1],c.in[0]-c.c[0])))/6.28319};rise=6.5*Math.max(pk[3]+th(pk[0]),pk[4]+th(pk[0]+1))}
  cor.forEach((c,i)=>{const nx=cor[(i+1)%n],up=pk&&i===pk[0],dn=pk&&i===pk[0]+1;
    let a0=Math.atan2(c.in[1]-c.c[1],c.in[0]-c.c[0]),a1=Math.atan2(c.out[1]-c.c[1],c.out[0]-c.c[0]),da=wrapA(a1-a0);if(up)da+=Math.sign(da)*6.283185*pk[3];if(dn)da+=Math.sign(da)*6.283185*pk[4];const k=Math.max(2,Math.ceil(Math.abs(da)*c.r/STEP));
    for(let j=0;j<k;j++){const a=a0+da*j/k;raw.push([c.c[0]+Math.cos(a)*c.r,c.c[1]+Math.sin(a)*c.r,c.y+(up?rise*j/k:dn?rise*(1-j/k):0),up?1:dn?3:0,c.y])}
    const L=c.lv-c.t-nx.t;if(L<0&&typeof console!=='undefined')console.warn(T.id,'corner overlap',i,L.toFixed(1));
    const q=Math.max(1,Math.ceil(Math.max(0,L)/STEP));for(let j=0;j<q;j++)raw.push([lerp(c.out[0],nx.in[0],j/q),lerp(c.out[1],nx.in[1],j/q),lerp(c.y,nx.y,smooth(j/q))+(up?rise:0),up?2:0,lerp(c.y,nx.y,smooth(j/q))])});
  // even spacing
  let cum=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const total=cum[raw.length],N=Math.round(total/3),ds=total/N;let P=[],k=0;const off=T.start*total;
  for(let i=0;i<N;i++){const s=(i*ds+off)%total;if(s<cum[k])k=0;while(cum[k+1]<s)k++;const a=raw[k],b=raw[(k+1)%raw.length],t=(s-cum[k])/(cum[k+1]-cum[k]);P.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),a[3],pk?lerp(a[4],b[4],t):0])}
  const SEC=P.map(p=>p[3]||0);
  for(let pass=0;pass<(T.path?30:150);pass++)P=P.map((p,i)=>{const a=P[(i+N-1)%N],b=P[(i+1)%N];return pass<5?[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4,(a[2]+2*p[2]+b[2])/4,0,(a[4]+2*p[4]+b[4])/4]:[p[0],p[1],(a[2]+2*p[2]+b[2])/4,0,(a[4]+2*p[4]+b[4])/4]});
  const X=new Float32Array(N),Z=new Float32Array(N),Y=new Float32Array(N),TX=new Float32Array(N),TZ=new Float32Array(N),A=new Float32Array(N),K=new Float32Array(N),SL=new Float32Array(N);
  P.forEach((p,i)=>{X[i]=p[0];Z[i]=p[1];Y[i]=p[2]});
  for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l;A[i]=Math.atan2(dx,dz);SL[i]=(Y[b]-Y[a])/l}
  let len=0;for(let i=0;i<N;i++){const b=(i+1)%N;K[i]=wrapA(A[b]-A[(i+N-1)%N])/(2*ds);len+=Math.hypot(X[b]-X[i],Z[b]-Z[i])}
  const half=T.w/2,HW=new Float32Array(N).fill(T.w/2),G=pk?Float32Array.from(P,p=>p[4]):Y,R={T,N,G,H:HW,sec:SEC,ds:len/N,len,half,X,Z,Y,TX,TZ,A,K,SL};
  if(pk){let a=-1,b=-1;for(let i=0;i<N;i++)if(SEC[i]){if(a<0)a=i;b=i}while(Y[a]-G[a]>.10)a--;while(Y[b]-G[b]>.10)b++;const A=cor[pk[0]],B=cor[pk[0]+1];const h=6.3,q=Math.round(75/(len/N)),e=Math.round(12/(len/N));for(let i=a-e-q;i<=b+e+q;i++){const t=i<a-e?(a-e-i)/q:i>b+e?(i-b-e)/q:0;HW[(i+N)%N]=lerp(h,half,smooth(t))}R.pk={a:a-2,b:b+2,h,fa:a-e-q,fb:b+e+q,rise,tw:[[A.c[0],A.c[1],A.r],[B.c[0],B.c[1],B.r]]}}
  // racing line: pull each point towards the midpoint of its neighbours, inside the road
  const D=new Float32Array(N),lim=i=>HW[i]-2.1;
  for(const gap of[24,12,6,3])for(let it=0;it<160;it++)for(let i=0;i<N;i++){const a=(i+N-gap)%N,b=(i+gap)%N,ax=X[a]-TZ[a]*D[a],az=Z[a]+TX[a]*D[a],bx=X[b]-TZ[b]*D[b],bz=Z[b]+TX[b]*D[b];
    const want=((ax+bx)/2-X[i])*-TZ[i]+((az+bz)/2-Z[i])*TX[i];D[i]=clamp(D[i]+(want-D[i])*.35,-lim(i),lim(i))}
  const LK=new Float32Array(N);for(let i=0;i<N;i++){const g=3,a=(i+N-g)%N,b=(i+g)%N,q=j=>[X[j]-TZ[j]*D[j],Z[j]+TX[j]*D[j]],[ax,az]=q(a),[cx,cz]=q(i),[bx,bz]=q(b);
    const t=wrapA(Math.atan2(bx-cx,bz-cz)-Math.atan2(cx-ax,cz-az));LK[i]=t/((Math.hypot(cx-ax,cz-az)+Math.hypot(bx-cx,bz-cz))/2)}
  R.line=D;R.LK=LK;if(T.id==='bayshore')R.tun=[Math.floor(N*.52),Math.floor(N*.60)];if(T.id==='kuro'){const n=Math.round(115/R.ds);let top=-1e9,b=1e9,bi=0;for(const y of G)top=Math.max(top,y);for(let i=0;i<N-n;i++){if(G[i]<top*.72||(R.pk&&i+n>R.pk.a-20&&i<R.pk.b+20))continue;let m=0;for(let j=i;j<i+n;j++)m=Math.max(m,Math.abs(K[j]));if(m<b){b=m;bi=i}}R.tun=[bi,bi+n]}R.obs=makeObstacles(T,R);if(R.pk)R.obs=R.obs.filter(o=>o.s<R.pk.fa*R.ds-10||o.s>R.pk.fb*R.ds+10);if(typeof placeFeats==='function')placeFeats(T,R);
  return R;
}
// speed the line allows for a given sideways grip, with braking looked up backwards
function speedProfile(R,lat,brake,top){const V=new Float32Array(R.N);for(let i=0;i<R.N;i++)V[i]=Math.min(top*1.1,Math.sqrt(lat/Math.max(1e-4,Math.abs(R.LK[i]))));
  for(let p=0;p<2;p++)for(let i=R.N-1;i>=0;i--){const b=V[(i+1)%R.N];V[i]=Math.min(V[i],Math.sqrt(b*b+2*brake*R.ds))}return V}
// find a point in track space, searching only near where it was before
function locate(R,x,z,hint,out,span=10){const N=R.N;let best=1e18,bi=hint;for(let j=-span;j<=span;j++){const i=((hint+j)%N+N)%N,dx=x-R.X[i],dz=z-R.Z[i],d=dx*dx+dz*dz;if(d<best){best=d;bi=i}}
  const dx=x-R.X[bi],dz=z-R.Z[bi];let f=(dx*R.TX[bi]+dz*R.TZ[bi])/R.ds,i=bi;if(f<0){i=(bi+N-1)%N;f+=1}f=clamp(f,0,1);const n=(i+1)%N;
  let tx=lerp(R.TX[i],R.TX[n],f),tz=lerp(R.TZ[i],R.TZ[n],f);const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const cx=lerp(R.X[i],R.X[n],f),cz=lerp(R.Z[i],R.Z[n],f);
  out.i=bi;out.s=(i+f)*R.ds;out.d=(x-cx)*-tz+(z-cz)*tx;out.tx=tx;out.tz=tz;out.cx=cx;out.cz=cz;out.y=lerp(R.Y[i],R.Y[n],f);out.sl=lerp(R.SL[i],R.SL[n],f);out.h=lerp(R.H[i],R.H[n],f);out.k=lerp(R.K[i],R.K[n],f);return out}
function at(R,s,out){const N=R.N;let u=s/R.ds%N;if(u<0)u+=N;const i=Math.floor(u)%N,f=u-Math.floor(u),n=(i+1)%N;let tx=lerp(R.TX[i],R.TX[n],f),tz=lerp(R.TZ[i],R.TZ[n],f);const l=Math.hypot(tx,tz)||1;
  out.i=i;out.f=f;out.tx=tx/l;out.tz=tz/l;out.x=lerp(R.X[i],R.X[n],f);out.z=lerp(R.Z[i],R.Z[n],f);out.y=lerp(R.Y[i],R.Y[n],f);out.sl=lerp(R.SL[i],R.SL[n],f);out.h=lerp(R.H[i],R.H[n],f);out.k=lerp(R.K[i],R.K[n],f);out.line=lerp(R.line[i],R.line[n],f);out.lk=lerp(R.LK[i],R.LK[n],f);return out}
