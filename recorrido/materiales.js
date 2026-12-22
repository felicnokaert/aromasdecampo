// Sombreado del paseo: la luz indirecta viene calculada de antes (por vértice); el sol, sus sombras y los brillos se calculan en vivo.
const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2DArray;
uniform vec3 eye,sol,luz,cz,ch;uniform float noche,tm,ex,foco;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}
uniform float kc;float loc(vec3 l){return pow(clamp(dot(l,vec3(.25,.65,.1))*ex/.22,.08,400.),-kc);}
vec3 tono(vec3 c){c*=ex;c=max(c,0.);return pow(clamp(c*(2.51*c*.8+.03)/(c*(2.43*c*.8+.59)+.14)*1.02,0.,1.),vec3(1./2.2));}
`;
const CIE=`uniform sampler2D tc;uniform float mc;
vec3 cielo(vec3 d,float l){float x=atan(d.x,-d.z)/6.2831853;vec3 c=textureLod(tc,vec2(x,clamp(asin(clamp(d.y,0.,1.))/1.5707963,.004,.996)),l).rgb;return c*c*mc;}
`;
const VM=COM+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 u;layout(location=3)in vec4 c;layout(location=4)in vec3 lz;
uniform mat4 vp;uniform vec3 off;uniform vec2 rs;uniform float ml,arb;uniform vec3 cop;uniform sampler2D ts;uniform float ms;out vec3 P,N,L;out vec2 U;flat out float M;out vec3 K;
void main(){float k=rs.y;mat2 r=mat2(cos(rs.x),-sin(rs.x),sin(rs.x),cos(rs.x));vec3 q=p*k;q.xz=r*q.xz;q+=off;N=n;N.xz=r*N.xz;K=c.rgb;M=c.w;U=u;
 if(c.w==8.){float s=.010*k*min(p.y,4.);q.x+=s*sin(tm*1.3+q.z*1.7+q.y*2.);q.z+=s*cos(tm*1.1+q.x*1.9);}
 L=lz*sqrt(sqrt(ml));
 if(arb>.5){vec3 g=(p-vec3(0,cop.x,0))/vec3(cop.y,cop.z,cop.y);float ao=smoothstep(.15,1.05,length(g));vec3 dd=normalize(N+vec3(0,.2,0));L=(mix(ch*vec3(.30,.36,.16),mix(ch,cz,.35)*vec3(.92,1.,.78),dd.y*.5+.5)*.62+luz*vec3(.02,.03,.008))*(.22+.78*ao);L=sqrt(sqrt(L));}
 if(c.w==9.||c.w==10.||c.w==7.){vec3 s=textureLod(ts,(q.xz-vec2(-16,-12))/50.,0.).rgb;L=s*sqrt(sqrt(ms));}
 P=q;gl_Position=vp*vec4(q,1);}`;
const FM=COM+CIE+`
in vec3 P,N;in vec3 L;in vec2 U;flat in float M;in vec3 K;out vec4 o;
uniform mat4 lvp;uniform sampler2DShadow sh;uniform sampler2DArray ta,tn;uniform sampler2D tr;uniform float mr,sm;uniform vec3 sofia,emma;uniform bool dentro;
float sombra(vec3 p,vec3 n){vec4 q=lvp*vec4(p+n*.03,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;s.z-=.0005;float r=0.,e=1.05/sm;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)r+=texture(sh,vec3(s.xy+vec2(x,y)*e,s.z));return r/9.;}
int lugar(vec3 p){if(p.y<-.1||p.y>4.05||p.x<-3.5||p.x>3.6||p.z<-3.6||p.z>4.1)return 0;if(p.y>(p.x>0.?4.-.43*p.x:3.3+.309*p.x))return 0;if(p.x>0.&&p.z>.3&&p.z<3.6)return 2;if(p.x>.95&&p.z>-1.7&&p.z<=.3)return 3;if(p.z<1.2&&p.x>-3.4)return 1;if(p.x<=0.&&p.z>=1.2)return 4;return 0;}
// reflejo de la habitación, corregido por la posición
vec3 cuarto(vec3 p,vec3 R,int l,float lod){vec3 a=l==2?vec3(0,0,.3):vec3(-3.4,0,-3.6),b=l==2?vec3(3.6,3.3,3.6):vec3(3.6,3.3,1.2),c=l==2?vec3(1.7,1.7,1.5):vec3(0,1.65,-1.2);vec3 t=max((a-p)/R,(b-p)/R);float k=min(min(t.x,t.y),t.z);vec3 d=normalize(p+R*max(k,.05)-c);
 vec2 q=vec2(atan(d.x,-d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265);q=vec2((clamp(q.x,.012,.988)+(l==2?1.:0.))*.5,q.y);vec3 z=textureLod(tr,q,lod).rgb;return z*z*mr;}
void main(){vec3 L=L*L;L*=L;int m=int(M+.5);if(m==25){o=vec4(tono(K*.13/ex),1);return;}if(m==9){vec2 z=P.xz-vec2(10.2,18.4);z=abs(vec2(z.x*.99156+z.y*.12963,-z.x*.12963+z.y*.99156))/vec2(3.62,1.45);if(pow(z.x,3.64)+pow(z.y,3.64)<1.)discard;}vec3 n=normalize(N),v=normalize(eye-P);float dist=length(eye-P);
 if((m==14||m==6||m==24||m==20||m==4)&&dot(n,v)<0.)n=-n;
 vec3 a=K;float f0=.03,r=.6,tl=0.;float det=clamp(1.-dist/30.,0.,1.);
 int ly=m==1?0:m==2?1:m==3?2:m==5?3:m==19?4:m==17?5:-1;
 if(ly>=0){vec2 z=ly==2?vec2(5.4,.76):ly==3||ly==4?vec2(2.4,.6):vec2(2.4,.42);vec2 q=U;if(ly==0||ly==1||ly==5)q+=vec2(K.r*37.,K.g*61.);q/=z;
  vec3 t=texture(ta,vec3(q,ly)).rgb;a*=t*t*2.2;vec4 w=texture(tn,vec3(q,ly));r=w.b;
  vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(U),uy=dFdy(U);vec3 T=dx*uy.y-dy*ux.y,B=dy*ux.x-dx*uy.x;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));float s=sign(ux.x*uy.y-ux.y*uy.x);n=normalize(n+(T*(w.r*2.-1.)+B*(w.g*2.-1.))*iv*s*1.1*(m==17?1.6:1.)*(.25+.75*det));f0=m==17?.01:.045;}
 else if(m==22){float d=length(U);a*=.6+.25*sin(d*520.+4.*ns(U*60.))+.3*ns(U*90.);}
 else if(m==4){float w=U.y*82.67;n=normalize(n+vec3(0,0,-cos(w)*.6*smoothstep(16.,4.,dist)));a*=.75+.5*fb(U*vec2(1.2,2.));r=.42;f0=.2;}
 else if(m==6){n=normalize(n+(vec3(ns(P.xz*30.),.5,ns(P.zx*30.+9.))-.5)*.12*det);r=.9;f0=.01;}
 else if(m==21){vec2 q=vec2((P.x+P.z)*7.,P.y*11.),i=floor(q);float d=length((fract(q)-.5)*vec2(1,.8));a=vec3(.55,.53,.47);if(h2(i+2.)>.45)a=mix(a,h2(i)>.5?vec3(.16,.32,.38):vec3(.27,.24,.2),smoothstep(.42,.3,d)*.8);r=.9;f0=.01;}
 else if(m==24){tl=.32;r=.8;f0=.01;}
 else if(m==7||m==8){tl=.42;r=.42;f0=.03;}
 else if(m==9){float f=fb(P.xz*.35),h=fb(P.xz*4.),k=ns(P.xz*47.)*.6+ns(P.xz*vec2(113.,97.))*.4;a=vec3(.105,.155,.047)*(.5+.42*f+.3*h);a=mix(a,vec3(.24,.2,.095),smoothstep(.45,.75,f)*.28);a*=mix(1.,.35+1.3*k,det);r=.95;f0=0.;}
 else if(m==10){vec2 q=P.xz*30.,i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=i,cc=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(x,y),c=b+vec2(h2(i+b),h2(i+b+31.))*.8+.1-f;float d=dot(c,c);if(d<d1){d2=d1;d1=d;id=i+b;cc=c;}else if(d<d2)d2=d;}
  float e=sqrt(d2)-sqrt(d1),t=h2(id+5.);vec3 g=mix(mix(vec3(.66,.30,.09),vec3(.46,.20,.065),t),mix(vec3(.78,.54,.31),vec3(.27,.16,.10),t),step(.55,h2(id+9.)))*(.7+.5*h2(id));float fa=smoothstep(16.,5.,dist);a=mix(vec3(.47,.27,.135),g*smoothstep(.0,.16,e)*1.2+vec3(.05,.03,.017),fa);n=normalize(n+vec3(-cc.x,0,-cc.y)*1.7*fa);r=.5;f0=.02*fa;}
 else if(m==15){float f=fb(P.xz*6.+P.y*7.);a*=.55+.9*f;a=mix(a,vec3(.55,.5,.42),smoothstep(.55,.72,fb(P.xz*3.+P.yy*5.+9.))*.25);r=.9;}
 else if(m==18){float f=fb(P.xz*7.+P.y*9.);a*=.62+.62*f;a=mix(a,vec3(.16,.15,.12),smoothstep(.52,.75,fb(P.xz*3.1+P.y*4.))*.4);if(n.y>.8&&P.y<.1)a*=1.-.6*smoothstep(.488,.496,abs(fract(P.x/.95)-.5));r=.85;}
 else if(m==20){r=.12;f0=.045;}
 else if(m==14){r=.2;f0=K.r>.43&&K.r<.52?.55:.05;}
 vec3 q=P-vec3(0,.3,0)+n*.1;int l=lugar(q);if(l==0){q=P-sofia+n*.1;l=lugar(q);}if(l==0){q=P-emma+n*.1;l=lugar(q);if(l>0&&l<4)l=3;}
 if(l>0&&l<4&&!(m==6&&q.z>3.35)){L=min(L,vec3(1./ex));float g=dot(L,vec3(.3,.6,.1));L=mix(vec3(g),L,.68);}
 bool tapa=dentro&&(m==3||m==1||m==2)&&(l==0||l==4)&&P.y>2.45&&dist<9.;if(tapa)L=min(L,vec3(.35/ex));
 float nl=dot(n,sol),so=tapa?0.:luz.g>.002?sombra(P,normalize(N)):0.;
 vec3 d=L+luz*max(nl,0.)*(1.-tl)*so;if(tl>0.)d+=luz*vec3(1.05,1.15,.55)*tl*1.25*max(-nl,0.)*so+L*tl*.5*vec3(1.,1.1,.6);
 vec3 R=reflect(-v,n);float nv=max(dot(n,v),.02),fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-r*.75);if(f0<.012)fr=0.;if(tl>.4)fr*=.22;
 vec3 c=a*d*(1.-fr);
 if(fr>0.){vec3 rf;float lod=r*7.;if(l==1||l==2)rf=min(cuarto(q,R,l,lod*.9+1.),vec3(.75/ex));else if(l==3)rf=L*.8;else{vec3 b=L*vec3(.45,.42,.3);rf=mix(b,cielo(vec3(R.x,max(R.y,0.),R.z),lod),smoothstep(-.12,.2,R.y));if(l==4)rf=mix(L*.7,rf,smoothstep(.0,.8,R.z)*.5);if(m!=11&&m!=4)rf*=clamp(dot(L,vec3(.6))/max(dot(cz+ch,vec3(.16)),1e-4),.15,1.);}
  c+=rf*fr*(f0>.3?a*2.:vec3(1));}
 if(f0>.012&&so>0.){vec3 h=normalize(sol+v);float a2=max(r*r*r*r,2e-4),nh=max(dot(n,h),0.),dn=nh*nh*(a2-1.)+1.;c+=luz*so*min(a2/(dn*dn)*.25*fr*max(nl,0.)/max(max(nl,0.)*nv,.05)*.8,12.);}
 if(m==13)c=mix(K*.8,vec3(1.,.72,.42)*16.,clamp(foco,0.,1.));
 float al=1.;
 if(m==11){vec2 w=P.xz*2.3;float t=tm*.5;vec2 g=vec2(ns(w+t)-ns(w+vec2(.12,0)+t),ns(w*1.1-t)-ns(w*1.1+vec2(0,.12)-t))+.5*vec2(ns(w*2.7-t)-ns(w*2.7+vec2(.12,0)-t),ns(w*2.9+t)-ns(w*2.9+vec2(0,.12)+t));n=normalize(vec3(g.x*.32,1,g.y*.32));R=reflect(-v,n);R.y=abs(R.y);fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);c=cielo(R,0.)*fr;if(so>0.)c+=luz*pow(max(dot(R,sol),0.),900.)*so*6.;
  float dep=.35+.9*(1.-smoothstep(.45,1.,length(U/vec2(3.5,1.35))));vec3 ti=vec3(.06,.40,.40)*(L*.7+luz*max(sol.y,0.)*so*.55+vec3(.1,.5,.55)*foco*.13*noche);al=clamp(fr+.30+.26*dep,0.,.9);c=(c+ti*(al-fr))/al;}
 if(m==12){fr=.05+.95*pow(1.-abs(dot(n,v)),5.);R.y=abs(R.y);if(dentro){c=L*.0+vec3(.01);al=.04;}else{c=cielo(R,1.);al=clamp(.16+fr,0.,.9);}}
 float nf=1.-exp(-max(dist-30.,0.)*.0028);c=mix(c,mix(ch,cz,.35)*.55,clamp(nf,0.,.6));
 c*=loc(L+luz*so*.35);if(m==13)c=mix(K*.5/ex,vec3(1.,.8,.55)*4./ex,clamp(foco*1.5,0.,1.));
 o=vec4(tono(c),al);}`;
// césped que se renueva alrededor de quien camina
const VG=COM+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 u;layout(location=3)in vec4 c;
uniform mat4 vp,lvp;uniform float S;uniform sampler2D ts,mk;uniform float ms;out vec3 L,K,P;out float T;
void main(){vec2 b=u+floor((eye.xz-u)/S+.5)*S;vec2 g=(b-vec2(-16,-12))/50.;float ok=textureLod(mk,g,0.).r;float d=length(vec3(b.x,0,b.y)-eye);float s=step(.5,ok)*(1.-smoothstep(S*.36,S*.49,length(b-eye.xz)));if(any(lessThan(g,vec2(0)))||any(greaterThan(g,vec2(1))))s=0.;
 vec3 q=vec3(b.x,0,b.y);if(c.w<.5)q+=p*(1.+d*.22);else{q+=n*(.75+.5*ns(b*.8));q.x+=.012*sin(tm*1.7+b.x*1.3+b.y);}q.y*=s;if(s<=0.)q=vec3(0,-9,0);
 vec3 z=textureLod(ts,g,0.).rgb;L=z*z*z*z*ms;K=c.rgb*(.8+.45*fb(b*.35));T=c.w;P=q;gl_Position=vp*vec4(q,1);}`;
const FG=COM+`in vec3 L,K,P;in float T;out vec4 o;uniform mat4 lvp;uniform sampler2DShadow sh;
void main(){vec3 s=(lvp*vec4(P+vec3(0,.03,0),1)).xyz*.5+.5;float so=luz.g>.002?texture(sh,vec3(s.xy,s.z-.0006)):0.;float nl=max(sol.y,.0)*.55+.28;vec3 v=normalize(eye-P);vec3 c=K*(.38+.8*T)*(L*1.15+luz*so*(nl+vec3(.5,.6,.2)*pow(max(dot(-v,sol),0.),4.)));c*=loc(L+luz*so*.35);o=vec4(tono(c),1);}`;
const VS2=COM+`layout(location=0)in vec3 p;uniform mat4 vp;uniform vec3 off;uniform vec2 rs;void main(){vec3 q=p*rs.y;q.xz=mat2(cos(rs.x),-sin(rs.x),sin(rs.x),cos(rs.x))*q.xz;gl_Position=vp*vec4(q+off,1);}`;
const FS2=`#version 300 es
precision mediump float;void main(){}`;
const VQ=`#version 300 es
out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,.99999,1);}`;
const FC2=COM+CIE+`in vec2 q;out vec4 o;uniform mat4 ivp;void main(){vec4 a=ivp*vec4(q*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-eye);vec3 c=cielo(vec3(d.x,max(d.y,0.),d.z),0.);if(noche<.5)c+=luz*smoothstep(.99985,.99996,dot(d,sol))*5.;else c+=vec3(.5,.55,.6)*smoothstep(.99985,.9999,dot(d,sol));c*=loc(ch*1.1);o=vec4(tono(c),1);}`;
const FP=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D cl;uniform float br;
void main(){vec3 c=textureLod(cl,q,0.).rgb,b=vec3(0);for(int i=3;i<7;i++)b+=max(textureLod(cl,q,float(i)).rgb-.7,0.);c+=b*vec3(.2,.17,.12)*br;vec2 e=q-.5;c*=1.-dot(e,e)*.3;o=vec4(c,1);}`;
