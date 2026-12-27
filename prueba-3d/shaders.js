// Prueba de look: FS nuevo (sombras suaves, madera, agua, niebla, borde de luz); FS0 es el de antes, se usa si el nuevo no compila.
// Sombreado: sol o luna con sombras, cielo, luz de ventanas y focos, materiales dibujados por código (sin fotos).
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 u;layout(location=3)in vec4 c;
uniform mat4 vp;uniform vec3 off;uniform vec2 rs;uniform float lift,tm;out vec3 P,N;out vec2 U;flat out float M;out vec3 K;
void main(){float a=rs.x,k=rs.y;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 q=p*k;q.xz=r*q.xz;q+=off;q.y+=lift;N=n;N.xz=r*N.xz;
if(c.w==7.){q.x+=u.y*.018*sin(tm*1.7+q.x*1.3+q.z);}
if(c.w==8.){float s=.012*k*min(p.y,4.);q.x+=s*sin(tm*1.3+q.z*1.7+q.y*2.);q.z+=s*cos(tm*1.1+q.x*1.9);}
P=q;U=u;K=c.rgb;M=c.w;gl_Position=vp*vec4(q,1);}`;
const CIELO=`
uniform vec3 sol,luz,cz,ch;uniform float noche,tm;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 cielo(vec3 d){float y=max(d.y,0.);vec3 c=mix(ch,cz,pow(y,.34));float s=max(dot(d,sol),0.);return c+luz*(1.-noche)*(.09*pow(s,8.)+.12*pow(s,60.));}
vec3 tono(vec3 x){x=max(x,0.);return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 P,N;in vec2 U;flat in float M;in vec3 K;out vec4 o;
uniform vec3 eye,sofia,emma;uniform mat4 lvp;uniform sampler2DShadow sh;uniform float ex,sint,foco,fade,dentro;`+CIELO+`
const vec3 WP[5]=vec3[5](vec3(1.8,1.42,3.6),vec3(-3.4,1.4,-.92),vec3(-.63,1.,1.2),vec3(3.6,1.5,-2.6),vec3(0.,3.66,-1.6));
const vec3 WN[5]=vec3[5](vec3(0,0,-1),vec3(1,0,0),vec3(0,0,-1),vec3(-1,0,0),vec3(1,0,0));
const float WA[5]=float[5](1.25,.95,1.7,.9,.7);
float sombra(vec3 p,vec3 n){vec4 q=lvp*vec4(p+n*.035,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;s.z-=.0006;
 float r=0.,e=2.6/2048.,a0=h2(gl_FragCoord.xy)*6.2832;for(int i=0;i<12;i++){float t=float(i)*2.39996+a0,rr=sqrt((float(i)+.5)/12.);r+=texture(sh,vec3(s.xy+vec2(cos(t),sin(t))*rr*e,s.z));}return r/12.;}
// 0 afuera, 1 estar y cocina, 2 dormitorio, 3 baño, 4 galería
int lugar(vec3 p){if(p.y<-.1||p.y>4.1)return 0;if(p.x>0.&&p.x<3.6&&p.z>.3&&p.z<3.6&&p.y<4.-.43*p.x)return 2;if(p.x>.95&&p.x<3.6&&p.z>-1.7&&p.z<=.3&&p.y<4.-.43*p.x)return 3;
 if(p.z>-3.6&&p.z<1.2&&p.x>-3.4&&p.x<3.6&&p.y<(p.x>0.?4.-.43*p.x:3.3+.309*p.x))return 1;if(p.x>-3.5&&p.x<=0.&&p.z>=1.2&&p.z<4.&&p.y<3.3+.309*p.x)return 4;return 0;}
void main(){
 if(fade>0.&&h2(floor(gl_FragCoord.xy)+.5)<fade)discard;
 int m=int(M+.5);vec3 n=normalize(N),v=normalize(eye-P);if(!gl_FrontFacing&&m!=8&&m!=7&&m!=14&&m!=6)n=n;if((m==14||m==6)&&dot(n,v)<0.)n=-n;
 vec3 a=K;float g=.06,r=.6;float dist=length(eye-P);
 float det=clamp(1.-dist/34.,0.,1.);
 if(m==1){float f=fb(vec2(U.x*.9,U.y*26.)),k=fb(vec2(U.x*2.3+9.,U.y*5.));a*=.62+.72*f;a=mix(a,a*vec3(.45,.36,.3),smoothstep(.62,.82,k)*.8);
  vec2 q=vec2(U.x*1.1,U.y*2.4);vec2 id=floor(q);vec2 w=fract(q)-.5-(vec2(h2(id),h2(id+7.))-.5)*.5;float kn=step(.62,h2(id+3.))*smoothstep(.13,.02,length(w*vec2(1.,1.5)));a*=1.-.7*kn;
  float gr=smoothstep(.75,.95,fb(vec2(U.x*.7+3.,U.y*60.)));a*=1.-.5*gr;n=normalize(n+vec3(0,(f-.5)*.35*det,0));g=.2+.18*f;r=.26+.22*k;}
 else if(m==2||m==3){float t=0.;vec2 q=U;if(m==3){float w=q.y/.105;t=floor(w);float e=abs(fract(w)-.5);a*=.82+.36*h2(vec2(t,floor(q.x/2.6+h2(vec2(t))*3.)));a*=1.-.65*smoothstep(.45,.5,e)*max(det,.3);q.x+=t*3.7;}
  float f=fb(vec2(q.x*1.4+K.r*40.,q.y*38.));a*=.68+.62*f;float k=smoothstep(.12,.02,length((fract(vec2(q.x*.9,q.y*3.)+K.r*30.)-.5)*vec2(1.2,.5)));a*=1.-.45*k*step(.5,h2(floor(vec2(q.x*.9,q.y*3.)+K.r*30.)));g=m==3?.2:.16;r=.42;}
 else if(m==4){float w=U.y*41.;float c=cos(w);n=normalize(n+vec3(0,0,-sin(w)*.55*smoothstep(13.,4.,dist)));a*=.86+.2*c*smoothstep(14.,6.,dist)+.25*(fb(U*vec2(.7,3.))-.5);g=.35;r=.4;}
 else if(m==5){vec2 q=U/vec2(.62,.62);vec2 id=floor(q),f=fract(q);a*=.9+.2*h2(id);float gr=fb(vec2(U.x*2.+h2(id)*20.,U.y*22.+h2(id+4.)*30.));a*=.74+.5*gr;vec2 e=abs(f-.5);a*=1.-.45*smoothstep(.489,.496,max(e.x,e.y))*max(det,.2);g=.28;r=.22;}
 else if(m==6){float f=fb(P.xz*9.+P.y*7.)+.5*fb((P.xz+P.y)*36.);n=normalize(n+(vec3(ns(P.xz*24.),.5,ns(P.zx*24.+9.))-.5)*.25*det);a*=.8+.25*f;g=.02;}
 else if(m==7){a*=.45+.75*U.y;}
 else if(m==9){float f=fb(P.xz*.35),h=fb(P.xz*3.),k=fb(P.xz*vec2(31.,27.));a*=.55+.45*f+.3*h;a=mix(a,vec3(.33,.3,.12),smoothstep(.5,.8,f)*.35);a*=mix(1.,.45+1.1*k,det);
  vec2 q=P.xz-vec2(${PIL.join(',')});}
 else if(m==10){vec2 q=P.xz*26.;vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(x,y);vec2 c=b+vec2(h2(i+b),h2(i+b+31.))-f;float d=dot(c,c);if(d<d1){d2=d1;d1=d;id=i+b;}else if(d<d2)d2=d;}
  float e=sqrt(d2)-sqrt(d1);vec3 t=mix(a,a*vec3(.95,1.1,1.25),h2(id+5.))*(.45+1.*h2(id));a=mix(a*.75,t*smoothstep(0.,.22,e),smoothstep(22.,6.,dist));n=normalize(n+vec3(h2(id)-.5,0,h2(id+2.)-.5)*.6*det);}
 else if(m==15){a*=.72+.5*fb(P.xz*5.+P.y*7.)+.1*ns(P.xy*60.);}
 else if(m==16){vec2 e=abs(fract(P.xz/.3)-.5);a*=.85+.3*h2(floor(P.xz/.3));a*=1.-.4*smoothstep(.47,.49,max(e.x,e.y));g=.1;}
 else if(m==17){a*=.55+.8*fb(vec2(U.x*2.,U.y*40.));}
 else if(m==14||m==20){g=.5;r=.18;}
 else if(m==18){a*=.7+.55*fb(P.xz*6.+P.y*8.);}
 else if(m==19){vec2 q=U/vec2(1.2,.2);q.x+=h2(vec2(floor(q.y)))*1.;vec2 e=abs(fract(q)-.5);a*=(.8+.35*h2(floor(q)))*vec3(.95,.8,.72);a*=1.-.4*smoothstep(.47,.49,max(e.x,e.y));g=.2;r=.25;}
 vec3 q=P-vec3(0,.3,0)+n*.11;int L=lugar(q);bool pr=true;if(L==0){q=P-sofia+n*.11;L=lugar(q);pr=false;}if(L==0){q=P-emma+n*.11;L=lugar(q);if(L!=0)L=L==4?4:3;}
 float so=sombra(P,n);float nl=dot(n,sol);if(m==8){nl=.35+.65*abs(nl);}if(m==7)nl=max(nl,.35);
 vec3 d=luz*max(nl,0.)*so;
 if(m==8)d+=luz*K*1.6*pow(max(dot(-v,sol),0.),3.)*so;
 float up=n.y*.5+.5;vec3 amb=mix(mix(ch*vec3(.55,.62,.38),vec3(.12,.14,.07)*luz.g*max(sol.y,.2),.5),mix(ch,cz,.55),up)*.62;
 vec3 spA=vec3(0);vec3 R=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
 float ab=1.;
 if(L==1||L==2||L==3){float cerr=1.-sint;vec3 rb=vec3(1.,.86,.68)*(luz*.045+ch*.1);
  vec3 w=vec3(0);for(int i=0;i<5;i++){bool ok=L==2?i==0:(L==1&&i>0);if(!ok)continue;vec3 l=WP[i]-q;float dd=dot(l,l);l/=sqrt(dd);float c=max(dot(-WN[i],-l)*-1.*-1.,0.);c=max(dot(WN[i],-l),0.);
   vec3 e=ch*1.5+luz*.12;w+=e*WA[i]*(max(dot(n,l),0.)*.8+.2)*c/(dd+.5);
   vec3 hh=normalize(l+v);spA+=e*WA[i]*c/(dd+.6)*pow(max(dot(n,hh),0.),mix(90.,14.,r))*g*3.;}
  amb=mix(amb,(rb+w*.55*vec3(1.,.97,.9)),cerr);ab=0.;
 }else if(L==4){amb=mix(amb*vec3(1.05,.92,.76)+luz*vec3(.05,.036,.022),amb,sint);ab=.3;}
 else if(P.y>-1.)ab=1.;
 // focos de noche
 vec3 F=(L==1||L==2||L==3?vec3(1.,.8,.56)*.85:vec3(1.,.66,.36))*foco;
 vec3 bl=vec3(0);vec3 lp[2];lp[0]=vec3(9e3);lp[1]=vec3(9e3);if(L==1){lp[0]=vec3(-1.45,2.1,-.9);lp[1]=vec3(1.8,2.4,-2.6);}else if(L==2){lp[0]=vec3(1.6,2.45,1.9);lp[1]=vec3(3.27,.8,.72);}else if(L==3)lp[0]=vec3(2.1,2.25,-.7);
 else{lp[0]=vec3(-.95,2.3,2.5);lp[1]=vec3(-.16,2.25,3.76);}
 if(foco>.001)for(int i=0;i<2;i++){vec3 l=lp[i]-q;float dd=dot(l,l);if(dd>150.)continue;l/=sqrt(dd);float w=max(dot(n,l)*.75+.25,0.);if(L==0&&i==0&&(q.x>0.||q.z<1.2))w=0.;
  float I=L==0||L==4?1.1:(i==1&&L==2?.7:2.6);bl+=F*I*w/(dd+.35);spA+=F*I/(dd+.5)*pow(max(dot(n,normalize(l+v)),0.),mix(110.,16.,r))*g*2.5;}
 if(L==1||L==2||L==3)bl+=F*.16*vec3(1.,.8,.6);
 // resplandor de las ventanas sobre el pasto
 if(foco>.001&&L==0){vec3 e=P-vec3(1.8,.9,3.7);bl+=F*.5*exp(-dot(e*vec3(.7,.5,.42),e*vec3(.7,.5,.42)))*step(0.,e.z+.02)*(n.y*.6+.4);
  vec2 w=P.xz-vec2(${PIL.join(',')});bl+=vec3(.1,.7,.75)*foco*.35*exp(-dot(w,w)*.09)*step(.01,abs(P.y)+.02);}
 vec3 c=a*(d+amb+bl);
 vec3 hv=normalize(sol+v);float sp=pow(max(dot(n,hv),0.),mix(140.,18.,r))*max(nl,0.)*so;
 c+=luz*sp*g*1.3+spA;
 c+=ab*g*(.12+.88*fr)*cielo(vec3(R.x,abs(R.y),R.z))*(m==4?.8:.5);
 if(m==13)c=mix(K*.9,vec3(1.,.66,.3)*9.,clamp(foco*1.2,0.,1.));
 if(m==11){vec2 w=P.xz*3.2;float t=tm*.7;vec2 g2=vec2(ns(w+t)-ns(w+vec2(.2,0)+t),ns(w*1.1-t)-ns(w*1.1+vec2(0,.2)-t));n=normalize(vec3(g2.x*.6,1,g2.y*.6));R=reflect(-v,n);fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
  vec2 z=P.xz*2.4+g2*2.;float ca=pow(1.-abs(ns(z+t*.6)-ns(z*1.3-t*.5)),9.);ca=ca*.75+.7*pow(1.-abs(ns(z*1.9+t*.9)-ns(z*2.3-t*.7)),14.);vec3 b=mix(vec3(.03,.33,.41),vec3(.1,.52,.55),smoothstep(1.2,2.4,length(U*vec2(.8,1.5))));
  c=b*(luz*max(sol.y,0.)*so*(.55+.7*ca)+ch*.55)+b*foco*.42*vec3(.6,1.,1.);vec3 rc=cielo(vec3(R.x,abs(R.y),R.z));rc=mix(vec3(.1,.17,.08)*(luz*.3+ch*.55),rc,smoothstep(.04,.3,R.y));c+=rc*fr;c+=luz*(pow(max(dot(R,sol),0.),500.)*3.+pow(max(dot(R,sol),0.),48.)*.22)*so;}
 float al=1.;
 if(m==12){fr=pow(1.-abs(dot(n,v)),4.);if(dentro>.5){c=vec3(.8,.9,1.)*.02;al=.06+.2*fr;}else{vec3 rf=cielo(vec3(R.x,abs(R.y),R.z));c=rf*.7+vec3(1.,.5,.17)*foco*.85;al=clamp(.34+.6*fr+foco*.5,0.,.95);}}
 if(L==0&&m!=11&&m!=12){c+=luz*so*(1.-noche)*.32*pow(1.-max(dot(n,v),0.),3.)*pow(max(dot(-v,sol),0.),2.);}float sf=1.-smoothstep(.06,.4,sol.y);float nf=1.-exp(-max(dist-12.,0.)*(.004+.01*sf)*(.5+.9*exp(-max(P.y,0.)*.45)));vec3 fc=mix(mix(ch,cz,.12)*.92,ch*.6+luz*.38,pow(max(dot(-v,sol),0.),5.)*(1.-noche));c=mix(c,fc,clamp(nf,0.,.8)*(1.-dentro*.6));
 o=vec4(tono(c*ex),al);}`;
const FS0=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 P,N;in vec2 U;flat in float M;in vec3 K;out vec4 o;
uniform vec3 eye,sofia,emma;uniform mat4 lvp;uniform sampler2DShadow sh;uniform float ex,sint,foco,fade,dentro;`+CIELO+`
const vec3 WP[5]=vec3[5](vec3(1.8,1.42,3.6),vec3(-3.4,1.4,-.92),vec3(-.63,1.,1.2),vec3(3.6,1.5,-2.6),vec3(0.,3.66,-1.6));
const vec3 WN[5]=vec3[5](vec3(0,0,-1),vec3(1,0,0),vec3(0,0,-1),vec3(-1,0,0),vec3(1,0,0));
const float WA[5]=float[5](1.25,.95,1.7,.9,.7);
float sombra(vec3 p,vec3 n){vec4 q=lvp*vec4(p+n*.035,1);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;s.z-=.0006;
 float r=0.,e=1.1/2048.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)r+=texture(sh,vec3(s.xy+vec2(x,y)*e,s.z));return r/9.;}
// 0 afuera, 1 estar y cocina, 2 dormitorio, 3 baño, 4 galería
int lugar(vec3 p){if(p.y<-.1||p.y>4.1)return 0;if(p.x>0.&&p.x<3.6&&p.z>.3&&p.z<3.6&&p.y<4.-.43*p.x)return 2;if(p.x>.95&&p.x<3.6&&p.z>-1.7&&p.z<=.3&&p.y<4.-.43*p.x)return 3;
 if(p.z>-3.6&&p.z<1.2&&p.x>-3.4&&p.x<3.6&&p.y<(p.x>0.?4.-.43*p.x:3.3+.309*p.x))return 1;if(p.x>-3.5&&p.x<=0.&&p.z>=1.2&&p.z<4.&&p.y<3.3+.309*p.x)return 4;return 0;}
void main(){
 if(fade>0.&&h2(floor(gl_FragCoord.xy)+.5)<fade)discard;
 int m=int(M+.5);vec3 n=normalize(N),v=normalize(eye-P);if(!gl_FrontFacing&&m!=8&&m!=7&&m!=14&&m!=6)n=n;if((m==14||m==6)&&dot(n,v)<0.)n=-n;
 vec3 a=K;float g=.06,r=.6;float dist=length(eye-P);
 float det=clamp(1.-dist/34.,0.,1.);
 if(m==1){float f=fb(vec2(U.x*.9,U.y*26.)),k=fb(vec2(U.x*2.3+9.,U.y*5.));a*=.62+.72*f;a=mix(a,a*vec3(.45,.36,.3),smoothstep(.62,.82,k)*.8);
  vec2 q=vec2(U.x*1.1,U.y*2.4);vec2 id=floor(q);vec2 w=fract(q)-.5-(vec2(h2(id),h2(id+7.))-.5)*.5;float kn=step(.62,h2(id+3.))*smoothstep(.13,.02,length(w*vec2(1.,1.5)));a*=1.-.7*kn;
  float gr=smoothstep(.75,.95,fb(vec2(U.x*.7+3.,U.y*60.)));a*=1.-.5*gr;n=normalize(n+vec3(0,(f-.5)*.35*det,0));g=.3;r=.34;}
 else if(m==2||m==3){float t=0.;vec2 q=U;if(m==3){float w=q.y/.105;t=floor(w);float e=abs(fract(w)-.5);a*=.82+.36*h2(vec2(t,floor(q.x/2.6+h2(vec2(t))*3.)));a*=1.-.65*smoothstep(.45,.5,e)*max(det,.3);q.x+=t*3.7;}
  float f=fb(vec2(q.x*1.4+K.r*40.,q.y*38.));a*=.68+.62*f;float k=smoothstep(.12,.02,length((fract(vec2(q.x*.9,q.y*3.)+K.r*30.)-.5)*vec2(1.2,.5)));a*=1.-.45*k*step(.5,h2(floor(vec2(q.x*.9,q.y*3.)+K.r*30.)));g=m==3?.2:.16;r=.42;}
 else if(m==4){float w=U.y*41.;float c=cos(w);n=normalize(n+vec3(0,0,-sin(w)*.55*smoothstep(13.,4.,dist)));a*=.86+.2*c*smoothstep(14.,6.,dist)+.25*(fb(U*vec2(.7,3.))-.5);g=.35;r=.4;}
 else if(m==5){vec2 q=U/vec2(.62,.62);vec2 id=floor(q),f=fract(q);a*=.9+.2*h2(id);float gr=fb(vec2(U.x*2.+h2(id)*20.,U.y*22.+h2(id+4.)*30.));a*=.74+.5*gr;vec2 e=abs(f-.5);a*=1.-.45*smoothstep(.489,.496,max(e.x,e.y))*max(det,.2);g=.28;r=.22;}
 else if(m==6){float f=fb(P.xz*9.+P.y*7.)+.5*fb((P.xz+P.y)*36.);n=normalize(n+(vec3(ns(P.xz*24.),.5,ns(P.zx*24.+9.))-.5)*.25*det);a*=.8+.25*f;g=.02;}
 else if(m==7){a*=.45+.75*U.y;}
 else if(m==9){float f=fb(P.xz*.35),h=fb(P.xz*3.),k=fb(P.xz*vec2(31.,27.));a*=.55+.45*f+.3*h;a=mix(a,vec3(.33,.3,.12),smoothstep(.5,.8,f)*.35);a*=mix(1.,.45+1.1*k,det);
  vec2 q=P.xz-vec2(${PIL.join(',')});}
 else if(m==10){vec2 q=P.xz*26.;vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(x,y);vec2 c=b+vec2(h2(i+b),h2(i+b+31.))-f;float d=dot(c,c);if(d<d1){d2=d1;d1=d;id=i+b;}else if(d<d2)d2=d;}
  float e=sqrt(d2)-sqrt(d1);vec3 t=mix(a,a*vec3(.95,1.1,1.25),h2(id+5.))*(.45+1.*h2(id));a=mix(a*.75,t*smoothstep(0.,.22,e),smoothstep(22.,6.,dist));n=normalize(n+vec3(h2(id)-.5,0,h2(id+2.)-.5)*.6*det);}
 else if(m==15){a*=.72+.5*fb(P.xz*5.+P.y*7.)+.1*ns(P.xy*60.);}
 else if(m==16){vec2 e=abs(fract(P.xz/.3)-.5);a*=.85+.3*h2(floor(P.xz/.3));a*=1.-.4*smoothstep(.47,.49,max(e.x,e.y));g=.1;}
 else if(m==17){a*=.55+.8*fb(vec2(U.x*2.,U.y*40.));}
 else if(m==14||m==20){g=.5;r=.18;}
 else if(m==18){a*=.7+.55*fb(P.xz*6.+P.y*8.);}
 else if(m==19){vec2 q=U/vec2(1.2,.2);q.x+=h2(vec2(floor(q.y)))*1.;vec2 e=abs(fract(q)-.5);a*=(.8+.35*h2(floor(q)))*vec3(.95,.8,.72);a*=1.-.4*smoothstep(.47,.49,max(e.x,e.y));g=.2;r=.25;}
 vec3 q=P-vec3(0,.3,0)+n*.11;int L=lugar(q);bool pr=true;if(L==0){q=P-sofia+n*.11;L=lugar(q);pr=false;}if(L==0){q=P-emma+n*.11;L=lugar(q);if(L!=0)L=L==4?4:3;}
 float so=sombra(P,n);float nl=dot(n,sol);if(m==8){nl=.35+.65*abs(nl);}if(m==7)nl=max(nl,.35);
 vec3 d=luz*max(nl,0.)*so;
 if(m==8)d+=luz*K*1.6*pow(max(dot(-v,sol),0.),3.)*so;
 float up=n.y*.5+.5;vec3 amb=mix(mix(ch*vec3(.55,.62,.38),vec3(.12,.14,.07)*luz.g*max(sol.y,.2),.5),mix(ch,cz,.55),up)*.62;
 vec3 spA=vec3(0);vec3 R=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
 float ab=1.;
 if(L==1||L==2||L==3){float cerr=1.-sint;vec3 rb=vec3(1.,.86,.68)*(luz*.045+ch*.1);
  vec3 w=vec3(0);for(int i=0;i<5;i++){bool ok=L==2?i==0:(L==1&&i>0);if(!ok)continue;vec3 l=WP[i]-q;float dd=dot(l,l);l/=sqrt(dd);float c=max(dot(-WN[i],-l)*-1.*-1.,0.);c=max(dot(WN[i],-l),0.);
   vec3 e=ch*1.5+luz*.12;w+=e*WA[i]*(max(dot(n,l),0.)*.8+.2)*c/(dd+.5);
   vec3 hh=normalize(l+v);spA+=e*WA[i]*c/(dd+.6)*pow(max(dot(n,hh),0.),mix(90.,14.,r))*g*3.;}
  amb=mix(amb,(rb+w*.55*vec3(1.,.97,.9)),cerr);ab=0.;
 }else if(L==4){amb=mix(amb*vec3(1.05,.92,.76)+luz*vec3(.05,.036,.022),amb,sint);ab=.3;}
 else if(P.y>-1.)ab=1.;
 // focos de noche
 vec3 F=(L==1||L==2||L==3?vec3(1.,.8,.56)*.85:vec3(1.,.66,.36))*foco;
 vec3 bl=vec3(0);vec3 lp[2];lp[0]=vec3(9e3);lp[1]=vec3(9e3);if(L==1){lp[0]=vec3(-1.45,2.1,-.9);lp[1]=vec3(1.8,2.4,-2.6);}else if(L==2){lp[0]=vec3(1.6,2.45,1.9);lp[1]=vec3(3.27,.8,.72);}else if(L==3)lp[0]=vec3(2.1,2.25,-.7);
 else{lp[0]=vec3(-.95,2.3,2.5);lp[1]=vec3(-.16,2.25,3.76);}
 if(foco>.001)for(int i=0;i<2;i++){vec3 l=lp[i]-q;float dd=dot(l,l);if(dd>150.)continue;l/=sqrt(dd);float w=max(dot(n,l)*.75+.25,0.);if(L==0&&i==0&&(q.x>0.||q.z<1.2))w=0.;
  float I=L==0||L==4?1.1:(i==1&&L==2?.7:2.6);bl+=F*I*w/(dd+.35);spA+=F*I/(dd+.5)*pow(max(dot(n,normalize(l+v)),0.),mix(110.,16.,r))*g*2.5;}
 if(L==1||L==2||L==3)bl+=F*.16*vec3(1.,.8,.6);
 // resplandor de las ventanas sobre el pasto
 if(foco>.001&&L==0){vec3 e=P-vec3(1.8,.9,3.7);bl+=F*.5*exp(-dot(e*vec3(.7,.5,.42),e*vec3(.7,.5,.42)))*step(0.,e.z+.02)*(n.y*.6+.4);
  vec2 w=P.xz-vec2(${PIL.join(',')});bl+=vec3(.1,.7,.75)*foco*.35*exp(-dot(w,w)*.09)*step(.01,abs(P.y)+.02);}
 vec3 c=a*(d+amb+bl);
 vec3 hv=normalize(sol+v);float sp=pow(max(dot(n,hv),0.),mix(140.,18.,r))*max(nl,0.)*so;
 c+=luz*sp*g*1.3+spA;
 c+=ab*g*(.12+.88*fr)*cielo(vec3(R.x,abs(R.y),R.z))*(m==4?.8:.5);
 if(m==13)c=mix(K*.9,vec3(1.,.66,.3)*9.,clamp(foco*1.2,0.,1.));
 if(m==11){vec2 w=P.xz*3.2;float t=tm*.7;vec2 g2=vec2(ns(w+t)-ns(w+vec2(.2,0)+t),ns(w*1.1-t)-ns(w*1.1+vec2(0,.2)-t));n=normalize(vec3(g2.x*.6,1,g2.y*.6));R=reflect(-v,n);fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
  vec2 z=P.xz*2.4+g2*2.;float ca=pow(1.-abs(ns(z+t*.6)-ns(z*1.3-t*.5)),9.);vec3 b=mix(vec3(.03,.33,.41),vec3(.1,.52,.55),smoothstep(1.2,2.4,length(U*vec2(.8,1.5))));
  c=b*(luz*max(sol.y,0.)*so*(.55+.7*ca)+ch*.55)+b*foco*.42*vec3(.6,1.,1.);c+=cielo(vec3(R.x,abs(R.y),R.z))*fr;c+=luz*pow(max(dot(R,sol),0.),500.)*so*3.;}
 float al=1.;
 if(m==12){fr=pow(1.-abs(dot(n,v)),4.);if(dentro>.5){c=vec3(.8,.9,1.)*.02;al=.06+.2*fr;}else{vec3 rf=cielo(vec3(R.x,abs(R.y),R.z));c=rf*.7+vec3(1.,.5,.17)*foco*.85;al=clamp(.34+.6*fr+foco*.5,0.,.95);}}
 float nf=1.-exp(-max(dist-22.,0.)*.002);c=mix(c,mix(ch,cz,.12)*.92,clamp(nf,0.,.93)*(1.-dentro*.3));
 o=vec4(tono(c*ex),al);}`;
const VQ=`#version 300 es
out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,.99999,1);}`;
const FSK=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform mat4 ivp;uniform vec3 eye;uniform float ex;`+CIELO+`
void main(){vec4 a=ivp*vec4(q*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-eye);vec3 c=cielo(d);
 if(d.y>0.){vec2 p=d.xz/(d.y+.16)*1.15+tm*.004;float f=fb(p)+.35*fb(p*3.1)-.17;float m=smoothstep(.56,.95,f)*smoothstep(0.,.16,d.y);float e=fb(p+sol.xz*.12)+.2*fb(p*3.1+.4)-.1;
  vec3 w=mix(ch*1.05+luz*.13,cz*.7+ch*.35,clamp((e-.42)*1.7,0.,1.));c=mix(c,w,m*.88*(1.-noche*.75));
  vec2 s=floor(d.xz/(d.y+.4)*190.);float st=step(.9972,h2(s))*h2(s+3.);c+=st*noche*(1.-m)*.55*smoothstep(.03,.3,d.y);}
 float s=dot(d,sol);c+=luz*(noche>.5?smoothstep(.99965,.9998,s)*16.:smoothstep(.9996,.9999,s)*4.);
 o=vec4(tono(c*ex),1);}`;
const FSS=`#version 300 es
precision mediump float;void main(){}`;
const FAO=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform highp sampler2D dp;uniform mat4 ip;uniform vec2 px;uniform float fy;
vec3 vp(vec2 u){vec4 a=ip*vec4(u*2.-1.,textureLod(dp,u,0.).r*2.-1.,1);return a.xyz/a.w;}
void main(){vec3 p=vp(q);if(p.z<-70.){o=vec4(1);return;}
 vec3 a=vp(q+vec2(px.x,0))-p,b=p-vp(q-vec2(px.x,0)),c=vp(q+vec2(0,px.y))-p,d=p-vp(q-vec2(0,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float R=.42,s=0.,rn=fract((mod(floor(gl_FragCoord.x),4.)*4.+mod(floor(gl_FragCoord.y),4.)*7.+1.)/16.+mod(floor(gl_FragCoord.x)*floor(gl_FragCoord.y),4.)*.03)*6.283;float k=R*fy/-p.z*.5;
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,g=rn+float(i)*2.4;vec2 u=q+vec2(cos(g)*px.y/px.x*0.+cos(g)*px.x/px.y,sin(g))*k*sqrt(t)*vec2(1.);vec3 w=vp(u)-p;float l=length(w);s+=max(dot(n,w)/(l+.001)-.12,0.)*smoothstep(R*1.8,R*.4,l);}
 o=vec4(vec3(clamp(1.-s/12.*1.9,0.,1.)),1);}`;
const FC=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D cl,ao;uniform vec2 px;uniform float noche;
void main(){vec3 c=textureLod(cl,q,0.).rgb;float a=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)a+=texture(ao,q+(vec2(x,y)+.5)*px*2.).r;a/=16.;c*=mix(1.,a,.85);
 vec3 b=vec3(0);for(int i=3;i<7;i++){vec3 t=textureLod(cl,q,float(i)).rgb;b+=max(t-.62,0.);}c+=b*vec3(.2,.16,.1)*(1.+noche*1.4);
 vec2 e=q-.5;c*=1.-dot(e,e)*.42;c=mix(c,c*c*(3.-2.*c),.22);o=vec4(c,1);}`;

// versión liviana para celulares de gama baja: sin oclusión ni brillo
const FCL=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D cl;
void main(){vec3 c=texture(cl,q).rgb;vec2 e=q-.5;c*=1.-dot(e,e)*.42;c=mix(c,c*c*(3.-2.*c),.22);o=vec4(c,1);}`;
