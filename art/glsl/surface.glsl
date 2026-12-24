uniform vec2 uRes; uniform int uSS; uniform vec4 uCam; // x,y offset, distance, focal
uniform vec3 uKeyD,uKeyC,uRimD,uRimC,uFillC,uUpC,uBackC; uniform float uExp; uniform int uPlace,uLight; uniform float uSeed;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;

float shd(vec3 o,vec3 l,float mx,float k){SH=true;float r=1.,t=.04;for(int i=0;i<34;i++){float d=map(o+l*t);r=min(r,k*d/t);if(r<.01)break;t+=clamp(d,.025,.22);if(t>mx)break;}SH=false;return smoothstep(0.,1.,clamp(r,0.,1.));}
float ao(vec3 p,vec3 n){SH=true;float o=0.,s=1.;for(int i=1;i<5;i++){float t=.045*float(i*i)*.55;o+=(t-map(p+n*t))*s;s*=.62;}SH=false;return clamp(1.-2.1*o,0.,1.);}

float pupil(vec2 u,int k){
  if(k==0){float t=(u.y+.16)/.78;float w=mix(.050,.150,clamp(t,0.,1.));float a=max(abs(u.x)-w,abs(u.y-.22)-.40);float b=length(u-vec2(0,-.47))-.125;return min(a,b);}
  if(k==1){vec2 q=u-vec2(0,.24);float r=abs(length(q)-.20)-.075;r=max(r,-max(-q.x-.02,-q.y-.02)+0.);r=max(length(q)-.275,-(length(q)-.125));if(q.x<0.&&q.y<0.)r=.2;float st=max(abs(u.x)-.075,abs(u.y+.09)-.13);float b=length(u-vec2(0,-.47))-.12;return min(min(r,st),b);}
  if(k==2)return length(u*vec2(4.6,1.25))-.80;
  if(k==3)return abs(length(u)-.40)-.10;
  if(k==4){vec2 a=abs(u);return min(a.x*3.+a.y,a.y*3.+a.x)-.62;}
  vec2 a=abs(u*rt(.785));return min(max(a.x-.10,a.y-.55),max(a.y-.10,a.x-.55));
}
vec3 furCol(vec3 h,vec3 p,float m,vec3 n,out float ink){
  bool body=m>1.5;vec3 q=body?p*vec3(1,.9,1):h;ink=0.;
  float a=body?atan(p.x,p.z+.3)*3.:atan(h.x,h.y+.12),b=length(q.xy);
  float st=ns(vec2(a*26.,b*7.+q.z*4.))*.6+ns(vec2(a*52.,b*12.))*.4;       // strands
  vec3 c=mix(uFurA,uFurB,smoothstep(.35,.85,st)*.75);
  float muz=body?0.:smoothstep(.46,.30,length((h-vec3(0,-.42,.80))*vec3(.8,1.,.9)));
  float chest=body?smoothstep(.55,.25,length((p-vec3(0,-1.35,.55))*vec3(1.1,.6,.5))+.12*(st-.5)):0.;
  if(uCoat==1){c=mix(c,uFurC,clamp(muz*1.1+chest,0.,1.));float bl=body?0.:smoothstep(.10,.05,abs(h.x)-.05-.25*max(0.,-h.y-.05))*step(-.2,h.z)*smoothstep(.75,.2,h.y);c=mix(c,uFurC,bl);} // tuxedo
  if(uCoat==2){ // tabby
    float f=body?sin(p.y*13.+sin(p.x*3.)*1.5+ns(p.xy*3.)*3.):sin((abs(h.x)*7.+h.y*3.5)*1.7+ns(h.xy*4.)*2.2);
    float br=body?1.:smoothstep(-.15,.25,abs(h.x)*.9+h.y*.9);c=mix(c,uFurC,smoothstep(.15,.45,f)*br*.92);
    if(!body){float mm=abs(abs(abs(h.x)-.16)-.09+.18*(h.y-.45));c=mix(c,uFurC,smoothstep(.045,.02,mm)*smoothstep(.30,.42,h.y)*step(h.y,.85)*step(0.,h.z));}
    c=mix(c,mix(uFurB,vec3(.8,.75,.7),.5),muz*.6);}
  if(uCoat==3){ // calico
    float f=fb3(q*1.7+uFurP.w*7.),g=fb3(q*1.5+uFurP.w*13.+4.);c=mix(vec3(.72,.66,.60)*(.8+.3*st),uFurA*(.7+.6*st),smoothstep(.50,.54,f+.12*(body?0.:h.y)));c=mix(c,uFurC*(.7+.5*st),smoothstep(.52,.56,g+.05*h.x));c=mix(c,vec3(.75,.70,.64)*(.8+.3*st),max(muz,chest));}
  if(uCoat==4){ // points
    float f=body?smoothstep(-1.7,-2.3,p.y):max(smoothstep(.62,.22,length((h-vec3(0,-.22,.75))*vec3(.9,.8,.8))),smoothstep(.62,.95,h.y+abs(h.x)*.25));c=mix(c,uFurC*(.7+.6*st),clamp(f,0.,1.));}
  if(uCoat==5){ // halftone: the cat is printed
    vec2 g=(body?p.xy:h.xy)*rt(.6)*9.;float l=clamp(n.y*.35+n.x*.25+.45,0.,1.);float r=length(fract(g)-.5);c=mix(uFurA,uFurC,smoothstep(.04,-.04,r-l*.62));}
  if(uCoat==6){ // unmeasured: the coat never settles
    float t=floor(uTime*8.);float s=hs(floor((body?p.xy:h.xy)*26.)+t*17.+uFurP.w);float k=fb3(q*2.2+uTime*.25);c=mix(uFurA,mix(uFurB,uFurC,s),smoothstep(.42,.60,k)*step(.45,s));ink=smoothstep(.45,.6,k)*s*.5;}
  if(uCoat==7){ // marbled paper
    vec3 w=q*1.6+vec3(fb3(q*1.4),fb3(q*1.4+5.),fb3(q*1.4+9.))*2.2;float f=fract(fb3(w)*5.);c=mix(uFurA,uFurB,smoothstep(.2,.5,f));c=mix(c,uFurC,smoothstep(.72,.8,f)*smoothstep(1.,.92,f));}
  if(uCoat==8){ // spots
    vec2 g=(body?p.xy:h.xy)*vec2(4.2,4.)+uFurP.w;vec2 i=floor(g),f=fract(g)-.5;f-=.28*vec2(hs(i)-.5,hs(i+9.)-.5);float r=length(f)*(1.+.5*ns(g*3.));c=mix(c,uFurC,smoothstep(.36,.30,r)*(1.-smoothstep(.10,.05,r)*.5)*(body?1.:smoothstep(-.1,.2,h.y+abs(h.x)*.4)));c=mix(c,vec3(.75,.7,.62),muz*.7);}
  return c;
}

bool trace(vec3 ro,vec3 rd,float t0,float t1,out float t){
  t=t0;float d;SH=false;
  for(int i=0;i<110;i++){d=map(ro+rd*t);if(d<.0012*t)return true;t+=d*.80;if(t>t1)break;}
  return false;
}
vec3 surface(vec3 ro,vec3 rd,float t,out vec4 nd){
  vec3 p=ro+rd*t;map(p);float m=M;vec3 n=nrm(p,.004),v=-rd,h=toHead(p);
  vec3 al=vec3(.3),em=vec3(0);float sp=0.,sh=24.,fz=0.,ink=0.;
  float eyeS=m==3.?-1.:1.;
  if(m<2.5){al=furCol(h,p,m,n,ink);fz=uFurP.y;sp=uFurP.x;sh=16.;
    float a=m>1.5?atan(p.x,p.z+.3)*3.:atan(h.x,h.y+.12);float b=length(h.xy);
    float s1=ns(vec2(a*24.,b*6.+h.z*4.))-.5;vec3 tg=normalize(cross(n,vec3(-h.y,h.x,.3)));n=normalize(n+tg*s1*.55+vec3(0,1,0)*(ns(vec2(a*40.,b*9.))-.5)*.28);
    if(m<1.5){ // inner ear, mouth line, lids
      vec3 q=vec3(abs(h.x),h.yz)-vec3(.56,.60,-.06);q.xy*=rt(.26);q.xz*=rt(-.25);float w=mix(.40,.03,clamp(q.y/.86+.12,0.,1.));
      float inn=smoothstep(.75,.45,abs(q.x)/w)*smoothstep(-.02,.10,q.y)*smoothstep(-.02,.03,q.z+.06)*smoothstep(.70,.82,h.y);al=mix(al,mix(uFurB,vec3(.42,.10,.13),.55)*(.55+.7*ns(q.xy*vec2(40.,9.))),inn*.85);
      float mo=min(abs(h.x)+step(-.27,h.y)*9.+step(h.y,-.40)*9.,abs(length(vec2(abs(h.x)-.125,h.y+.355))-.125)+step(-.375,h.y)*9.);if(h.z>.55)al*=mix(.18,1.,smoothstep(.012,.030,mo));
      for(int i=0;i<2;i++){vec3 e=eyeQ(h,i==0?-1.:1.);float r=length(e);if(r<.36&&e.z>0.)al*=mix(.35,1.,smoothstep(.318,.36,r));}
    }
  }else if(m<4.5){ // eye
    vec3 q=eyeQ(h,eyeS)/.292;vec2 u=q.xy-uGaze*vec2(eyeS,1.)*.30;u.x*=eyeS;vec3 ir=m==3.?uIrisL:uIrisR;float r=length(u);
    float ray=ns(vec2(atan(u.x,u.y)*7.,r*3.));vec3 c=ir*mix(1.25,.42,smoothstep(.15,.95,r))*(.78+.45*ray);c=mix(c,ir*1.9+.05,smoothstep(.2,-.75,u.y)*.40);
    c=mix(c,vec3(.004,.003,.008),smoothstep(.80,.93,r));
    c=mix(c,vec3(.003,.002,.006),smoothstep(.03,-.03,pupil(u,uPupil==6?(p.x<HC.x?0:1):uPupil)));
    al=c*.35;em=c*.62;sp=1.7;sh=90.;
    {vec2 g=q.xy;g.x*=eyeS;float kx=sign(uKeyD.x);float gl=smoothstep(.17,.10,length((g-vec2(kx*.40,.42))*vec2(1.,1.15)));gl+=.5*smoothstep(.09,.05,length(g-vec2(-kx*.36,-.40)));em+=(uKeyC*.35+.55)*gl;}
    float up=mix(-.08,.25,m==3.?uLid.x:uLid.y);float sv=smoothstep(.0,.16,up-(q.y*.292-uLid.z*q.x*.292));em*=mix(.28,1.,sv);al*=mix(.3,1.,sv);
  }else if(m<5.5){al=mix(vec3(.05,.03,.05),vec3(.30,.09,.11),.35);sp=1.2;sh=30.;}
  else propMat(m,p,h,n,al,em,sp,sh,fz);
  float A=ao(p,n);vec3 so=p+n*.02;vec3 col=em;vec2 sd;for(int i=0;i<2;i++)sd[i]=shd(so,normalize(i==0?uKeyD:uRimD),i==0?3.2:3.,i==0?7.:9.);
  {vec3 l=normalize(uKeyD);float s=sd.x;float df=max(dot(n,l),0.);if(m<2.5)df=mix(df*df,clamp(dot(n,l)*.6+.35,0.,1.)*.6,.30);
   col+=al*uKeyC*df*s;float hf=pow(max(dot(n,normalize(l+v)),0.),sh);col+=uKeyC*sp*hf*s*(m<2.5?.16+.5*smoothstep(.62,.9,ns(vec2(atan(h.x,h.y+.12)*34.+p.z*2.,length(h.xy)*5.))):.5);}
  {vec3 l=normalize(uRimD);float s=sd.y;float df=max(dot(n,l),0.);float fr=pow(1.-max(dot(n,v),0.),2.6);
   col+=al*uRimC*df*s*.9+uRimC*(al*.6+.030+.05*fz)*fr*smoothstep(-.35,.35,dot(n,l))*(.35+.65*s)*(1.4+2.6*fz);}
  {vec3 l=normalize(vec3(-uRimD.x,uRimD.y*.4+.1,uRimD.z));float fr=pow(1.-max(dot(n,v),0.),3.);col+=uBackC*(al*.5+.03)*fr*smoothstep(-.2,.5,dot(n,l))*(1.+2.*fz)*A;}
  col+=al*uFillC*(.55+.45*n.y)*A+al*uUpC*max(-n.y*.7+.3,0.)*A;
  col+=ink*uFurC*.5;
  vec3 nv=n;nd=vec4(nv,t);
  if(m>2.5&&m<4.5)nd.w=t-.0;
  if(uPose==0)col*=mix(1.,.42,smoothstep(-1.0,-2.1,p.y)); // falls into the dark towards the frame
  gH=vec3(m);
  return col;
}
