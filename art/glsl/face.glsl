// Things worn on the face. Mirrored pieces use a lens frame: x points outwards, y up, z along the look.
float pupil(vec2 u,int k); // drawn together with the eye, further down
float faceSkull(vec3 h){vec3 a=vec3(abs(h.x),h.yz);
  float d=ell(h-vec3(0,.10,-.05),vec3(.96,.82,.82));
  d=smin(d,ell(a-vec3(.50,-.27,.20),vec3(.50,.40,.50)),.22);
  d=smin(d,ell(h-vec3(0,-.10,.62),vec3(.24,.30,.34)),.18);
  return smin(d,length(a-vec3(.150,-.335,.80))-.205,.10);}
vec3 faceL(vec3 h,float s,vec3 c,float yw,float pt){vec3 q=h-vec3(s*c.x,c.y,c.z);q.x*=s;q.xz*=rt(yw);q.yz*=rt(pt);return q;}
vec3 faceRot(vec3 v){v.xy*=rt(uHead.z);v.yz*=rt(uHead.y);v.xz*=rt(uHead.x);return v;}
vec3 faceWorld(vec3 h){vec3 v=h+vec3(0,.55,0);v.xz*=rt(-uHead.x);v.yz*=rt(-uHead.y);v.xy*=rt(-uHead.z);return v+HC-vec3(0,.55,0);}
float faceHeart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;vec2 a=p-vec2(0,1),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
float faceRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float faceGl(vec2 g,float o){g*=rt(.66);return min(max(abs(g.x+o)-.032,abs(g.y-.02)-.115),max(abs(g.x+o-.080)-.012,abs(g.y-.075)-.075));}
float faceArm(vec3 h,vec3 a0,float r){vec3 a=vec3(abs(h.x),h.yz);return min(cap(a,a0,vec3(.925,.10,.26),r,r),cap(a,vec3(.925,.10,.26),vec3(.985,.13,-.12),r,r));}
float faceEx(float d2,float z,float t,float r){vec2 w=vec2(d2,abs(z)-t)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
// beads on a hanging thread, a -> c -> b
float faceBeads(vec3 p,vec3 a,vec3 c,vec3 b,float n,float rb,float rl){
  float best=9.,tb=0.;vec3 o=a;float L=0.,lb=0.;
  for(int i=1;i<=9;i++){float t=float(i)/9.;vec3 e=mix(mix(a,c,t),mix(c,b,t),t);vec3 pa=p-o,ba=e-o;float l=length(ba),k=clamp(dot(pa,ba)/(l*l),0.,1.),dd=length(pa-ba*k);if(dd<best){best=dd;lb=L+l*k;}L+=l;o=e;}
  float u=lb/n;float al=(fract(u)-.5)*n;return min(best-rl,length(vec2(best,al))-rb);}

const vec3 FG=vec3(.415,.02,.875);   // round glasses
const vec3 FO=vec3(.335,.640,.60);     // goggles
const vec3 FH=vec3(.43,.00,.915);    // hearts
const vec3 FR=vec3(.290,-.125,1.005); // reading glasses
float faceVis(float x){return .965-.30*x*x;}
float faceBar(vec3 h,float x,float y,float a,vec2 b,out vec2 u){u=(h.xy-vec2(x,y))*rt(a);return faceRB(u,b,b.y*.95);}
// one stream of ink: a round bead of liquid that follows the surface (sk = distance to the skin). Returns path offset and width.
vec2 faceRun(float y,float y0,float y1,float r,float s){float k=(y-y0)/(y1-y0);
  return vec2(.030*sin(y*8.+s)-.030*sin(y0*8.+s),r*(1.-.30*smoothstep(.05,.45,k)+.50*smoothstep(.62,1.,k)));}
float faceTear(vec2 u,float sk,float y0,float y1,float r,float s){float y=clamp(-u.y,y0,y1);vec2 g=faceRun(y,y0,y1,r,s);return length(vec3(u.x-g.x,u.y+y,sk+.012))-g.y;}

void faceMap(vec3 p,vec3 h,inout float d){
  float s=h.x<0.?-1.:1.;vec3 a=vec3(abs(h.x),h.yz);
  if(uFace==1){
    vec3 q=faceL(h,s,FG,.20,-.04);
    float r=min(tor(q.xzy,.350,.029),cap(a,vec3(.075,.10,.945),vec3(0,.150,.975),.022,.026));
    r=min(r,box(q-vec3(.375,.05,-.01),vec3(.035,.035,.030),.012));
    r=min(r,faceArm(h,vec3(.775,.07,.78),.021));put(d,r,400.);
    put(d,ell(a-vec3(.092,-.09,.925),vec3(.030,.055,.035)),403.);
    if(!SH){put(d,max(max(faceGl(vec2(q.x*s,q.y),.195),length(q.xy)-.300),abs(q.z-.050)-.003),401.);}
  }else if(uFace==2){
    vec3 q=faceL(h,-1.,FG+vec3(.01,0,.0),.20,-.04);
    float an=atan(q.y,q.x),l=length(q.xy);
    float r=faceEx(abs(l-.375)-.045,q.z,.045,.022)-.004*sin(an*44.);
    r=min(r,tor(q.xzy-vec3(0,.045,0),.345,.022));put(d,r,402.);
    vec3 k=q-vec3(.27,-.375,.0);put(d,length(vec2(length(k.xy)-.052,k.z))-.020,402.);
    if(!SH){put(d,max(max(faceGl(vec2(-q.x,q.y),.205),length(q.xy)-.315),abs(q.z-.050)-.003),401.);}
    vec3 A=faceWorld(vec3(-.750,-.42,.74)),B=vec3(-.30,-1.30,uPose==1?.36:.56);
    if(p.x<.2&&p.y<.2)put(d,faceBeads(p,A,vec3(min(A.x,-.6)-.12,-1.35,.95),B,.074,.027,.009),402.);
    put(d,length(p-B)-.055,402.);
  }else if(uFace==3){
    vec3 q=faceL(h,1.,vec3(.42,.03,.90),.24,-.03);
    vec2 u=q.xy;u.y-=.02;float w=.385-.20*pow(max(-u.y,0.)/.40,2.);
    float o=smax(abs(u.x)-w,max(u.y-.27-.10*u.x*u.x,-u.y-.40),.16)*.85;
    float dm=length(q-vec3(0,0,-.70))-.75;
    float bd=smax(smax(dm,o,.05),-q.z-.24,.04);put(d,bd,403.);
    put(d,smax(dm-.020,abs(o+.020)-.024,.02),405.);
    float an=atan(u.y,u.x)*13.;
    if(!SH){put(d,max(dm-.018,max(abs(o+.085)-.014,.165*(abs(fract(an/2.)-.5)-.27))),404.);put(d,max(dm-.020,(pupil((u-vec2(.0,-.045))/.30,1)-.02)*.30),404.);}
    vec2 g=h.xy-vec2(.42,.12);vec2 nr=normalize(vec2(.40,1.));
    float lift=.030+.075*smoothstep(.62,.38,length(g))*step(0.,h.z);
    float sk=faceSkull(h);float st=dot(g,nr);
    put(d,smax(abs(sk-lift)-.016,abs(st)-.052,.012)*.85,405.);
  }else if(uFace==4){
    vec3 q=faceL(h,s,FO,.34,.50);float l=length(q.xy);
    put(d,faceEx(l-.325,q.z+.10,.135,.045),403.);                                  // padding
    float rm=smax(faceEx(l-.305,q.z-.075,.060,.020),-(faceEx(l-.225,q.z-.135,.055,.01)),.014);
    float an=atan(q.y,q.x);float kn=.785398;float aa=mod(an+.39,kn)-kn*.5;vec2 sc=vec2(cos(aa),sin(aa))*l;
    rm=min(rm,length(vec3(sc-vec2(.265,0),q.z-.137))-.026);put(d,rm,402.);
    put(d,max(length(q-vec3(0,0,-.31))-.44,l-.24),406.);
    vec3 b=h-vec3(0,.68,.760);put(d,min(box(b,vec3(.10,.036,.030),.02),tor(b.yxz,.045,.018)),402.);
    float sk=faceSkull(h);float yy=h.y-.555+.12*(h.z-.6);
    put(d,smax(abs(sk-.032)-.020,abs(yy)-.080,.018)*.85,405.);
    if(!SH)put(d,smax(abs(sk-.050)-.010,abs(abs(yy)-.056)-.009+.014*step(.5,fract((atan(h.x,h.z))*11.)),.004)*.85,404.);
  }else if(uFace==5){
    float z=h.z-(.985-.27*h.x*h.x);vec2 u=vec2(h.x,h.y-.025);
    float o=faceRB(u,vec2(.835,.275),.07);o=smax(o,-(length((u-vec2(0,-.32))*vec2(1.,.85))-.185),.05);o=smax(o,-(length(u-vec2(0,.56))-.32),.05);
    float ln=faceRB(vec2(abs(u.x)-.425,u.y+.004),vec2(.300,.178),.055);
    put(d,faceEx(smax(o,-ln,.012),z,.020,.010)*.82,407.);
    vec2 e=vec2(a.x,h.z)-vec2(.825,.79),bb=vec2(.985,.02)-vec2(.825,.79);float k=clamp(dot(e,bb)/dot(bb,bb),0.,1.);
    put(d,faceEx(length(e-bb*k)-.016,h.y-.06-.05*k,.085-.025*k,.008),408.);
    if(!SH)put(d,max(ln-.02,abs(z)-.006)*.82,409.);
  }else if(uFace==6){
    vec3 q=h;q.y-=.035;q.z-=faceVis(h.x);float ax=abs(q.x);
    float hh=.318-.10*smoothstep(.35,.95,ax)-.13*smoothstep(.20,.0,ax)*step(q.y,0.);
    float bd=smax(smax(abs(q.y)-hh,ax-.90,.05),q.z-.120+.30*abs(q.y)+.5*max(abs(q.y)-.20,0.),.025);bd=smax(bd,-q.z-.10,.03);
    float sl=faceRB(q.xy,vec2(.80,.084),.05),st=faceRB(q.xy,vec2(.755,.044),.036);
    float gv=abs(q.y-.205)-.010;                                                  // brow seam
    float hs1=smax(bd,-max(sl,.03-q.z),.014);if(!SH)hs1=smax(hs1,-max(gv,.0-q.z),.008);
    put(d,hs1*.80,410.);put(d,max(st,abs(q.z-.005)-.050)*.8,411.);
    vec2 e=vec2(a.x,h.z)-vec2(.86,.74),bb=vec2(.985,.02)-vec2(.86,.74);float k=clamp(dot(e,bb)/dot(bb,bb),0.,1.);
    put(d,faceEx(length(e-bb*k)-.035,h.y-.05,.135-.05*k,.030),410.);
    vec3 c=a-vec3(.985,.06,.10);c.xz*=rt(.0);put(d,cyl(c.yxz,.155,.055,.025),410.);put(d,cyl(c.yxz-vec3(0,.03,0),.080,.045,.01),411.);
  }else if(uFace==7){
    float sk=faceSkull(h);if(sk<.3&&h.z>0.){vec2 u;
      float e=faceBar(h,.045,.475,.70,vec2(.275,.092),u);float pd=faceRB(u,vec2(.088,.076),.02);
      float t1=.030+.012*smoothstep(.02,-.02,pd);
      put(d,smax(abs(sk-t1)-.018,e,.016)*.8,412.);
      e=faceBar(h,.045,.475,-.80,vec2(.275,.092),u);pd=faceRB(u,vec2(.088,.076),.02);
      put(d,smax(abs(sk-.058-.014*smoothstep(.02,-.02,pd)*1.-.0*u.x)-.018,e,.016)*.8,413.);
      e=faceBar(h,.660,-.330,.45,vec2(.225,.080),u);pd=faceRB(u,vec2(.074,.066),.02);
      put(d,smax(abs(sk-.030-.014*smoothstep(.02,-.02,pd))-.018,e,.016)*.75,414.);}
  }else if(uFace==8){
    vec3 q=faceL(h,-1.,vec3(.415,.03,.70),.22,-.04);float l=length(q.xy);
    float R=mix(.395,.295,smoothstep(-.05,.30,q.z));R-=.018*smoothstep(.35,.65,sin(q.z*52.))*step(.10,q.z)*step(q.z,.44);
    float o=smax(l-R,abs(q.z-.22)-.32,.03)*.8;o=smax(o,-max(l-.232,.42-q.z),.012);put(d,o,415.);
    put(d,tor(q.xzy-vec3(0,.535,0),.262,.032),416.);
    put(d,max(length(q-vec3(0,0,.10))-.40,max(l-.242,.3-q.z)),417.);
    float sk=faceSkull(h);vec2 g=h.xy-vec2(-.42,.18);
    float st=dot(g,normalize(vec2(-.42,1.)));
    put(d,smax(abs(sk-.035-.10*smoothstep(.6,.3,length(g))*step(0.,h.z))-.013,abs(abs(st)-.030)-.013,.01)*.85,400.);
  }else if(uFace==9){
    float sk=faceSkull(h);
    if(sk<.35&&h.z>-.2){vec3 q=a-vec3(.405,.03,.565);sk=smin(sk,length(q)-.318,.05);
      float f=faceTear(vec2(a.x-.440,h.y),sk,.235,.625+.045*s,.088,s*1.3);f=min(f,faceTear(vec2(a.x-.275,h.y),sk,.200,.400-.06*s,.038,2.+s));
      float l=length(q.xy);float pd=length(vec2(l-.290,(q.z-.150)*.8))-.052*smoothstep(-.10,-.24,q.y);             // pooled along the lower lid
      f=smin(f,max(pd,q.y+.08),.040);put(d,f*.8,420.);}
    for(int i=0;i<3;i++){float g=float(i);float sd=i==1?-1.:1.;
      float fall=mod(uTime*.55+.33*g,1.)*step(.001,uTime);
      vec3 c=vec3(sd*.455,-.83-.05*g-fall*.5,.62);if(i==2)c=vec3(.465,-1.09-fall*.5,.62);
      vec3 q=h-c;float r=.072-.012*g;put(d,cap(q,vec3(0,-.02,0),vec3(0,.110-.02*g,0),r,.010),420.);}
  }else if(uFace==10){
    vec3 q=faceL(h,s,FR,.24,.06);
    float o=smax(length(q.xy*vec2(1.,1.04)-vec2(0,.035))-.262,q.y-.030,.035);
    put(d,length(vec2(o,q.z))-.026,425.);
    put(d,cap(a,vec3(.050,-.100,1.060),vec3(0,-.060,1.060),.022,.022),425.);
    put(d,faceArm(h,vec3(.535,-.090,.95),.020),425.);
    put(d,length(q-vec3(.262,.015,.0))-.036,400.);
    if(!SH){put(d,max(max(faceGl(vec2(q.x*s,q.y+.10),.105),o+.040),abs(q.z-.012)-.003),401.);}
    vec3 A=vec3(.905,.03,.36);if(a.x>.5&&h.y<.3)put(d,faceBeads(a,A,vec3(1.26,-.82,.50),vec3(.66,-.86,.02),.088,.033,.008),426.);
  }else if(uFace==11){
    vec3 q=faceL(h,s,FH,.20,-.05);float e=faceHeart(q.xy/.735+vec2(0,.560))*.735;
    float fr=faceEx(abs(e+.035)-.048,q.z,.050,.034);
    put(d,fr*.9,430.);put(d,max(e+.03,length(q-vec3(0,.02,-.95))-.965),431.);
    put(d,cap(a,vec3(0,.10,.965),vec3(.11,.12,.95),.045,.045),430.);
    vec2 g=vec2(a.x,h.z)-vec2(.82,.80),bb=vec2(.985,.02)-vec2(.82,.80);float k=clamp(dot(g,bb)/dot(bb,bb),0.,1.);
    put(d,faceEx(length(g-bb*k)-.024,h.y-.13,.055,.020),430.);
  }
}

// polished metal: a soft studio reflected in the normal
void faceMetal(vec3 c,vec3 n,float w,inout vec3 al,inout vec3 em,inout float sp,inout float sh){
  float r=n.y*.5+.5+w;float b=smoothstep(.52,.66,r)*(1.-.45*smoothstep(.80,.95,r))+.45*smoothstep(.36,.22,r);
  al=c*mix(.28,1.25,b);em=c*(.05+.20*b);sp=2.0;sh=34.;}
// colour of whatever the ray meets behind a tinted lens: iris, lid or the dark of the socket
vec3 faceThru(vec3 p,vec3 h,float mag){
  float s=h.x<0.?-1.:1.;vec3 rd=faceRot(normalize(p-vec3(0,.02,8.2)));vec3 fur=mix(uFurA,uFurB,.5)*.30;
  vec3 o=h-vec3(s*EY.x,EY.y,EY.z);o.xy*=mag;float b=dot(o,rd),k=b*b-dot(o,o)+.1037;if(k<0.)return fur;
  vec3 q=eyeQ(o-rd*(b+sqrt(k))+vec3(s*EY.x,EY.y,EY.z),s);
  float L=s<0.?uLid.x:uLid.y,up=mix(-.08,.25,L),lo=-.25+uLid.w*.2;if(L<.08){up=-.075+q.x*q.x*1.1;lo=up;}
  float v=q.y-uLid.z*q.x;if(v>up||v<lo)return fur*(1.2+.9*smoothstep(.05,.30,q.y));
  q/=.31;vec2 u=q.xy-uGaze*vec2(s,1.)*.30;u.x*=s;vec3 ir=s<0.?uIrisL:uIrisR;float r=length(u);
  vec3 c=ir*mix(1.25,.42,smoothstep(.15,.95,r))*(.78+.45*ns(vec2(atan(u.x,u.y)*7.,r*3.)));c=mix(c,ir*1.9+.05,smoothstep(.2,-.75,u.y)*.40);
  c=mix(c,vec3(.004,.003,.008),smoothstep(.80,.93,r));return mix(c,vec3(.003,.002,.006),smoothstep(.03,-.03,pupil(u,uPupil)));}
float faceGlint(vec2 g,float o){return smoothstep(.012,-.004,faceGl(g,o));}

void faceMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  float s=h.x<0.?-1.:1.;vec3 a=vec3(abs(h.x),h.yz);
  if(m<400.5)faceMetal(vec3(.92,.56,.13),n,0.,al,em,sp,sh);
  else if(m<401.5){al=vec3(0);em=vec3(.95,.97,1.);}
  else if(m<402.5){float w=fb3(h*9.);faceMetal(mix(vec3(.80,.43,.09),vec3(.42,.20,.05),smoothstep(.55,.75,w)),n,(w-.5)*.10,al,em,sp,sh);}
  else if(m<403.5){ // leather
    float w=fb3(h*vec3(13.,17.,13.)),c=ns3(h*34.);al=mix(hx(0x2a1410),hx(0x5c3320),w*.9)*(.75+.4*c);n=normalize(n+.22*(vec3(w,c,ns3(h*30.+5.))-.5));sp=.75;sh=16.;fz=.15;
    if(uFace==3){al=mix(hx(0x24120f),hx(0x6a3520),w*.8)*(.8+.4*c);em=al*.06;al*=.8;sp=.7;sh=22.;}
    if(uFace==1){al=vec3(.65,.60,.50);sp=1.5;sh=40.;}
  }
  else if(m<404.5){al=hx(0xe9d3a2)*.8;em=al*.30;sp=.1;}
  else if(m<405.5){float w=fb3(h*15.);al=mix(hx(0x3a1c10),hx(0x7a4526),w);if(uFace==3)al=mix(hx(0x4f2a14),hx(0x925530),w);n=normalize(n+.15*(vec3(w,ns3(h*30.),.5)-.5));sp=.6;sh=18.;fz=.15;}
  else if(m<406.5){ // goggle glass: a horizon caught in the lens
    vec3 q=faceL(h,s,FO,.34,.50);vec2 g=vec2(q.x*s,q.y);float y=q.y+.10*q.x*s+.02*sin(g.x*14.);
    vec3 sky=mix(uTintB*1.0+.04,uTintB*.25+vec3(.02,.01,.05),smoothstep(-.02,.20,y));vec3 gd=mix(uTintB*.02+vec3(.012,.008,.02),uTintB*.30,smoothstep(-.03,-.20,y));
    em=mix(gd,sky,smoothstep(-.035,-.02,y))*.85;em+=vec3(.95)*faceGlint(g,.115);em*=mix(.35,1.,smoothstep(.240,.205,length(q.xy)));al=uTintB*.08;sp=2.2;sh=80.;}
  else if(m<408.5){ // printed board
    vec2 u=vec2(h.x,h.y-.025);al=hx(0xf1ead8)*(.20+.08*ns(u*60.));em=al*.95;float o=faceRB(u,vec2(.835,.275),.07);
    if(m<407.5){float st=smoothstep(.004,-.004,abs(o+.034)-.011);al=mix(al,u.x<0.?hx(0xc9352c):hx(0x2f918a),st);}
    else al=mix(al,h.x<0.?hx(0xc9352c):hx(0x2f918a),step(.80,fract(h.z*3.2)));em=al*.42;sp=.15;sh=12.;fz=.1;}
  else if(m<409.5){ // gels
    vec3 t=faceThru(p,h,1.);float l=dot(t,vec3(.35,.60,.05));bool R=h.x<0.;vec2 u=vec2(a.x-.425,h.y-.02);
    vec3 c=R?vec3(1.,.045,.035):vec3(.02,.62,.80);em=c*(l*(R?.70:1.15)+(R?.040:.07)+.05*smoothstep(-.2,.2,u.y));em+=vec3(.9)*faceGlint(vec2(u.x*s+.165,u.y-.045)*1.25,.105);
    em*=mix(.45,1.,smoothstep(.0,-.03,faceRB(u,vec2(.30,.178),.055)));al=c*.10;sp=1.4;sh=60.;}
  else if(m<410.5){ // gunmetal
    float w=ns(vec2(h.y*90.,h.x*3.));faceMetal(vec3(.050,.053,.080),n,(w-.5)*.10-.06,al,em,sp,sh);sp=.95;sh=40.;
    vec3 q=h;q.y-=.035;float ch=smoothstep(.006,-.006,faceRB(q.xy,vec2(.80,.084),.05))*step(.5,h.z);al*=1.-.95*ch;sp*=1.-.9*ch;em=mix(em,uTintB*.05,ch);em+=uTintB*.12*exp(-max(abs(q.y)-.084,0.)*30.)*step(a.x,.82)*step(.5,h.z)*(1.-ch);
    float tr=smoothstep(.010,.004,abs(abs(q.y)-.262+.10*smoothstep(.35,.95,a.x))-.006)*step(.24,a.x)*step(.5,h.z);al=mix(al,uTintA,tr);em=mix(em,uTintA*.35,tr);}
  else if(m<411.5){
    vec3 q=h;q.y-=.035;float x=q.x-.50*sin(uTime*1.9-.75);float core=smoothstep(.045,.0,abs(q.y));
    if(h.z<.45){em=uTintB*.95+.05;}
    else{vec3 c=uTintB*uTintB/(max(uTintB.r,max(uTintB.g,uTintB.b))+.02);c=mix(c,uTintB,.35);em=c*(.42+.70*core)*(.62+.38*step(.25,fract(q.x*11.)));em+=(c*1.6+.70)*exp(-x*x*90.)*(.20+core);em+=c*.9*exp(-abs(x)*4.5);}
    al=vec3(.02);sp=1.;sh=60.;}
  else if(m<414.5){ // sticking plaster
    vec2 u;if(m<412.5)faceBar(h,.045,.475,.70,vec2(1),u);else if(m<413.5)faceBar(h,.045,.475,-.80,vec2(1),u);else faceBar(h,.660,-.330,.45,vec2(1),u);
    float pd=faceRB(u,m>413.5?vec2(.074,.066):vec2(.088,.076),.02);
    vec2 g=fract(u*vec2(17.,19.))-.5;float ho=smoothstep(.30,.20,length(g))*smoothstep(.0,.02,pd);
    al=hx(0xd08a5c)*(.92+.14*ns(u*70.));em=hx(0xd08a5c)*.07;al=mix(al,hx(0xf0bf94),smoothstep(.012,-.012,pd));al*=mix(1.,.62,smoothstep(.014,.0,abs(pd)));al*=1.-.55*ho;sp=.25;sh=14.;fz=.2;}
  else if(m<415.5){vec3 q=faceL(h,-1.,vec3(.415,.03,.70),.22,-.04);al=vec3(.012,.011,.016);sp=1.7;sh=26.;float l=length(q.xy);
    if(q.z>.40){em=vec3(1.,.42,.05)*.55*exp(-abs(l-.238)*30.);}}
  else if(m<416.5){vec3 q=faceL(h,-1.,vec3(.415,.03,.70),.22,-.04);float an=atan(q.y,q.x);em=vec3(1.10,.33,.008)*(.75+.40*sin(an*2.+.8));al=vec3(.02);sp=.4;}
  else if(m<417.5){ // the eye, magnified
    vec3 q=faceL(h,-1.,vec3(.415,.03,.70),.22,-.04);vec2 u=vec2(-q.x,q.y)/.240;float r=length(u);vec2 w=u*(.62+.25*r*r)-uGaze*.2;
    vec3 c=uIrisL*mix(1.2,.45,smoothstep(.2,1.,r))*(.75+.5*ns(vec2(atan(w.x,w.y)*7.,r*3.)));c=mix(c,vec3(.003,.002,.006),smoothstep(.03,-.03,pupil(w*1.0,uPupil)));
    em=c*.85*mix(1.,.06,smoothstep(.70,.93,r));em+=vec3(.9)*faceGlint(u*.240,.135)*.9;al=vec3(0);sp=1.5;sh=80.;}
  else if(m<420.5){ // ink
    al=uTintA*.45+.003;em=uTintA*.36;sp=2.0;sh=60.;float r=dot(n,normalize(vec3(-.68,.30,.66)));em+=(uTintA*.4+.50)*smoothstep(.950,.985,r);em+=(uTintA*.45+.015)*smoothstep(.45,.10,n.z);
    if(h.y>-.70){float y=clamp(-h.y,.235,.625+.045*s);vec2 g=faceRun(y,.235,.625+.045*s,.088,s*1.3);float k=((a.x-.440-g.x)*s)/g.y;em+=(uTintA*.5+.42)*smoothstep(.17,.08,abs(k+.42))*smoothstep(.25,.40,ns(vec2(y*13.,s*3.)))*step(-.67,h.y)*step(h.y,-.27);}}
  else if(m<425.5){float w=fb3(h*8.);al=mix(uTintA,uTintA*.25,smoothstep(.45,.62,w));em=al*.05;sp=2.;sh=50.;}
  else if(m<426.5){al=uTintB;em=uTintB*.10;sp=2.2;sh=50.;}
  else if(m<430.5){al=uTintA;em=uTintA*.06+uTintA*.12*smoothstep(.3,.9,n.y);sp=2.3;sh=46.;}
  else{ // dark gradient lens
    vec3 q=faceL(h,s,FH,.20,-.05);vec2 g=vec2(q.x*s,q.y);vec3 t=faceThru(p,h,1.);
    float y=smoothstep(.28,-.34,q.y);em=mix(vec3(.006,.004,.012),uTintA*.42+.02,y*y);em+=t*mix(.035,.24,y);
    em+=vec3(.92)*faceGlint(g-vec2(-.03,.06),.150);
    float e=faceHeart(q.xy/.735+vec2(0,.560))*.735;em*=mix(.30,1.,smoothstep(-.070,-.110,e));al=vec3(.01);sp=2.;sh=80.;}
}
