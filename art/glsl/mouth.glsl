// Things held in the mouth. The lips meet around (0,-.46,.97) in head space.
vec3 mouthAx(vec3 h,vec3 a,vec3 b){vec3 d=normalize(b-a),w=normalize(cross(d,vec3(0,1,0))),v=cross(w,d);vec3 q=h-a;return vec3(dot(q,d),dot(q,v),dot(q,w));} // along, up, to the camera (when d points left: away)
float mouthEx(float d2,float z,float t,float r){vec2 w=vec2(d2,abs(z)-t)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float mouthBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float mouthSeg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
// a feather: q.x runs from quill tip to feather tip (0..L), q.y across, q.z thickness
float mouthVane(vec3 q,float L,float x0,float W,float nt,float pk){
  float t=clamp((q.x-x0)/(L-x0),0.,1.),v=q.y;
  float w=W*(v>0.?1.:.72)*pow(max(sin(PI*pow(t,pk)),0.),.55)*(1.-.30*t);
  float b=(q.x-abs(v)*.90)*nt+(v>0.?3.3:9.55),k=floor(b),s=b-k;                                         // barbs lock into tufts
  w*=1.-(.16+.40*step(.55,hs(vec2(k,v>0.?2.:5.))))*(1.-smoothstep(.0,.75,s)*(1.-smoothstep(.86,1.,s)));
  float e=max(abs(v)-w,max(x0-q.x,q.x-L));
  float z=q.z-.9*v*v+.02*sin(t*5.)-.012*(s-.5)*smoothstep(.02,.08,abs(v));return mouthEx(e*.62,z,.013,.008)*.74;}
const vec3 MA=vec3(-.13,-.468,.965),MB=vec3(-.88,-.590,1.06);  // match
const vec3 QA=vec3(-.66,-.60,1.00),QB=vec3(1.16,-.20,.93);     // quill
const vec3 CA=vec3(-.15,-.455,.960),CB=vec3(-.92,-.64,1.09);   // canary
const vec3 RC=vec3(-.62,-.485,1.08);                            // rose head
const vec3 KA=vec3(-.70,-.505,1.075),KB=vec3(.62,-.475,1.055); // key
const vec3 LC=vec3(-.62,-.57,1.20);                            // lollipop
const vec3 PB=vec3(-.74,-.60,1.13);                            // pipe bowl
const vec3 GC=vec3(.02,-.54,1.24);                             // gum
vec3 mouthQuill(vec3 h){vec3 q=mouthAx(h,QA,QB);float t=q.x/1.865;q.y-=.62*(t*t-t);return q;}
vec3 mouthCan(vec3 h){vec3 q=mouthAx(h,CA,CB);float t=q.x/.757;q.y+=-.62*(t*t-t)*1.;return q;}
vec3 mouthFish(vec3 h){vec3 q=h-vec3(.0,-.530,1.070);q.xy*=rt(.10);q.y+=.12*q.x*q.x;return q;}
vec3 mouthPipe(vec3 h){vec3 q=h-PB;q.xy*=rt(-.10);q.yz*=rt(-.16);return q;}
vec3 mouthTon(vec3 h){vec3 q=h-vec3(.015,-.468,.975);q.xy*=rt(-.10);q.yz*=rt(-.20);return q;}
vec3 mouthLet(vec3 h){vec3 q=h-vec3(-.02,-.715,1.045);q.xy*=rt(.10);q.yz*=rt(.24);return q;}
vec3 mouthRoseQ(vec3 h){vec3 q=(h-RC)/1.32;q.xz*=rt(-.35);q.yz*=rt(.42);return q;}
float mouthRose(vec3 h,out float cr){
  vec3 q=mouthRoseQ(h);float l=length(q.xy),an=atan(q.y,q.x);cr=1.;
  float d=ell(q-vec3(0,0,-.03),vec3(.120,.120,.130));
  float sp=fract(an/(2.*PI)+l*13.);d+=.022*smoothstep(.0,.35,sp)*smoothstep(1.,.6,sp)*smoothstep(.0,.02,q.z)-.010;cr=sp;   // rolled heart
  for(int i=0;i<2;i++){float f=float(i),N=f<.5?4.:5.;float k=2.*PI/N,b=an+f*.6;float id=floor(b/k);b=(fract(b/k)-.5)*k;
    vec3 e=vec3(cos(b)*l,sin(b)*l,q.z);float R=.095+.070*f;e.x-=R;e.z-=-.005-.055*f;e.xz*=rt(.62-.52*f);e.z-=.05*sin(id*2.4)*e.y+1.6*e.y*e.y*(.4+f*.4)-.35*max(e.x,0.);
    float pe=max(ell(e,vec3(.090+.020*f,.105+.025*f,.030)),-1.);d=min(d,pe*.75);}
  return d;}
vec2 mouthGrin(vec2 u){float x=u.x-.02;return vec2(-.375+.40*x*x-.13*x,-.625+1.16*x*x-.13*x);} // upper, lower lip
float mouthRing(vec3 p,vec3 c,float R,float r,out float an){vec3 q=p-c;q.xz*=rt(-c.x*.12);an=atan(q.y,q.x);float th=r*(.55+.65*smoothstep(-.4,1.,cos(an-2.3)));return length(vec2(length(q.xy)-R,q.z))-th;}
vec4 mouthBub(int i){float f=float(i);vec3 c=i==0?vec3(-.78,-.12,1.12):i==1?vec3(-.97,.14,1.05):i==2?vec3(-.80,.44,1.00):i==3?vec3(-1.03,.72,.90):vec3(-.66,-.30,1.16);
  float r=i==0?.075:i==1?.110:i==2?.060:i==3?.140:.045;float t=uTime*.13;float y=mod(c.y+.45+t,1.75)-.45;
  c.y=uTime>0.?y:c.y;c.x+=.04*sin(uTime*1.1+f*2.);return vec4(c,r);}

void mouthMap(vec3 p,vec3 h,inout float d){
  if(uMouth!=2&&uMouth!=8&&h.y>.30)return;
  if(uMouth==1){
    vec3 q=mouthAx(h,MA,MB);float L=length(MB-MA);
    put(d,box(q-vec3(L*.5,0,0),vec3(L*.5,.034,.034),.007),500.);
    put(d,ell(q-vec3(L,0,0),vec3(.078,.064,.064)),501.);
    if(!SH){vec3 f=h-MB-vec3(-.005,.105,0);float y=clamp(f.y/.44,0.,1.);f.x+=.042*sin(y*5.2+uTime*7.)*y-.05*y*y;f.z+=.02*sin(uTime*5.+y*3.)*y;
      float R=.104*pow(max(1.-y,0.),.95)*(1.+.30*sin(y*3.14))+.003;put(d,(length(vec3(f.x,f.y-clamp(f.y,0.,.43),f.z))-R)*.65,502.);}
  }else if(uMouth==2){
    vec3 q=mouthQuill(h);if(abs(q.y)<.45){
      put(d,mouthVane(q,1.865,.74,.235,7.5,.58),505.);
      put(d,cap(q,vec3(.20,0,.0),vec3(1.80,0,.016),.026,.010),506.);
      put(d,cap(q,vec3(-.02,0,0),vec3(.22,0,0),.006,.026),507.);}
    put(d,cap(h,QA+vec3(-.012,-.105,.0),QA+vec3(-.01,-.05,0),.034,.006),508.);
  }else if(uMouth==3){
    vec3 q=mouthFish(h);
    float b=cap(q,vec3(-.50,0,0),vec3(.52,0,0),.032,.024);
    float i=clamp(floor(q.x/.128+.5),-3.,3.);float x=q.x-i*.128;float l=.205-.024*(i+3.);float y=abs(q.y);
    x-=.42*y;b=smin(b,(length(vec3(x,y-clamp(y,0.,l),q.z+.35*y*y))-.0225)*.88,.018);
    vec3 k=q-vec3(-.63,0,0);float w=.215*sqrt(clamp((k.x+.27)/.33,0.,1.))-.25*max(k.x-.06,0.);
    float hd=mouthEx(max(smax(abs(k.y)-w,k.x-.15+1.6*k.y*k.y,.03),-k.x-.262)*.75,k.z,.055,.035);
    hd=smax(hd,-max(abs(k.y+.050+.25*(k.x+.27))-.024-.10*max(-.12-k.x,0.),k.x+.10),.008);b=min(b,hd);
    vec2 t=vec2(q.x-.50,abs(q.y));float tl=mouthSeg(t,vec2(0,0),vec2(.20,.165))-.030-.10*max(t.x,0.)*.4;tl=min(tl,mouthSeg(t,vec2(0),vec2(.15,.055))-.026);b=min(b,mouthEx(tl,q.z,.026,.018)*.9);
    put(d,b,510.);if(!SH)put(d,max(length(k.xy-vec2(-.035,.050))-.056,abs(k.z)-.062),511.);
  }else if(uMouth==4){
    vec3 q=mouthCan(h);put(d,mouthVane(q,.94,.30,.180,7.,.80),515.);
    put(d,cap(q,vec3(-.03,0,.0),vec3(.88,0,.024),.026,.010),516.);
    for(int i=0;i<3;i++){float f=float(i)-1.;put(d,cap(q,vec3(.25,0,0),vec3(.32-.03*abs(f),.090*f,.035),.012,.013),515.);}
  }else if(uMouth==5){
    vec3 a=RC+vec3(.06,-.03,-.02),b=vec3(.66,-.56,.99);vec3 q=h;q.y+=.05*sin((h.x+.5)*3.2);
    put(d,cap(q,a,b,.027,.024)*.9,520.);
    for(int i=0;i<4;i++){float f=float(i);float x=-.33+f*.25+(i>1?.10:0.);vec3 c=mix(a,b,(x-a.x)/(b.x-a.x));float sg=mod(f,2.)<.5?1.:-1.;put(d,cap(q,c,c+vec3(.035,.066*sg,.01),.018,.003),520.);}
    for(int i=0;i<2;i++){float sg=i==0?1.:-1.;vec3 e=q-vec3(.44+.10*float(i),-.535,1.01);e.xy*=rt(-.65*sg-.15);e.z-=.8*abs(e.y)-.2*e.x*e.x;
      float t=clamp(e.x/.30,0.,1.);float w=.085*sin(PI*pow(t,.75))+.006*sin(e.x*110.);put(d,mouthEx(max(abs(e.y)-w,max(-e.x,e.x-.30))*.8,e.z,.012,.006)*.75,521.);}
    if(length(h-RC)<.5){float c;put(d,mouthRose(h,c)*1.3,522.);}else put(d,length(h-RC)-.3,522.);
  }else if(uMouth==6){
    float w=uTime>0.?.012*sin(uTime*2.):0.;
    float b=length((h-GC)*vec3(1.,1.02,1.))-.315-w;b=smin(b,cap(h,vec3(0,-.455,.94),vec3(.0,-.50,1.02),.085,.07),.05);put(d,b,525.);
  }else if(uMouth==7){
    vec2 g=mouthGrin(h.xy);float e=ell(h-vec3(0,-.42,.60),vec3(.62,.27,.425));
    float m=smax(h.y-g.x,g.y-h.y,.02)*.75;
    put(d,smax(e,m,.02),530.);
    put(d,length(vec2(m*1.25,e+.006))-.018,531.);                                                       // lips
    float x=h.x-.02,sp=.112,i=floor(x/sp+.5),f=x-i*sp,H=g.x-g.y;float ai=abs(i);
    float fang=step(1.5,ai)*step(ai,2.5);float L=mix(H*.38,H*.60+.115,fang);
    float y=(g.x+.01-h.y)/max(L,.01);float hw=mix(.0395*(1.-.25*y*y*y),.062*(1.-smoothstep(.05,1.05,y))+.002,fang);
    float t=max(abs(f)-hw,max(y-1.,-y)*L);t=max(t,abs(x)-.40);
    put(d,smax(e-.030-.030*fang,t*.8,.016),532.);
    float j=floor(x/.088),fl=x-(j+.5)*.088;float y2=(h.y-g.y+.01)/max(H*.27,.01);
    t=max(abs(fl)-.032*(1.-.4*y2*y2),max(y2-1.,-y2)*H*.27);t=max(t,abs(x)-.27);put(d,smax(e-.016,t*.8,.012),533.);
  }else if(uMouth==8){
    float st=smin(cap(h,vec3(-.12,-.462,.95),vec3(-.36,-.52,1.05),.028,.032),cap(h,vec3(-.36,-.52,1.05),vec3(-.53,-.665,1.10),.032,.040),.04);put(d,st,535.);
    vec3 q=mouthPipe(h);
    float R=.150+.020*smoothstep(-.16,.02,q.y)-.020*smoothstep(.02,.18,q.y);
    float b=smax(length(vec3(q.x,(q.y+.02)*.80,q.z))-.215,length(q.xz)-R,.03);b=smax(b,q.y-.180,.024);b=smax(b,-max(length(q.xz)-.112,-q.y-.02),.012);b=min(b,length(vec2(length(q.xz)-.138,q.y-.172))-.026);
    b=smin(b,cap(h,vec3(-.535,-.670,1.10),PB+vec3(.05,-.125,0),.052,.070),.04);put(d,b*.9,536.);
    vec3 r=mouthAx(h,vec3(-.46,-.605,1.08),vec3(-.53,-.665,1.10));put(d,max(length(r.yz)-.058,abs(r.x-.060)-.026),537.);
    for(int i=0;i<4;i++){float f=float(i);put(d,length(q-vec3(.058*cos(f*1.7),.175+.024*sin(f*2.6),.058*sin(f*1.7)))-.056,538.);}
    if(!SH)for(int i=0;i<5;i++){vec4 c=mouthBub(i);vec3 w=faceWorld(c.xyz);float an;put(d,mouthRing(p,w,c.w,.0125+.03*c.w,an),539.);
      if(c.w>.05){put(d,ell(p-w-vec3(-.42,.42,.0)*c.w,vec3(.20,.13,.10)*c.w),540.);}}
  }else if(uMouth==9){
    vec3 q=mouthLet(h);q.z-=.10*q.x*q.x-.02*q.y;float o=mouthBox(q.xy,vec2(.395,.265),.018);
    float v=q.y-(-.02+.72*abs(q.x));                                                               // flap edge
    float t=.014+.016*smoothstep(-.004,.004,v)*step(-.3,q.y);
    put(d,mouthEx(o,q.z,t,.007)*.85,545.);
    vec3 e=q-vec3(.0,-.035,.036);float an=atan(e.y,e.x);float R=.112+.009*sin(an*3.+1.)+.006*sin(an*7.);
    float w=mouthEx(length(e.xy)-R,e.z,.022,.018);w=smin(w,length(vec2(length(e.xy)-R+.018,e.z-.018))-.015,.012);
    float mk=min(mouthBox(e.xy-vec2(0,.022),vec2(.020,.042),.008),length(e.xy-vec2(0,-.056))-.021);w=smin(w,mouthEx(mk,e.z-.024,.012,.006),.006);
    put(d,w*.85,546.);
  }else if(uMouth==10){
    vec3 q=mouthAx(h,KA,KB);float L=1.32;q.z=-q.z;
    float b=cap(q,vec3(.12,0,0),vec3(L-.02,0,0),.036,.034);
    b=min(b,length(vec2(q.x-.255,max(length(q.yz)-.042,0.)))-.026);b=min(b,length(vec2(q.x-.320,max(length(q.yz)-.036,0.)))-.018);b=min(b,length(vec2(q.x-L+.27,max(length(q.yz)-.036,0.)))-.018);
    for(int i=0;i<3;i++){float an=float(i)*2.0944+3.14159;vec2 c=vec2(.075,0)+vec2(cos(an),sin(an))*.112;b=smin(b,length(vec2(length(q.xy-c)-.082,q.z))-.032,.018);}
    b=smin(b,length(q-vec3(.075,0,0))-.052,.02);
    float bt=mouthBox(q.xy-vec2(L-.115,-.105),vec2(.095,.095),.01);bt=max(bt,-mouthBox(q.xy-vec2(L-.115,-.185),vec2(.020,.055),.004));bt=max(bt,-mouthBox(q.xy-vec2(L-.035,-.110),vec2(.030,.018),.004));
    b=min(b,mouthEx(bt,q.z,.024,.010));put(d,b,550.);
    put(d,ell(h-vec3(0,-.475,.945),vec3(.215,.045,.075)),530.);
    vec3 a=vec3(abs(h.x)-.115,h.yz);put(d,cap(a,vec3(0,-.415,1.025),vec3(-.008,-.560,1.115),.042,.008),532.);
  }else if(uMouth==11){
    put(d,ell(h-vec3(.01,-.468,.945),vec3(.165,.045,.085)),530.);
    vec3 q=mouthTon(h);float y=clamp(-q.y/.27,0.,1.);
    float o=mouthBox(q.xy+vec2(0,.090),vec2(.100+.018*y,.180),.100);
    float b=mouthEx(o,q.z-.020+.13*y*y,.046,.040);
    b=smax(b,-(length(vec2(q.x*1.1,q.z-.085+.13*y*y))-.034+.30*max(-q.y-.12,0.)),.020);put(d,b*.85,555.);
  }else if(uMouth==12){
    put(d,cap(h,vec3(-.08,-.465,.95),LC+vec3(.10,.02,-.02),.023,.023),560.);
    vec3 q=h-LC;q.xz*=rt(-.12);q.yz*=rt(.06);float l=length(q.xy);
    float an=atan(q.y,q.x);float gr=.5+.5*cos(an*3.-l*30.);
    put(d,(ell(q,vec3(.300,.300,.115))-.008*gr*smoothstep(.03,.10,l))*.9,561.);
  }
}
void mouthMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  if(m<500.5){vec3 q=mouthAx(h,MA,MB);float g=ns(vec2(q.x*9.,q.y*90.+q.z*70.));float c=smoothstep(.60,.76,q.x+.05*g);al=mix(hx(0xe6bd80)*(.70+.5*g),vec3(.02,.014,.012),c);em=al*.14+vec3(1.,.28,.03)*.22*c*smoothstep(.76,.70,q.x);sp=.2;sh=14.;}
  else if(m<501.5){float w=ns3(h*40.);al=vec3(.02,.012,.012);em=vec3(1.1,.22,.03)*smoothstep(.45,.75,w)*.9;sp=.3;}
  else if(m<502.5){vec3 f=h-MB-vec3(-.005,.105,0);float y=clamp((f.y+.10)/.53,0.,1.);float r=clamp(n.z,0.,1.);
    vec3 c=mix(vec3(.78,.15,.012),vec3(1.05,.56,.02),smoothstep(.30,.72,r));c=mix(c,vec3(1.2,1.05,.42),smoothstep(.80,.96,r)*smoothstep(.70,.30,y));c=mix(c,vec3(.80,.13,.01),smoothstep(.55,1.,y)*.8);c=mix(c,vec3(.10,.16,.62),smoothstep(.13,.02,y)*.8);em=c;al=vec3(0);}
  else if(m<505.5||(m>514.5&&m<515.5)){ // barbs
    bool Q=m<510.;vec3 q=Q?mouthQuill(h):mouthCan(h);float L=Q?1.865:.94,x0=Q?.74:.30;float t=clamp((q.x-x0)/(L-x0),0.,1.);float b=(q.x-abs(q.y)*.95)*(Q?7.5:7.)+(q.y>0.?3.3:9.55);
    float f=(.55+.45*ns(vec2(b*4.,abs(q.y)*3.)))*mix(.25,1.,smoothstep(.0,.35,fract(b)));vec3 c=Q?mix(vec3(.84,.83,.80),uTintB,.42):hx(0xffd21f);
    al=c*(.24+.62*f);
    if(Q){al=mix(al,uTintB*(.25+.5*f),smoothstep(.40,.95,t));al=mix(al,uTintA*(.4+.6*f),smoothstep(.15,.08,abs(fract(t*3.6)-.5))*smoothstep(.42,.55,t)*.85);em=al*.34;al*=.88;}
    else{al=mix(al,hx(0xfff6c2)*(.5+.5*f),smoothstep(.22,.0,t)*.6);em=c*(.13+.52*f);al*=.45;}
    al*=mix(.35,1.,smoothstep(.0,.034,abs(q.y)));n=normalize(n+vec3(.35*(f-.5),0,0));sp=.25;sh=12.;fz=.4;}
  else if(m<506.5||(m>515.5&&m<516.5)){al=hx(0xf3e6c4);sp=.8;sh=30.;if(m>510.){float x=mouthCan(h).x;al=mix(al,hx(0xc06a08),smoothstep(.24,.38,x))*.6;em=al*.35;}}
  else if(m<507.5){vec3 q=mouthQuill(h);al=mix(vec3(.010,.009,.020),hx(0xd9b878),smoothstep(.15,.20,q.x));sp=1.8;sh=40.;}
  else if(m<508.5){al=vec3(.012,.010,.030);sp=2.3;sh=60.;em=vec3(.01,.01,.03);}
  else if(m<510.5){float w=fb3(h*14.);al=hx(0xf1e6c8)*(.55+.45*w);em=al*.17;sp=.7;sh=22.;}
  else if(m<511.5){al=vec3(.01);sp=.1;}
  else if(m<520.5){al=hx(0x4a8a2a)*(.6+.5*ns(h.xy*30.));em=al*.18;sp=.6;sh=20.;}
  else if(m<521.5){float w=ns(h.xy*28.);al=mix(hx(0x2a6a24),hx(0x7bb040),w)*.8;em=al*.18;sp=.35;sh=20.;}
  else if(m<522.5){float cr;mouthRose(h,cr);vec3 q=mouthRoseQ(h);float l=length(q.xy);
    al=mix(hx(0x8a0c18),hx(0xe0202c),smoothstep(-.10,.10,q.z)*.8+.2*ns(q.xy*30.));al*=mix(1.,.35,smoothstep(.16,.0,cr)*step(l,.125));em=al*.22;sp=.18;sh=12.;fz=.08;}
  else if(m<525.5){vec3 nh=n;float r=max(n.z,0.);al=hx(0xff6fa8);em=mix(hx(0xd53d86)*.36,hx(0xff7ab0)*.16,r);em+=hx(0xffc0d4)*.45*smoothstep(.35,.05,r);
    vec2 g=n.xy-vec2(-.42,.46);g*=rt(.7);float wn=max(abs(g.x)-.17,abs(g.y)-.12);em+=vec3(.95)*smoothstep(.02,-.02,wn)*smoothstep(.012,.022,abs(g.x-.02));em+=vec3(.7)*smoothstep(.09,.05,length(n.xy-vec2(.45,-.48)));sp=2.;sh=70.;}
  else if(m<530.5){al=vec3(.030,.004,.010);em=vec3(.012,.001,.004);sp=.4;sh=30.;}
  else if(m<531.5){al=mix(uFurA*.7,vec3(.04,.008,.015),.45);sp=.15;sh=16.;}
  else if(m<533.5){al=hx(0xf6efdc)*(.62+.2*ns(h.xy*12.));em=vec3(.17,.16,.125);if(m>532.5){al*=.6;em*=.5;}sp=1.5;sh=44.;}
  else if(m<535.5){al=hx(0xc07818)*.55;em=hx(0xd08a18)*.20*(.5+.7*clamp(-n.y+.4,0.,1.));sp=2.;sh=50.;}
  else if(m<536.5){vec3 q=mouthPipe(h);float w=fb3(vec3(q.x*6.,q.y*2.4,q.z*6.)+2.);float g=.5+.5*sin(w*19.);al=mix(hx(0x5e3a1c),hx(0xa8783c),g*.8+.2*w)*.55;al*=mix(.16,1.,smoothstep(.108,.122,length(q.xz)+.2*step(q.y,.10)));al*=1.+.7*smoothstep(.140,.160,q.y);em=al*.16;sp=1.6;sh=34.;}
  else if(m<537.5)faceMetal(vec3(.90,.58,.16),n,0.,al,em,sp,sh);
  else if(m<538.5){al=vec3(.55,.65,.75);em=vec3(.16,.20,.26);sp=2.2;sh=60.;}
  else if(m<539.5){float k=1e9;vec3 c=vec3(0);for(int i=0;i<5;i++){vec4 b=mouthBub(i);vec3 w=faceWorld(b.xyz);float l=abs(length(p.xy-w.xy)-b.w);if(l<k){k=l;c=p-w;}}
    float an=atan(c.y,c.x);em=.60*(vec3(.62,.70,.80)+.45*cos(an*2.+vec3(0.,2.1,4.2)+1.));al=vec3(0);}
  else if(m<540.5){em=vec3(1.);al=vec3(0);}
  else if(m<545.5){vec3 q=mouthLet(h);float w=ns(q.xy*50.),v=q.y-(-.02+.72*abs(q.x));al=hx(0xf0dfb8)*(.62+.18*w);al=mix(al,hx(0xe2c692),smoothstep(.10,.27,abs(q.y))*.35);
    al*=mix(.42,1.,smoothstep(.0,.030,-v+.0)*step(v,0.)+step(0.,v));al*=mix(.62,1.,smoothstep(.0,.014,abs(q.y+.27-.62*abs(abs(q.x)-.0)*.0-.62*abs(q.x)*0.-(.27-.60*abs(q.x)))+step(-.03,v)*9.));em=al*.32;sp=.15;sh=10.;fz=.1;}
  else if(m<546.5){al=uTintA*(.7+.2*ns(h.xy*30.))+.004;em=uTintA*.20;sp=1.9;sh=30.;}
  else if(m<550.5)faceMetal(vec3(1.,.60,.12),n,0.,al,em,sp,sh);
  else if(m<555.5){vec3 q=mouthTon(h);al=mix(hx(0xb8285e),hx(0xff78ae),smoothstep(-.03,-.17,q.y));al*=mix(.45,1.,smoothstep(.0,.022,abs(q.x)+max(-q.y-.15,0.)))*mix(.45,1.,smoothstep(0.,-.07,q.y));em=al*.62;al*=.30;sp=1.6;sh=36.;}
  else if(m<560.5){al=hx(0xf4f0e4)*.7;em=vec3(.13);sp=.5;sh=20.;}
  else{vec3 q=h-LC;q.xz*=rt(-.12);float l=length(q.xy),an=atan(q.y,q.x);float w=cos(an*3.-l*30.);al=mix(uTintA,mix(uTintB,vec3(.9),.15),smoothstep(-.12,.12,w));em=al*.10;
    vec2 g=(q.xy-vec2(-.13,.13))*rt(.78);em+=vec3(.9)*smoothstep(.015,-.01,max(abs(g.x)-.075,abs(g.y)-.016));sp=2.3;sh=60.;}
}
