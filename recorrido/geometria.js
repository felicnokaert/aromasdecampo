// Geometría de la cabaña, el parque y los muebles. Metros, Y hacia arriba, frente hacia +Z.
// Piso interior en y=0; la cabaña entera se apoya 0,30 m sobre el pasto.
const MAT={mate:0,tronco:1,madera:2,cielo:3,chapa:4,piso:5,tela:6,pasto:7,hoja:8,suelo:9,piedra:10,agua:11,vidrio:12,luz:13,brillo:14,revoque:15,deck:16,corteza:17,hormigon:18,tablita:19,fibra:20,colchon:21};
let _s=7;const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647},rr=(a,b)=>a+(b-a)*rnd();
let HQ=false,MED=true;const WL=3.4,WR=3.6; // ancho de cada nave según la escala de Maps (techo de unos 8,3 x 8,2 m)
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
class Malla{
 constructor(){this.v=[];this.i=[];this.n=0;this.t=null}
 // transformación: giro en Y (ry), giro en Z (rz), traslado
 en(x,y,z,ry,f,rz=0){const p=this.t,c=Math.cos(ry),s=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  this.t=(q,w)=>{let a=q[0]*cz-q[1]*sz,b=q[0]*sz+q[1]*cz,d=q[2];let r=[a*c+d*s+(w?x:0),b+(w?y:0),-a*s+d*c+(w?z:0)];return p?p(r,w):r};f();this.t=p}
 p(q,n,u,v,c,m){if(this.t){q=this.t(q,1);n=this.t(n,0)}this.v.push(q[0],q[1],q[2],n[0],n[1],n[2],u,v,c[0],c[1],c[2],m);return this.n++}
 quad(a,b,c,d,col,m,uv,n){const G=this.sub;if(G){const l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nx=Math.ceil(Math.max(l(a,b),l(d,c))/G-.01),ny=Math.ceil(Math.max(l(a,d),l(b,c))/G-.01);
   if((nx>1||ny>1)&&nx*ny<4000){n=n||norm(cross(sub(b,a),sub(d,a)));uv=uv||[[0,0],[1,0],[1,1],[0,1]];const mz=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),k=this.n;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const s=i/nx,t=j/ny;this.p(mz(mz(a,b,s),mz(d,c,s),t),n,...mz(mz(uv[0],uv[1],s),mz(uv[3],uv[2],s),t),col,m)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=k+j*(nx+1)+i;this.i.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}return}}n=n||norm(cross(sub(b,a),sub(d,a)));uv=uv||[[0,0],[1,0],[1,1],[0,1]];
  const k=this.p(a,n,...uv[0],col,m);this.p(b,n,...uv[1],col,m);this.p(c,n,...uv[2],col,m);this.p(d,n,...uv[3],col,m);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 caja(x0,y0,z0,x1,y1,z1,col,m=0){
  const L=[x1-x0,y1-y0,z1-z0],o=rnd()*9;
  const f=(a,b,c,d,i,j)=>{const g=L[i]>=L[j],w=L[i],h=L[j];this.quad(a,b,c,d,col,m,g?[[o,0],[o+w,0],[o+w,h],[o,h]]:[[o,0],[o,w],[o+h,w],[o+h,0]])};
  f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,1);f([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,1);
  f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],2,1);f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],2,1);
  f([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,2);f([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,2)}
 cil(a,b,r0,r1,seg,col,m=0,o={}){
  const d=sub(b,a),L=Math.hypot(...d),w=norm(d),e=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],s=norm(cross(e,w)),t=cross(w,s),N=o.tr||1,k0=this.n,u0=rnd()*20,wo=o.onda||0,f1=rnd()*9,f2=rnd()*9;
  for(let i=0;i<=N;i++){const q=i/N,r=(r0+(r1-r0)*q)*(1+wo*2*Math.sin(q*L*2.3+f1)),dx=wo*.12*Math.sin(q*L*1.7+f2),dy=wo*.12*Math.cos(q*L*2.1+f1);
   for(let j=0;j<=seg;j++){const g=j/seg*Math.PI*2,c=Math.cos(g),z=Math.sin(g),n=[0,1,2].map(x=>s[x]*c+t[x]*z);
    this.p([0,1,2].map(x=>a[x]+d[x]*q+n[x]*r+s[x]*dx+t[x]*dy),n,u0+q*L,j/seg*6.28*Math.max(r0,.02),col,m)}}
  for(let i=0;i<N;i++)for(let j=0;j<seg;j++){const k=k0+i*(seg+1)+j;this.i.push(k,k+1,k+seg+2,k,k+seg+2,k+seg+1)}
  if(!o.sin){for(const[c,n,r]of[[a,w.map(v=>-v),r0],[b,w,r1]]){const k=this.p(c,n,0,0,o.tapa||col,m==1?2:m);
   for(let j=0;j<=seg;j++){const g=j/seg*Math.PI*2;this.p([0,1,2].map(x=>c[x]+(s[x]*Math.cos(g)+t[x]*Math.sin(g))*r),n,Math.cos(g)*r,Math.sin(g)*r,o.tapa||col,m==1?2:m)}
   for(let j=0;j<seg;j++)n==w?this.i.push(k,k+1+j,k+2+j):this.i.push(k,k+2+j,k+1+j)}}}
 // tronco irregular: grosor variable, nudos y curva suave
 tronco(a,b,r,col,m=1,o={}){const d=sub(b,a),L=Math.hypot(...d);if(L<.05)return;const w=norm(d),e=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],s=norm(cross(e,w)),t=cross(w,s),S=o.seg||(HQ?14:9),N=Math.max(1,Math.round(L/(o.paso||(HQ?.09:.3)))),u0=rnd()*40,f=[0,1,2,3,4,5].map(()=>rnd()*6.283),kn=[];
  const am=o.am||1;for(let i=0;i<L*1.6;i++)kn.push([rnd()*L,rnd()*6.283,rr(.004,.013)*am,rr(.025,.05)]);const k0=this.n,Q=[];
  for(let i=0;i<=N;i++){const u=i/N*L,q=[];for(let j=0;j<=S;j++){const g=j/S*6.2832;let R=r*(1+am*(.07*Math.sin(u*1.9+f[0])+.05*Math.sin(u*4.7+f[1]+Math.cos(g))+.035*Math.sin(g*2+u*1.1+f[2])+.03*Math.sin(g*3+f[3]+u*2.3)+(HQ?.022*Math.sin(u*17+g*2+f[4])*Math.sin(u*5+f[5]):0)));
    if(HQ)for(const k of kn){let dg=Math.abs(g-k[1]);dg=Math.min(dg,6.2832-dg);const h=((u-k[0])**2+(dg*r)**2)/(k[3]*k[3]);if(h<6)R+=k[2]*Math.exp(-h)}
    const c=Math.cos(g)*R+am*.012*Math.sin(u*1.3+f[4]),z=Math.sin(g)*R+am*.01*Math.sin(u*1.7+f[5]);q.push([0,1,2].map(x=>a[x]+w[x]*u+s[x]*c+t[x]*z))}Q.push(q)}
  for(let i=0;i<=N;i++)for(let j=0;j<=S;j++){const A=Q[Math.max(0,i-1)][j],B=Q[Math.min(N,i+1)][j],C=Q[i][(j+S-1)%S],D=Q[i][(j+1)%S];this.p(Q[i][j],norm(cross(sub(D,C),sub(B,A))).map(v=>-v*(1)),u0+i/N*L,j/S*6.283*r,col,m)}
  // normales hacia afuera
  const o0=this.v,ch=k0*12;{const c=this.t?null:0;const q=Q[0][0],mid=[0,1,2].map(x=>Q[0].slice(0,S).reduce((h,p)=>h+p[x],0)/S);let ref=sub(q,mid);if(this.t)ref=this.t(ref,0);if(ref[0]*o0[ch+3]+ref[1]*o0[ch+4]+ref[2]*o0[ch+5]<0)for(let k=k0;k<this.n;k++)for(let x=3;x<6;x++)o0[k*12+x]*=-1}
  for(let i=0;i<N;i++)for(let j=0;j<S;j++){const k=k0+i*(S+1)+j;this.i.push(k,k+1,k+S+2,k,k+S+2,k+S+1)}
  if(!o.sin)for(const[q,n]of[[Q[0],w.map(v=>-v)],[Q[N],w]]){const c=[0,1,2].map(x=>q.slice(0,S).reduce((h,p)=>h+p[x],0)/S),k=this.p(c,n,0,0,o.tapa||C.pino,22);for(let j=0;j<=S;j++){const g=j/S*6.2832;this.p(q[j],n,Math.cos(g)*r,Math.sin(g)*r,o.tapa||C.pino,22)}for(let j=0;j<S;j++)this.i.push(k,k+1+j,k+2+j)}}
 elip(x,y,z,a,b,c,col,m=0,q=12){const k=this.n,h=q>>1;for(let i=0;i<=h;i++)for(let j=0;j<=q;j++){const f=i/h*Math.PI,g=j/q*6.2832,n=[Math.sin(f)*Math.cos(g),Math.cos(f),Math.sin(f)*Math.sin(g)];
   this.p([x+n[0]*a,y+n[1]*b,z+n[2]*c],norm([n[0]/a,n[1]/b,n[2]/c]),j/q,i/h,col,m)}
  for(let i=0;i<h;i++)for(let j=0;j<q;j++){const s=k+i*(q+1)+j;this.i.push(s,s+1,s+q+2,s,s+q+2,s+q+1)}}
 // superficie de revolución: [[radio,alto],...]
 torno(x,y,z,pf,col,m=0,q=16){const k=this.n;pf.forEach(([r,h],i)=>{const a=pf[Math.max(0,i-1)],b=pf[Math.min(pf.length-1,i+1)],nr=b[1]-a[1],ny=a[0]-b[0];
   for(let j=0;j<=q;j++){const g=j/q*6.2832;this.p([x+Math.cos(g)*r,y+h,z+Math.sin(g)*r],norm([Math.cos(g)*nr,ny,Math.sin(g)*nr]),j/q,h,col,m)}});
  for(let i=0;i<pf.length-1;i++)for(let j=0;j<q;j++){const s=k+i*(q+1)+j;this.i.push(s,s+q+2,s+1,s,s+q+1,s+q+2)}}
}
const C={miel:lin('#a8713c'),miel2:lin('#8f5d2f'),osc:lin('#7a4726'),osc2:lin('#6b4522'),hor:lin('#a7a399'),lad:lin('#9c5a43'),pino:lin('#b57f4b'),rojo:lin('#8e3f22'),post:lin('#a56a36'),gris:lin('#8b8479'),blanco:lin('#eceae4'),negro:lin('#1d1c1c'),chapa:lin('#6a7076'),
 terra:lin('#b06a45'),piso:lin('#c3a27a'),acero:lin('#b9bdc0'),tela:lin('#e9ebf0'),azul:lin('#1d6f9c'),colchon:lin('#9b9088')};
const tinte=(c,k=.16)=>{const f=1+rr(-k,k),g=1+rr(-k,k)*.35;return[c[0]*f,c[1]*f*g,c[2]*f*g]};
const yA=x=>4.0-.43*x, yB=x=>3.3+.309*x;            // techo alto y techo bajo (cara de abajo)

// Pared de troncos horizontales, con huecos [t0,t1,y0,y1] y remate según la pendiente
function pared(B,eje,c,a,b,top,huecos=[],y0=0){
 for(let y=y0+.055;y<4.3;){const r=.070+rr(-.008,.008);
  let sp=[],ini=null;const N=Math.ceil((b-a)/.03);
  for(let i=0;i<=N;i++){const t=a+(b-a)*i/N,ok=y<top(t)+.05&&!huecos.some(h=>t>h[0]&&t<h[1]&&y>h[2]-.02&&y<h[3]+.02);
   if(ok&&ini===null)ini=t;if((!ok||i==N)&&ini!==null){if(t-ini>.05)sp.push([ini,t]);ini=null}}
  const q=rnd(),col=tinte(q<.25?C.osc2:q<.55?C.miel2:C.miel,.14),dy=rr(-.008,.008);
  for(const[p,q]of sp){const A=eje=='x'?[p,y,c]:[c,y,p],D=eje=='x'?[q,y+dy,c]:[c,y+dy,q];B.tronco(A,D,r,col,1,{sin:1})}
  y+=.112+rr(-.006,.006)}
 // relleno entre troncos
 const pt=(t,y,s)=>eje=='x'?[t,y,c+s]:[c+s,y,t];const M=Math.ceil((b-a)/.1);for(let i=0;i<M;i++){const t0=a+(b-a)*i/M-(i?0:.05),t1=a+(b-a)*(i+1)/M+(i==M-1?.05:0),tm=(t0+t1)/2;let segs=[[y0,Math.min(top(t0),top(t1))+.05]];
  for(const h of huecos)if(tm>h[0]&&tm<h[1])segs=segs.flatMap(([u,v])=>[[u,Math.min(v,h[2])],[Math.max(u,h[3]),v]]).filter(([u,v])=>v-u>.01);
  for(const[u,v]of segs)for(const s of[-.03,.03])B.quad(pt(t0,u,s),pt(t1,u,s),pt(t1,v,s),pt(t0,v,s),C.osc2,25,null,eje=='x'?[0,0,Math.sign(s)]:[Math.sign(s),0,0])}}
const poste=(B,x,z,h,r=.1)=>B.tronco([x,-.02,z],[x,h,z],r,tinte(C.post,.08),1,{seg:HQ?18:10,paso:HQ?.08:.6,am:.8});
// Ventana con marco, vidrio repartido y postigos. n = lado de afuera (+1/-1)
function ventana(B,V,eje,c,a,b,y0,y1,n,post='abierto',rejas=true,corre=false,cort=false){
 const w=b-a,h=y1-y0,mx=(a+b)/2,ry=eje=='x'?(n>0?0:Math.PI):(n>0?Math.PI/2:-Math.PI/2);
 const go=f=>{B.en(eje=='x'?mx:c,y0,eje=='x'?c:mx,ry,f);};
 go(()=>{const m=C.pino,e=.13;
  B.caja(-w/2-.05,-.05,-e,w/2+.05,.03,e,m,2);B.caja(-w/2-.05,h-.03,-e,w/2+.05,h+.05,e,m,2);
  B.caja(-w/2-.05,0,-e,-w/2+.03,h,e,m,2);B.caja(w/2-.03,0,-e,w/2+.05,h,e,m,2);
  for(const s of[-1,1]){const x0=s<0?-w/2+.03:.004,x1=s<0?-.004:w/2-.03,z=-.06,f=.05;
   B.caja(x0,.03,z-.02,x0+f,h-.03,z+.02,m,2);B.caja(x1-f,.03,z-.02,x1,h-.03,z+.02,m,2);
   B.caja(x0,.03,z-.02,x1,.03+f,z+.02,m,2);B.caja(x0,h-.03-f,z-.02,x1,h-.03,z+.02,m,2);
   B.caja((x0+x1)/2-.012,.05,z-.015,(x0+x1)/2+.012,h-.05,z+.015,m,2);B.caja(x0,h/2-.012,z-.015,x1,h/2+.012,z+.015,m,2)}
  if(rejas)for(let x=-w/2+.13;x<w/2-.05;x+=.14)B.cil([x,.02,.03],[x,h-.02,.03],.006,.006,5,C.negro,14,{sin:1});
  const col=post=='cerrado'?lin('#8a4c26'):lin('#a8551f');const hoja=(x0,x1)=>{const N=4;for(let i=0;i<N;i++){const p=x0+(x1-x0)*i/N,q=x0+(x1-x0)*(i+1)/N;B.caja(p+.003,0,0,q-.003,h,.025,tinte(col,.1),2)}
   const L=x1-x0;B.caja(x0+.02,.1,.025,x1-.02,.19,.045,col,2);B.caja(x0+.02,h-.19,.025,x1-.02,h-.1,.045,col,2);const hh=h-.38,an=Math.atan2(hh,L-.06),ll=Math.hypot(hh,L-.06)/2;B.en((x0+x1)/2,h/2,.034,0,()=>B.caja(-ll,-.038,-.009,ll,.038,.009,col,2),x0<0?an:-an)};
  if(post=='abierto'){B.en(-w/2-.05,0,.12,.28,()=>hoja(-w/2,0));B.en(w/2+.05,0,.12,-.28,()=>hoja(0,w/2))}
  if(post=='cerrado')B.en(0,0,.12,0,()=>{hoja(-w/2,-.004);hoja(.004,w/2)});
  if(post=='una')B.en(0,0,.115,0,()=>{for(let i=0;i<7;i++)B.caja(-w/2+w*i/7+.003,0,0,-w/2+w*(i+1)/7-.003,h,.025,tinte(col,.12),2);for(const y of[.13,h-.13]){B.caja(-w/2-.02,y-.015,.025,-w/2+.14,y+.015,.03,C.acero,14);B.cil([-w/2,y-.05,.03],[-w/2,y+.05,.03],.01,.01,6,C.acero,14)}});
  if(corre){const a=lin('#3a332c');for(const y of[0,h-.04])B.caja(-w/2,y,.05,w/2,y+.04,.1,a,14);for(const x of[-w/2,-.02,w/2-.04])B.caja(x,0,.05,x+.04,h,.1,a,14);if(cort)for(const s of[-1,1]){const n=HQ?28:8,x0=s<0?-w/2+.03:w/2-.03-w*.3;for(let i=0;i<n;i++){const p=x0+w*.3*i/n,q=x0+w*.3*(i+1)/n,f=v=>-.02+.018*Math.sin(v*70);B.quad([p,.03,f(p)],[q,.03,f(q)],[q,h-.03,f(q)],[p,h-.03,f(p)],lin('#d9dde0'),6)}}}
 });
 V.en(eje=='x'?mx:c,y0,eje=='x'?c:mx,ry,()=>V.quad([-w/2,0,-.06],[w/2,0,-.06],[w/2,h,-.06],[-w/2,h,-.06],[1,1,1],12))}

function puerta(B,x,y,z,ry,w=.82,h=2.02){B.en(x,y,z,ry,()=>{const N=6;for(let i=0;i<N;i++)B.caja(i*w/N+.002,0,-.02,(i+1)*w/N-.002,h,.02,tinte(C.pino,.08),2);
 for(const q of[.18,1.0,1.8])B.caja(.03,q,.02,w-.03,q+.1,.04,C.miel2,2);B.elip(w-.08,1,.06,.025,.025,.03,C.acero,14,8);B.elip(w-.08,1,-.06,.025,.025,.03,C.acero,14,8)})}
function silla(B,x,z,ry){B.en(x,0,z,ry,()=>{const c=tinte(C.pino,.08);for(const[a,b]of[[-.18,-.18],[.14,-.18]])B.caja(a,0,b,a+.04,.95,b+.04,c,2);for(const[a,b]of[[-.18,.15],[.14,.15]])B.caja(a,0,b,a+.04,.44,b+.04,c,2);
 B.caja(-.2,.43,-.19,.2,.46,.2,c,2);for(const y of[.6,.72,.84])B.caja(-.15,y,-.175,.15,y+.06,-.155,c,2);B.caja(-.17,.2,-.16,-.15,.23,.16,c,2);B.caja(.15,.2,-.16,.17,.23,.16,c,2)})}
function colchon(B,x0,y,z0,x1,z1,h,c=C.tela){B.caja(x0,y,z0,x1,y+h,z1,C.colchon,21);sabana(B,x0,y+h,z0,x1,z1,c)}
const almo=(B,x,y,z,a,c)=>B.elip(x,y,z,a,.085,c,C.blanco,6,16);
function foco(B,x,y,z,top){B.cil([x,y+.1,z],[x,top,z],.006,.006,5,C.blanco,0,{sin:1});B.cil([x,y+.05,z],[x,y+.12,z],.02,.02,8,C.blanco);B.elip(x,y,z,.042,.052,.042,[1,.8,.5],13,10)}


// batea de hormigón con dos patas, como la de las fotos
function parrilla(B,x,z,ry){B.en(x,0,z,ry,()=>{const c=C.hor,m=18;for(const s of[-.36,.36])B.caja(s-.045,0,-.27,s+.045,.62,.27,tinte(c,.06),m);B.caja(-.32,.2,-.24,.32,.25,.24,tinte(c,.06),m);
 B.caja(-.6,.62,-.34,.6,.69,.34,tinte(c,.05),m);B.caja(-.6,.69,-.34,.6,.97,-.275,tinte(c,.05),m);for(const s of[-1,1])B.caja(s<0?-.6:.535,.69,-.275,s<0?-.535:.6,.97,.34,tinte(c,.05),m);B.caja(-.535,.69,.275,.535,.86,.34,tinte(c,.05),m);
 for(let i=0;i<(HQ?70:12);i++)B.elip(rr(-.42,.42),.715+rr(0,.025),rr(-.2,.2),rr(.015,.035),rr(.01,.02),rr(.015,.035),tinte(lin('#3b3632'),.4),0,6);for(let i=0;i<4;i++)B.tronco([rr(-.3,0),.74+i*.02,rr(-.15,.15)],[rr(.05,.35),.76+i*.03,rr(-.15,.15)],.025,lin('#2b2624'),17);
 B.en(.12,.9,-.2,0,()=>{for(let i=0;i<13;i++)B.cil([-.3+i*.05,0,0],[-.3+i*.05,.5,-.12],.004,.004,5,C.negro,14);for(const y of[0,.25,.5])B.cil([-.32,y,-.24*y],[.32,y,-.24*y],.005,.005,5,C.negro,14)})})}

function manta(B,x,y,z){const c=lin('#7d1c26');for(let i=0;i<4;i++)B.elip(x+rr(-.01,.01),y+.02+i*.022,z+rr(-.01,.01),.2,.02,.15,tinte(c,.1),6,HQ?24:10)}

// cubrecolchón acolchado con arrugas y bordes caídos
function sabana(B,x0,y,z0,x1,z1,c){const n=HQ?Math.ceil((x1-x0)/.022):14,m=HQ?Math.ceil((z1-z0)/.022):12,k=B.n,P=[],o=rnd()*50;const h=(x,z)=>{const e=Math.min(x-x0,x1-x,z-z0,z1-z),w=.0035*Math.sin((x*.8+z*2.2)*26+3*Math.sin(x*5+o))+.003*Math.sin((x*2.1-z*.7)*31+2*Math.sin(z*7+o));return y+.022+w*(HQ?1:0)-.03*Math.pow(Math.max(0,1-e/.05),2)};
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*j/m,e=.006;B.p([x,h(x,z),z],norm([(h(Math.max(x0,x-e),z)-h(Math.min(x1,x+e),z))/(2*e),1,(h(x,Math.max(z0,z-e))-h(x,Math.min(z1,z+e)))/(2*e)]),x,z,c,6)}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=k+i*(m+1)+j;B.i.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}
 B.caja(x0-.008,y-.07,z0-.008,x1+.008,y-.006,z1+.008,c,6)}
function cabana(tipo=''){
 const B=new Malla,T=new Malla,V=new Malla,H=2.0,emma=tipo=='emma';if(!HQ)B.sub=T.sub=.3;
 const pl=(x0,z0,x1,z1,y=-.012)=>B.caja(x0,-.34,z0,x1,y,z1,C.terra,15);
 pl(-WL-.1,-3.7,0,1.3);pl(0,-3.7,WR+.1,3.7);pl(-2.15,1.3,0,3.72,-.03);
 const suelo=(x0,z0,x1,z1,y,m=5)=>B.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],C.piso,m,[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]);
 suelo(-WL,-3.6,0,1.2,0);suelo(0,-3.6,WR,3.6,0);suelo(-2.15,1.2,0,3.72,-.028,19);
 pared(B,'x',3.6,0,WR,yA,[[1.15,2.45,.95,1.9]]);
 pared(B,'x',-3.6,0,WR,yA);pared(B,'x',-3.6,-WL,0,yB);
 pared(B,'x',1.2,-WL,0,yB,[[-1.06,-.16,-1,H],[-2.3,-1.5,.98,1.88]]);
 pared(B,'z',-WL,-3.6,1.2,()=>2.25,[[-1.45,-.4,.95,1.85]]);
 pared(B,'z',WR,-3.6,3.6,()=>2.45,[[-3.1,-2.1,1.05,1.95],[-.95,-.45,1.55,1.95]]);
 pared(B,'z',0,.3,3.6,()=>3.98);
 pared(B,'z',0,-3.6,.3,()=>3.98,[[-3.0,-1.9,3.5,3.82],[-1.3,-.2,3.5,3.82]],3.18);
 B.tronco([0,3.2,-3.9],[0,3.2,.35],.11,C.miel2,1,{seg:HQ?18:10});
 pared(B,'x',.3,0,WR,yA,[[.07,.89,-1,H]]);
 pared(B,'x',-1.7,.95,WR,yA);pared(B,'z',.95,-1.7,.3,()=>yA(.95),[[-1.2,-.48,-1,H]]);
 for(const[x,z,h]of[[0,3.6,3.95],[WR,3.6,2.5],[WR,-3.6,2.5],[-WL,-3.6,2.3],[-WL,1.2,2.3],[0,1.2,3.4],[.95,-1.7,3.5],[0,-3.6,3.95]])poste(B,x,z,h,.115);
 const xp=-1.98,yv=yB(xp)-.2;B.tronco([xp,-.03,3.5],[xp,yv-.06,3.5],.105,C.post,1,{seg:HQ?20:12,paso:HQ?.07:.5});
 B.tronco([xp,yv,1.1],[xp,yv,4.05],.095,C.post,1,{seg:HQ?18:10});
 const marco=(x,y,z,ry,w)=>B.en(x,y,z,ry,()=>{B.caja(-.06,0,-.11,.02,H+.05,.11,C.pino,2);B.caja(w-.02,0,-.11,w+.06,H+.05,.11,C.pino,2);B.caja(-.06,H-.02,-.11,w+.06,H+.06,.11,C.pino,2)});
 marco(-1.04,0,1.2,0,.86);marco(.07,0,.3,0,.82);marco(.95,0,-.48,Math.PI/2,.72);
 if(emma)puerta(B,-1.02,0,1.22,0,.82);else puerta(B,-1.04,0,1.1,1.5,.82);puerta(B,.14,0,.44,-Math.PI/2,.8);puerta(B,.95,0,-.48,Math.PI/2,.72);
 ventana(B,V,'x',3.6,1.15,2.45,.95,1.9,1,emma?'cerrado':'abierto',false,true,true);ventana(B,V,'x',1.2,-2.3,-1.5,.98,1.88,1,'una',false);
 ventana(B,V,'z',-WL,-1.45,-.4,.95,1.85,-1,emma?'cerrado':'abierto',true);ventana(B,V,'z',WR,-3.1,-2.1,1.05,1.95,1,'abierto');ventana(B,V,'z',WR,-.95,-.45,1.55,1.95,1,'no',false);
 for(const[a,b]of[[-3.0,-1.9],[-1.3,-.2]]){B.caja(-.1,3.46,a-.03,.1,3.51,b+.03,C.pino,2);B.caja(-.1,3.8,a-.03,.1,3.85,b+.03,C.pino,2);B.caja(-.1,3.5,a-.03,.1,3.82,a+.02,C.pino,2);B.caja(-.1,3.5,b-.02,.1,3.82,b+.03,C.pino,2);
  V.quad([0,3.5,b],[0,3.5,a],[0,3.82,a],[0,3.82,b],[1,1,1],12)}
 // techos: machimbre abajo, chapa arriba, tirantes redondos
 const techo=(f,x0,x1,z0,z1)=>{const L=Math.hypot(x1-x0,f(x1)-f(x0)),a=f(x0),b=f(x1),e=.1,g=.17;
  T.quad([x0,a,z0],[x1,b,z0],[x1,b,z1],[x0,a,z1],C.pino,3,[[z0,0],[z0,L],[z1,L],[z1,0]]);
  if(HQ){const n=Math.round((z1-z0)/.0127);for(let i=0;i<n;i++){const p=z0+(z1-z0)*i/n,q=z0+(z1-z0)*(i+1)/n,h=v=>.009*Math.sin(v*6.2832/.076),N=v=>norm([0,1,-.009*82.67*Math.cos(v*82.67)]);const k=T.n;for(const[x,y,v]of[[x0-.03,a+g,q],[x1+.03,b+g,q],[x1+.03,b+g,p],[x0-.03,a+g,p]])T.p([x,y+h(v),v],N(v),x,v,C.chapa,4);T.i.push(k,k+1,k+2,k,k+2,k+3)}}else T.quad([x0-.03,a+g,z1+.03],[x1+.03,b+g,z1+.03],[x1+.03,b+g,z0-.03],[x0-.03,a+g,z0-.03],C.chapa,4,[[0,z1],[L,z1],[L,z0],[0,z0]]);
  T.quad([x0-.03,a+g-.02,z0-.03],[x1+.03,b+g-.02,z0-.03],[x1+.03,b+g-.02,z1+.03],[x0-.03,a+g-.02,z1+.03],C.chapa,4);
  for(const z of[z0,z1]){const n=z==z1?[0,0,1]:[0,0,-1];T.quad([x0,a-.1,z],[x1,b-.1,z],[x1,b+e+.04,z],[x0,a+e+.04,z],C.miel2,2,[[0,0],[L,0],[L,.2],[0,.2]],n)}
  for(const[x,y]of[[x0,a],[x1,b]])T.quad([x,y-.01,z0],[x,y-.01,z1],[x,y+e+.04,z1],[x,y+e+.04,z0],C.miel2,2,[[z0,0],[z1,0],[z1,.15],[z0,.15]],[x==x0?-1:1,0,0]);
  for(let z=z0+.38;z<z1-.1;z+=.86){T.tronco([x0,a-.075,z],[x1-.02,b-.075,z],.066,tinte(C.miel2,.12),1,{paso:HQ?.12:1,seg:HQ?14:7})}};
 techo(yA,-.5,WR+.6,-4.05,4.1);techo(yB,-WL-.72,-.02,-4.05,4.15);
 // afuera: antena, farol, aire, mesa de picnic
 B.en(.32,2.95,3.72,0,()=>{B.cil([0,-.3,0],[0,0,.18],.014,.014,6,C.acero,14);B.cil([0,-.3,-.1],[0,-.3,.02],.05,.05,10,C.acero,14);
  const k=B.n;B.en(0,.05,.2,.5,()=>B.elip(0,0,0,.27,.25,.035,lin('#a3a8ac'),0,28),0);B.cil([.05,-.08,.22],[.3,-.05,.5],.008,.008,5,C.acero,14)});
 const farol=(x,y,z)=>{B.caja(x-.05,y-.09,z-.05,x+.05,y-.075,z+.05,C.negro);B.caja(x-.06,y+.09,z-.06,x+.06,y+.11,z+.06,C.negro);for(const a of[-1,1])for(const b of[-1,1])B.caja(x+a*.045-.005,y-.08,z+b*.045-.005,x+a*.045+.005,y+.1,z+b*.045+.005,C.negro);B.elip(x,y,z,.026,.05,.026,[1,.75,.42],13,8)};
 farol(-.16,2.25,3.76);foco(B,-.95,2.32,2.5,yB(-.95));B.cil([-.95,yB(-.95)-.05,2.5],[-.09,yB(-.09)-.35,2.5],.01,.01,6,C.osc,0);B.cil([-.09,yB(-.09)-.35,2.5],[-.09,1.75,2.5],.01,.01,6,C.osc,0);
 if(!emma){B.caja(-1.62,2.0,1.275,-1.22,2.16,1.29,C.blanco,0);B.caja(-1.6,2.03,1.291,-1.45,2.08,1.293,lin('#c23a3a'),0);B.caja(-1.6,2.1,1.291,-1.3,2.14,1.293,lin('#4a5a9a'),0);B.elip(-1.29,2.07,1.292,.04,.04,.003,lin('#5b6ba8'),0,12)}
 for(const x of[-2.42,-1.6])B.caja(x,.72,1.27,x+.05,.88,1.36,C.blanco,14);for(const y of[.75,.83])B.cil([-2.4,y,1.35],[-1.57,y,1.35],.009,.009,8,C.blanco,14);
 B.en(WR+.34,1.78,2.0,Math.PI/2,()=>{B.caja(-.4,0,-.14,.4,.55,.14,C.blanco,14);B.cil([-.1,.28,.13],[-.1,.28,.155],.21,.21,24,lin('#55585a'));for(let i=1;i<5;i++)B.cil([-.1,.28,.155],[-.1,.28,.16],.05*i,.05*i,20,i%2?lin('#6b6e70'):lin('#3c3e40'));B.caja(-.35,-.06,-.18,-.31,0,.1,C.acero);B.caja(.31,-.06,-.18,.35,0,.1,C.acero)});
 B.en(-.82,-.028,2.5,.12,()=>{const c=C.rojo;for(let i=0;i<4;i++)B.caja(-.32+i*.163,.72,-.62,-.32+i*.163+.155,.755,.62,tinte(c,.12),2);
  for(const s of[-1,1]){for(let i=0;i<2;i++)B.caja(s*.62-.13+i*.133,.42,-.62,s*.62-.13+i*.133+.125,.452,.62,tinte(c,.12),2)}
  for(const z of[-.45,.45]){B.caja(-.72,.35,z-.02,.72,.42,z+.02,c,2);B.caja(-.3,.65,z-.02,.3,.72,z+.02,c,2);for(const s of[-1,1]){B.en(s*.42,.36,z+.045,0,()=>B.caja(-.04,-.42,-.02,.04,.42,.02,c,2),s*.5)}}
  // mate, termo y bizcochos
  B.torno(.05,.755,.1,[[.001,0],[.035,0],[.05,.03],[.052,.07],[.042,.095],[.044,.105],[.036,.105],[.034,.09],[0.001,.088]],lin('#3a2417'),14);B.cil([.05,.84,.1],[.1,.97,.13],.005,.005,6,C.acero,14);
  B.torno(.13,.755,-.12,[[.001,0],[.052,0],[.055,.01],[.055,.27],[.04,.3],[.04,.33],[.001,.335]],C.negro,14,20);
  B.torno(-.12,.755,0,[[.001,0],[.1,0],[.13,.07],[.12,.07],[.095,.02],[.001,.02]],lin('#a88550'),6,16);for(let i=0;i<14;i++)B.elip(-.12+rr(-.07,.07),.805+rr(0,.015),rr(-.07,.07),.035,.012,.014,tinte(lin('#cf9c58'),.15),0,6)});
 if(!emma){
 B.en(WR-3.2,0,0,0,()=>{
 // DORMITORIO: cabecera contra la pared lateral, ventana al frente
 for(const x of[1.2,2.9])for(const z of[1.2,2.55])B.cil([x,0,z],[x,.1,z],.025,.025,8,C.negro);
 B.caja(1.12,.1,1.1,3.02,.36,2.62,lin('#6d625a'),6);colchon(B,1.12,.36,1.1,3.02,2.62,.24);
 almo(B,2.78,.68,1.48,.2,.34);almo(B,2.78,.68,2.24,.2,.34);
 B.caja(2.66,0,.52,3.08,.5,.92,C.osc,2);B.cil([2.87,.5,.72],[2.87,.52,.72],.06,.06,12,C.negro);B.cil([2.87,.52,.72],[2.87,.7,.72],.01,.01,6,C.acero,14);B.torno(2.87,.68,.72,[[.12,0],[.075,.17]],lin('#e8d9b8'),6,16);
 B.caja(3.08,1.42,1.5,3.115,1.7,2.22,C.blanco,2);B.caja(3.07,1.46,1.55,3.081,1.66,2.17,lin('#4a2620'));for(let i=0;i<9;i++)B.elip(3.068,1.56+rr(-.06,.06),1.62+i*.06,.006,.03,.03,i%2?lin('#c9584a'):lin('#e6d5b8'),0,8);
 B.caja(2.9,1.98,1.9,3.115,2.25,2.72,C.blanco,14);B.caja(2.895,2.0,1.93,2.9,2.04,2.69,lin('#c5c6c4'));
 B.cil([3.1,2,2.78],[3.1,.1,2.78],.014,.014,6,C.blanco,0,{sin:1});
 
 });
  B.en(.22,0,2.75,Math.PI/2,()=>{const p=lin('#a8602c');for(const x of[-.55,.0,.51])B.caja(x,x==0?.75:0,-.02,x+.04,1.75,.02,p,2);for(const x of[-.55,.51])B.caja(x,0,.34,x+.04,1.75,.38,p,2);B.caja(-.55,1.72,-.02,.55,1.75,.38,p,2);for(const y of[.18,.62])for(let i=0;i<(HQ?17:8);i++)B.caja(-.53+i*(HQ?.064:.135),y,-.02,-.49+i*(HQ?.064:.135),y+.02,.38,tinte(p,.1),2);for(const y of[.62,.18])for(const z of[-.02,.35])B.caja(-.55,y-.05,z,.55,y,z+.03,p,2);
   for(const y of[.95,1.2,1.45])B.caja(-.55,y,-.02,.02,y+.02,.36,p,2);B.cil([.02,1.62,.18],[.53,1.62,.18],.014,.014,8,p,2);for(let i=0;i<4;i++)B.elip(-.3,1.77+i*.012,.18,.2,.012,.13,lin('#2f8f8a'),6,14)});
 B.en(-1.45,0,-.95,.06,()=>{for(const a of[-.5,.44])for(const b of[-.36,.3])B.caja(a,0,b,a+.06,.73,b+.06,C.pino,2);B.caja(-.56,.73,-.42,.56,.76,.42,C.pino,2);
  B.caja(-.585,.758,-.445,.585,.772,.445,lin('#4b4745'),6);for(const z of[-.445,.44])B.caja(-.585,.6,z,.585,.77,z+.006,lin('#4b4745'),6);for(const x of[-.585,.579])B.caja(x,.62,-.445,x+.006,.77,.445,lin('#4b4745'),6);
  B.torno(0,.772,0,[[.001,.01],[.07,0],[.13,.06],[.125,.062],[.07,.015],[.001,.018]],C.blanco,14,20);for(const[x,z,c]of[[.02,.03,'#d9822b'],[-.05,-.02,'#c33a22'],[.04,-.05,'#d8a62d']])B.elip(x,.83,z,.04,.04,.04,lin(c),14,10)});
 silla(B,-1.45,-1.55,0);silla(B,-1.4,-.32,Math.PI-.15);silla(B,-2.2,-.95,Math.PI/2);silla(B,-.68,-.98,-Math.PI/2+.2);
 B.en(3.2-WL,0,0,0,()=>{
 const cama=c=>tinte(c,.06);
 for(const[x,z,h]of[[-3.05,-3.45,1.75],[-1.22,-3.45,1.75],[-1.22,-2.68,1.75],[-3.05,-2.68,1.75],[-3.05,-1.62,.5],[-2.32,-1.62,.5]])B.caja(x-.035,0,z-.035,x+.035,h,z+.035,cama(C.pino),2);
 B.caja(-3.05,1.28,-3.47,-1.22,1.4,-3.43,C.pino,2);B.caja(-3.05,1.28,-2.7,-1.22,1.4,-2.66,C.pino,2);B.caja(-3.05,1.58,-2.7,-1.22,1.66,-2.67,C.pino,2);colchon(B,-3.02,1.36,-3.42,-1.26,-2.72,.16);
 B.caja(-3.08,.24,-3.42,-3.04,.36,-1.62,C.pino,2);B.caja(-2.34,.24,-3.42,-2.3,.36,-1.62,C.pino,2);colchon(B,-3.03,.32,-3.42,-2.35,-1.64,.17);
 almo(B,-2.8,1.6,-3.07,.2,.27);almo(B,-2.7,.57,-1.9,.27,.18);
 manta(B,-1.55,1.545,-3.07);manta(B,-2.68,.52,-3.0);
 for(let i=0;i<4;i++)B.caja(-1.75,.25+i*.27,-2.665,-1.3,.28+i*.27,-2.63,C.pino,2);B.caja(-1.78,0,-2.665,-1.74,1.4,-2.63,C.pino,2);
 B.en(-.55,1.95,-3.36,.0,()=>{B.caja(-.4,-.24,-.03,.4,.24,.02,C.negro,14);B.caja(-.37,-.21,.02,.37,.21,.023,lin('#0a0c10'),14);B.cil([0,0,-.14],[0,0,-.03],.03,.03,8,C.negro)});
 
 // ventilador de pie
 B.cil([-.95,0,-2.95],[-.95,.03,-2.95],.17,.17,18,C.blanco,14);B.cil([-.95,0,-2.95],[-.95,1.1,-2.95],.014,.014,8,C.blanco,14);B.en(-.95,1.2,-2.92,.5,()=>{for(const r of[.19,.14,.09])for(let i=0;i<20;i++){const g=i/20*6.283,h=(i+1)/20*6.283;B.cil([Math.cos(g)*r,Math.sin(g)*r,.05],[Math.cos(h)*r,Math.sin(h)*r,.05],.004,.004,4,C.blanco,14,{sin:1})}for(let i=0;i<3;i++){const g=i*2.094;B.elip(Math.cos(g)*.08,Math.sin(g)*.08,.02,.07,.07,.008,lin('#7fb1c4'),14,10)}B.cil([0,0,-.1],[0,0,.03],.045,.03,10,C.blanco,14)});
 });
 B.en(0.3,0,0,0,()=>{
 // COCINA: heladera, mesada de tronco, cocina, microondas, garrafa
 B.caja(.12,.04,-3.48,.72,1.6,-2.9,C.blanco,14);B.caja(.12,1.14,-2.9,.72,1.15,-2.895,lin('#8f9396'));B.cil([.18,1.2,-2.87],[.18,1.45,-2.87],.012,.012,8,C.acero,14);B.cil([.18,.75,-2.87],[.18,1.08,-2.87],.012,.012,8,C.acero,14);
 {const y=.88,N=22,P=[];for(let i=0;i<=N;i++){const x=.82+1.55*i/N;P.push([x,-2.98+.045*Math.sin(x*5)+.03*Math.sin(x*11+1)])}
  const m=lin('#c0762c');for(let i=0;i<N;i++){const[a,p]=P[i],[b,q]=P[i+1],uv=(z)=>[[a,z],[b,z]];B.quad([a,y,p],[b,y,q],[b,y,-3.5],[a,y,-3.5],m,2,[[a,p],[b,q],[b,-3.5],[a,-3.5]]);B.quad([a,y-.055,p-.02],[b,y-.055,q-.02],[b,y,q],[a,y,p],C.osc,2,[[a,0],[b,0],[b,.05],[a,.05]]);B.quad([a,y-.055,-3.5],[b,y-.055,-3.5],[b,y-.055,q-.02],[a,y-.055,p-.02],C.osc,2)}}
 for(const x of[.9,2.28])for(let y=.06;y<.8;y+=.125)B.cil([x,y,-3.48],[x,y,-3.1],.062,.062,8,tinte(C.miel2),1);
 B.caja(1.08,.875,-3.42,1.74,.889,-3.1,C.acero,14);B.caja(1.12,.8895,-3.38,1.7,.891,-3.14,lin('#6f7476'),14);B.elip(1.41,.891,-3.26,.03,.003,.03,C.negro,14,10);
 B.cil([1.41,.88,-3.44],[1.41,1.1,-3.44],.012,.012,8,C.acero,14);B.cil([1.41,1.1,-3.44],[1.41,1.12,-3.28],.011,.011,8,C.acero,14);B.cil([1.41,1.12,-3.28],[1.41,1.06,-3.27],.012,.012,8,C.acero,14);
 B.cil([1.95,.88,-3.36],[1.95,1.03,-3.36],.03,.03,12,lin('#d6c23c'),14);B.cil([1.95,1.03,-3.36],[1.95,1.07,-3.36],.012,.012,8,C.blanco);
 B.caja(2.42,.03,-3.5,2.98,.9,-2.92,lin('#252525'),14);B.caja(2.47,.2,-2.92,2.93,.66,-2.905,lin('#0c0c0d'),14);B.cil([2.5,.7,-2.88],[2.9,.7,-2.88],.01,.01,8,C.acero,14);for(let i=0;i<5;i++)B.cil([2.5+i*.1,.81,-2.92],[2.5+i*.1,.81,-2.89],.02,.02,10,C.acero,14);
 for(const x of[2.56,2.84])for(const z of[-3.36,-3.06]){B.cil([x,.9,z],[x,.915,z],.05,.05,12,C.negro);B.caja(x-.1,.92,z-.006,x+.1,.93,z+.006,C.negro);B.caja(x-.006,.92,z-.1,x+.006,.93,z+.1,C.negro)}
 B.torno(2.84,.93,-3.06,[[.001,0],[.075,0],[.085,.03],[.075,.1],[.03,.13],[.012,.14],[.001,.155]],C.acero,14,18);B.cil([2.77,.99,-3.06],[2.7,1.05,-3.06],.014,.009,8,C.acero,14);
 B.caja(.95,1.4,-3.5,1.75,1.43,-3.12,C.pino,2);B.caja(1.05,1.43,-3.48,1.6,1.74,-3.12,C.blanco,14);B.caja(1.09,1.47,-3.12,1.45,1.7,-3.115,lin('#141618'),14);for(const y of[1.52,1.64])B.cil([1.53,y,-3.12],[1.53,y,-3.105],.022,.022,12,lin('#c9cac8'));
 B.torno(2.85,0,-2.05,[[.001,.0],[.12,0],[.12,.03],[.145,.07],[.145,.33],[.11,.42],[.05,.45],[.05,.5],[.001,.5]],C.azul,14,20);B.torno(2.85,.45,-2.05,[[.09,0],[.095,.1]],C.azul,14,18);
 
 });
 B.en(0.3,0,0,0,()=>{
 // baño (ubicación supuesta)
 B.torno(2.75,0,-.55,[[.12,0],[.11,.2],[.19,.38],[.2,.41],[.001,.42]],C.blanco,14,20);B.caja(2.92,.35,-.76,3.1,.78,-.34,C.blanco,14);B.torno(1.9,.0,.02,[[.07,0],[.06,.7],[.22,.8],[.23,.85],[.19,.85],[.05,.78],[.001,.78]],C.blanco,14,20);
 });
 foco(B,1.6,2.45,1.9,yA(1.6));foco(B,-1.45,2.12,-.75,yB(-1.45));foco(B,2.0,2.4,-2.6,yA(2.0));foco(B,2.3,2.25,-.7,yA(2.3))}
 return{B,T,V}}
// recorrido de granza que pasa delante de las cabañas
const SENDA=[[24,33],[20.5,26.5],[18,20.5],[16.4,16],[14.2,11.8],[11.6,8.6],[8.6,6.9],[5,6.2],[1.6,6.0],[-1.55,5.95]];
const cr=(p,i,t)=>{const g=k=>p[Math.max(0,Math.min(p.length-1,k))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))};
const curva=(()=>{const o=[];for(let i=0;i<SENDA.length-1;i++)for(let k=0;k<8;k++)o.push(cr(SENDA,i,k/8));return o})();
const dSenda=(x,z)=>{let m=99;for(const p of curva){const d=Math.hypot(p[0]-x,p[1]-z);if(d<m)m=d}return m};
const SOFIA=[10.1,.3,.15],EMMA=[21.8,.3,1.2],PIL=[10.2,18.4],PG=-.13;
const enCabana=(x,z,o=.1)=>{for(const[a,b]of[[0,0],[SOFIA[0],SOFIA[2]],[EMMA[0],EMMA[2]]]){const p=x-a,q=z-b;if(p>-WL-.1-o&&p<WR+.1+o&&q>-3.7-o&&q<1.3+o)return 1;if(p>-2.15-o&&p<WR+.1+o&&q>0&&q<3.72+o)return 1}return 0};
const enPileta=(x,z,o=0)=>{const a=x-PIL[0],b=z-PIL[1],c=Math.cos(PG),s=Math.sin(PG),u=a*c-b*s,v=a*s+b*c;return Math.pow(Math.abs(u)/(4.15+o),3.64)+Math.pow(Math.abs(v)/(1.98+o),3.64)<1||(u>-2.85-o&&u<4.25+o&&v>-4.25-o&&v<-.3)};
const ramales=[[-1.55,3.75,5.75],[SOFIA[0]-1.55,3.9,6.9]];

function parque(){
 const B=new Malla;if(!HQ)B.sub=.6;
 {const R=[0,6,14,26,50,90,170,300],q=40,k=B.n;R.forEach(r=>{for(let j=0;j<=q;j++){const g=j/q*6.2832;B.p([8+Math.cos(g)*r,0,10+Math.sin(g)*r],[0,1,0],Math.cos(g)*r,Math.sin(g)*r,lin('#587539'),9)}});
  for(let i=0;i<R.length-1;i++)for(let j=0;j<q;j++){const s=k+i*(q+1)+j;B.i.push(s,s+q+2,s+1,s,s+q+1,s+q+2)}}
 const w=.55,L=[],D=[];curva.forEach((p,i)=>{const a=curva[Math.max(0,i-1)],b=curva[Math.min(curva.length-1,i+1)],n=norm([-(b[1]-a[1]),0,b[0]-a[0]]);L.push([p[0]+n[0]*w,p[1]+n[2]*w]);D.push([p[0]-n[0]*w,p[1]-n[2]*w])});
 const grz=lin('#a87850');for(let i=0;i<curva.length-1;i++)B.quad([L[i][0],.03,L[i][1]],[L[i+1][0],.03,L[i+1][1]],[D[i+1][0],.03,D[i+1][1]],[D[i][0],.03,D[i][1]],grz,10,[L[i],L[i+1],D[i+1],D[i]],[0,1,0]);

 for(const[x,z0,z1]of ramales){B.quad([x-.5,.032,z1],[x+.5,.032,z1],[x+.5,.032,z0+.75],[x-.5,.032,z0+.75],grz,10,[[x-.5,z1],[x+.5,z1],[x+.5,z0],[x-.5,z0]],[0,1,0]);
  const xs=x-.95;for(let i=0;i<2;i++)for(let j=0;j<2;j++)B.caja(x-.62,0,z0+.03+i*.36+j*.17,x+.55,(i?.1:.2)+rr(-.008,.008),z0+.19+i*.36+j*.17,tinte(C.gris,.15),17);
  for(const s of[-1,1])B.tronco([x+s*.58,.05,z1-.3],[x+s*.58,.06,z0+.85],.07,tinte(C.gris,.15),17)}
 for(const E of[L,D])for(let i=0;i<E.length-4;i+=4){const a=E[i],b=E[i+4];if(ramales.some(r=>Math.abs((a[0]+b[0])/2-r[0])<.9&&E==L&&a[1]<8))continue;if(Math.hypot(a[0]-b[0],a[1]-b[1])<.4)continue;B.tronco([a[0],.05,a[1]],[b[0],.05,b[1]],.072,tinte(C.gris,.2),17)}
 // puentecitos de tablas cruzando la senda
 for(const f of[.38,.62,.8]){const i=Math.round(f*(curva.length-2)),p=curva[i],q=curva[i+1],ry=-Math.atan2(q[1]-p[1],q[0]-p[0]);B.en(p[0],0,p[1],ry,()=>{for(let k=0;k<8;k++)B.caja(-.4+k*.1,.05,-.56,-.4+k*.1+.085,.095+rr(0,.008),.56,tinte(C.gris,.2),17)})}
 // pileta de fibra con escalones, borde de losetas y deck de tablas
 B.en(PIL[0],0,PIL[1],PG,()=>{const N=HQ?120:48,ov=(a,b,k)=>{const g=k/N*6.2832,c=Math.cos(g),s=Math.sin(g),e=.55;return[Math.sign(c)*Math.pow(Math.abs(c),e)*a,Math.sign(s)*Math.pow(Math.abs(s),e)*b]};
  const an=(a0,b0,y0,a1,b1,y1,col,m,up)=>{for(let k=0;k<N;k++){const p=ov(a0,b0,k),q=ov(a0,b0,k+1),r=ov(a1,b1,k+1),s=ov(a1,b1,k),g=(k+.5)/N*6.283;B.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[r[0],y1,r[1]],[s[0],y1,s[1]],col,m,[[p[0],p[1]],[q[0],q[1]],[r[0],r[1]],[s[0],s[1]]],up?[0,1,0]:norm([-Math.cos(g),.12,-Math.sin(g)]))}};
  const fb=lin('#5fc9bb'),lo=lin('#d8d4c9');an(4.15,1.98,.06,3.62,1.45,.07,lo,18,1);an(4.15,1.98,0,4.15,1.98,.06,lo,18);
  for(let r=0;r<6;r++){const h0=r/6*Math.PI,h1=(r+1)/6*Math.PI,f=h=>[-Math.cos(h)*.05,.07+Math.sin(h)*.04];const[p,q]=[f(h0),f(h1)];an(3.57-p[0],1.4-p[0],p[1],3.57-q[0],1.4-q[0],q[1],lin('#54b8b0'),20,1)}
  if(1){an(3.52,1.35,.07,3.5,1.33,-.35,fb,20);an(3.5,1.33,-.35,3.25,1.1,-.36,fb,20,1);an(3.25,1.1,-.36,3.2,1.06,-.65,fb,20);an(3.2,1.06,-.65,2.95,.86,-.66,fb,20,1);an(2.95,.86,-.66,2.85,.8,-1.25,fb,20);an(2.85,.8,-1.25,0,0,-1.3,fb,20,1)}
  an(3.53,1.36,-.02,0,0,-.02,[.1,.6,.6],11,1);
  for(let z=-4.2;z<-.3;z+=.115){const q=Math.abs(z+.1),k=q>1.98?0:4.15*Math.pow(1-Math.pow(q/1.98,3.64),1/3.64),xi=q>1.98?-2.8:k-.02;if(xi>4.15)continue;B.caja(xi,0,z,4.2,.052,z+.1,tinte(lin('#6e3530'),.12),2)}
  const col=(x,z,y=0)=>B.en(x,.055,z,y,()=>{const C1=C.blanco,m=14,S=HQ?10:6;for(const s of[-.29,.29]){B.cil([s,.3,-.55],[s,.3,.75],.022,.022,S,C1,m);B.cil([s,.3,-.52],[s,.86,-1.0],.022,.022,S,C1,m);for(const[a,b,e]of[[.62,.74,.7],[-.5,-.4,-.62]]){B.cil([s,.3,b],[s*1.05,0,e],.024,.018,S,C1,m);B.cil([s,.3,a-.12],[s*1.05,0,e],.02,.018,S,C1,m)}
     const A=[[s*1.12,.3,-.5],[s*1.16,.5,-.38],[s*1.16,.55,-.15],[s*1.12,.5,.1],[s*1.08,.31,.24]];for(let i=0;i<4;i++)B.cil(A[i],A[i+1],.022,.022,S,C1,m)}
    for(let i=0;i<15;i++)B.caja(-.27,.302,-.5+i*.083,.27,.322,-.5+i*.083+.058,C1,m);B.cil([-.29,.3,.75],[.29,.3,.75],.022,.022,S,C1,m);B.cil([-.29,.86,-1],[.29,.86,-1],.022,.022,S,C1,m);
    for(let i=0;i<7;i++){const x=-.24+i*.08;B.cil([x,.32,-.53],[x,.85,-.99],.016,.016,6,C1,m)}B.cil([-.28,.58,-.76],[.28,.58,-.76],.018,.018,6,C1,m)});
  col(-.3,-2.75,.12);col(.75,-2.8,-.08);
  const som=(x,z,c,R,h)=>{B.torno(x,.05,z,[[.001,0],[.23,0],[.25,.05],[.2,.12],[.05,.15],[.001,.15]],C.blanco,18,24);B.cil([x,.1,z],[x,h+.12,z],.018,.018,10,C.blanco,14);const n=8,m=HQ?8:3;for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(let r=0;r<(HQ?6:2);r++){const Z=HQ?6:2,f=(k,rr0)=>{const g=(i+k/m)/n*6.2832,sag=Math.sin(k/m*Math.PI)*.045*rr0,q=R*rr0*(1-.035*Math.sin(k/m*Math.PI));return[x+Math.cos(g)*q,h-.42*rr0*rr0*.9-.06*rr0+sag*-.6,z+Math.sin(g)*q]};
     const p=f(j,r/Z),q=f(j+1,r/Z),s=f(j+1,(r+1)/Z),t=f(j,(r+1)/Z);let nn=norm(cross(sub(s,q),sub(t,s)));if(nn[1]<0)nn=nn.map(v=>-v);B.quad(p,q,s,t,c,24,null,nn)}
    for(let i=0;i<n*m;i++){const f=k=>{const g=k/(n*m)*6.2832,s=(k%m)/m,q=R*(1-.035*Math.sin(s*Math.PI));return[x+Math.cos(g)*q,h-.44,z+Math.sin(g)*q]};const p=f(i),q=f(i+1);B.quad([p[0],p[1]-.13,p[2]],[q[0],q[1]-.13,q[2]],q,p,c,24)}};
  som(-1.5,-2.9,lin('#2f7d50'),1.05,1.75);som(2.2,-2.6,lin('#cfd44a'),1.35,2.25);
  const F=[[-4.7,2.6],[-2.3,2.6],[0,2.6],[2.4,2.6],[4.7,2.6],[4.7,.2],[4.7,-2.2],[4.7,-4.7],[3.4,-4.7],[1,-4.7],[-1.2,-4.7],[-3.2,-4.7],[-4.7,-2.4],[-4.7,.2]];
  F.forEach((p,i)=>{const n=F[(i+1)%F.length];B.tronco([p[0],0,p[1]],[p[0]+rr(-.03,.03),1.2,p[1]],.055,tinte(C.osc2,.25),17);if(i==7){for(let k=0;k<8;k++)B.caja(p[0]+(n[0]-p[0])*(k+.3)/8.4,.1,p[1]-.02,p[0]+(n[0]-p[0])*(k+.3)/8.4-.05,1.15,p[1]+.02,lin('#8a4326'),2);for(const y of[.3,.95])B.caja(n[0],y,p[1]-.05,p[0],y+.07,p[1]-.02,lin('#8a4326'),2);return}
   for(const y of[.1,.6,1.1])B.cil([p[0],y,p[1]],[n[0],y,n[1]],.003,.003,4,C.acero,14,{sin:1});
   if(HQ){const L2=Math.hypot(n[0]-p[0],n[1]-p[1]),ux=(n[0]-p[0])/L2,uz=(n[1]-p[1])/L2,g=.075;for(let s=-1;s<L2;s+=g)for(const d of[1,-1]){let a=d>0?s:s+1,b=d>0?s+1:s,y0=.1,y1=1.1;const cl=(q)=>Math.max(0,Math.min(L2,q));const a2=cl(a),b2=cl(b);const ya=y0+(a2-a)/(b-a),yb=y0+(b2-a)/(b-a);if(Math.abs(a2-b2)<.01)continue;B.cil([p[0]+ux*a2,ya,p[1]+uz*a2],[p[0]+ux*b2,yb,p[1]+uz*b2],.0012,.0012,3,C.acero,14,{sin:1})}}})});
 // parrillas: Olivia al costado, junto a los árboles; Sofía al frente, pasando la senda
 parrilla(B,-6.3,2.3,.95);parrilla(B,SOFIA[0]+.6,10.7,Math.PI+.25);
 // tanque de agua detrás de Sofía, sillas y cerco del fondo
 B.en(8.4,0,-6.3,0,()=>{for(const a of[-.45,.45])for(const b of[-.45,.45])B.cil([a*1.3,0,b*1.3],[a,3.9,b],.03,.03,6,C.gris,14);for(const y of[1.3,2.6,3.85])for(const[a,b,c,d]of[[-.5,-.5,.5,-.5],[.5,-.5,.5,.5],[.5,.5,-.5,.5],[-.5,.5,-.5,-.5]])B.cil([a,y,b],[c,y,d],.018,.018,5,C.gris,14);B.torno(0,3.9,0,[[.001,0],[.58,0],[.6,.1],[.58,.2],[.6,.35],[.58,.5],[.6,.65],[.58,.8],[.45,.95],[.2,1.05],[.2,1.12],[.001,1.12]],lin('#1f2224'),0,28)});
 for(let i=0;i<30;i++){const x=-16+i*1.6;B.tronco([x,0,-9.2+rr(-.1,.1)],[x,1.25,-9.2],.05,tinte(C.gris,.2),17,{paso:.5,seg:6});if(i<29)for(const y of[.35,.75,1.1])B.cil([x,y,-9.2],[x+1.6,y,-9.2],.002,.002,3,C.acero,14,{sin:1})}
 // vecinos lejanos
 const casa=(x,z,ry,w,d,h,c,te)=>B.en(x,0,z,ry,()=>{B.caja(-w/2,0,-d/2,w/2,h,d/2,c,15);B.quad([-w/2-.5,h+.1,d/2+.5],[w/2+.5,h+.1,d/2+.5],[w/2+.5,h+1.5,0],[-w/2-.5,h+1.5,0],te,4);B.quad([w/2+.5,h+.1,-d/2-.5],[-w/2-.5,h+.1,-d/2-.5],[-w/2-.5,h+1.5,0],[w/2+.5,h+1.5,0],te,4)});
 casa(34,8,1.5,9,7,2.6,lin('#8c5a33'),C.chapa);casa(33,23,1.5,10,7,2.6,lin('#8c5a33'),C.chapa);
 B.en(-24,0,23,.3,()=>{B.caja(-6,0,-5,4,3,5,lin('#a8432c'),15);B.caja(-3,3,-4,2,5.4,3,lin('#a8432c'),15);B.caja(4,2.7,-5,8,3,5,C.blanco,15);B.caja(7.6,0,-5,8,2.7,5,C.blanco,15);B.caja(4.01,1,-2,4.03,2.4,2,lin('#27323a'),14)});
 // pérgola del estacionamiento
 for(let i=0;i<4;i++)for(const z of[31,36])B.tronco([17+i*3,0,z],[17+i*3,2.5,z],.07,C.post,1,{paso:.5});for(let i=0;i<14;i++)B.tronco([16.6+i*.72,2.55,30.6],[16.6+i*.72,2.55,36.4],.04,tinte(C.gris,.2),17,{paso:1});
 // cantero de coreopsis amarillas cerca de Emma
 for(let k=0;k<(HQ?260:60);k++){const x=rr(15.2,17.6),z=rr(3.2,5.6),h=rr(.25,.62),dx=rr(-.12,.12),dz=rr(-.12,.12);B.cil([x,0,z],[x+dx,h,z+dz],.003,.002,3,lin('#4d7a2a'),7,{sin:1});
  for(let j=0;j<7;j++){const g=rnd()*6.28,y=rnd()*h*.7,l=.12;B.quad([x,y,z],[x+Math.cos(g)*l*.5+.01,y+.05,z+Math.sin(g)*l*.5],[x+Math.cos(g)*l,y+.08,z+Math.sin(g)*l],[x+Math.cos(g)*l*.5-.01,y+.05,z+Math.sin(g)*l*.5+.01],lin('#4d7a2a'),8,null,[0,1,0])}
  if(k%2){B.elip(x+dx,h,z+dz,.012,.008,.012,lin('#c98412'),0,6);for(let j=0;j<8;j++){const g=j*.785,c=Math.cos(g),s=Math.sin(g),e=.035;B.quad([x+dx,h,z+dz],[x+dx+c*e*.6-s*.011,h+.005,z+dz+s*e*.6+c*.011],[x+dx+c*e,h+.008,z+dz+s*e],[x+dx+c*e*.6+s*.011,h+.005,z+dz+s*e*.6-c*.011],lin('#f2b41c'),8,null,[0,1,0])}}}
 return B}
const libre=(x,z,o=0)=>!(enCabana(x,z,o)||dSenda(x,z)<.6+o||enPileta(x,z,o)||ramales.some(r=>Math.abs(x-r[0])<.62+o&&z>r[1]-.05&&z<r[2]));
function cesped(n,S){const B=new Malla;for(let i=0;i<n;i++){const x=rnd()*S,z=rnd()*S,h=rr(.045,.105),g=rnd()*6.283,l=rr(.1,.7)*h,q=rnd()*6.283,w=rr(.004,.0075),c=tinte(rnd()<.12?lin('#a2976a'):rnd()<.5?lin('#66803f'):lin('#527035'),.22);
  const dx=Math.cos(g)*w,dz=Math.sin(g)*w,ix=Math.cos(q)*l,iz=Math.sin(q)*l,k=B.p([-dx,0,-dz],[ix,h,iz],x,z,c,0);B.p([dx,0,dz],[ix,h,iz],x,z,c,0);B.p([ix,h,iz],[ix,h,iz],x,z,c,1);B.i.push(k,k+1,k+2)}return B}
function pasto(n){const B=new Malla;for(let i=0;i<n;i++){const a=rnd()*6.2832,r=Math.sqrt(rnd())*rnd()**.3*17,x=6+Math.cos(a)*r*1.35,z=8+Math.sin(a)*r;
  if(!libre(x,z))continue;
  const h=rr(.05,.12)*(enCabana(x,z,.35)?1.7:1),g=rnd()*6.28,w=.009+h*.04,dx=Math.cos(g)*w,dz=Math.sin(g)*w,ix=rr(-.04,.04),iz=rr(-.04,.04),c=tinte(rnd()<.12?lin('#98935a'):lin('#64843c'),.25),nn=norm([ix*3,1,iz*3]);
  const k=B.p([x-dx,0,z-dz],nn,0,0,c,7);B.p([x+dx,0,z+dz],nn,1,0,c,7);B.p([x+ix,h,z+iz],nn,.5,1,c,7);B.i.push(k,k+1,k+2)}return B}


// matas de césped y de canto rodado para instanciar (solo render)
function mata(alto=1){const B=new Malla;for(let i=0;i<950;i++){const x=rr(-.27,.27),z=rr(-.27,.27),h=rr(.03,.085)*alto,g=rnd()*6.28,w=rr(.0016,.0034),dx=Math.cos(g)*w,dz=Math.sin(g)*w,l=rr(.1,.75)*h,q=rnd()*6.28,ix=Math.cos(q)*l,iz=Math.sin(q)*l,c=tinte(rnd()<.13?lin('#a2976a'):rnd()<.5?lin('#66803f'):lin('#527035'),.25),n=norm([-iz*dx,1,.2]),nn=norm([-ix*4*.1+dz*60,.75,-iz*.4-dx*60]);
  const k=B.n;B.p([x-dx,0,z-dz],nn,0,0,c,7);B.p([x+dx,0,z+dz],nn,1,0,c,7);B.p([x+ix*.35+dx*.8,h*.62,z+iz*.35+dz*.8],nn,1,.6,c,7);B.p([x+ix*.35-dx*.8,h*.62,z+iz*.35-dz*.8],nn,0,.6,c,7);B.p([x+ix,h,z+iz],nn,.5,1,c,7);B.i.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4)}return B}
function cantos(){const B=new Malla,P=['#a9713f','#8d5a35','#b98a5c','#6f5140','#c7a27a','#7b6a5a','#94603a','#d0b795'];for(let i=0;i<760;i++){const a=rr(.007,.017),x=rr(-.27,.27),z=rr(-.27,.27);B.en(x,rr(.0,.012),z,rnd()*6.28,()=>B.elip(0,0,0,a*rr(1,1.5),a*rr(.55,.8),a,tinte(lin(P[rnd()*8|0]),.2),23,8),rr(-.3,.3))}return B}
function arbol(tipo){const lej=tipo==5;if(lej)tipo=1; // 0 fresno cercano, 1 lejano, 2 álamo
 const B=new Malla,cor=lin('#5b4a3a');
 const hoja=(p,c,s,col)=>{const n=norm([p[0]-c[0]+rr(-.5,.5)*s*3,(p[1]-c[1])+.35+rr(-.4,.4)*s*3,p[2]-c[2]+rr(-.5,.5)*s*3]),a=norm([rr(-1,1),rr(-.9,.4),rr(-1,1)]),b=norm(cross(a,[rr(-1,1),rr(-1,1),rr(-1,1)])),w=s*.36;
  B.quad(p,[0,1,2].map(i=>p[i]+a[i]*s*.5+b[i]*w),[0,1,2].map(i=>p[i]+a[i]*s),[0,1,2].map(i=>p[i]+a[i]*s*.5-b[i]*w),col,8,null,n)};
 if(tipo==0){B.cil([0,0,0],[.05,1.7,0],.1,.075,10,cor,17,{tr:4,onda:.08});const M=[];
  for(let i=0;i<11;i++){const g=i*2.4,l=rr(.9,1.6),y=1.3+i*.17,e=[Math.cos(g)*l,y+rr(.6,1.1),Math.sin(g)*l];B.cil([.05,y,0],e,.036,.012,6,cor,17,{sin:1,tr:3,onda:.1});M.push([e,rr(.55,.85)])}M.push([[0,3.7,0],.9],[[.1,2.9,0],1]);
  for(const[c,r]of M)for(let i=0;i<(HQ?3600:MED?900:430);i++){const d=norm([rr(-1,1),rr(-1,1),rr(-1,1)]),q=Math.pow(rnd(),.45)*r;hoja([c[0]+d[0]*q,c[1]+d[1]*q*.8,c[2]+d[2]*q],[0,2.7,0],HQ?rr(.05,.095):rr(.08,.14),tinte(rnd()<.3?lin('#86a046'):lin('#577a34'),.25))}}
 else if(tipo==1){B.cil([0,0,0],[0,2,0],.16,.12,7,cor,17);const M=[];for(let i=0;i<15;i++){const g=i*2.4,h=i/14,l=rr(.9,1.9)*(1-h*.55);M.push([[Math.cos(g)*l,.9+h*3.7+rr(-.3,.3),Math.sin(g)*l],rr(.75,1.3)*(1-h*.2)])}
  for(const[c,r]of M){B.elip(c[0],c[1],c[2],r*.62,r*.52,r*.62,lin(lej?'#38602a':'#24401a'),8,lej?6:8);for(let i=0;i<(HQ?2600:lej?26:240);i++){const d=norm([rr(-1,1),rr(-1,1),rr(-1,1)]),q=r*rr(.7,1.02);hoja([c[0]+d[0]*q,c[1]+d[1]*q*.85,c[2]+d[2]*q],[0,2.9,0],HQ?rr(.07,.14):lej?rr(.5,.8):rr(.2,.34),tinte(lin('#4c7429'),.3))}}}
 else if(tipo==3){B.cil([0,0,0],[0,8,0],.16,.03,7,cor,17);const n=HQ?16000:900;for(let i=0;i<n;i++){const y=rr(.5,9.2),R=1.25*Math.pow(1-y/9.4,.75)*rr(.55,1.04)*(1+.12*Math.sin(y*7)),g=rnd()*6.283;hoja([Math.cos(g)*R,y,Math.sin(g)*R],[0,y-.2,0],HQ?rr(.07,.13):rr(.25,.45),tinte(lin('#2c4a26'),.3))}}
 else if(tipo==4){B.tronco([0,0,0],[0,.75,0],.16,cor,17);for(let f=0;f<26;f++){const g=f*2.4,el=rr(.35,1.25),l=rr(1.1,1.7);let p=[0,.75,0],px=p;const N=HQ?26:8;for(let i=1;i<=N;i++){const s=i/N,a=el-s*s*1.9,st=l/N;const q=[p[0]+Math.cos(g)*Math.cos(a)*st,p[1]+Math.sin(a)*st,p[2]+Math.sin(g)*Math.cos(a)*st];B.cil(p,q,.012*(1-s*.8),.012*(1-s*.85),5,lin('#8b9a62'),8,{sin:1});const w=.42*Math.sin(Math.min(1,s*1.15+.1)*3.0)+.06;for(const d of[-1,1]){const e=[q[0]-Math.sin(g)*d*w*.75+Math.cos(g)*w*.45,q[1]+w*.12-rr(.0,.12),q[2]+Math.cos(g)*d*w*.75+Math.sin(g)*w*.45],mm=[(q[0]+e[0])/2,(q[1]+e[1])/2+.03,(q[2]+e[2])/2],k=HQ?.009:.03;B.quad(q,[mm[0]+Math.cos(g)*k,mm[1],mm[2]+Math.sin(g)*k],e,[mm[0]-Math.cos(g)*k,mm[1],mm[2]-Math.sin(g)*k],tinte(lin('#7f9a68'),.2),8,null,[0,1,0])}p=q}}}
 else{B.cil([0,0,0],[0,7,0],.14,.05,7,cor,17);B.elip(0,5.2,0,.5,4.2,.5,lin('#22391a'),8,8);for(let i=0;i<(HQ?15000:900);i++){const y=rr(.9,9.8),r=.95*Math.sin(Math.min(1,(y-.5)/2.6)*1.57)*Math.sqrt(Math.max(0,(10-y)/7.5))*rr(.75,1.05),g=rnd()*6.283;hoja([Math.cos(g)*r,y,Math.sin(g)*r],[0,y-.3,0],HQ?rr(.07,.12):rr(.25,.4),tinte(lin('#48702f'),.3))}}
 return B}

// [especie, x, z, giro, escala] según la foto satelital
const ARB=(()=>{const A=[[0,-1.2,8.8,.4,.62],[0,17.2,12.7,1,1.55],[4,11.6,13.6,0,.85],[4,5.4,22.6,1,.8],[0,-7.4,-.6,2,1.0],[0,-9.2,3.4,3,1.15],[1,-10.4,-1.5,1,1.25],[1,-12.6,2.2,4,1.3],[1,-13.4,-4,2,1.5],[1,-9,-5.6,5,1.2],[0,-13,7,5,1.1],[1,3.4,21,2,.45],[1,-5,16.5,1,.4],[1,-7,13,3,.35],[1,-9.5,20,3,.4]];
 for(let i=0;i<16;i++)A.push([1,-7+i*2.5+rr(-.5,.5),-7.4+rr(-.9,.6)-(i%3)*.8,rnd()*6,rr(.5,.95)]);for(let i=0;i<9;i++)A.push([3,18+i*2.1+rr(-.4,.4),-27+rr(-2,2),rnd()*6,rr(1.1,1.5)]);
 for(let i=0;i<9;i++)A.push([2,27+rr(-1,1)*2,14+i*3,rnd()*6,rr(.8,1.1)]);for(let i=0;i<150;i++){const g=i/50*6.283+rr(-.05,.05),r=rr(38,60)+(i>50?26:0)+(i>100?22:0);const x=8+Math.cos(g)*r,z=10+Math.sin(g)*r;A.push([1,x,z,rnd()*6,rr(1.3,2.5)])}
 for(let i=0;i<8;i++)A.push([1,28+rr(-2,3),-4+i*2.2,rnd()*6,rr(.8,1.3)]);return A})();
if(typeof module!='undefined')module.exports={hq:v=>HQ=v,cabana,parque,mata,cantos,cesped,enPileta,enCabana,arbol,ARB,libre,curva,dSenda,ramales,SOFIA,EMMA,PIL,PG,WL,WR,rr,rnd};
