{
const $=i=>document.getElementById(i),cv=$('v'),Q=new URLSearchParams(location.search),gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
if(!gl)$('carga').innerHTML='<b>Este navegador no puede mostrar el paseo</b><p>Probá en Chrome o Safari actualizado.</p>';
else iniciar().catch(e=>{console.error(e);$('carga').style.display='grid';$('carga').innerHTML='<b>No se pudo cargar el paseo</b><p>Revisá la conexión y volvé a entrar.</p>'});
async function iniciar(){
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,tactil=matchMedia('(pointer:coarse)').matches,chico=tactil||Math.min(innerWidth,innerHeight)<600,R=Math.PI/180;
$('gestos').innerHTML=(tactil?[['Arrastrá','para mirar'],['Pellizcá','para acercarte o alejarte'],['Tocá el piso','para caminar hasta ahí']]:[['Arrastrá','para mirar'],['Rueda','para acercarte o alejarte'],['Clic en el piso','para caminar hasta ahí'],['Flechas o WASD','para caminar']]).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
// ---------- descarga con progreso
let baj=0;const base=['luz.bin','t0.jpg','t1.jpg','t2.jpg','t3.jpg','t4.jpg','t5.jpg','n0.jpg','n1.jpg','n2.jpg','n3.jpg','n4.jpg','n5.jpg','cielo-dia.jpg','cuarto-dia.jpg'],tot=base.reduce((s,f)=>s+PESO[f],0);
const barra=()=>{const i=$('ba');if(i)i.firstChild.style.width=Math.min(100,baj/tot*88)+'%'};
const baja=async(f,c)=>{const r=await fetch('a/'+f);if(!r.ok)throw Error(f);const b=await r.arrayBuffer();if(c){baj+=PESO[f];barra()}return b};
const foto=b=>new Promise((s,x)=>{const i=new Image,l=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));i.onload=()=>{URL.revokeObjectURL(l);s(i)};i.onerror=x;i.src=l});
const arch=Object.fromEntries(await Promise.all(base.map(async f=>{const b=await baja(f,true);return[f,f.endsWith('jpg')?await foto(b):new Uint8Array(b)]})));
const resp=()=>new Promise(r=>setTimeout(r,0));
// ---------- programas
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)}};
const PM=prog(VM,FM),PG=prog(VG,FG),PS=prog(VS2,FS2),PC=prog(VQ,FC2),PP=prog(VQ,FP);
const an=gl.getExtension('EXT_texture_filter_anisotropic');
const par=(t,mn,mg,ws,wt)=>{gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,mg);gl.texParameteri(t,gl.TEXTURE_WRAP_S,ws);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wt)};
const t2=(im,ws)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);par(gl.TEXTURE_2D,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,ws,gl.CLAMP_TO_EDGE);return t};
const capas=(ns,w,h)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(w)+1,gl.RGBA8,w,h,ns.length);ns.forEach((n,i)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(arch[n],0,0,w,h);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,c)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);par(gl.TEXTURE_2D_ARRAY,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.REPEAT,gl.REPEAT);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,chico?4:8);return t};
const TA=capas([0,1,2,3,4,5].map(i=>`t${i}.jpg`),2048,512),TN=capas([0,1,2,3,4,5].map(i=>`n${i}.jpg`),1024,256);await resp();
// ---------- mallas y luz calculada
const sube=m=>{const v=gl.createBuffer(),i=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),gl.STATIC_DRAW);const o={v,i,n:m.i.length,nv:m.n};let r=0,y0=1e9,y1=-1e9;for(let k=0;k<m.v.length;k+=12){r=Math.max(r,Math.hypot(m.v[k],m.v[k+2]));y0=Math.min(y0,m.v[k+1]);y1=Math.max(y1,m.v[k+1])}o.r=r;o.y0=y0;o.y1=y1;return o};
const vao=(g,lz)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,g.v);for(const[l,n,o]of[[0,3,0],[1,3,12],[2,2,24],[3,4,32]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,48,o)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i);if(lz)gl.enableVertexAttribArray(4);gl.bindVertexArray(null);return{...g,a,lz}};
const lb=arch['luz.bin'];let of=0;const parte={};for(const[n,c]of PARTES){parte[n]=[of,c];of+=c}
const luzde=(n,g)=>{const[o,c]=parte[n];if(c!=g.nv)console.warn('luz no coincide',n,c,g.nv);const b=gl.createBuffer(),d=new Uint8Array(g.nv*12).fill(90),m=Math.min(c,g.nv);for(let i=0;i<m;i++)for(let k=0;k<3;k++)for(let j=0;j<3;j++)d[i*12+k*4+j]=lb[(o+i)*9+k*3+j];gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
let c=cabana();const cb=sube(c.B),ct=sube(c.T),cvid=sube(c.V);c=null;await resp();let e=cabana('emma');const eb=sube(e.B),et=sube(e.T),ev=sube(e.V);e=null;await resp();const pq=sube(parque());await resp();
const O0=[0,.3,0];const OB=[[vao(cb,luzde('ob',cb)),O0],[vao(ct,luzde('ot',ct)),O0],[vao(cb,luzde('sb',cb)),SOFIA],[vao(ct,luzde('st',ct)),SOFIA],[vao(eb,luzde('eb',eb)),EMMA],[vao(et,luzde('et',et)),EMMA],[vao(pq,luzde('p',pq)),[0,0,0]]];
const VI=[[vao(cvid),O0],[vao(cvid),SOFIA],[vao(ev),EMMA]];
const AR=[0,1,2,3,4,5].map(t=>vao(sube(arbol(t))));await resp();
const COP=[[2.7,1.9,1.9],[2.6,2.6,2.7],[5,1.1,5],[4.5,1.3,5],[.9,1.6,1.3],[2.6,2.6,2.7]];
const SG=chico?11:15,GR=vao(sube(cesped(chico?42000:90000,SG)));
{const i=$('ba');if(i)i.firstChild.style.width='96%'}await resp();
// máscara: dónde crece el pasto
const NM=400,mk=new Uint8Array(NM*NM);for(let j=0;j<NM;j++)for(let i=0;i<NM;i++)mk[j*NM+i]=libre(-16+(i+.5)*50/NM,-12+(j+.5)*50/NM,.03)?255:0;
const dato=(d,w,h,f,fo)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,f,w,h,0,fo,gl.UNSIGNED_BYTE,d);par(gl.TEXTURE_2D,gl.LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE,gl.CLAMP_TO_EDGE);return t};
const TK=dato(mk,NM,NM,gl.R8,gl.RED),so=parte.suelo[0],TS={};['dia','tarde','noche'].forEach((n,k)=>{const d=new Uint8Array(40000*3);for(let i=0;i<40000;i++)for(let j=0;j<3;j++)d[i*3+j]=lb[(so+i)*9+k*3+j];TS[n]=dato(d,200,200,gl.RGB8,gl.RGB)});
const TC={dia:t2(arch['cielo-dia.jpg'],gl.REPEAT)},TR={dia:t2(arch['cuarto-dia.jpg'],gl.CLAMP_TO_EDGE)};
// ---------- matrices
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},persp=(f,as,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])};
const mira=(e,d)=>{const z=norm(d.map(v=>-v)),x=norm(cross([0,1,0],z)),y=cross(z,x),t=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,t(x),t(y),t(z),1])};
const inv=m=>{const a=Array.from(m),b=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let i=0;i<4;i++){let p=i;for(let k=i;k<4;k++)if(Math.abs(a[k*4+i])>Math.abs(a[p*4+i]))p=k;for(let j=0;j<4;j++){[a[i*4+j],a[p*4+j]]=[a[p*4+j],a[i*4+j]];[b[i*4+j],b[p*4+j]]=[b[p*4+j],b[i*4+j]]}const d=a[i*4+i];for(let j=0;j<4;j++){a[i*4+j]/=d;b[i*4+j]/=d}for(let k=0;k<4;k++)if(k!=i){const f=a[k*4+i];for(let j=0;j<4;j++){a[k*4+j]-=f*a[i*4+j];b[k*4+j]-=f*b[i*4+j]}}}return new Float32Array(b)};
// ---------- sombras del sol
const SM=chico?2048:4096,sT=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,sT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);par(gl.TEXTURE_2D,gl.LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
const sF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sT,0);gl.drawBuffers([gl.NONE]);
let W=0,H=0,ms,rs,cT,esc=Math.min(devicePixelRatio||1,chico?1.7:1.5);if(Q.has('e'))esc=+Q.get('e');const vacio=gl.createVertexArray();
function tam(){const w=Math.max(2,Math.round(cv.clientWidth*esc)),h=Math.max(2,Math.round(cv.clientHeight*esc));if(w==W&&h==H)return;W=cv.width=w;H=cv.height=h;if(cT)gl.deleteTexture(cT);for(const f of[ms,rs])if(f){f.r&&f.r.forEach(r=>gl.deleteRenderbuffer(r));gl.deleteFramebuffer(f.f)}
 cT=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,cT);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(W,H)))+1,gl.RGBA8,W,H);par(gl.TEXTURE_2D,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE,gl.CLAMP_TO_EDGE);
 const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),F=()=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);return f},rb=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);return r};
 ms={f:F()};ms.r=[rb(gl.RGBA8,gl.COLOR_ATTACHMENT0),rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT)];rs={f:F()};gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cT,0)}
// ---------- el lugar: paredes, muebles y alturas (coordenadas de cada cabaña)
const OJO=1.62,g=.1;
const PAR_=[[0,3.6,WR,3.6],[-WL,-3.6,WR,-3.6],[-WL,-3.6,-WL,1.2],[WR,-3.6,WR,3.6],[-WL,1.2,-1.04,1.2],[-.18,1.2,0,1.2],[0,.3,0,3.6],[.89,.3,WR,.3],[0,.3,.05,.3],[.95,-1.7,WR,-1.7],[.95,-1.7,.95,.3]].map(([a,b,c,d])=>[a-g,b-g,c+g,d+g]);
const MU=[[-2.0,-1.35,-.88,-.55],[-WL,-3.6,-1.4,-2.62],[-WL,-3.6,-2.45,-1.6],[.35,-3.6,WR,-2.9],[2.95,-2.3,WR,-1.8],[1.55,1.12,WR,2.62],[0,2.2,.55,3.3],[3.05,.5,WR,.95],[-1.3,-3.1,-1.0,-2.8],[.08,.44,.2,1.22],[-1.08,.3,-.98,1.1],[-1.4,2.0,-.2,3.0]],EM=[[-WL-g,-3.7,WR+g,1.3],[0,1.2,WR+g,3.7]];
const CI=[[-6.3,2.3,.55],[SOFIA[0]+.6,10.7,.6],[8.4,-6.3,.8]];for(const a of ARB)if(a[0]==0)CI.push([a[1],a[2],.16*a[4]+.05]);
const loc=(x,z)=>{for(const[o,k]of[[O0,0],[SOFIA,1],[EMMA,2]]){const a=x-o[0],b=z-o[2];if(a>-4.6&&a<4.6&&b>-4.6&&b<5.2)return[a,b,k]}return null};
const dentroDe=(a,b)=>(a>-WL&&a<WR&&b>-3.6&&b<1.2)||(a>0&&a<WR&&b>0&&b<3.6);
const piso=(x,z)=>{const l=loc(x,z);if(l){const[a,b]=l;if(dentroDe(a,b)||(a>-WL-.1&&a<WR+.1&&b>-3.7&&b<1.3))return .3;if(a>-2.15&&a<.05&&b>=1.2&&b<3.72)return .27;if(a>-2.2&&a<-.9&&b>=3.72&&b<4.6)return .27*(4.6-b)/.88}return 0};
const solido=(x,z,r=.19)=>{const l=loc(x,z);if(l){const[a,b,k]=l,t=(q,m)=>a>q[0]-m&&a<q[2]+m&&b>q[1]-m&&b<q[3]+m;if(k==2){if(EM.some(q=>t(q,r)))return true}else{if(PAR_.some(q=>t(q,r)))return true;if(MU.some(q=>t(q,r*.6)))return true}if(Math.hypot(a+1.98,b-3.5)<.1+r)return true}
 for(const q of CI)if(Math.hypot(x-q[0],z-q[1])<q[2]+r)return true;const u=x-PIL[0],v=z-PIL[1],p=u*Math.cos(PG)-v*Math.sin(PG),w=u*Math.sin(PG)+v*Math.cos(PG);if(Math.pow(Math.abs(p)/3.6,3.6)+Math.pow(Math.abs(w)/1.43,3.6)<1)return true;return Math.hypot(x-9,z-7)>40};
const volumen=(x,y,z)=>{const l=loc(x,z);return l&&l[0]>-WL-.95&&l[0]<WR+.8&&l[1]>-4.3&&l[1]<4.4&&y<5};
// ---------- cámara libre
let ojo=[4.2,OJO,13.2],yaw=-14*R,pit=-1*R,vy=0,vp=0,av=0,meta=null,trab=0,usado=false,mo='dia';
const alt=()=>ojo[1]-piso(ojo[0],ojo[2])-OJO,adentro=()=>{const l=loc(ojo[0],ojo[2]);return l&&l[2]<2&&dentroDe(l[0],l[1])&&ojo[1]<3?(l[0]>0&&l[1]>.3?2:1):0};
const mirar=()=>[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];
function mover(dx,dy,dz){let[x,y,z]=ojo;const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06)),arr=y-piso(x,z)>OJO+.5;let anduvo=0;
 for(let i=0;i<n;i++){const a=x+dx/n,b=z+dz/n;const no=(p,q)=>arr?volumen(p,y,q)||Math.hypot(p-9,q-7)>40:solido(p,q);if(!no(a,b)){x=a;z=b;anduvo++}else if(!no(a,z)){x=a;anduvo+=.5}else if(!no(x,b)){z=b;anduvo+=.5}else break}
 ojo[0]=x;ojo[2]=z;const f=piso(x,z)+OJO;let ny=Math.min(22,Math.max(f,y+dy));if(adentro()||(loc(x,z)&&!arr&&piso(x,z)>0))ny=f;else if(volumen(x,ny,z)&&y>=5)ny=5;ojo[1]=arr||dy?ny:y;return anduvo/n}
// acercarse o alejarse: adentro caminás; afuera, al alejarte también subís
function acercar(k){const d=mirar(),h=Math.hypot(d[0],d[2])||1;if(adentro()){mover(d[0]/h*k,0,d[2]/h*k);return}const a=alt();let up=0;if(k<0)up=-k*(.32+Math.max(0,-d[1])*.6);else if(a>.02)up=-Math.min(a,k*(.25+Math.max(0,-d[1])*1.1));const m=k*(1+a*.12);mover(d[0]/h*m,up*(1+a*.08),d[2]/h*m);const da=alt()-a;pit=Math.max(-1.35,Math.min(1.35,pit-da*(da>0?.045:.045)))}
// tocar el piso: caminar hasta ahí
function tocar(px,py){const r=cv.getBoundingClientRect(),x=(px-r.left)/r.width*2-1,y=1-(py-r.top)/r.height*2,a=[0,1].map(z=>{const o=[],v=[x,y,z*2-1,1];for(let i=0;i<4;i++)o[i]=IV[i]*v[0]+IV[4+i]*v[1]+IV[8+i]*v[2]+IV[12+i];return o.slice(0,3).map(q=>q/o[3])}),d=norm(sub(a[1],a[0]));let p=[...ojo],bueno=null;
 for(let i=0;i<900;i++){p=p.map((q,j)=>q+d[j]*.05);if(p[1]<=piso(p[0],p[2])+.02){bueno=[p[0],p[2]];break}if(p[1]<2.6&&alt()<1&&solido(p[0],p[2],0)&&!pared_baja(p)){bueno=[p[0]-d[0]*.5,p[2]-d[2]*.5];break}}
 if(bueno){meta=bueno;trab=0;marca=[...bueno,1]}}
const pared_baja=p=>{const l=loc(p[0],p[2]);if(!l)return p[1]>1.1;return p[1]>1.25&&!PAR_.some(q=>l[0]>q[0]&&l[0]<q[2]&&l[1]>q[1]&&l[1]<q[3])};
let marca=null,IV=new Float32Array(16);
// ---------- gestos
const D=new Map;let pz=0,cx=0,cy=0,mv=0,t0=0;const toco=()=>{if(!usado){usado=true;$('ayuda').style.opacity=0}};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);D.set(e.pointerId,[e.clientX,e.clientY]);if(D.size==1){mv=0;t0=e.timeStamp}else mv=99;vy=vp=0;pz=0};
cv.onpointerup=cv.onpointercancel=e=>{const q=D.get(e.pointerId);D.delete(e.pointerId);pz=0;if(q&&e.type=='pointerup'&&mv<9&&e.timeStamp-t0<350){toco();tocar(e.clientX,e.clientY)}};
cv.onpointermove=e=>{const q=D.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];D.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);if(mv>9)toco();
 if(D.size==1){const s=(FV*R)/cv.clientHeight*1.1;vy=-dx*s;vp=dy*s;yaw+=vy;pit=Math.max(-1.35,Math.min(1.35,pit+vp))}
 else{const[a,b]=[...D.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(pz){meta=null;acercar(Math.log(d/pz)*(adentro()?2.6:5.5));const s=.006*(1+alt()*.3);mover(-Math.cos(yaw)*(mx-cx)*s,0,-Math.sin(yaw)*(mx-cx)*s)}pz=d;cx=mx;cy=my}};
cv.addEventListener('wheel',e=>{e.preventDefault();toco();meta=null;av-=Math.max(-120,Math.min(120,e.deltaY))*(adentro()?.0045:.011)},{passive:false});
const T={};addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(/^(arrow|[wasd]$)/.test(k)&&!e.ctrlKey&&!e.metaKey&&document.activeElement.tagName!='BUTTON'){T[k]=1;toco();meta=null;e.preventDefault()}});addEventListener('keyup',e=>delete T[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in T)delete T[k]});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// ---------- momento del día
const fund=async f=>{$('negro').style.opacity=1;await new Promise(r=>setTimeout(r,260));await f();$('negro').style.opacity=0};
let LV=null;function ponluz(n){mo=n;const k={dia:0,tarde:1,noche:2}[n];for(const[o]of OB){gl.bindVertexArray(o.a);gl.bindBuffer(gl.ARRAY_BUFFER,o.lz);gl.vertexAttribPointer(4,3,gl.UNSIGNED_BYTE,true,12,k*4)}gl.bindVertexArray(null);for(const b of document.querySelectorAll('[data-e]'))b.setAttribute('aria-pressed',b.dataset.e==n);
 const S=LUZ[n].sol,c0=[9,0,7],r=24,v=mira(c0.map((q,i)=>q+S[i]*60),S.map(x=>-x));LV=mul(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-1/60,0,0,0,-1,1]),v);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.viewport(0,0,SM,SM);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u('vp'),false,LV);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.2,2);
 for(const[o,p]of OB){if(o===OB[6][0])continue;dib(PS,o,p)}dib(PS,OB[6][0],[0,-.0,0]);for(const a of ARB)if(Math.hypot(a[1]-9,a[2]-7)<34)dib(PS,AR[a[0]],[a[1],0,a[2]],a[3],a[4]);gl.disable(gl.POLYGON_OFFSET_FILL)}
async function momento(n){if(n==mo)return;const f=[];if(!TC[n])f.push(baja(`cielo-${n}.jpg`).then(foto).then(i=>TC[n]=t2(i,gl.REPEAT)),baja(`cuarto-${n}.jpg`).then(foto).then(i=>TR[n]=t2(i,gl.CLAMP_TO_EDGE)));await fund(async()=>{await Promise.all(f);ponluz(n);exA=0})}
for(const b of document.querySelectorAll('[data-e]'))b.onclick=()=>{momento(b.dataset.e).catch(()=>{$('negro').style.opacity=0});cv.focus({preventScroll:true})};
const dib=(p,o,q,r=0,s=1)=>{gl.uniform3f(p.u('off'),q[0],q[1],q[2]);gl.uniform2f(p.u('rs'),r,s);gl.bindVertexArray(o.a);gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_INT,0)};
// ---------- atajos (opcionales)
const LU={'Entrada':[4.2,13.2,-14,-1],'Cabaña Olivia':[1.4,9.4,-16,1],'Living':[.35,-1.9,-72,-8],'Cocina':[.6,-2.1,72,-12],'Dormitorio':[.95,1.0,133,-14],'Cabaña Sofía':[9.2,9.2,8,1],'Pileta':[8.7,20.3,10,-8],'Desde arriba':[9,27,-3,-27,14]};
const ir=n=>fund(()=>{const[x,z,y,p,h]=LU[n];ojo=[x,piso(x,z)+OJO+(h||0),z];yaw=y*R;pit=p*R;meta=null;av=0;exA=0});
$('lug').innerHTML=Object.keys(LU).map(n=>`<button>${n}</button>`).join('');$('lug').onclick=e=>{const b=e.target.closest('button');if(b){toco();ir(b.textContent);cerrar()}};const cerrar=()=>{$('lug').hidden=true;$('lugares').setAttribute('aria-expanded',false)};
$('lugares').onclick=()=>{const h=$('lug').hidden=!$('lug').hidden;$('lugares').setAttribute('aria-expanded',!h)};
const donde=()=>{const l=loc(ojo[0],ojo[2]);if(ojo[1]>4)return'Colón, Entre Ríos';if(l){const n=['Cabaña Olivia','Cabaña Sofía','Cabaña Emma, todavía no habilitada'][l[2]],[a,b]=l;if(l[2]<2&&dentroDe(a,b))return n+': '+(a>0&&b>.3?'dormitorio, somier de 2½ plazas':a>.2&&b<-1.2?'cocina':'living, cucheta en L para los chicos');if(l[2]<2&&a>-2.2&&a<.1&&b>1.2&&b<3.8)return n+': galería';return n}const p=Math.hypot(ojo[0]-PIL[0],ojo[2]-PIL[1]);if(p<6)return'Pileta';if(Math.hypot(ojo[0]+6.3,ojo[2]-2.3)<2.6)return'Parrilla de Olivia';if(Math.hypot(ojo[0]-SOFIA[0]-.6,ojo[2]-10.7)<2)return'Parrilla de Sofía';return'Colón, Entre Ríos'};
// ---------- cuadro
let ant=0,exA=0,kC=.15,FV=60,lento=0,cn=0,ult='';
function cuadro(t){tam();const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;const E=LUZ[mo];
 // andar
 const k=(T.w||T.arrowup?1:0)-(T.s||T.arrowdown?1:0),l=(T.d?1:0)-(T.a?1:0),gi=(T.arrowright?1:0)-(T.arrowleft?1:0),ve=2.4*(1+alt()*.35);yaw+=gi*dt*1.5;if(k||l)mover((Math.sin(yaw)*k+Math.cos(yaw)*l)*ve*dt,0,(-Math.cos(yaw)*k+Math.sin(yaw)*l)*ve*dt);
 if(Math.abs(av)>.001){const s=av*Math.min(1,dt*9);acercar(s);av-=s}
 if(meta){const dx=meta[0]-ojo[0],dz=meta[1]-ojo[2],d=Math.hypot(dx,dz),v=Math.min(d,(quieto?30:2.6+Math.max(0,d-4)*.7)*Math.min(1,d*1.6+.25)*dt);if(d<.12)meta=null;else{const a=mover(dx/d*v,alt()>.05?-Math.min(alt(),v*alt()/Math.max(d,.5)*1.6):0,dz/d*v);if(a<.35){trab+=dt;if(trab>.35)meta=null}else trab=0}}
 if(!D.size&&!quieto){yaw+=vy;pit=Math.max(-1.35,Math.min(1.35,pit+vp));const q=Math.exp(-dt*6);vy*=q;vp*=q}
 const f=piso(ojo[0],ojo[2])+OJO;if(ojo[1]<f+.5||adentro())ojo[1]+=(f-ojo[1])*Math.min(1,dt*9);
 const ad=adentro(),D3=mirar(),as=W/H;FV=as<1?(ad?84:72):(ad?64:52);const P=persp(FV*R,as,.05,220),VP=mul(P,mira(ojo,D3));IV=inv(VP);
 const eo=E.ex[ad];{const p=exA?Math.min(1,dt*2.6):1,ko=ad?(mo=='dia'?.42:.28):.28;exA=exA?Math.exp(Math.log(exA)+(Math.log(eo)-Math.log(exA))*p):eo;kC+=(ko-kC)*p}
 const vis=(x,y,z,r)=>{for(let i=0;i<4;i++){const s=i&1?-1:1,j=i>>1,a=[0,1,2,3].map(q=>VP[q*4+3]+s*VP[q*4+j]),n=Math.hypot(a[0],a[1],a[2]);if((a[0]*x+a[1]*y+a[2]*z+a[3])/n<-r)return false}return true};
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 const tx=(i,o,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(o,x)};tx(0,gl.TEXTURE_2D,sT);tx(1,gl.TEXTURE_2D_ARRAY,TA);tx(2,gl.TEXTURE_2D_ARRAY,TN);tx(3,gl.TEXTURE_2D,TC[mo]);tx(4,gl.TEXTURE_2D,TR[mo]);tx(5,gl.TEXTURE_2D,TS[mo]);tx(6,gl.TEXTURE_2D,TK);
 const com=p=>{gl.useProgram(p.p);const u=p.u;gl.uniformMatrix4fv(u('vp'),false,VP);gl.uniformMatrix4fv(u('lvp'),false,LV);gl.uniform3fv(u('eye'),ojo);gl.uniform3fv(u('sol'),E.sol);gl.uniform3fv(u('luz'),E.luz);gl.uniform3fv(u('cz'),E.cz);gl.uniform3fv(u('ch'),E.ch);gl.uniform1f(u('noche'),E.noche);gl.uniform1f(u('foco'),E.foco);gl.uniform1f(u('tm'),quieto?0:t/1000);gl.uniform1f(u('ex'),exA);gl.uniform1f(u('kc'),kC);gl.uniform1f(u('ml'),E.ml);gl.uniform1f(u('ms'),E.ml);gl.uniform1f(u('mc'),E.mc);gl.uniform1f(u('mr'),E.mr);gl.uniform1f(u('sm'),SM);gl.uniform1i(u('sh'),0);gl.uniform1i(u('ta'),1);gl.uniform1i(u('tn'),2);gl.uniform1i(u('tc'),3);gl.uniform1i(u('tr'),4);gl.uniform1i(u('ts'),5);gl.uniform1i(u('mk'),6)};
 com(PM);gl.uniform3fv(PM.u('sofia'),SOFIA);gl.uniform3fv(PM.u('emma'),EMMA);gl.uniform1i(PM.u('dentro'),ad?1:0);gl.uniform1f(PM.u('arb'),0);
 for(const[o,p]of OB)if(o===OB[6][0]||vis(p[0],2,p[2],6.2))dib(PM,o,p);
 gl.uniform1f(PM.u('arb'),1);for(const a of ARB){const lj=Math.hypot(a[1]-ojo[0],a[2]-ojo[2]);const ti=a[0]==1&&(lj>26||Math.hypot(a[1]-9,a[2]-7)>31)?5:a[0],o=AR[ti],h=(o.y0+o.y1)/2*a[4];if(!vis(a[1],h,a[2],Math.hypot(o.r,(o.y1-o.y0)/2)*a[4]))continue;gl.uniform3fv(PM.u('cop'),COP[ti]);dib(PM,o,[a[1],0,a[2]],a[3],a[4])}
 if(ojo[1]<9){com(PG);gl.uniform1f(PG.u('S'),SG);gl.bindVertexArray(GR.a);gl.drawElements(gl.TRIANGLES,GR.n,gl.UNSIGNED_INT,0)}
 com(PC);gl.uniformMatrix4fv(PC.u('ivp'),false,IV);gl.bindVertexArray(vacio);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 gl.useProgram(PM.p);gl.uniform1f(PM.u('arb'),0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const[o,p]of VI)if(vis(p[0],2,p[2],6.2))dib(PM,o,p);gl.depthMask(true);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rs.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(PP.p);tx(7,gl.TEXTURE_2D,cT);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(PP.u('cl'),7);gl.uniform1f(PP.u('br'),1+E.noche*.9);gl.bindVertexArray(vacio);gl.drawArrays(gl.TRIANGLES,0,3);
 const d=donde();if(d!=ult)$('donde').textContent=ult=d;
 cn++;if(cn>25&&!Q.has('e')){lento=lento*.94+(dt>.036?1:0)*.06;if(lento>.6&&esc>.75){esc*=.84;lento=0;cn=0}}}
ponluz('dia');if(Q.get('hora')&&LUZ[Q.get('hora')])await momento(Q.get('hora'));
if(Q.has('prueba')){self.foto=async(m,x,h,z,y,p)=>{if(m!=mo)await momento(m);ojo=[x,piso(x,z)+OJO+h,z];yaw=y*R;pit=p*R;exA=0;vy=vp=0;cuadro(performance.now());gl.finish();return cv.toDataURL('image/jpeg',.92)};self.est=()=>({ojo,yaw,pit,meta,ad:adentro()});cuadro(0)}
if(!Q.has('prueba')||Q.has('vivo')){const b=t=>{if(!document.hidden)cuadro(t);requestAnimationFrame(b)};requestAnimationFrame(b)}
$('carga').style.opacity=0;setTimeout(()=>$('carga').remove(),700);setTimeout(()=>{$('ayuda').style.opacity=0},9000);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),500)})}
}
