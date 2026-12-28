// The map beside the text. show({at, lit, roads, colour}) flies to places and lights them. Drawn only while something moves.
const Atlas=(()=>{
const box=document.querySelector('.map'),cv=box.querySelector('canvas'),x=cv.getContext('2d'),tip=box.querySelector('.tip'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const LAND=[1290*1696/4096,3072*1696/4096],img=new Image();let ok=false,W=0,H=0,k=1,P=[],colour={},go=()=>{},by={},need=0,fly=null,over=null;
let v={x:LAND[0]/2,y:LAND[1]/2,z:1},home=null,st={lit:new Set(),roads:[],focus:null};   // v: middle of the view in map units, z: pixels per unit
const fit=()=>Math.min(W/LAND[0],H/LAND[1]),low=()=>fit()*.9,TOP=9,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const sx=p=>(p[0]-v.x)*v.z+W/2,sy=p=>(p[1]-v.y)*v.z+H/2,ask=()=>need||=requestAnimationFrame(draw),RANK={town:3,castle:2,holdfast:1,village:0};
function size(){k=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*k);cv.height=Math.round(H*k);if(home&&!box.classList.contains('moved'))v=view(home);ask()}
function view(b){const pad=Math.min(W,H)*.16,z=clamp(Math.min((W-pad*2)/Math.max(b[2]-b[0],1),(H-pad*2)/Math.max(b[3]-b[1],1)),low(),b.max||5.2);return{x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,z}}
function sign(p,a,b,s,c){x.fillStyle=c;x.beginPath();if(p.t==='town'){x.arc(a,b,s*1.15,0,7);x.fill();x.lineWidth=1.6;x.strokeStyle=c;x.beginPath();x.arc(a,b,s*1.15+Math.min(3,s*1.5),0,7);x.stroke()}else if(p.t==='castle')x.fillRect(a-s*.85,b-s*.85,s*1.7,s*1.7);else if(p.t==='holdfast'){x.moveTo(a,b-s);x.lineTo(a+s,b);x.lineTo(a,b+s);x.lineTo(a-s,b);x.fill()}else{x.arc(a,b,s*.62,0,7);x.fill()}}
const LINE={kingsroad:[3.4,'#ece4cf'],great:[2.5,'#d3c5a6'],middle:[1.7,'#bda983'],track:[1.1,'#a08f74']},G=['track','middle','great','kingsroad'];let paths=[];
// all roads of one grade are one path in map units, so moving the map stays quick
function net(){const o=W/2-v.x*v.z,u=H/2-v.y*v.z;x.save();x.transform(v.z,0,0,v.z,o,u);paths.forEach((p,i)=>{const[w,c]=LINE[G[i]],a=i===0?clamp((v.z-1.7)/1.8,0,.65):i===1?clamp((v.z-.8)/1.2,.12,.7):.8;if(!a)return;x.globalAlpha=a;x.lineWidth=w*clamp(v.z/2.2,.5,1.5)/v.z;x.strokeStyle=c;x.stroke(p)});x.restore();x.globalAlpha=1}
function line(r){const q=r.pts;x.beginPath();q.forEach((p,i)=>i?x.lineTo(sx(p),sy(p)):x.moveTo(sx(p),sy(p)));x.lineWidth=((LINE[r.g]||LINE.track)[0]+1)*clamp(v.z/2.2,.6,1.5);x.strokeStyle='#ffd08a';x.stroke()}
function draw(t){need=0;if(!W)return;if(fly){const s=clamp((t-fly.t)/fly.d,0,1),e=s*s*(3-2*s);const a=fly.a,b=fly.b;v.z=Math.exp(Math.log(a.z)+(Math.log(b.z)-Math.log(a.z))*e-fly.dip*Math.sin(Math.PI*e));v.x=a.x+(b.x-a.x)*e;v.y=a.y+(b.y-a.y)*e;if(s>=1)fly=null;else ask()}
  x.setTransform(k,0,0,k,0,0);x.fillStyle='#03070b';x.fillRect(0,0,W,H);if(ok){x.imageSmoothingQuality='high';x.drawImage(img,W/2-v.x*v.z,H/2-v.y*v.z,LAND[0]*v.z,LAND[1]*v.z)}
  x.lineJoin=x.lineCap='round';net();for(const r of st.roads)line(r);
  const some=st.lit.size>0,seen=[],base=clamp(v.z*1.1+.55,1.05,5.6);
  // the light around the places this page is about
  x.globalCompositeOperation='lighter';for(const p of P){if(!st.lit.has(p.k))continue;const a=sx(p.at),b=sy(p.at);if(a<-60||b<-60||a>W+60||b>H+60)continue;const r=(p.k===st.focus?34:p.t==='village'?9:18)*clamp(v.z/2.2,.5,1.7),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,p.k===st.focus?'#ffb866b0':'#ffb86659');g.addColorStop(1,'#ffb86600');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}x.globalCompositeOperation='source-over';
  for(const p of P){const a=sx(p.at),b=sy(p.at);if(a<-20||b<-20||a>W+20||b>H+20)continue;const on=st.lit.has(p.k),r=RANK[p.t];if(!on&&!r&&v.z<1.5)continue;x.globalAlpha=on||!some?1:.5;const s=base*(p.k===st.focus?1.55:1)*(r>1?1:.9);x.fillStyle='#03070bcc';x.beginPath();x.arc(a,b,s*1.5+(p.t==='town'?3:0),0,7);x.fill();sign(p,a,b,s,colour[p.f]||'#ddd');if(p===over||p.k===st.focus){x.lineWidth=2;x.strokeStyle='#ffe2b3';x.beginPath();x.arc(a,b,s*1.3+7,0,7);x.stroke()}seen.push([p,a,b,s,on])}x.globalAlpha=1;
  // names, the most important first, none over another
  const used=seen.map(([p,a,b,s])=>RANK[p.t]>1||st.lit.has(p.k)&&(RANK[p.t]||v.z>2.2)?[a-s,b-s,a+s,b+s]:null).filter(Boolean),free=q=>q[0]>4&&q[2]<W-4&&q[1]>(q[0]<330?66:4)&&q[3]<H-(q[0]<400?48:4)&&used.every(u=>q[0]>u[2]||q[2]<u[0]||q[1]>u[3]||q[3]<u[1]);
  seen.sort((m,n)=>(n[0].k===st.focus)-(m[0].k===st.focus)||n[4]-m[4]||RANK[n[0].t]-RANK[m[0].t]);
  for(const[p,a,b,s,on]of seen){const r=RANK[p.t],f=p.k===st.focus;if(!f&&(r===3?v.z<(on?.7:1):r===2?v.z<(on?1.1:1.9):v.z<(on?2.2:some?4.3:3.4)))continue;const px=f?20:r===3?17:r===2?15.5:14.5;x.font=`${f||r===3?700:500} ${px}px "Alegreya Sans",sans-serif`;const w=x.measureText(p.n).width,g=s*1.4+(p.t==='town'?6:4);
    for(const[l,t2,must]of[[a+g,b-px/2],[a-g-w,b-px/2],[a-w/2,b+g-2],[a-w/2,b-g-px],...(f?[[a+g,b-px/2,1]]:[])]){const q=[l-3,t2-1,l+w+3,t2+px+3];if(!must&&!free(q))continue;used.push(q);x.textBaseline='top';x.lineWidth=4;x.strokeStyle='#03070be0';x.strokeText(p.n,l,t2);x.fillStyle=f?'#ffe2b3':on||!some?'#f0eee4':'#c3c8c5';x.fillText(p.n,l,t2);break}}}
const near=(a,b)=>{let best=null,d=16;for(const p of P){if(!RANK[p.t]&&v.z<1.5&&!st.lit.has(p.k))continue;const e=Math.hypot(sx(p.at)-a,sy(p.at)-b)-RANK[p.t]*1.5;if(e<d){d=e;best=p}}return best};
const zoom=(f,a=W/2,b=H/2)=>{fly=null;const z=clamp(v.z*f,low(),TOP);v.x+=(a-W/2)*(1/v.z-1/z);v.y+=(b-H/2)*(1/v.z-1/z);v.z=z;keep()};
const keep=()=>{v.x=clamp(v.x,0,LAND[0]);v.y=clamp(v.y,0,LAND[1]);box.classList.add('moved');ask()};
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const hint=(p,a,b)=>{tip.hidden=!p;cv.classList.toggle('on',!!p);if(p!==over){over=p;ask()}if(!p)return;tip.textContent=p.n;const s=document.createElement('span');s.textContent=p.say;tip.append(s);const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.transform=`translate(${clamp(a+16,4,W-w-4)}px,${clamp(b-h-10,4,H-h-4)}px)`};
cv.addEventListener('wheel',e=>{e.preventDefault();const[a,b]=at(e),d=e.deltaY*(e.deltaMode?30:1)*(e.ctrlKey?3:1);zoom(Math.exp(-clamp(d,-60,60)/260),a,b);hint(null)},{passive:false});
const on=new Map();let last=null,moved=0,span=0;
cv.addEventListener('pointerdown',e=>{if(e.button)return;on.set(e.pointerId,at(e));cv.setPointerCapture(e.pointerId);last=at(e);moved=on.size>1?99:0;span=0});
cv.addEventListener('pointermove',e=>{const q=at(e);if(!on.has(e.pointerId)){if(e.pointerType==='mouse')hint(near(...q),...q);return}on.set(e.pointerId,q);
  if(on.size===2){const[a,b]=[...on.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(span)zoom(d/span,(a[0]+b[0])/2,(a[1]+b[1])/2);span=d;return}
  const dx=q[0]-last[0],dy=q[1]-last[1];moved+=Math.hypot(dx,dy);if(moved<5)return;fly=null;hint(null);cv.classList.add('held');v.x-=dx/v.z;v.y-=dy/v.z;last=q;keep()});
const up=e=>{if(!on.delete(e.pointerId))return;cv.classList.remove('held');span=0;last=[...on.values()][0]||null;if(e.type==='pointerup'&&moved<5){const p=near(...at(e));if(p)go(p)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>hint(null));
cv.addEventListener('keydown',e=>{const s=70/v.z,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(m){fly=null;v.x+=m[0];v.y+=m[1];keep()}else if(e.key==='+'||e.key==='=')zoom(1.35);else if(e.key==='-')zoom(1/1.35);else return;e.preventDefault()});
box.querySelector('#in').onclick=()=>zoom(1.5);box.querySelector('#out').onclick=()=>zoom(1/1.5);box.querySelector('#back').onclick=()=>travel();
function travel(){if(!home||!W)return;box.classList.remove('moved');const b=view(home);if(calm.matches||document.hidden){v=b;fly=null}else{const far=Math.hypot(b.x-v.x,b.y-v.y)*Math.min(v.z,b.z);fly={a:{...v},b,t:performance.now(),d:clamp(420+far*.9,500,1500),dip:clamp(far/1600,0,.55)}}ask()}
new ResizeObserver(size).observe(cv);img.onload=()=>{ok=true;ask()};img.src='../img/westeros-night.jpg';for(const w of[500,700])document.fonts.load(w+' 16px "Alegreya Sans"').then(ask);
return{set(places,lines,colours,open){P=places;paths=G.map(()=>new Path2D());for(const[g,q]of lines)for(let i=0;i<q.length;i+=2)i?paths[g].lineTo(q[i],q[i+1]):paths[g].moveTo(q[i],q[i+1]);colour=colours;go=open;P.forEach(p=>by[p.k]=p);if(P.some(p=>p.t==='holdfast'))box.classList.add('holdfasts');ask()},
  show({lit=[],focus=null,roads=[],around}){st={lit:new Set(lit),focus,roads};const q=(around||lit).map(i=>by[i]).filter(Boolean);home=q.length?[Math.min(...q.map(p=>p.at[0])),Math.min(...q.map(p=>p.at[1])),Math.max(...q.map(p=>p.at[0])),Math.max(...q.map(p=>p.at[1]))]:[20,20,LAND[0]-20,LAND[1]-90];home.max=q.length<2?3.4:4.6;hint(null);travel()}}})();
