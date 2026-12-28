// The house's arms on cloth behind its tree. Drawn by the graphics card; without it the tree simply stands on the dark page.
(async()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),main=document.getElementById('main')||document.querySelector('main');
const list=await fetch('banners/list.json').then(r=>r.json()).catch(()=>({})),houses=await fetch('houses.json').then(r=>r.json());
const canvas=document.createElement('canvas');canvas.id='cloth';canvas.setAttribute('aria-hidden','true');
const g=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
const vert='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const frag=`precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec2 size,px;uniform float t,mixed;
float h(vec2 q){float s=.25+.75*q.y;return s*(.5*sin(q.x*7.3+t*.55+sin(q.y*2.1+t*.3)*.8)+.32*sin(q.x*13.1-t*.42+q.y*1.7)+.16*sin(q.x*23.+t*.7+q.y*3.1));}
float n(vec2 q){return fract(sin(dot(floor(q),vec2(12.99,78.23)))*43758.55);}
void main(){float asp=size.x/size.y;vec2 q=vec2((v.x-.5)*asp,v.y);vec2 e=vec2(.004,0.);float z=h(q);vec2 d=vec2(h(q+e)-z,h(q+e.yx)-z)/.004;
 // how much of the drawing shows: at least 84 of its 100 parts in height, more on narrow screens
 float tall=max(.84,min(1.25,.84/max(asp,.01)*.80));vec2 w=vec2((v.x-.5)*asp*tall*.625+.5,(v.y-.5)*tall+.5)+d*vec2(.0045,.0012);
 w=abs(mod(w+1.,2.)-1.);w=1.-abs(1.-w);vec3 k=mix(texture2D(a,w).rgb,texture2D(b,w).rgb,mixed);
 float weave=.94+.06*n(v*px/2.)+.03*sin(v.x*px.x*1.6)*sin(v.y*px.y*1.6);vec3 N=normalize(vec3(-d*.07,1.));
 float moon=max(0.,dot(N,normalize(vec3(-.55,-.45,.70))));vec2 at=vec2(.30+.10*sin(t*.13),.34+.06*sin(t*.17));vec2 m=(at-v)*vec2(asp,1.);vec3 L=normalize(vec3(m,.45));float torch=max(0.,dot(N,L))/(1.+1.7*dot(m,m));
 float l=dot(k,vec3(.3,.59,.11));vec3 c=mix(vec3(l),k,.88)*weave*(moon*vec3(.18,.225,.29)+torch*vec3(.56,.44,.31));
 c=c/(1.+1.9*dot(c,vec3(.3,.59,.11)));vec2 r=abs(v-.5)*2.;float edge=(1.-smoothstep(.62,1.,r.x))*(1.-smoothstep(.70,1.,r.y));c=mix(vec3(.035,.052,.062),c,.25+.75*edge);
 gl_FragColor=vec4(pow(c,vec3(.88)),1.);}`;
let u={},stage=null,key='',fade=1,last=0,id=0,seen=true,ok=false;const tex=[];
if(g)try{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,vert],[g.FRAGMENT_SHADER,frag]]){const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}
  g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  for(const n of['a','b','size','px','t','mixed'])u[n]=g.getUniformLocation(p,n);
  for(const i of[0,1]){tex[i]=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([14,20,23]));for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v)}
  g.uniform1i(u.a,0);g.uniform1i(u.b,1);ok=true}catch(e){}
const paint=document.createElement('canvas');paint.width=1600;paint.height=1000;const pen=paint.getContext('2d');
async function hang(k){const house=houses.find(h=>h.key===k);if(!house)return;let art=null;if(list[k]){art=new Image(1600,1000);art.src=`banners/${k}.svg`;await art.decode().catch(()=>{art=null})}if(k!==key)return;
  pen.fillStyle=house.ground;pen.fillRect(0,0,1600,1000);if(art)pen.drawImage(art,0,0,1600,1000);
  g.activeTexture(g.TEXTURE0);const old=hang.now;if(old){g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,old)}
  g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,paint);hang.now=pen.getImageData(0,0,1600,1000);fade=calm.matches?1:0;wake()}
function draw(ms){id=0;if(!stage||!stage.isConnected||document.hidden||!seen)return;const t=calm.matches?0:ms/1000,dt=Math.min(.1,(ms-last)/1000);last=ms;fade=Math.min(1,fade+dt/.9);
  const w=stage.clientWidth,h=stage.clientHeight,x=stage.offsetLeft+stage.clientLeft,y=stage.offsetTop+stage.clientTop,s=canvas.style,k=Math.min(devicePixelRatio||1,1.5);s.left=x+'px';s.top=y+'px';s.width=w+'px';s.height=h+'px';const W=Math.round(w*k),H=Math.round(h*k);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;g.viewport(0,0,W,H)}
  g.uniform2f(u.size,w,h);g.uniform2f(u.px,w,h);g.uniform1f(u.t,t);g.uniform1f(u.mixed,fade*fade*(3-2*fade));g.drawArrays(g.TRIANGLES,0,3);if(!calm.matches)id=requestAnimationFrame(draw)}
const wake=()=>{if(ok)id||=requestAnimationFrame(draw)},room=new ResizeObserver(wake),eye=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake()});
document.addEventListener('visibilitychange',wake);addEventListener('scroll',wake,{passive:true});
function look(){const s=main.querySelector('.stage');if(!s||s===stage)return;stage=s;room.disconnect();eye.disconnect();seen=true;const k=document.getElementById('pick').value;
  const told=list[k];main.querySelector('.arms')?.remove();if(told){const p=document.createElement('p');p.className='arms';p.textContent=({books:'Arms from the books: ',show:'Arms from the show: '}[told[0]]||'Arms designed for AFOC: ')+told[1];s.after(p)}
  if(ok){main.prepend(canvas);room.observe(s);eye.observe(s);main.classList.add('hung');if(k!==key){key=k;hang(k)}wake()}}
new MutationObserver(look).observe(main,{childList:true});look()})();

// Joins the family trees to the encyclopedia: ?person=id opens that person, and the person's panel and the house's text link back.
(()=>{const enc='../encyclopedia/index.html#',$=i=>document.getElementById(i),link=(h,t)=>{const a=document.createElement('a');a.href=enc+h;a.textContent=t;return a};let houses=null;
const want=new URLSearchParams(location.search).get('person'),panel=$('info');let asked=want;
const look=()=>{if(asked){const e=document.querySelector(`main .p[data-id="${CSS.escape(asked)}"]`);if(e){asked=null;setTimeout(()=>{e.click();e.closest('.stage')&&e.scrollIntoView({block:'center',inline:'center'})},60)}}
  const on=document.querySelector('.p.on[data-id]');if(!panel.hidden&&on&&!panel.querySelector('.enc')){const p=document.createElement('p');p.className='enc';p.append(link('person/'+on.dataset.id,'Read more in the encyclopedia'));panel.append(p)}
  const facts=$('facts'),k=$('pick').value;if(houses&&k&&facts.firstChild&&facts.dataset.enc!==k+facts.childNodes.length){facts.querySelector('.enc')?.remove();const h=houses[k];if(h){const a=link('house/'+h,'This house in the encyclopedia');a.className='enc';facts.append(' ',a)}facts.dataset.enc=k+facts.childNodes.length}};
new MutationObserver(look).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
fetch('../encyclopedia/data.json').then(r=>r.json()).then(d=>{houses={};for(const h of d.houses)if(h.tree&&!houses[h.tree])houses[h.tree]=h.k;look()}).catch(()=>{});look()})();
