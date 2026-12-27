{
const $=i=>document.getElementById(i),cv=$('v'),Q=new URLSearchParams(location.search);
const gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
if(!gl){$('carga').innerHTML='<b>Este navegador no puede mostrar el 3D</b><p>Probá abrirlo en Chrome o Safari actualizado.</p>'}
else setTimeout(iniciar,60);
function iniciar(){
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,chico=Math.min(innerWidth,innerHeight)<600;
// celulares de gama baja (por ejemplo Galaxy A06): menos píxeles, sin antialias, sin oclusión, menos pasto y dibujo solo al tocar
const Qp=new URLSearchParams(location.search),gpu=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),x=g&&g.getExtension('WEBGL_debug_renderer_info');const r=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';g&&g.getExtension('WEBGL_lose_context')?.loseContext();return r}catch(e){return''}})();
let ligero=Qp.has('liviano')||(!Qp.has('pleno')&&(/Mali-(G5|G3|T)|PowerVR|Adreno \(TM\) (3|4|5|60|61)/i.test(gpu)||(navigator.deviceMemory&&navigator.deviceMemory<=4)||(chico&&(navigator.hardwareConcurrency||8)<=4)));
let toque=performance.now();const pedir=()=>{toque=performance.now()};
for(const ev of['pointerdown','pointermove','wheel','keydown','input','resize','message'])addEventListener(ev,pedir,true);
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)}};
let PM;try{PM=prog(VS,FS)}catch(e){console.warn('look nuevo no compiló',e);PM=prog(VS,FS0)}const PS=prog(VS,FSS),PK=prog(VQ,FSK),PA=prog(VQ,FAO),PC=prog(VQ,FC),PL=prog(VQ,FCL);
const subir=m=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24],[3,4,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,48,o)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),gl.STATIC_DRAW);gl.bindVertexArray(null);const n=m.i.length;m.v=m.i=null;return{a,n}};
const cab=cabana(),em=cabana('emma'),G={ecab:subir(em.B),etec:subir(em.T),evid:subir(em.V),cab:subir(cab.B),techo:subir(cab.T),vid:subir(cab.V),par:subir(parque()),pas:subir(pasto(ligero?16000:chico?52000:95000)),a0:subir(arbol(0)),a1:subir(arbol(1)),a2:subir(arbol(2)),a3:subir(arbol(3)),a4:subir(arbol(4))};
// matrices
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const persp=(f,as,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])};
const mira=(e,d)=>{const z=norm(d.map(v=>-v)),x=norm(cross([0,1,0],z)),y=cross(z,x),t=a=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,t(x),t(y),t(z),1])};
const inv=m=>{const a=Array.from(m),b=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let i=0;i<4;i++){let p=i;for(let k=i;k<4;k++)if(Math.abs(a[k*4+i])>Math.abs(a[p*4+i]))p=k;for(let j=0;j<4;j++){[a[i*4+j],a[p*4+j]]=[a[p*4+j],a[i*4+j]];[b[i*4+j],b[p*4+j]]=[b[p*4+j],b[i*4+j]]}const d=a[i*4+i];for(let j=0;j<4;j++){a[i*4+j]/=d;b[i*4+j]/=d}for(let k=0;k<4;k++)if(k!=i){const f=a[k*4+i];for(let j=0;j<4;j++){a[k*4+j]-=f*a[i*4+j];b[k*4+j]-=f*b[i*4+j]}}}return new Float32Array(b)};
// mapa de sombras
const SM=2048,sT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const sF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sT,0);gl.drawBuffers([gl.NONE]);
let W=0,H=0,ms,rs,ao,cT,dT,aT,esc=ligero?Math.min(devicePixelRatio||1,2):Math.min(devicePixelRatio||1,chico?1.75:1.5);if(Q.has('e'))esc=+Q.get('e');
const vacio=gl.createVertexArray();
function tam(){const w=Math.max(2,Math.round(cv.clientWidth*esc)),h=Math.max(2,Math.round(cv.clientHeight*esc));if(w==W&&h==H)return;W=cv.width=w;H=cv.height=h;
 for(const t of[cT,dT,aT])t&&gl.deleteTexture(t);for(const f of[ms,rs,ao])f&&(f.r&&f.r.forEach(r=>gl.deleteRenderbuffer(r)),gl.deleteFramebuffer(f.f));
 const tex=(f,l,w,h,m)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,l,f,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f==gl.RGBA8?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 cT=ligero?tex(gl.RGBA8,1,W,H,gl.LINEAR):tex(gl.RGBA8,Math.floor(Math.log2(Math.max(W,H)))+1,W,H,gl.LINEAR_MIPMAP_LINEAR);dT=tex(gl.DEPTH_COMPONENT24,1,W,H,gl.NEAREST);aT=tex(gl.RGBA8,1,W>>1||1,H>>1||1,gl.LINEAR);
 const fb=()=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);return f};
 const n=Math.min(ligero?2:4,gl.getParameter(gl.MAX_SAMPLES)),rb=(f,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r};
 ms={f:fb()};ms.r=[rb(gl.RGBA8,gl.COLOR_ATTACHMENT0),rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT)];
 rs={f:fb()};gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cT,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dT,0);
 ao={f:fb()};gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,aT,0)}
// vistas: o=órbita {c,d}, i=parado adentro {e}. y=giro, p=inclinación (grados)
const VI=[
 {n:'Las tres cabañas',c:[9.5,.6,6],d:25,y:-14,p:21,t:'Olivia, Sofía y Emma',s:'De izquierda a derecha. Emma todavía no está habilitada.'},
 {n:'Olivia',c:[.1,1.55,1.4],d:11,y:-27,p:7,t:'Cabaña Olivia',s:'La primera de la izquierda. Su parrilla está al costado, junto a los árboles.'},
 {n:'Sofía',c:[10.3,1.4,3.5],d:14,y:-16,p:11,t:'Cabaña Sofía',s:'La del medio. Su parrilla está al frente, pasando el camino.'},
 {n:'Pileta',c:[10.2,.5,17.6],d:11.5,y:168,p:20,t:'Pileta',s:'Con deck, reposeras y sombrillas.'},
 {n:'Por dentro',c:[.2,.3,0],d:13,y:-24,p:50,t:'Olivia por dentro',s:'Living con cocina, dormitorio y baño. La ubicación del baño es estimada.'}];
let vi=0,yaw,pit,dis,fov,ojo=[0,0,0],obj=[0,0,0],giro=!quieto&&!ligero,hora=16.6,lift=0,liftQ=0,sombraSucia=true,tw=null,ultimo=0;
const rad=Math.PI/180,dir=()=>[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];
// convención: yaw 0 mira hacia -Z (al fondo). En órbita, y=ángulo de la cámara alrededor del centro.
function poner(k){const v=VI[k];if(v.e){ojo=[v.e[0],v.e[1]+(v.i?.0:0),v.e[2]];yaw=(innerWidth<innerHeight&&v.m||v.y)*rad;pit=v.p*rad;fov=v.f;dis=0}else{obj=[...v.c];dis=v.d*(innerWidth<innerHeight?(v.d<9?1.35:2.1):1);yaw=-v.y*rad;pit=-v.p*rad;fov=42}}
const fund=async f=>{$('negro').style.opacity=1;await new Promise(r=>setTimeout(r,240));f();$('negro').style.opacity=0};
function texto(){const v=VI[vi];$('dato').replaceChildren(Object.assign(document.createElement('b'),{textContent:v.t}),v.s);[...$('vistas').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==vi))}
function ir(k){if(k==4&&!liftQ){liftQ=1;$('techo').setAttribute('aria-pressed',true);$('techo').textContent='Poner el techo'}else if(k!=4&&liftQ){liftQ=0;$('techo').setAttribute('aria-pressed',false);$('techo').textContent='Levantar el techo'}const a=VI[vi],b=VI[k];giro=!quieto&&!ligero&&!b.e;const f=()=>{vi=k;poner(k);texto()};
 if(quieto||a.e||b.e||k==vi)fund(f);else{const s=[obj,dis,yaw,pit].flat();f();const e=[obj,dis,yaw,pit].flat();s[4]+=Math.round((e[4]-s[4])/6.2832)*6.2832;tw={s,e,t:0}}}
self.verVista=k=>{if(k>=0&&k<VI.length)ir(k)};
$('vistas').innerHTML=VI.map((v,i)=>`<button id="ir${i}">${v.n}</button>`).join('');
$('vistas').onclick=e=>{const b=e.target.closest('button');if(b){ir([...$('vistas').children].indexOf(b));b.scrollIntoView({inline:'center',block:'nearest',behavior:quieto?'auto':'smooth'})}};
$('techo').onclick=()=>{liftQ=liftQ?0:1;$('techo').setAttribute('aria-pressed',!!liftQ);$('techo').textContent=liftQ?'Poner el techo':'Levantar el techo';if(liftQ&&vi!=4)ir(4);else if(!liftQ&&vi==4)ir(1)};
const ph=()=>{hora=+$('luz').value;const m=Math.round(hora*4)*15;$('hora').textContent=(m/60|0)+':'+String(m%60).padStart(2,'0')+' h';sombraSucia=true};$('luz').oninput=ph;
// gestos
const T=new Map;let pinz=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);T.set(e.pointerId,[e.clientX,e.clientY]);giro=false;tw=null;pinz=0};
cv.onpointerup=cv.onpointercancel=e=>{T.delete(e.pointerId);pinz=0};
const acercar=k=>{const v=VI[vi];if(v.e)fov=Math.min(88,Math.max(34,fov*k));else dis=Math.min(48,Math.max(4.5,dis*k))};
cv.onpointermove=e=>{const p=T.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];T.set(e.pointerId,[e.clientX,e.clientY]);
 if(T.size==1){const v=VI[vi],s=v.e?-.0042*fov/70:.0052;if(v.e){yaw+=dx*s;pit-=dy*s;pit=Math.max(-1.2,Math.min(1.2,pit))}else{yaw+=dx*s;pit=Math.max(-1.35,Math.min(-.035,pit-dy*s))}}
 else{const[a,b]=[...T.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinz)acercar(pinz/d);pinz=d}};
cv.addEventListener('wheel',e=>{e.preventDefault();giro=false;acercar(Math.exp(e.deltaY*.0012))},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(k){e.preventDefault();giro=false;const v=VI[vi];yaw+=k[0];pit=v.e?Math.max(-1.2,Math.min(1.2,pit+k[1])):Math.max(-1.35,Math.min(-.035,pit-k[1]))}else if(e.key=='+'||e.key=='-')acercar(e.key=='+'?.9:1.1)};
// luz según la hora
const mz=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function clima(){const h=hora,el=Math.sin(Math.PI*(h-5.7)/(20.1-5.7)),az=(-1.05+(h-6)/14*2.15);// de la derecha-frente a la izquierda-frente
 const no=ss(19.7,21,h),ba=1-ss(.05,.55,el),e=Math.max(.035,el)*1.02;let s=norm([-Math.sin(az)*1,Math.tan(Math.min(1.18,Math.asin(Math.min(1,e))*.86)),Math.cos(az)*.95]);
 let l=mz([3.3,3.05,2.65],[3.1,1.25,.42],ba).map(v=>v*ss(-.03,.09,el));let z=mz([.13,.3,.72],[.16,.22,.46],ba),c=mz([.62,.76,.92],[1.0,.56,.32],ba);
 const nz=[.006,.011,.03],nc=[.02,.03,.058];if(no>0){z=mz(z,nz,no);c=mz(c,nc,no);if(h>20.15){s=norm([-.62,.75,.62]);l=[.1,.14,.24].map(v=>v*ss(20.2,21,h))}}
 return{s,l,z,c,no:h>20.15?no:0,fo:ss(19.3,20.6,h)}}
const lig=(L)=>{const c=[9,0,6],e=c.map((v,i)=>v+L[i]*40),v=mira(e,L.map(x=>-x)),R=20,o=new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-1/45,0,0,0,-45/45,1]);return mul(o,v)};
const dib=(p,g,x,y,z,r=0,s=1,l=0)=>{gl.uniform3f(p.u('off'),x,y,z);gl.uniform2f(p.u('rs'),r,s);gl.uniform1f(p.u('lift'),l);gl.bindVertexArray(g.a);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)};
function escena(p,somb){const S=SOFIA;dib(p,G.cab,0,.3,0);dib(p,G.cab,...S);dib(p,G.ecab,...EMMA);dib(p,G.etec,...EMMA);dib(p,G.par,0,0,0);
 for(const a of ARB){if(somb&&(Math.hypot(a[1]-9,a[2]-6)>22))continue;dib(p,G['a'+a[0]],a[1],0,a[2],a[3],a[4])}
 if(!somb)dib(p,G.pas,0,0,0);dib(p,G.techo,...S);
 if(somb?lift<.3:lift<.99){if(!somb)gl.uniform1f(p.u('fade'),lift);dib(p,G.techo,0,.3,0,0,1,lift*2.6);if(!somb)gl.uniform1f(p.u('fade'),0)}}
let LV=null,tAnt=0,lento=0,cuadros=0;
function cuadro(t){tam();const dt=Math.min(.05,(t-tAnt)/1000||.016);tAnt=t;const v=VI[vi],K=clima();
 if(lift!=liftQ){const a=lift;lift=quieto?liftQ:lift+Math.sign(liftQ-lift)*Math.min(Math.abs(liftQ-lift),dt*1.3);if((a<.3)!=(lift<.3))sombraSucia=true}
 if(tw){tw.t=Math.min(1,tw.t+dt/1.3);const k=ss(0,1,tw.t),m=tw.s.map((x,i)=>x+(tw.e[i]-x)*k);obj=m.slice(0,3);[dis,yaw,pit]=m.slice(3);if(tw.t==1)tw=null}else if(giro)yaw+=dt*.045;
 let D=dir(),e=ojo;if(!v.e){D=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];e=obj.map((o,i)=>o-D[i]*dis);if(e[1]<.35)e[1]=.35}
 else e=[ojo[0],ojo[1]+(v.i?.3:.3),ojo[2]];
 const as=W/H,fv=(as<1?Math.min(v.e?92:60,2*Math.atan(Math.tan(fov*rad/2)*(v.e?1.12:1.0))/rad):fov*(v.e?.86:1))*rad;
 // el panel tapa la parte de abajo: se sube un poco el encuadre
 const P=persp(fv,as,.06,260);P[9]=v.e?-.08:as<1?-.24:-.13;const Vw=mira(e,D),VP=mul(P,Vw);self.VPm=VP;
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 if(sombraSucia){LV=lig(K.s);gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u('vp'),false,LV);gl.uniform1f(PS.u('tm'),0);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);escena(PS,true);gl.disable(gl.POLYGON_OFFSET_FILL);sombraSucia=false}
 const ex=(v.i&&lift<.5?1.7+K.fo*-.75:.9-lift*.2)*(1+K.no*(v.i&&lift<.5?.1:.75));
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 const com=p=>{gl.useProgram(p.p);gl.uniform3fv(p.u('sol'),K.s);gl.uniform3fv(p.u('luz'),K.l);gl.uniform3fv(p.u('cz'),K.z);gl.uniform3fv(p.u('ch'),K.c);gl.uniform1f(p.u('noche'),K.no);gl.uniform1f(p.u('tm'),quieto?0:t/1000);gl.uniform1f(p.u('ex'),ex);gl.uniform3fv(p.u('eye'),e)};
 com(PM);gl.uniformMatrix4fv(PM.u('vp'),false,VP);gl.uniformMatrix4fv(PM.u('lvp'),false,LV);gl.uniform3fv(PM.u('sofia'),SOFIA);gl.uniform3fv(PM.u('emma'),EMMA);gl.uniform1f(PM.u('foco'),K.fo);gl.uniform1f(PM.u('sint'),lift);gl.uniform1f(PM.u('fade'),0);gl.uniform1f(PM.u('dentro'),v.i?1:0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sT);gl.uniform1i(PM.u('sh'),0);escena(PM,false);
 com(PK);gl.uniformMatrix4fv(PK.u('ivp'),false,inv(VP));gl.bindVertexArray(vacio);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 gl.useProgram(PM.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);dib(PM,G.vid,0,.3,0);dib(PM,G.vid,...SOFIA);dib(PM,G.evid,...EMMA);gl.depthMask(true);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rs.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(vacio);
 if(ligero){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(PL.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cT);gl.uniform1i(PL.u('cl'),0);gl.drawArrays(gl.TRIANGLES,0,3)}else{
 gl.bindFramebuffer(gl.FRAMEBUFFER,ao.f);gl.viewport(0,0,W>>1,H>>1);gl.useProgram(PA.p);gl.bindTexture(gl.TEXTURE_2D,dT);gl.uniform1i(PA.u('dp'),0);gl.uniformMatrix4fv(PA.u('ip'),false,inv(P));gl.uniform2f(PA.u('px'),1/W,1/H);gl.uniform1f(PA.u('fy'),P[5]);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(PC.p);gl.bindTexture(gl.TEXTURE_2D,cT);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(PC.u('cl'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,aT);gl.uniform1i(PC.u('ao'),1);gl.activeTexture(gl.TEXTURE0);gl.uniform2f(PC.u('px'),1/W,1/H);gl.uniform1f(PC.u('noche'),K.no);gl.drawArrays(gl.TRIANGLES,0,3);}
 // si el teléfono no llega, baja la resolución sola
 cuadros++;if(cuadros>20&&!Q.has('e')){lento=lento*.94+(dt>.034?1:0)*.06;if(lento>.6){const piso=ligero?Math.min(devicePixelRatio||1,1.5):.7;if(esc>piso){esc=Math.max(piso,esc*.85)}else if(!ligero){ligero=true;giro=false;esc=Math.min(devicePixelRatio||1,2);W=0}lento=0;cuadros=0}}}
{const v0=+(Q.get('v')||0);if(v0>0&&v0<VI.length)vi=v0}poner(vi);ph();texto();
// para pruebas: ?e=1&quieta
if(Q.has('quieta')){self.foto=(k,h,l=0)=>{vi=k;poner(k);giro=false;liftQ=lift=l;hora=h;$('luz').value=h;ph();texto();cuadro(1000);gl.finish();return cv.toDataURL('image/jpeg',.9)};self.mover=(o,y,p,f)=>{ojo=o;yaw=y*rad;pit=p*rad;fov=f||70};cuadro(0)}
else{let ult=0;const bucle=t=>{if(!document.hidden){const ocupado=!ligero||giro||tw||lift!=liftQ||sombraSucia||t-toque<1600||t-ult>1000;if(ocupado){cuadro(t);ult=t}else tAnt=t}requestAnimationFrame(bucle)};requestAnimationFrame(bucle)}
if(Q.has('quieta'))console.log('TRI',Object.entries(G).map(([k,g])=>k+':'+(g.n/3|0)).join(' '));$('carga').style.opacity=0;setTimeout(()=>$('carga').remove(),700);
addEventListener('pageshow',()=>sombraSucia=true);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),400)});
}}
