{
// Cada punto: o = dónde está parada la cámara (metros), y/p = hacia dónde mira al llegar (grados), ir = pasos a otros puntos [destino, x, y, z]
const L={
 frente:{n:"Olivia",o:[2.3,1.68,10.2],y:-12,m:-26,p:3,no:1,t:'Cabaña Olivia',s:'De troncos, para 2 adultos y 2 chicos.',ir:[["galeria",-1.3,.4,3.3],["sofia",9,.1,9.2],["parrilla",-5,.1,4.2]]},
 galeria:{n:'Galería',o:[-1.6,1.92,2.35],y:82,m:122,p:-13,t:'Galería',s:'Mesa a la sombra para el mate y el asado.',ir:[['living',-.62,.75,1.15],['frente',1.8,.1,8.6],['parrilla',-5,.2,3]]},
 living:{n:'Living',o:[.25,1.95,-1.75],y:-68,m:-88,p:-6,no:1,t:'Living y comedor',s:'Mesa para cuatro y cama cucheta en L para los chicos.',ir:[['galeria',-.62,.9,1.2],['cocina',1.9,.35,-2.3],['dormitorio',.48,1.1,.3]]},
 cocina:{n:'Cocina',o:[1.75,1.95,-2.25],y:28,p:-12,t:'Cocina',s:'Heladera, cocina, microondas y mesada de tronco.',ir:[['living',-.2,.35,-1.75]]},
 dormitorio:{n:'Dormitorio',o:[.95,1.95,1.45],y:112,p:-10,t:'Dormitorio',s:'Somier de 2½ plazas y aire acondicionado. Traé sábanas y toallas.',ir:[['living',.48,1.1,.3]]},
 parrilla:{n:'Parrilla de Olivia',o:[-5,1.68,3.9],y:-20,m:-40,p:-8,t:'Parrilla de Olivia',s:'Individual, al costado de la cabaña y junto a los árboles.',ir:[['galeria',-1.8,.3,2.6],['frente',2.3,.1,9.4]]},
 sofia:{n:'Sofía',o:[9,1.68,9.6],y:22,m:2,p:-2,t:'Cabaña Sofía',s:'Parrilla individual al frente, pasando el camino de piedras.',ir:[['frente',2.8,.1,9.6],['pileta',9.4,.1,15.4]]},
 pileta:{n:'Pileta',o:[8.7,1.76,20.15],y:12,p:-9,t:'Pileta',s:'Con deck, reposeras y sombrillas, frente a las cabañas.',ir:[['sofia',8.6,.1,10.6]]}};
const PESO={'cocina':1541451,'dormitorio':1549211,'frente-noche':2154117,'frente':2583181,'galeria':1975772,'living-noche':1451187,'living':1615724,'parrilla':2914282,'pileta':1839182,'sofia':2535174};
const $=i=>document.getElementById(i),cv=$('v'),gl=cv.getContext('webgl2',{antialias:false})||cv.getContext('webgl'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,R=Math.PI/180;
if(!gl)$('carga').innerHTML='<b>Este navegador no puede mostrar el recorrido</b><p>Probá en Chrome o Safari actualizado.</p>';else{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0,1);}'));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 q;uniform sampler2D A,B;uniform float k,za;uniform vec2 e;uniform vec3 X,Y,Z,W;
vec3 m(sampler2D t,vec3 d){return texture2D(t,vec2(atan(d.x,-d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265)).rgb;}
void main(){vec3 d=normalize(Z+X*q.x*e.x+Y*q.y*e.y);vec3 b=m(B,d);if(k<1.){vec3 c=normalize(W+(Z-W)*.0+X*q.x*e.x*za+Y*q.y*e.y*za);b=mix(m(A,c),b,k);}float l=dot(b,vec3(.2126,.7152,.0722));vec3 g=mix(vec3(l),b,1.12);g=clamp(g,0.,1.);g=g*g*(3.-2.*g)*.35+g*.65;g*=mix(vec3(.97,.99,1.04),vec3(1.05,1.,.93),smoothstep(.2,.8,l));g*=1.-.16*dot(q*.8,q*.8);gl_FragColor=vec4(clamp(g,0.,1.),1);}`));
gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
const u=n=>gl.getUniformLocation(P,n),U={};for(const n of['A','B','k','za','e','X','Y','Z','W'])U[n]=u(n);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
const mx=gl.getParameter(gl.MAX_TEXTURE_SIZE);
const tex=im=>{let s=im;if(im.width>mx){s=document.createElement('canvas');s.width=mx;s.height=mx/2;s.getContext('2d').drawImage(im,0,0,mx,mx/2)}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const foto=b=>new Promise((r,x)=>{const i=new Image,l=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(l);r(i)};i.onerror=x;i.src=l});
const baja=async(n,av)=>{const r=await fetch('vistas/'+n+'.jpg?v=2');if(!r.ok)throw Error(n);if(!av||!r.body)return foto(await r.blob());const l=r.body.getReader(),c=[];let g=0;for(;;){const{done,value}=await l.read();if(done)break;c.push(value);g+=value.length;av(Math.min(1,g/(PESO[n]||3e6)))}return foto(new Blob(c,{type:'image/jpeg'}))};
// memoria: guarda las 3 últimas en alta
const T={},uso=[];const ocupa=n=>{const i=uso.indexOf(n);if(i>=0)uso.splice(i,1);uso.push(n);while(uso.length>3){const v=uso.shift();if(T[v]&&T[v].t!=tA&&T[v].t!=tB){gl.deleteTexture(T[v].t);delete T[v]}}};
let act='',noc=false,yaw=0,pit=0,fov=78,tA=null,tB=null,k=1,dA=[0,0,-1],giro=!quieto,ped=0;
const dir=(y,p)=>[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
const arch=n=>n+(noc&&L[n].no?'-noche':'');
async function ir(n,desde,mismo){const id=++ped,v=L[n],a=arch(n),b=$('barra');b.style.opacity=1;b.style.width='8%';
 try{if(!T[a]){const i=await baja('chica/'+a);if(id!=ped)return;T[a]={t:tex(i),alta:false}}
  dA=dir(yaw,pit);tA=tB;tB=T[a].t;k=tA&&!quieto?0:1;if(desde&&!quieto){const g=desde;dA=dir(g[0],g[1])}
  act=n;if(!mismo){yaw=(innerWidth<innerHeight&&v.m||v.y)*R;pit=v.p*R;fov=78;av=0}panel();$('carga').style.opacity=0;setTimeout(()=>$('carga').style.display='none',500);
  if(!T[a].alta){const i=await baja(a,x=>{if(id==ped)b.style.width=8+x*92+'%'});if(T[a]){const vieja=T[a].t,nu=tex(i);if(tB==vieja)tB=nu;if(tA==vieja)tA=nu;gl.deleteTexture(vieja);T[a]={t:nu,alta:true}}}
  ocupa(a);if(id==ped){b.style.width='100%';b.style.opacity=0;setTimeout(()=>{if(id==ped)b.style.width=0},450)}
 }catch(e){if(id==ped){b.style.opacity=0;$('dato').textContent='No se pudo cargar esta vista. Revisá la conexión y tocá de nuevo.';$('carga').style.display='none'}}}
$('vistas').innerHTML=Object.keys(L).map(n=>`<button id="v-${n}">${L[n].n}</button>`).join('');
function panel(){const v=L[act];$('dato').replaceChildren(Object.assign(document.createElement('b'),{textContent:v.t}),v.s);for(const n in L)$('v-'+n).setAttribute('aria-pressed',n==act);$('v-'+act).scrollIntoView({inline:'center',block:'nearest'});
 $('noche').hidden=!v.no;$('noche').setAttribute('aria-pressed',noc);$('noche').textContent=noc?'Ver de día':'Ver de noche';
 $('p').innerHTML=v.ir.map(([d],i)=>`<button id="paso${i}" aria-label="Ir a ${L[d].n}"><i></i><span>${L[d].n}</span></button>`).join('');
 v.ir.forEach(([d,x,y,z],i)=>{$('paso'+i).onclick=()=>{const g=[x-v.o[0],y-v.o[1],z-v.o[2]],l=Math.hypot(...g);ir(d,[Math.atan2(g[0],-g[2]),Math.asin(g[1]/l)*.4])}})}
$('vistas').onclick=e=>{const b=e.target.closest('button');if(b)ir(b.id.slice(2))};
$('noche').onclick=()=>{noc=!noc;ir(act,null,true)};
// Reservar: dentro de la web abre la ficha de esa cabaña; suelto, va a la página de reservas
const CAB={sofia:'sofia',pileta:''};
$('res').onclick=()=>{const c=act in CAB?CAB[act]:'olivia';if(parent!==self&&/(^|\.)aromasdecampo\.ar$/.test(location.hostname))parent.postMessage(c?{cab:c}:{fechas:1},location.origin);else open('https://aromasdecampo.ar/elegi','_blank','noopener')};
// Caminar: tocar el piso o hacia un lugar lleva al punto que está en esa dirección
const hacia=(d,tope)=>{const v=L[act];let m=-1,b=Math.cos(tope*R);v.ir.forEach(([n,x,y,z],i)=>{const g=[x-v.o[0],0,z-v.o[2]],l=Math.hypot(...g),q=Math.hypot(d[0],d[2]);if(!l||!q)return;const c=(g[0]*d[0]+g[2]*d[2])/l/q;if(c>b){b=c;m=i}});if(m<0||k<1)return false;$('paso'+m).click();return true};
const rayo=(x,y)=>{const w=cv.clientWidth,h=cv.clientHeight,lg=Math.tan(fov*R/2)*(w>h?1:1.42),ex=w>h?lg:lg*w/h,ey=w>h?lg*h/w:lg,Z=dir(yaw,pit-.10*(h>w?1:.7)*fov/78),X=[Math.cos(yaw),0,Math.sin(yaw)],Y=cruz(X,Z),a=(x/w*2-1)*ex,b=(1-y/h*2)*ey;return[0,1,2].map(i=>Z[i]+X[i]*a+Y[i]*b)};
let toque=null,av=0;
const D=new Map;let pz=0,vy=0,vp=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);D.set(e.pointerId,[e.clientX,e.clientY]);giro=false;pz=vy=vp=0;toque=D.size==1?[e.clientX,e.clientY,e.timeStamp]:null};
cv.onpointerup=e=>{D.delete(e.pointerId);pz=0;if(toque&&e.timeStamp-toque[2]<450&&Math.hypot(e.clientX-toque[0],e.clientY-toque[1])<10){vy=vp=0;const r=cv.getBoundingClientRect();hacia(rayo(e.clientX-r.left,e.clientY-r.top),42)}toque=null};
cv.onpointercancel=e=>{D.delete(e.pointerId);pz=0;toque=null};
// acercarse hasta el tope hace avanzar al lugar que tenés enfrente
const zoom=f=>{const q=fov*f;fov=Math.max(38,Math.min(95,q));if(q<38){av+=38-q;if(av>7){av=0;hacia(dir(yaw,0),50)}}else av=0};
cv.onpointermove=e=>{const q=D.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];D.set(e.pointerId,[e.clientX,e.clientY]);if(D.size==1){const s=fov*R/Math.max(cv.clientHeight,cv.clientWidth);vy=-dx*s*1.15;vp=dy*s*1.15;yaw+=vy;pit+=vp}else{const[a,b]=[...D.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pz)zoom(pz/d);pz=d}};
cv.addEventListener('wheel',e=>{e.preventDefault();giro=false;zoom(Math.exp(e.deltaY*.001))},{passive:false});
cv.onkeydown=e=>{const m={ArrowLeft:[-.09,0],ArrowRight:[.09,0],PageUp:[0,.06],PageDown:[0,-.06],a:[-.09,0],d:[.09,0]}[e.key];if(e.key=='ArrowUp'||e.key=='w'){e.preventDefault();giro=false;hacia(dir(yaw,0),65)}else if(e.key=='ArrowDown'||e.key=='s'){e.preventDefault();giro=false;hacia(dir(yaw+Math.PI,0),90)}else if(m){e.preventDefault();giro=false;yaw+=m[0];pit+=m[1]}else if(e.key=='+'||e.key=='-')zoom(e.key=='+'?.9:1.1)};
let ant=0;const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden||!tB)return;const dt=Math.min(.05,(t-ant)/1000);ant=t;const e=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*e),h=Math.round(cv.clientHeight*e);if(w<2)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 if(!D.size&&!quieto){yaw+=vy;pit+=vp;vy*=.93;vp*=.93;if(giro)yaw+=dt*.035}pit=Math.max(-1.45,Math.min(1.45,pit));
 // el campo de visión se mide sobre el lado más largo
 const lg=Math.tan(fov*R/2)*(w>h?1:1.42),ex=w>h?lg:lg*w/h,ey=w>h?lg*h/w:lg,pc=pit-.10*(h>w?1:.7)*fov/78;
 const Z=dir(yaw,pc),X=[Math.cos(yaw),0,Math.sin(yaw)],Y=cruz(X,Z);k=Math.min(1,k+dt/.75);
 gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tA||tB);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tB);
 gl.uniform1f(U.k,k*k*(3-2*k));gl.uniform1f(U.za,1-.35*k);gl.uniform2f(U.e,ex,ey);gl.uniform3fv(U.X,X);gl.uniform3fv(U.Y,Y);gl.uniform3fv(U.Z,Z);gl.uniform3fv(U.W,dA);gl.drawArrays(gl.TRIANGLES,0,3);
 if(L[act])L[act].ir.forEach(([d,x,y,z],i)=>{const o=L[act].o,g=[x-o[0],y-o[1],z-o[2]],c=pto(g,Z),b=$('paso'+i);if(!b)return;const px=(pto(g,X)/c/ex*.5+.5)*w/e,py=(.5-pto(g,Y)/c/ey*.5)*h/e;const si=c>.05&&px>-40&&px<w/e+40&&k>.6;b.style.visibility=si?'visible':'hidden';if(si)b.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`})}
self.mira360=(n,y,p)=>{giro=false;yaw=y*R;pit=p*R};
const h=location.hash.slice(1);ir(L[h]?h:'frente');requestAnimationFrame(cuadro)}
}
