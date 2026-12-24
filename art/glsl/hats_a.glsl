// Hats, first rack. 1 visor, 2 newspaper boat, 3 bowler, 4 top hat, 5 cable knit beanie,
// 6 crown, 7 sailor cap, 8 miner's helmet, 9 headphones.
vec3 hAq(vec3 h,vec3 c,vec2 t){vec3 q=h-c;q.xy*=rt(t.x);q.yz*=rt(t.y);return q;}          // seat: roll, tip back
vec3 hAw(vec3 v){v.xz*=rt(-uHead.x);v.yz*=rt(-uHead.y);v.xy*=rt(-uHead.z);return v;}       // head to world direction
vec3 hAn(vec3 v){v.xy*=rt(uHead.z);v.yz*=rt(uHead.y);v.xz*=rt(uHead.x);return v;}          // world to head direction
float hAbx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float hAsk(vec3 h){return ell(h-vec3(0,.10,-.05),vec3(.96,.82,.82));}
float hAbit(int g,vec2 u){ivec2 i=ivec2(floor(u));if(i.x<0||i.x>4||i.y<0||i.y>4)return 0.;return float((g>>(i.y*5+4-i.x))&1);}
float hAink(vec2 u){return min(1.,hAbit(15255117,u)+hAbit(4329476,u-vec2(4,0))+hAbit(18667121,u-vec2(8,0))+hAbit(18444881,u-vec2(14,0)));} // Q!NK, 19 x 5 cells
// polished metal without a sky to mirror: dark floor, hot horizon, one soft window
vec3 hAmet(vec3 p,vec3 n,vec3 c){vec3 v=normalize(p-vec3(0,.02,8.2)),r=reflect(v,n);
  float e=mix(.10,.42,smoothstep(-1.,-.05,r.y));e=mix(e,1.45,smoothstep(-.06,.10,r.y));e=mix(e,.42,smoothstep(.12,.85,r.y));
  e+=.9*smoothstep(.22,.05,length(vec2(r.x+.55,r.y-.62)));return c*e;}
// cut the fur away under a hat: the crown and the front half of the brim
void hAcut(inout float d,vec3 q,float r,float b){float l=length(q.xz);d=max(d,-min(max(l-r,.02-q.y),max(l-b,max(.03-q.y,.20-q.z))));}

// ---- 1 visor
float hAvY(vec3 h,out float s,out float ed){s=(length(vec2(h.x/.84,(h.z+.05)/.74))-1.)*.78;ed=(length(vec2(h.x/1.02,(h.z-.10)/1.17))-1.)*1.04;return h.y-(.31+.33*(h.z+.05)-.74*s-.58*s*s);}
void hA1(vec3 h,inout float d){
  float s,ed,y=hAvY(h,s,ed),b=h.y-(.40+.33*(h.z+.05)),k=hAsk(h);
  if(M<1.5&&!SH&&h.z>.35&&h.y>-.30&&b<-.05)M=118.;
  put(d,hAbx(vec2(k-.03,b),vec2(.040,.100),.02)*.9,112.);
  if(!SH)put(d,max(max(abs(y)*.66-.012,ed),max(-s,.02-h.z)),110.);
  put(d,max(length(vec2(ed,y*.7))-.011,-h.z+.02)*.85,111.);
  vec3 a=vec3(abs(h.x),h.yz);
  put(d,ell(a-vec3(.63,.495,.47),vec3(.045,.045,.05)),113.);
}
// ---- 2 newspaper boat
vec3 hA2q(vec3 h){vec3 q=hAq(h,vec3(.02,.47,.10),vec2(.09,.07));q.y-=.17*q.x*q.x;return q;}
float hA2l(vec3 q){return length(vec2(q.x,abs(q.z)+.296))-.976;}                          // boat plan: two arcs meeting in points
float hA2t(vec3 q){return (sqrt(max(.952-q.x*q.x,0.))-.296)*(1.-q.y/1.);}
void hA2(vec3 h,inout float d){
  vec3 q=hA2q(h);float e=dot(vec2(abs(q.x),q.y)-vec2(0,.93),normalize(vec2(.86,.80)));
  d=max(d,-max(max(abs(q.z)-hA2t(q)+.03,e+.05),max(.03-q.y,.05-q.z)));
  float t=hA2t(q)-(q.x>.015?.0:.024)-(SH?0.:.012*sin(q.x*9.+q.y*7.)*sin(q.y*11.));
  put(d,max(max((abs(q.z)-t)*.70,e),-q.y)-.006,120.);
  float l=hA2l(q)-.02-.17*q.y;
  put(d,max(max(l,-l-.030)*.95,max(-q.y-.02,q.y-.235-.07*abs(q.x)-.008*sin(q.x*7.)))-.003,121.);
}
// ---- 3 bowler, 4 top hat
vec3 hA3q(vec3 h){return hAq(h,vec3(0,.61,.05),vec2(-.07,-.17));}
float hA3b(vec3 q,float r){return .015+smoothstep(.62,.98,r)*(.015+.18*q.x*q.x/max(r*r,.01));}
void hA3(vec3 h,inout float d){
  vec3 q=hA3q(h);q.z*=1.03;float r=length(q.xz);hAcut(d,q,.58,.84);
  float y=max(q.y,0.),k=pow(pow(r/.625,2.5)+pow(y/.69,2.5),.4),c=(k-1.)*.56;c+=.05*exp(-dot(q-vec3(-.25,.62,.32),q-vec3(-.25,.62,.32))*22.);c=smax(c,-q.y,.03);
  put(d,c*.92,130.);
  float by=q.y-hA3b(q,r);
  put(d,hAbx(vec2(r-.75,by),vec2(.18,.024),.02)*.85,130.);
  put(d,(length(vec2(r-.93,by-.008))-.040)*.85,131.);
  put(d,hAbx(vec2(r-.632+.10*y*y,q.y-.135),vec2(.024,.105),.015),132.);
  vec3 l=q;l.xz*=rt(.50);l-=vec3(0,.14,.675);
  {float x=abs(l.x),w=min(.026+.62*x,.098)-.018*smoothstep(.13,.20,x);put(d,max(max(abs(l.y-.10*x)-w,x-.205),abs(l.z-.012-.03*sin(x*14.))-.026)*.8-.006,133.);}
  put(d,box(l-vec3(0,0,.035),vec3(.036,.052,.032),.018),133.);
  vec3 f=q;f.xz*=rt(.50);f-=vec3(.03,.16,.655);f.yz*=rt(.16);f.xy*=rt(.20);f.x-=.22*f.y*f.y;
  float w=.098*smoothstep(-.02,.20,f.y)*sqrt(max(1.-f.y*f.y/.36,0.));
  put(d,max(max(abs(f.x)-w-.006,abs(f.z+.25*abs(f.x))-.012),max(-f.y,f.y-.60))*.75,134.);
}
vec3 hA4q(vec3 h){return hAq(h,vec3(.0,.58,.06),vec2(.15,-.17));}
float hA4b(vec3 q,float r){return .012+smoothstep(.44,.90,r)*(.0+.24*q.x*q.x/max(r*r,.01));}
void hA4(vec3 h,inout float d){
  vec3 q=hA4q(h);float r=length(q.xz);hAcut(d,q,.38,.72);
  float R=.445-.066*sin(PI*clamp(q.y/.70,0.,1.))+.060*q.y;
  put(d,hAbx(vec2(r,q.y-.345),vec2(R,.355),.03)*.9,140.);
  float by=q.y-hA4b(q,r);
  put(d,hAbx(vec2(r-.61,by),vec2(.20,.022),.02)*.8,140.);
  put(d,(length(vec2(r-.805,by-.004))-.038)*.8,141.);
  put(d,hAbx(vec2(r-R-.006,q.y-.135),vec2(.022,.115),.012)*.9,142.);
  vec3 l=q;l.xz*=rt(-.42);l-=vec3(0,.31,.455);l.xy*=rt(-.22);
  put(d,box(l,vec3(.105,.150,.010),.008),143.);
}
// ---- 5 beanie
float hA5b(vec3 h){return h.y-(.33+.31*(h.z+.05));}
vec4 hA5c(vec3 h){ // cable space: across, along, strand height, strand across
  vec3 q=h-vec3(0,.14,-.05);float r=length(q.xz),a=atan(q.x,q.z)*9./(2.*PI);float x=(fract(a+.5)-.5)*2.*PI/9.*r,v=atan(q.y,r)*.95,f=clamp(r/.72,0.,1.);
  float ph=v*10.5,A=.090*f,w=.088*f+.004;float a1=(x-A*sin(ph))/w,a2=(x+A*sin(ph))/w;
  float h1=sqrt(max(0.,1.-a1*a1))*(1.+.55*cos(ph)),h2=sqrt(max(0.,1.-a2*a2))*(1.-.55*cos(ph));
  return vec4(x/max(f,.05),v,max(h1,h2)*f,h1>h2?a1:a2);}
void hA5(vec3 h,inout float d){
  float b=hA5b(h),o=ell(h-vec3(0,.14,-.05),vec3(1.0,.97,.89)),c=o;
  if(o<.2&&b>-.1&&!SH){vec4 k=hA5c(h);c-=.066*k.z+.022*smoothstep(.032,.010,abs(abs(k.x)-.245))-.016;}
  put(d,max(c*.72,-b),150.);
  float a=atan(h.x,h.z+.05),rb=SH?0.:.020*cos(a*46.);
  put(d,(hAbx(vec2(o-.035,b),vec2(.062,.118),.060)-rb)*.8,151.);
  vec3 q=h-vec3(.05,1.21,-.05);float pm=length(q)-.190;if(!SH&&pm<.1){vec3 u=normalize(q);pm+=.075*(ns3(u*8.5)-.35);}
  put(d,pm*.7,152.);
}
// ---- 6 crown
vec3 hA6q(vec3 h){return hAq(h,vec3(-.03,.75,.04),vec2(-.15,-.02));}
float hA6s(vec3 q,out float id,out vec3 l){float a=atan(q.x,q.z)*7./(2.*PI)+.0;id=floor(a+.5);float t=(a-id)*2.*PI/7.;float r=length(q.xz);l=vec3(sin(t)*r,q.y,cos(t)*r);return t;}
void hA6(vec3 h,inout float d){
  vec3 q=hA6q(h),l;float id,t=hA6s(q,id,l);float bent=abs(id-1.)<.5?1.:0.;
  float r=length(q.xz),R=.50+.13*q.y+.05*bent*max(0.,q.y-.2);
  float tp=1.-abs(t)*7./PI;float top=.19+.29*pow(tp,1.3)-.05*bent;
  put(d,ell(q-vec3(0,.12,0),vec3(.46,.33,.46)),163.);
  put(d,max(max(abs(r-R)-.024,(q.y-top)*.55),-q.y)*.85-.004,160.);
  put(d,min(length(vec2(r-R-.018,q.y-.012))-.032,length(vec2(r-R-.018,q.y-.205))-.024),160.);
  float yb=.495-.05*bent;vec3 c=l-vec3(0,yb,.50+.13*yb+.05*bent*(yb-.2));
  if(abs(id+2.)>.5)put(d,length(c)-.056,161.);
  if(abs(id-2.)>.5)put(d,ell(l-vec3(0,.112,.540),vec3(.088,.074,.055)),162.);
  put(d,length(vec2(length((l-vec3(0,.112,.48)).xy*vec2(.84,1.))-.078,l.z-.530))-.017,160.);
}
// ---- 7 sailor cap
vec3 hA7q(vec3 h){return hAq(h,vec3(.02,.60,.06),vec2(.13,.12));}
void hA7(vec3 h,inout float d){
  vec3 q=hA7q(h);float r=length(q.xz),a=atan(q.x,q.z);hAcut(d,q,.50,.56);
  put(d,hAbx(vec2(r,q.y-.10),vec2(.590+.05*q.y,.125),.02),171.);
  float w=SH?0.:(.5+.5*sin(a*15.+2.*sin(a*4.)))*.030*smoothstep(.30,.62,r)*smoothstep(.02,-.10,q.y-.33);
  float y=q.y-.372-.07*(1.-r*r/.5);
  put(d,(hAbx(vec2(r,y),vec2(.775,.135),.130)+w)*.85,170.);
  put(d,length(vec2(r-.770,y+.015))-.034,170.);
  for(int i=0;i<2;i++){float f=float(i);vec3 e=h-vec3(.55,.56-.12*f,-.22-.06*f);
    float L=.96-.16*f,x=clamp(e.x,0.,L),yc=-(.10+.34*f)*x-.12*x*x+.055*sin(x*7.5+f*1.4-uTime*3.),zc=.07*sin(x*6.5+f*1.7-uTime*3.);
    float n=e.x-L+.11*smoothstep(.08,.0,abs(e.y-yc));
    put(d,max(max(abs(e.y-yc)*.80-.066,abs(e.z-zc)*.85-.014),max(-e.x,n*.7))*.8,172.);}
}
// ---- 8 miner's helmet
const vec3 hA8L=vec3(0,.80,.80);
void hA8(vec3 h,inout float d){
  float b=h.y-(.44+.15*(h.z+.05));vec3 q=h-vec3(0,.12,-.04);float o=ell(q,vec3(.99,1.02,.92));
  float c=o-.035*smoothstep(.075,.045,abs(h.x))*smoothstep(1.2,.9,h.z)-.018*smoothstep(.05,.03,abs(abs(h.x)-.27));
  vec3 e=h-vec3(-.50,.86,.50);c+=.075*exp(-dot(e,e)*26.);e=h-vec3(.42,.74,.74);c+=.05*exp(-dot(e,e)*50.);
  d=max(d,-max(o+.10,-b));
  put(d,max(c,-b)*.85,180.);
  float s=(length(vec2(h.x/.93,(h.z+.04)/.87))-1.)*.90,w=.10+.19*smoothstep(.1,.9,h.z);float by=b+.45*s*s+.06*s-.02;
  put(d,hAbx(vec2(s-w*.5,by),vec2(w*.5+.02,.022),.018)*.8,180.);
  put(d,(length(vec2(s-w,by))-.034)*.8,181.);
  vec3 l=h-hA8L;l.yz*=rt(.16);vec3 y=l.xzy;
  put(d,box(h-vec3(0,.76,.68),vec3(.13,.13,.10),.03),182.);
  put(d,cyl(y+vec3(0,.05,0),.185,.10,.03),182.);
  put(d,length(vec2(length(l.xy)-.200,l.z-.045))-.034,183.);
  put(d,ell(l-vec3(0,0,.03),vec3(.185,.185,.075)),184.);
}
// ---- 9 headphones
float hA9a(vec3 h,out float an){vec2 e=vec2(h.x/1.13,(h.y-.06)/1.07);an=atan(e.x,e.y);return (length(e)-1.)*1.08;}
void hA9(vec3 h,inout float d){
  vec3 a=vec3(abs(h.x),h.yz);vec3 c=a-vec3(1.0,.0,.0);c.xy*=rt(-.06);c.xz*=rt(.10);vec3 k=c.yxz;
  float r=length(c.yz);
  float pr=SH?0.:.008*cos(atan(c.y,c.z)*18.)*smoothstep(.2,.34,r);
  put(d,length(vec2(max(abs(r-.27)-.05,0.),c.x-.02))-.105+pr,190.);
  put(d,hAbx(vec2(r,c.x-.18),vec2(.385,.095),.06),191.);
  put(d,length(vec2(r-.375,c.x-.17))-.030,192.);
  put(d,hAbx(vec2(r,c.x-.275),vec2(.265,.030),.02),193.);
  put(d,length(vec2(r-.265,c.x-.29))-.022,192.);
  put(d,hAbx(vec2(r,c.x-.30),vec2(.09,.03),.02),192.);
  float an,e=hA9a(h,an);float z=h.z-.17;
  if(h.y>.1){put(d,length(vec2(e,abs(z)-.075))-.030,192.);
   put(d,hAbx(vec2(e+.055,z),vec2(.040,.105),.035)-(SH?0.:.010*cos(an*26.)),194.);
   put(d,box(a-vec3(1.10,.44,.17),vec3(.055,.12,.13),.03),195.);}
  vec3 g=h-vec3(-1.10,-.36,.02);g.x-=.10*sin(g.y*2.2);g.z-=-.25*g.y;
  if(g.y<.1){float py=g.y+.35*g.x;float cy=py-.085*clamp(floor(py/.085+.5),-15.,-1.);put(d,(length(vec2(length(g.xz)-.055,cy))-.026)*.8,196.);put(d,cap(g,vec3(0,.05,0),vec3(0,-.08,0),.035,.03),195.);}
}
void hatAMap(vec3 p,vec3 h,inout float d){
  if(h.y<-1.9)return;
  if(uHat<9&&h.y<-.6){d=min(d,-.15-h.y);return;}   // nothing of a hat hangs this low
  if(uHat==1)hA1(h,d);else if(uHat==2)hA2(h,d);else if(uHat==3)hA3(h,d);else if(uHat==4)hA4(h,d);else if(uHat==5)hA5(h,d);
  else if(uHat==6)hA6(h,d);else if(uHat==7)hA7(h,d);else if(uHat==8)hA8(h,d);else if(uHat==9)hA9(h,d);
}

// ------------------------------------------------------------------ surfaces
vec3 hAstr(vec3 h){float a=atan(h.x,h.y+.12),b=length(h.xy);float st=ns(vec2(a*26.,b*7.+h.z*4.))*.6+ns(vec2(a*52.,b*12.))*.4;return mix(uFurA,uFurB,smoothstep(.35,.85,st)*.75);}
// what stands behind the celluloid
vec3 hAthru(vec3 p,vec3 h,out float ey){ey=0.;vec3 r=normalize(p-vec3(0,.02,8.2)),e=toHead(p+r)-h,x=h;float t=.05,s=h.x<0.?-1.:1.;
  for(int i=0;i<12;i++){x=h+e*t;float a=min(headShape(x),length(eyeQ(x,s))-.292);if(a<.008)break;t+=a;}
  vec3 g=eyeQ(x,s);float up=mix(-.08,.25,s<0.?uLid.x:uLid.y);
  if(length(g)<.315&&g.y-uLid.z*g.x<up){float q=length(g.xy)/.292;ey=smoothstep(1.05,.75,q)*step(.045,abs(g.x-(uGaze.x*s*.0877)))+.002;return vec3(.03,.05,.01);}
  return hAstr(x)*.8*clamp(1.4-t*1.6,.2,1.);}
void hatAMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  vec3 nh=hAn(n);
  if(m<119.){ // visor
    if(m<110.5){float s,ed,ey;hAvY(h,s,ed);vec3 g=vec3(.10,.95,.22),b=hAthru(p,h,ey);
      float rim=smoothstep(-.12,-.02,ed),gz=1.-max(dot(n,normalize(vec3(0,.02,8.2)-p)),0.);
      float w=s+.14*h.x*h.x,gl=smoothstep(.050,.030,abs(w-.19-.10*h.x))*smoothstep(.55,.40,abs(h.x+.10))+.5*smoothstep(.026,.012,abs(w-.30-.10*h.x))*smoothstep(.30,.18,abs(h.x+.26));
      b*=b*1.1/(max(b.g,.02)+.10);float dk=mix(.40,1.,smoothstep(.02,.34,s));
      al=(vec3(.003,.042,.010)*(1.+3.*gz)+b*g*vec3(.12,.22,.12))*dk+vec3(.14,.42,.18)*gl;
      em=b*vec3(.10,.42,.05)*.16*dk+vec3(.004,.10,.020)*(.12+1.6*rim+.8*gz*gz)+vec3(.09,.34,.13)*gl;sp=.9;sh=60.;
      em=mix(em,vec3(.62,1.10,.03)*(.16+.84*ey),step(.001,ey));al*=1.-.6*step(.001,ey);}
    else if(m<111.5){al=vec3(.01,.10,.03);sp=1.6;sh=40.;}
    else if(m<112.5){float b=h.y-(.40+.33*(h.z+.05)),a=atan(h.x,h.z+.05);al=hx(0x7e4a24)*(.55+.8*fb(vec2(a*7.,b*20.)));
      al*=mix(.45,1.,smoothstep(.100,.078,abs(b)));float st=step(.42,fract(a*9.5))*smoothstep(.018,.010,abs(b-.045));al=mix(al,hx(0xf6dcb4),st*.85);sp=.7;sh=22.;}
    else if(m<113.5){al=hAmet(p,n,hx(0xe0ab14));em=al*.12;sp=2.;sh=60.;}
    else{float k=smoothstep(-.24,.10,h.y)*smoothstep(.35,.62,h.z)*smoothstep(.85,.45,abs(h.x));vec3 f=hAstr(h);al=mix(f,f*vec3(.35,1.2,.4)+vec3(.0,.03,.006),k);em=vec3(.004,.085,.016)*k*(.6+.8*ns(vec2(atan(h.x,h.y+.12)*24.,length(h.xy)*6.)));fz=uFurP.y*.6;sp=uFurP.x*.3;sh=16.;}
  }else if(m<129.){ // newsprint
    vec3 q=hA2q(h);vec3 pa=hx(0xe2dccb)*(.84+.22*fb(q.xy*vec2(5.,7.)));vec3 ik=hx(0x1c1826);float k=0.;vec2 u=q.xy;
    float ln=smoothstep(.30,.18,abs(fract(u.y/.060)-.5))*step(.26,ns(vec2(u.x*30.,floor(u.y/.060)*7.3)));
    if(m<120.5){
      float c=abs(fract((u.x+.105)/.21)-.5);k=ln*smoothstep(.44,.40,c)*.85;
      vec2 b=u-vec2(.0,.485);if(max(abs(b.x)-.235,abs(b.y)-.170)<0.){ // the picture: a cat, naturally
        vec2 g=b*rt(.785)/.056;vec2 e=vec2(abs(b.x),b.y+.055);
        float ct=min(length(e*vec2(.80,1.08))-.118,max((e.x-.142)*.9,max((.062-e.x)*.7,e.y-.205+abs(e.x-.125)*1.6)));
        k=smoothstep(.12,-.06,length(fract(g)-.5)-.24)*.8;k=mix(k,1.,smoothstep(.008,-.008,ct));k*=smoothstep(.026,.036,length((e-vec2(.066,.010))*vec2(1.,.9)));}
      pa*=mix(.55,1.,smoothstep(.0,.028,abs(u.x-.015)))*mix(.7,1.,smoothstep(.20,.30,u.y));
    }else{
      vec2 w=(u-vec2(-.375,.030))/.0395;k=hAink(w);
      if(w.x<-1.2||w.x>20.){k=ln*.85*step(abs(abs(u.x)-.655),.20);}
      if(u.y<.006||u.y>.240)k=0.;
    }
    al=mix(pa,ik,k*.95);sp=.12;sh=12.;fz=.12;
  }else if(m<139.){
    vec3 q=hA3q(h);
    if(m<130.5){float f=ns3(h*30.)*.5+ns3(h*13.)*.5;al=hx(0x4a3a38)*(.70+.6*f)*mix(1.,.6,smoothstep(.0,.10,.26-q.y));n=normalize(n+(vec3(ns3(h*24.),ns3(h*24.+9.),ns3(h*24.+20.))-.5)*.26);sp=.42;sh=7.;fz=.8;}
    else if(m<131.5){al=hx(0x33272a);sp=.7;sh=20.;fz=.3;}
    else if(m<133.5){float a=atan(q.x,q.z);al=uTintA*(.75+.35*step(.5,fract(q.y*22.)));if(m>132.5){vec3 l=q;l.xz*=rt(.50);float x=abs(l.x);al=uTintA*mix(.40,1.15,smoothstep(.035,.115,x))*(.85+.25*step(.5,fract((l.y-.14)*14./(1.+6.*x))));if(x<.036)al=uTintA*1.1;}sp=.7;sh=18.;fz=.5;}
    else{vec3 f=q;f.xz*=rt(.50);f-=vec3(.03,.16,.655);f.yz*=rt(.16);f.xy*=rt(.20);f.x-=.22*f.y*f.y;float b=fract((f.y-abs(f.x)*1.2)*15.);al=uTintB*mix(.5,1.15,smoothstep(.1,.5,b))*mix(1.,.35,smoothstep(.40,.54,f.y));al=mix(al,hx(0xf6dcb4),smoothstep(.014,.006,abs(f.x)));sp=.4;sh=18.;fz=.6;}
  }else if(m<149.){
    vec3 q=hA4q(h);float a=atan(q.x,q.z);
    if(m<140.5){vec3 v=normalize(vec3(0,.02,8.2)-p);float s=ns(vec2(a*30.,q.y*3.))*.6+ns(vec2(a*70.,q.y*7.))*.4;al=hx(0x2b2540)*(.7+.6*s);
      float g=dot(n,v);float bd=smoothstep(.09,.0,abs(g-.84))+.6*smoothstep(.08,.0,abs(g-.42));al+=hx(0xb9b4cc)*bd*.55*(.45+.8*s);sp=1.3;sh=26.;fz=.35;}
    else if(m<141.5){al=hx(0x3d3550);sp=1.;sh=24.;}
    else if(m<142.5){al=uTintB*(.72+.4*step(.45,fract(q.y*24.)));sp=.9;sh=20.;fz=.35;}
    else{vec3 l=q;l.xz*=rt(-.42);l-=vec3(0,.31,.455);l.xy*=rt(-.22);al=hx(0xf0e6cf);vec2 u=l.xy-vec2(0,.035);u*=1.;
      float hp=min(length(vec2(abs(u.x)-.028,u.y+.012))-.033,max(abs(u.x)*.8+(u.y-.052)*.62,-u.y-.0));hp=min(hp,max(abs(u.x)-.010-.25*max(0.,-u.y-.03),abs(u.y+.045)-.030));
      al=mix(al,hx(0x14101c),smoothstep(.006,-.004,hp));if(max(abs(l.x)-.090,abs(l.y)-.135)>0.)al*=.75;sp=.5;sh=30.;}
  }else if(m<159.){
    if(m<150.5){vec4 k=hA5c(h);float st=abs(fract(k.y*15.+abs(k.w)*.55)-.5)*2.;al=uTintA*(k.z>.05?(.34+.74*k.z)*mix(.60,1.15,smoothstep(.1,.5,st)):mix(.30,.75,smoothstep(.032,.010,abs(abs(k.x)-.245)))*mix(.7,1.,step(.4,fract(k.y*17.))));sp=.10;sh=8.;fz=.85;}
    else if(m<151.5){float a=atan(h.x,h.z+.05),b=hA5b(h);float rb=.5+.5*cos(a*46.);al=uTintA*mix(.40,1.1,rb)*(.82+.3*smoothstep(.2,.6,abs(fract(b*17.)-.5)*2.));sp=.1;sh=8.;fz=.9;}
    else{vec3 u=normalize(h-vec3(.05,1.21,-.05));float f=ns3(u*8.5)*.6+ns3(u*22.)*.4;al=uTintB*(.35+1.05*smoothstep(.25,.7,f));sp=.1;sh=8.;fz=1.;}
  }else if(m<169.){
    vec3 q=hA6q(h),l;float id;hA6s(q,id,l);
    if(m<161.5){float w=fb3(h*7.);vec3 g=mix(hx(0xf0b428),hx(0x8a4a14),smoothstep(.45,.75,w)*.7);n=normalize(n+(vec3(ns3(h*20.),ns3(h*20.+7.),ns3(h*20.+15.))-.5)*.16);
      al=hAmet(p,n,g);em=al*vec3(.20,.22,.10);al*=mix(.45,1.,smoothstep(.0,.03,abs(q.y-.045)));sp=1.8;sh=36.;}
    else if(m<162.5){float i=mod(id+9.,3.);vec3 c=i<.5?vec3(.85,.01,.04):i<1.5?vec3(.02,.20,1.):vec3(.01,.62,.20);vec3 o=l-vec3(0,.112,.540);
      al=c*.6;em=c*(.12+1.1*smoothstep(-.01,.05,-o.y+.3*o.x));em+=vec3(1.)*smoothstep(.024,.010,length(o.xy-vec2(-.028,.026)));sp=2.4;sh=90.;}
    else{float f=fb3(h*9.);al=uTintA*(.35+.5*f);sp=.15;sh=8.;fz=1.;}
  }else if(m<179.){
    vec3 q=hA7q(h);float a=atan(q.x,q.z);
    if(m<170.5){al=hx(0xeeeaf2)*(.80+.22*fb(vec2(a*6.,length(q.xz)*9.)));float r=length(q.xz);al*=mix(.62,1.,smoothstep(.0,.02,abs(r-.72)));sp=.15;sh=10.;fz=.45;}
    else if(m<171.5){al=uTintA*.42*(.85+.3*step(.5,fract(q.y*26.)));vec2 u=(vec2(a*.60,q.y)-vec2(-.313,.012))/.0330;float t=hAink(u);al*=mix(.5,1.,smoothstep(-.012,.012,q.y));
      t=min(t,1.);al=mix(al,hx(0xffe9a8),t);em=hx(0xffd060)*.42*t;sp=.15;sh=14.;fz=.08;}
    else{float x=h.x-.55;float f=h.z<-.25?1.:0.,yc=-(.10+.34*f)*x-.12*x*x+.055*sin(x*7.5+f*1.4-uTime*3.);al=uTintA*(1.15+.4*ns(vec2(x*30.,1.)))+.02;em=uTintA*.10;al=mix(al,hx(0xffe9a8),max(step(abs(x-.66),.020),smoothstep(.034,.044,abs(h.y-.56+.12*f-yc))*.5));sp=.9;sh=20.;fz=.4;}
  }else if(m<189.){
    vec3 l=h-hA8L;float g=exp(-dot(l,l)*6.)+.9*exp(-dot(l,l)*18.);
    if(m<181.5){float w=fb3(h*6.+3.),b=h.y-(.44+.15*(h.z+.05));float ch=smoothstep(.66,.70,w+.16*smoothstep(.12,.0,abs(b))+(m>180.5?.08:0.));
      al=uTintB*(.72+.4*fb3(h*3.));al=mix(al,hx(0x3a2418),smoothstep(.62,.66,w+.16*smoothstep(.12,.0,abs(b))+(m>180.5?.08:0.)));al=mix(al,hx(0x5b5967),ch);
      sp=mix(2.,.6,ch);sh=48.;em=(al+.05)*vec3(1.,.74,.36)*g*2.2*(m<180.5?1.:1.3);}
    else if(m<183.5){vec3 c=hAmet(p,n,hx(0xd9a040));al=c;em=c*.10+vec3(1.,.6,.2)*.25*(m>182.5?1.:.2);sp=2.;sh=50.;}
    else{float r=length(l.xy)/.185;em=mix(vec3(6.,5.4,4.),vec3(1.10,.52,.04),smoothstep(.34,.60,r));em=mix(em,vec3(1.9,1.45,.55),smoothstep(.70,.84,r));em*=1.+.05*sin(uTime*11.)*sin(uTime*3.7);em+=vec3(2.)*smoothstep(.10,.0,min(abs(l.x+l.y),abs(l.x-l.y))*(2.+9.*r))*step(r,.9);al=vec3(.5);sp=1.;sh=60.;}
  }else{
    vec3 a=vec3(abs(h.x),h.yz);vec3 c=a-vec3(1.0,.0,.0);c.xy*=rt(-.06);c.xz*=rt(.10);float r=length(c.yz),t=atan(c.y,c.z);
    if(m<190.5){al=uTintA*(.75+.35*fb(vec2(t*9.,c.x*20.)));sp=.7;sh=16.;fz=.35;}
    else if(m<191.5){al=hx(0xe8dcc0)*(.9+.1*ns(vec2(t*30.,3.)));sp=1.5;sh=44.;}
    else if(m<192.5){al=hAmet(p,n,hx(0xd5d3d8));em=al*.07;sp=2.2;sh=70.;}
    else if(m<193.5){float g=fb(vec2(c.y*26.+2.*ns(c.yz*5.),c.z*3.));al=mix(hx(0x5a2a12),hx(0xb06a30),g);sp=1.2;sh=40.;}
    else if(m<194.5){al=hx(0x4a2616)*(.7+.6*fb3(h*12.));sp=.8;sh=22.;}
    else if(m<195.5){al=hx(0x26262f);sp=1.2;sh=36.;}
    else{al=uTintB*.8;sp=1.2;sh=34.;}
  }
}
