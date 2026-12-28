const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)'),narrow=matchMedia('(max-width:900px)');

// ---- pictures open large
{const box=document.createElement('dialog'),big=document.createElement('img'),cap=document.createElement('p'),shut=document.createElement('button');
shut.textContent='×';shut.setAttribute('aria-label','Close');shut.onclick=()=>box.close();box.append(big,cap,shut);box.onclick=e=>{if(e.target!==shut)box.close()};document.body.append(box);
for(const b of $$('.zoom'))b.onclick=()=>{const i=$('img',b);big.src=i.src;big.alt=i.alt;cap.textContent=i.alt;box.showModal()}}

// ---- steps: drawing, model, editor
for(const p of $$('.swap')){const main=$('.zoom img',p),bs=$$('.steps button',p);let turn=0;
  for(const b of bs)b.onclick=async()=>{const my=++turn,next=new Image;next.src=b.dataset.src;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
    main.classList.add('out');await Promise.all([next.decode().catch(()=>{}),new Promise(r=>setTimeout(r,calm.matches?0:240))]);if(my!==turn)return;main.src=next.src;main.alt=b.dataset.alt;main.classList.toggle('whole',b!==bs[bs.length-1]);main.classList.remove('out')}}

// ---- before and after
for(const c of $$('.compare')){const i=$('input',c);i.oninput=()=>c.style.setProperty('--c',i.value+'%')}

// ---- find a house
{const f=$('.find');if(f)f.onsubmit=e=>{e.preventDefault();const q=$('input',f).value.trim().toLowerCase().replace(/^house /,''),all=$$('option',f),s=$('[role=status]',f);if(!q){s.textContent='Type the name of a house first.';return}
  const hit=all.find(o=>o.value.toLowerCase()===q)||all.find(o=>o.value.toLowerCase().startsWith(q))||all.find(o=>o.value.toLowerCase().includes(q));
  if(hit)location.href='families/index.html#'+hit.dataset.k;else s.textContent='No tree under that name. Try another spelling.'}}

// ---- planning map
{const m=$('.map');if(m){const i=$('img',m);let z=1,d;const set=n=>{n=Math.min(4,Math.max(.6,n));const x=(m.scrollLeft+m.clientWidth/2)/i.offsetWidth,y=(m.scrollTop+m.clientHeight/2)/i.offsetHeight;z=n;i.style.width=z*100+'%';m.scrollLeft=x*i.offsetWidth-m.clientWidth/2;m.scrollTop=y*i.offsetHeight-m.clientHeight/2};
  $('#in').onclick=()=>set(z*1.3);$('#out').onclick=()=>set(z/1.3);if(narrow.matches)set(2);
  m.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.button&&e.target===i){d=[e.clientX+m.scrollLeft,e.clientY+m.scrollTop];m.setPointerCapture(e.pointerId);e.preventDefault();m.focus()}};
  m.onpointermove=e=>{if(d){m.scrollLeft=d[0]-e.clientX;m.scrollTop=d[1]-e.clientY}};m.onpointerup=m.onpointercancel=()=>d=0}}

// ---- places: scrolling brings the light
{const s=$$('.plate');if(s.length&&!calm.matches){let due=0;const ease=t=>t*t*(3-2*t);
  const go=()=>{due=0;const H=innerHeight;for(const e of s){const r=e.getBoundingClientRect();if(r.bottom<-H||r.top>H*1.5)continue;
    const t=(H*.80-r.top)/(H*.62);e.style.setProperty('--r',(22+ease(Math.min(1,Math.max(0,t)))*112).toFixed(1)+'%')}};
  const ask=()=>due||=requestAnimationFrame(go);addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);go()}}

// ---- the diary: cards in the order the visitor asks for
{const pick=$('#order');if(pick){const ol=$('.cards ol'),tiles=$$('.card'),groups=['The land','The castles','The people','The tools'],n=t=>+t.dataset.n,by={old:(a,b)=>n(a)-n(b),new:(a,b)=>n(b)-n(a),group:(a,b)=>groups.indexOf(a.dataset.group)-groups.indexOf(b.dataset.group)||n(a)-n(b)};
  const put=()=>{ol.append(...tiles.sort(by[pick.value]));};
  pick.onchange=()=>{try{sessionStorage.setItem('order',pick.value)}catch(e){}$('.heard').textContent='Order changed: '+pick.selectedOptions[0].textContent.toLowerCase();
    if(calm.matches||!document.startViewTransition)return put();tiles.forEach(t=>t.style.viewTransitionName='t'+t.dataset.n);document.startViewTransition(put).finished.finally(()=>tiles.forEach(t=>t.style.viewTransitionName=''))};
  try{const was=sessionStorage.getItem('order');if(by[was]){pick.value=was;put()}else pick.value='old'}catch(e){}}}

// ---- light on pictures and on the map, drawn by the graphics card. If any of it fails, the plain picture stays.
const picture=async u=>createImageBitmap(await(await fetch(u)).blob());
function card(canvas,frag,alpha=false,vert='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}'){
  const g=canvas.getContext('webgl',{antialias:false,alpha,powerPreference:'low-power'});if(!g)throw 0;
  const program=(vs,fs)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,'precision highp float;'+fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
    g.linkProgram(p);const c={};return{p,u:n=>c[n]??=g.getUniformLocation(p,n)}};
  const quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  const tex=(n,img)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v)};
  const main=program(vert,frag);
  const fill=()=>{g.useProgram(main.p);g.bindBuffer(g.ARRAY_BUFFER,quad);const a=g.getAttribLocation(main.p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0)};
  const size=()=>{const k=Math.min(devicePixelRatio||1,1.6),w=Math.round(canvas.clientWidth*k),h=Math.round(canvas.clientHeight*k);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}g.viewport(0,0,w,h);return[w,h,k]};
  return{g,program,tex,main,fill,size}}
// runs only while the element is on screen and the page is visible
const whileSeen=(el,frame)=>{let on=0,id=0;const tick=t=>{id=0;if(!on||document.hidden)return;if(frame(t/1000)!==false)id=requestAnimationFrame(tick)};const wake=()=>{if(on&&!id)id=requestAnimationFrame(tick)};
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;wake()}).observe(el);document.addEventListener('visibilitychange',wake);addEventListener('resize',wake);return wake};
const flicker=t=>calm.matches?1:1+.05*Math.sin(t*9.1)+.04*Math.sin(t*14.7+1.3)+.03*Math.sin(t*23.3);

for(const box of $$('.torch'))(async()=>{
  const canvas=document.createElement('canvas'),[pic,sky]=await Promise.all([picture(box.dataset.src),picture(box.dataset.sky)]);box.append(canvas);
  const c=card(canvas,`varying vec2 v;uniform sampler2D a,s;uniform vec2 cover,off,px,at;uniform float asp,glow,t;
  float lum(vec2 q){return dot(texture2D(a,q).rgb,vec3(.3,.59,.11));}
  float n2(vec2 q){return fract(sin(dot(floor(q),vec2(41.3,289.1)))*43758.5);}
  float fog(vec2 q){vec2 f=fract(q);f=f*f*(3.-2.*f);return mix(mix(n2(q),n2(q+vec2(1,0)),f.x),mix(n2(q+vec2(0,1)),n2(q+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=v*cover+off;vec3 k=texture2D(a,q).rgb;float sk=texture2D(s,q).r;
    float l=dot(k,vec3(.3,.59,.11));sk=max(sk,smoothstep(.01,.12,sk)*smoothstep(.30,.46,l));vec3 night=mix(vec3(l),k,.35)*vec3(.17,.225,.32);night=mix(night,vec3(l)*vec3(.10,.145,.215)+vec3(.004,.008,.014),sk);
    // the stones catch the light from the side the torch stands on
    vec2 g=vec2(lum(q+vec2(px.x,0))-lum(q-vec2(px.x,0)),lum(q+vec2(0,px.y))-lum(q-vec2(0,px.y)));
    vec2 d=(q-at)*vec2(asp,1.);float depth=mix(.42,1.25,smoothstep(.45,1.,at.y));float r=length(d*vec2(1.,1.35))/depth;
    float fall=1./(1.+12.*r*r+70.*r*r*r*r);float side=1.+dot(g,normalize(d+1e-4))*2.6*smoothstep(0.,.05,r);
    vec3 g3=mix(vec3(l),k,.55);vec3 fire=g3*g3*vec3(2.3,1.42,.66)*1.7+g3*vec3(.60,.36,.15);
    vec3 col=night+fire*fall*clamp(side,.35,1.9)*glow*(1.-sk*.93);
    float m=fog(vec2(q.x*5.+t*.05,q.y*11.))*.6+fog(vec2(q.x*11.-t*.08,q.y*23.))*.4;float low=smoothstep(.40,.56,q.y)*(1.-smoothstep(.56,.80,q.y));
    col+=m*low*(vec3(.030,.040,.052)+vec3(.20,.105,.045)*fall*glow);
    gl_FragColor=vec4((1.-exp(-1.7*pow(col,vec3(.96))))*.92,1.);}`);
  c.tex(0,pic);c.tex(1,sky);
  const way=box.dataset.at.split(' ').map(s=>s.split(',').map(Number)),host=box.parentElement;let at=[...way[0]],want=null,left=0,start=0;
  const wake=whileSeen(box,t=>{start||=t;const[w,h]=c.size(),ia=pic.width/pic.height,ca=w/h,cv=ca>ia?[1,ia/ca]:[ca/ia,1],fx=narrow.matches?.52:.5,off=[(1-cv[0])*fx,(1-cv[1])*.6];
    let to;if(want&&t-left<6)to=[want[0]*cv[0]+off[0],want[1]*cv[1]+off[1]];else{want=null;
      // nobody at the torch: someone walks it slowly up the road and back
      const n=way.length-1,s=calm.matches?1:(1-Math.cos((t-start)*.17))/2*n,i=Math.min(n-1,Math.floor(s)),f=s-i;to=[way[i][0]+(way[i+1][0]-way[i][0])*f+(calm.matches?0:.006*Math.sin(t*1.7)),way[i][1]+(way[i+1][1]-way[i][1])*f]}
    const k=calm.matches?1:.055;at[0]+=(to[0]-at[0])*k;at[1]+=(to[1]-at[1])*k;
    const g=c.g,u=c.main.u;c.fill();g.uniform1i(u('a'),0);g.uniform1i(u('s'),1);g.uniform2f(u('cover'),...cv);g.uniform2f(u('off'),...off);g.uniform2f(u('px'),1.6/pic.width,1.6/pic.height);g.uniform2f(u('at'),...at);g.uniform1f(u('asp'),ia);
    g.uniform1f(u('glow'),flicker(t)*(+box.dataset.glow||1)*(calm.matches?1:Math.min(1,(t-start)/1.8)));g.uniform1f(u('t'),calm.matches?0:t);g.drawArrays(g.TRIANGLES,0,3);box.classList.add('on');return!calm.matches});
  host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();want=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];left=performance.now()/1000;wake()},{passive:true});
})().catch(()=>{});

{const sec=$('.realm');if(sec)(async()=>{
  const view=$('.view',sec),canvas=$('canvas',sec),label=$('.name',sec),items=$$('.over li',sec);
  // the kingdoms stand beside their land; done before the pictures load, so the page does not jump
  const data=await(await fetch('img/places.json')).json(),P=data.places,RATIO=3072/1290;
  const mid=items.map(li=>{const v=P.filter(p=>p[3]==li.dataset.k).map(p=>p[1]);return v.reduce((a,b)=>a+b)/v.length});let mapW,mapH,top;
  const lay=()=>{const W=sec.clientWidth;if(narrow.matches){mapW=W*1.12;mapH=mapW*RATIO*.985;top=0;sec.style.height='';canvas.style.height=mapH+'px';items.forEach(l=>l.style.top='');return}
    canvas.style.height='';mapW=Math.min(W*.66,1500);mapH=mapW*RATIO;top=innerHeight*.12;sec.style.height=mapH+top*2+'px';
    let y=top+$('.intro',sec).offsetHeight+30;for(const[i,l]of items.entries()){y=Math.max(y,top+mid[i]*mapH-l.offsetHeight/2);l.style.top=y+'px';y+=l.offsetHeight+34}
    const over=y-(mapH+top*2)+20;if(over>0)sec.style.height=mapH+top*2+over+'px'};
  lay();new ResizeObserver(lay).observe(document.body);document.fonts?.ready.then(lay);
  if(location.hash)requestAnimationFrame(()=>$(location.hash)?.scrollIntoView());
  const[col,slope]=await Promise.all([picture('img/westeros-colour.jpg'),picture('img/westeros-slopes.jpg')]);
  const c=card(canvas,`varying vec2 v;uniform sampler2D a,s;uniform vec2 scale,off,at;uniform float glow,t;const float R=${RATIO.toFixed(4)};
  void main(){vec2 q=v*scale+off;vec3 sea=vec3(.030,.062,.085);vec2 e=clamp(q,0.,1.);float out_=max(smoothstep(-.012,0.,max(max(-q.x,q.x-1.),q.y-1.)),1.-smoothstep(.040,.075,q.y));
    vec3 k=mix(texture2D(a,e).rgb,sea,out_);vec3 m=texture2D(s,e).rgb;vec2 n=(m.xy-.502)*2.*(1.-out_);float z=sqrt(max(0.,1.-dot(n,n)));
    float moon=max(0.,dot(vec3(n,z),vec3(-.64,-.60,.48)));vec3 col=k*(moon*1.02+.05)*vec3(.50,.66,.92);
    vec2 d=(at-q)*vec2(1.,R);float r=length(d);vec3 L=normalize(vec3(d,.030+.02*m.b));float lit=max(0.,dot(vec3(n,z),L));
    float fall=1./(1.+160.*r*r+2600.*r*r*r*r);vec3 base=max(k,vec3(.02));col+=base*vec3(2.5,1.42,.62)*(lit*1.45+.10)*fall*glow;
    gl_FragColor=vec4(1.-exp(-1.45*pow(col,vec3(.92))),1.);}`);
  const g=c.g;c.tex(0,col);c.tex(1,slope);
  const dots=c.program(`attribute vec4 d;uniform vec2 scale,off;uniform float unit,t,here,seen;varying float o;varying float big;
  void main(){vec2 p=(d.xy-off)/scale;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);big=d.z;float ph=fract(sin(dot(d.xy,vec2(127.1,311.7)))*43758.5);
    float mine=step(abs(d.w-here),.5);float on=smoothstep(0.,.05,seen-d.y+ph*.03);o=on*(.80+.20*sin(t*(2.+ph*3.)+ph*40.))*(d.z>1.5?1.:d.z>.5?.78:.42)*(here<0.?1.:mix(.62,1.3,mine));
    gl_PointSize=unit*(d.z>1.5?26.:d.z>.5?16.:8.)*(1.+.25*mine);}`,
  `varying float o;varying float big;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*26.)*1.5+exp(-r*r*4.5)*.34;a*=smoothstep(1.,.7,r);gl_FragColor=vec4(vec3(1.,.66,.32)*a*o+vec3(.5,.45,.35)*exp(-r*r*60.)*o,1.);}`);
  const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(P.flatMap(p=>p.slice(0,4))),g.STATIC_DRAW);
  let at=[.42,.30],want=null,here=-1,seen=0,over=null,cam=[0,0,1,1];
  const wake=whileSeen(view,t=>{const[w,h,k]=c.size(),cw=canvas.clientWidth,ch=canvas.clientHeight,S=sec.getBoundingClientRect();
    const y0=narrow.matches?-.004*mapH:view.getBoundingClientRect().top-S.top-top,x0=narrow.matches?mapW*.02:0;cam=[x0/mapW,y0/mapH,cw/mapW,ch/mapH];
    // lights come on down to where the visitor has scrolled, and stay on
    const shown=narrow.matches?(innerHeight*.85-canvas.getBoundingClientRect().top)/mapH:cam[1]+cam[3]*.72;seen=calm.matches?2:Math.max(seen,Math.min(1.2,seen+(Math.max(seen,shown)-seen)*.05));
    const home=narrow.matches?[.45,Math.min(.95,Math.max(.05,(innerHeight*.5-canvas.getBoundingClientRect().top)/mapH))]:[.40,cam[1]+cam[3]*.52];
    const to=want?[cam[0]+want[0]*cam[2],cam[1]+want[1]*cam[3]]:home;const e=calm.matches?1:.07;at[0]+=(to[0]-at[0])*e;at[1]+=(to[1]-at[1])*e;
    if(!narrow.matches){let best=1e9;items.forEach((l,i)=>{const r=l.getBoundingClientRect(),q=Math.abs(r.top+r.height/2-innerHeight*.52);l._d=q;if(q<best)best=q});items.forEach(l=>{const y=l._d===best&&best<innerHeight*.4;l.classList.toggle('here',y);if(y&&over===null)here=+l.dataset.k});if(best>=innerHeight*.4&&over===null)here=-1}
    if(over!==null)here=over;
    c.fill();const u=c.main.u;g.disable(g.BLEND);g.uniform1i(u('a'),0);g.uniform1i(u('s'),1);g.uniform2f(u('scale'),cam[2],cam[3]);g.uniform2f(u('off'),cam[0],cam[1]);g.uniform2f(u('at'),...at);g.uniform1f(u('glow'),flicker(t)*1.15);g.uniform1f(u('t'),t);g.drawArrays(g.TRIANGLES,0,3);
    g.useProgram(dots.p);g.bindBuffer(g.ARRAY_BUFFER,buf);const a=g.getAttribLocation(dots.p,'d');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,4,g.FLOAT,false,0,0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
    const v=dots.u;g.uniform2f(v('scale'),cam[2],cam[3]);g.uniform2f(v('off'),cam[0],cam[1]);g.uniform1f(v('unit'),k*Math.max(.62,mapW/950));g.uniform1f(v('t'),calm.matches?0:t);g.uniform1f(v('here'),narrow.matches?-1:here);g.uniform1f(v('seen'),seen);g.drawArrays(g.POINTS,0,P.length);
    return!calm.matches});
  if(calm.matches)addEventListener('scroll',wake,{passive:true});
  items.forEach(l=>{l.onpointerenter=()=>{over=+l.dataset.k;wake()};l.onpointerleave=()=>{over=null;wake()}});
  const move=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;want=[x,y];let best=26,hit=null;
    for(const p of P){if(!p[4])continue;const dx=((p[0]-cam[0])/cam[2])*r.width-(e.clientX-r.left),dy=((p[1]-cam[1])/cam[3])*r.height-(e.clientY-r.top),q=Math.hypot(dx,dy)-(p[2]*3);if(q<best){best=q;hit=[p,dx,dy]}}
    if(hit){label.textContent=hit[0][4]+[', village',', castle',', town'][hit[0][2]];label.style.opacity=1;const X=Math.min(r.width-label.offsetWidth-8,e.clientX-r.left+hit[1]+14);label.style.transform=`translate(${X}px,${e.clientY-r.top+hit[2]-16}px)`}else label.style.opacity=0;wake()};
  view.addEventListener('pointermove',move,{passive:true});view.addEventListener('pointerdown',move,{passive:true});sec.addEventListener('pointerleave',()=>{want=null;label.style.opacity=0;wake()});
})().catch(e=>{sec.classList.add('still')})}

// ---- the Kingsroad, laid through the page from stop to stop. A torch walks it as you scroll, and each stop keeps its light.
{const stops=$$('[data-stop]');if(stops.length)(async()=>{
  const[stone,slope]=await Promise.all([picture('img/road-stones.jpg'),picture('img/road-slopes.jpg')]);
  const canvas=document.createElement('canvas');canvas.id='road';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
  const vert='attribute vec4 p;attribute vec3 q;uniform vec4 box;varying vec2 at,uv,dir;varying float fade;void main(){at=p.xy;uv=p.zw;dir=q.xy;fade=q.z;gl_Position=vec4((p.x-box.x)/box.z*2.-1.,1.-(p.y-box.y)/box.w*2.,0,1);}';
  const c=card(canvas,`varying vec2 at,uv,dir;varying float fade;uniform sampler2D a,s;uniform vec4 lights[10];uniform float unit;
  void main(){vec3 k=texture2D(a,uv).rgb,m=texture2D(s,uv).rgb;float o=smoothstep(.12,.8,m.b)*fade;if(o<.004)discard;
    vec2 n=(m.xy-.502)*2.;n=vec2(n.x*-dir.y+n.y*dir.x,n.x*dir.x+n.y*dir.y);float z=sqrt(max(.05,1.-dot(n,n)));vec3 N=vec3(n,z);
    float l=dot(k,vec3(.3,.59,.11));vec3 col=mix(vec3(l),k,.4)*(max(0.,dot(N,vec3(-.52,-.58,.63)))*.62+.05)*vec3(.40,.52,.70);
    for(int i=0;i<10;i++){vec2 d=(lights[i].xy-at)/unit;float r=dot(d,d);vec3 L=normalize(vec3(d,.30));col+=k*vec3(2.0,1.22,.60)*max(0.,dot(N,L))*lights[i].z/(1.+r*lights[i].w);}
    col=1.-exp(-1.5*col);gl_FragColor=vec4(col*o,o);}`,true,vert);
  const g=c.g;c.tex(0,stone);c.tex(1,slope);for(const n of[0,1]){g.activeTexture(g.TEXTURE0+n);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT)}
  // small flames at the stops
  const dots=c.program('attribute vec3 d;uniform vec4 box;uniform float k,t;varying float o;void main(){gl_Position=vec4((d.x-box.x)/box.z*2.-1.,1.-(d.y-box.y)/box.w*2.,0,1);o=d.z*(.9+.1*sin(t*7.+d.y));gl_PointSize=84.*k;}','varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(exp(-r*r*70.)*1.5+exp(-r*r*6.)*.42)*smoothstep(1.,.7,r)*o;gl_FragColor=vec4(vec3(1.,.68,.34)*a+vec3(.4)*exp(-r*r*110.)*o,a);}');
  const mesh=g.createBuffer(),pts=g.createBuffer();let path=[],lamps=[],count=0,W,U,top=-1e9,H=0,torch=null,runs=[];
  const lay=()=>{W=document.documentElement.clientWidth;const small=narrow.matches;U=small?Math.max(78,W*.13):Math.min(W*.115,210);
    const y=e=>{const r=e.getBoundingClientRect();return[r.top+scrollY,r.bottom+scrollY]},hero=$('.hero'),from=y(hero)[1]-(small?30:110),end=y($('main'))[1]+40;let keys=[];
    // the road stands at one side of each stop and crosses over in the gap before the next
    for(const e of stops){const[a,b]=y(e),v=e.dataset.stop;keys.push({a,b,x:small?.018:v?+v:e.matches('.left')?.655:.345})}
    const X=v=>{if(small)return keys[0].x*W;let i=keys.findIndex(q=>v<q.b);if(i<0)i=keys.length-1;const q=keys[i],p=keys[i-1];if(!p){return q.x*W}
      const mid=(p.b+q.a)/2,n=q.x===p.x?1:Math.max(q.a-p.b+260,Math.abs(q.x-p.x)*W*1.35)/2;const n2=keys[i+1],next=n2&&(q.b+n2.a)/2;
      const s=(m,n,f,t)=>{const u=Math.min(1,Math.max(0,(v-m+n)/(2*n)));return f+(t-f)*u*u*u*(u*(u*6-15)+10)};let x=s(mid,n,p.x,q.x);
      if(n2&&n2.x!==q.x){const n3=Math.max(n2.a-q.b+260,Math.abs(n2.x-q.x)*W*1.35)/2;if(v>next-n3)x=s(next,n3,q.x,n2.x)}return x*W};
    path=[];let L=0;for(let v=from;v<=end;v+=10){const w=small?W*.012:W*.011;path.push([X(v)+w*Math.sin(v/U*.62)+w*.7*Math.sin(v/U*.27+2),v])}
    // evened out, so that no bend is sharper than the road is wide
    for(let r=0;r<6;r++){const s=path.map(p=>p[0]);for(let i=0;i<s.length;i++){let a=0,n=0;for(let j=-6;j<=6;j++){const q=s[Math.min(s.length-1,Math.max(0,i+j))];a+=q;n++}path[i][0]=a/n}}
    const V=[],half=U,sea=$('.realm')&&y($('.realm'));path.forEach((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);dx/=n;dy/=n;if(i)L+=Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]);p[2]=dx;p[3]=dy;
      const f=Math.min(1,(p[1]-from)/(small?120:300),(end-p[1])/260,sea?p[1]<(sea[0]+sea[1])/2?(sea[0]-p[1])/240:(p[1]-sea[1])/240:1);for(const s of[-1,1])V.push(p[0]+dy*half*s,p[1]-dx*half*s,s*.5+.5,L/U/16,dx,dy,Math.max(0,f))});
    count=V.length/7;g.bindBuffer(g.ARRAY_BUFFER,mesh);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);
    const old=lamps;lamps=stops.map((e,i)=>{const[a,b]=y(e),h=$('h3,h2',e),v=h?(y(h)[0]+y(h)[1])/2:(a+b)/2,p=near(v);if(e.id==='houses'||e.matches('.now'))return null;
      const side=small?1:e.matches('.left')||e.matches('.plate')?(e.matches('.left')?1:-1):1;return{x:p[0]+side*p[3]*U*(small?.5:e.matches('.day article')?.58:.72),y:p[1]-side*p[2]*U*(small?.5:e.matches('.day article')?.58:.72),on:old[i]?.on||0}});
    top=-1e9;wake()};
  const near=v=>path[Math.min(path.length-1,Math.max(0,Math.round((v-path[0][1])/10)))];
  const frame=t=>{const vh=innerHeight,k=Math.min(devicePixelRatio||1,1.5);
    // the canvas stands still in the page and only jumps on when the view nears its end, so the stones never swim
    const full=document.body.scrollHeight,h=Math.min(full,Math.round(vh*2));if(H!==h||scrollY<top+vh*.12&&top>0||scrollY+vh>top+h-vh*.12&&top+h<full||scrollY<top||canvas._w!==W){H=h;top=Math.max(0,Math.min(full-h,Math.round(scrollY-vh*.5)));canvas._w=W;canvas.style.top=top+'px';canvas.style.height=h+'px';canvas.width=Math.round(W*k);canvas.height=Math.round(h*k)}
    const goal=scrollY+vh*.56;torch=torch===null||calm.matches||Math.abs(goal-torch)>vh*1.5?goal:torch+(goal-torch)*.09;const p=near(torch),fl=flicker(t);
    const lit=[p[0],torch,1.15*fl*(torch>path[0][1]&&torch<path[path.length-1][1]?1:.0),1.25];
    let live=Math.abs(goal-torch)>1;const show=[];for(const l of lamps){if(!l)continue;const to=calm.matches||torch>l.y-90?1:0;if(to>l.on||calm.matches)l.on=calm.matches?1:Math.min(1,l.on+.03);if(l.y>top-300&&l.y<top+H+300)show.push(l)}
    for(const l of show.sort((a,b)=>Math.abs(a.y-goal)-Math.abs(b.y-goal)).slice(0,9))lit.push(l.x,l.y,.80*l.on*(calm.matches?1:.96+.04*Math.sin(t*8+l.y)),3.2);while(lit.length<40)lit.push(0,-9999,0,1);
    g.viewport(0,0,canvas.width,canvas.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    const P=c.main,u=P.u,box=[0,top,W,H];g.useProgram(P.p);g.uniform1i(u('a'),0);g.uniform1i(u('s'),1);g.uniform4f(u('box'),...box);g.uniform1f(u('unit'),U);g.uniform4fv(u('lights'),lit);
    g.bindBuffer(g.ARRAY_BUFFER,mesh);const a=g.getAttribLocation(P.p,'p'),b=g.getAttribLocation(P.p,'q');g.enableVertexAttribArray(a);g.enableVertexAttribArray(b);g.vertexAttribPointer(a,4,g.FLOAT,false,28,0);g.vertexAttribPointer(b,3,g.FLOAT,false,28,16);
    const f=Math.max(0,Math.floor((top-300-path[0][1])/10)),e=Math.min(count/2,Math.ceil((top+H+300-path[0][1])/10));if(e>f)g.drawArrays(g.TRIANGLE_STRIP,f*2,(e-f)*2);g.disableVertexAttribArray(b);
    g.useProgram(dots.p);g.bindBuffer(g.ARRAY_BUFFER,pts);g.bufferData(g.ARRAY_BUFFER,new Float32Array(show.flatMap(l=>[l.x,l.y,l.on])),g.DYNAMIC_DRAW);const d=g.getAttribLocation(dots.p,'d');g.enableVertexAttribArray(d);g.vertexAttribPointer(d,3,g.FLOAT,false,0,0);g.uniform4f(dots.u('box'),...box);g.uniform1f(dots.u('k'),k);g.uniform1f(dots.u('t'),calm.matches?0:t);g.drawArrays(g.POINTS,0,show.length);
    return!calm.matches};
  let id=0;const tick=t=>{id=0;if(document.hidden)return;if(frame(t/1000)!==false)id=requestAnimationFrame(tick)},wake=()=>{id||=requestAnimationFrame(tick)};
  document.addEventListener('visibilitychange',wake);addEventListener('scroll',wake,{passive:true});let last='';const again=()=>{const n=document.documentElement.clientWidth+'|'+document.body.scrollHeight;if(n!==last){last=n;lay()}};
  new ResizeObserver(again).observe(document.body);again();
})().catch(()=>{$('#road')?.remove()})}
