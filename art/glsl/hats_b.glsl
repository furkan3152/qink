// Hats, second drawer: 10 halo, 11 fedora, 12 wizard, 13 sou'wester, 14 birdcage, 15 canary, 16 spilled ink, 17 headscarf.
// Every hat has its own space function so that map and material always agree on where a stitch or a feather is.
vec3 furCol(vec3 h,vec3 p,float m,vec3 n,out float ink); // defined in portrait.glsl

vec3 hbTo(vec3 v){v.xy*=rt(uHead.z);v.yz*=rt(uHead.y);v.xz*=rt(uHead.x);return v;}     // direction, world to head
vec3 hbFrom(vec3 v){v.xz*=rt(-uHead.x);v.yz*=rt(-uHead.y);v.xy*=rt(-uHead.z);return v;}
vec3 hbView(vec3 p){return normalize(vec3(0.,.02,8.2)-p);}
float hbEnv(vec3 r){ // a small studio for metal and glass: bright window left and above, dark floor, thin strip on the right
  float e=smoothstep(-.25,.75,r.y)*.55;e+=1.3*smoothstep(.72,.90,dot(r,normalize(vec3(-.55,.55,.62))));e+=.7*smoothstep(.80,.95,dot(r,normalize(vec3(.85,.10,.5))));
  return e+.10;}

// ---------- 10 halo
vec3 hbHalo(vec3 h){vec3 q=h-vec3(0.,1.20+.015*sin(uTime*1.7),.02);q.xz*=rt(-uHead.x*.9);q.xy*=rt(.10);q.yz*=rt(-.50);return q;}
// ---------- 11 fedora
vec3 hbFed(vec3 h){vec3 q=h-vec3(.02,.66,.0);q.xy*=rt(.10);q.yz*=rt(-.20);return q;}
float hbFedBrim(vec3 q){float r=length(q.xz*vec2(1.,1.04));float o=smoothstep(.50,1.15,r);return q.y-(.16*o*q.x*q.x-.20*o*max(q.z,0.)*max(q.z,0.)-.26*o*max(q.x,0.)*smoothstep(-.5,.5,q.z)+.05*o*max(-q.x,0.));}
// ---------- 12 wizard
vec3 hbWiz(vec3 h){vec3 q=h-vec3(0.,.10,-.05);q.xy*=rt(-.07);q.yz*=rt(-.20);q.y-=.53;return q;} // turns about the skull, so it never lets the crown through
float hbWizCone(vec3 q){q.x/=1.14;
  float d=cap(q,vec3(0,-.06,0),vec3(-.03,.27,-.02),.685,.375);
  d=smin(d,cap(q,vec3(-.03,.27,-.02),vec3(-.15,.45,-.03),.350,.240),.025);
  d=smin(d,cap(q,vec3(-.15,.45,-.03),vec3(-.05,.62,.02),.225,.150),.018);
  d=smin(d,cap(q,vec3(-.05,.62,.02),vec3(.19,.655,.08),.145,.095),.012);
  d=smin(d,cap(q,vec3(.19,.655,.08),vec3(.41,.52,.13),.090,.042),.012);
  return d;}
float hbStar(vec2 f,float R,float t){float an=atan(f.x,f.y)+t;an=abs(mod(an+PI/5.,2.*PI/5.)-PI/5.);return dot(vec2(cos(an),sin(an))*length(f),normalize(vec2(.50,.80)))-R;}
vec3 hbWizStar(vec3 q){vec3 s=q-vec3(.52,.40,.16);s.xy*=rt(.2+.12*sin(uTime*1.6));return s;}
vec2 hbPatch(vec3 q){vec2 u=vec2(atan(q.x+.05,q.z)*.42-.17,q.y-.315);return u*rt(.20);}
// ---------- 13 sou'wester
vec3 hbSou(vec3 h){vec3 q=h-vec3(0.,.80,.0);q.yz*=rt(-.43);q.xy*=rt(.03);return q;}
// ---------- 14 birdcage
vec3 hbCage(vec3 h){vec3 q=h-vec3(0.,.650,.17);q.xy*=rt(.06);q.yz*=rt(-.14);return q;}
// ---------- 15 canary, also the small one in the cage. It keeps looking at you, whatever the cat does.
const vec3 HBE=vec3(.140,.215,.318);
vec3 hbBirdQ(vec3 h){
  if(uHat==14){vec3 q=hbCage(h)-vec3(0.,.290,.04);q.xz*=rt(-uHead.x*.8);q.xy*=rt(-.10);return q/.60;}
  vec3 q=h-vec3(.0,.912,.29);q.xz*=rt(-uHead.x*.85);q.xy*=rt(.07+.03*sin(uTime*.9));return q/.90;}
void hbBird(vec3 h,float hd,inout float d){
  float s=uHat==14?.60:.90;vec3 q=hbBirdQ(h);float bd=length(q)-.75;if(bd>.2){if(!SH)d=min(d,bd*s);return;}
  vec3 a=vec3(abs(q.x),q.yz);
  float b=ell(q-vec3(0,-.05,0),vec3(.440,.350,.38));
  b=smin(b,length(q-vec3(0,.185,.08))-.265,.13);
  b=smin(b,length(a-vec3(.115,.09,.235))-.125,.07);                       // cheeks
  vec3 w=a-vec3(.415,-.06,.02);w.xy*=rt(-.26);w.yz*=rt(.30);
  float wi=ell(w,vec3(.080,.215,.29));
  vec3 t=q-vec3(.16,-.12,-.42);t.xz*=rt(.35);t.yz*=rt(-.45);
  float tl=box(t,vec3(.10,.035,.28),.03);
  float cr=min(cap(q,vec3(0,.42,.06),vec3(-.055,.525,.03),.036,.012),min(cap(q,vec3(.02,.42,.04),vec3(.06,.50,.0),.03,.010),cap(q,vec3(.0,.42,.08),vec3(.015,.485,.14),.03,.010)));
  b=smin(b,cr,.03);
  if(!SH&&b<.10){float u=atan(q.x,q.z+.02);b+=(ns(vec2(u*19.,q.y*10.+q.z*3.))-.5)*.030*smoothstep(.30,-.1,q.y);wi+=(fract(w.z*6.+w.y*4.)-.5)*.020;}
  put(d,b*s*.85,250.);put(d,min(wi,tl)*s*.8,254.);
  vec3 k=q-vec3(0,.135,.345);k.yz*=rt(.20);
  float bk=max(ell(k,vec3(.085,.070,.150)),-k.z-.02);bk=smax(bk,-(abs(k.y+.012+.10*k.x*k.x*9.)-.007),.004);
  put(d,bk*s*.8,251.);
  put(d,(length(a-HBE)-.060)*s,252.);
  if(uHat==14){float f=9.;for(int i=0;i<3;i++){float g=float(i-1);f=min(f,cap(a,vec3(.13,-.34,.13),vec3(.13+g*.05,-.38,.19),.030,.022));}put(d,f*s,253.);}
  else{ // toes lie on the fur, wherever the forehead happens to be
    vec2 u=vec2(abs(h.x-.02-.10*sin(uHead.x))-.135,h.y);float f=9.;for(int i=0;i<3;i++){float g=float(i-1);f=min(f,cap(vec3(u,0.),vec3(g*.030,.64,0),vec3(g*.078,.495+.024*abs(g),0),.020,.027));}
    if(h.z>0.&&h.y>.4)put(d,smax(hd-.050,f,.03)*.7,253.);}
}
// ---------- 16 spilled ink
const vec3 HBB=vec3(.16,1.055,.13);
vec3 hbBot(vec3 h){vec3 a=normalize(vec3(-.86,-.30,.40)),t=normalize(vec3(.05,1.,.30)-a*dot(vec3(.05,1.,.30),a)),s=cross(t,a);vec3 q=h-HBB;return vec3(dot(q,t),dot(q,a),dot(q,s));} // +y leaves through the neck
float hbInk(vec3 h){ // the run, drawn on the face like a map: negative inside
  float w=.020*sin(h.y*17.)+.010*sin(h.y*31.+1.);
  vec3 z=vec3(h.xy+vec2(w,0.),0.);
  float d=length((h-vec3(-.20,.80,.42))/vec3(1.15,.75,1.))-.20;
  d=smin(d,cap(z,vec3(-.14,.74,0),vec3(-.02,.42,0),.15,.080),.10);
  d=smin(d,cap(z,vec3(-.02,.42,0),vec3(.005,-.02,0),.070,.050),.05);
  d=smin(d,length(z.xy-vec2(.005,-.085))-.080,.05);
  d=smin(d,cap(z,vec3(-.30,.72,0),vec3(-.68,.50,0),.12,.080),.08);
  d=smin(d,cap(z,vec3(-.68,.50,0),vec3(-.80,.06,0),.070,.045),.06);
  d=smin(d,length(z.xy-vec2(-.80,-.03))-.075,.05);
  d=smin(d,cap(z,vec3(-.36,.66,0),vec3(-.40,.50,0),.065,.040),.05);
  d=smin(d,length(z.xy-vec2(-.40,.47))-.052,.03);
  d=smin(d,cap(z,vec3(.08,.72,0),vec3(.19,.50,0),.070,.040),.07);
  d=smin(d,length(z.xy-vec2(.19,.45))-.058,.03);
  return d;}
// ---------- 17 headscarf
float hbOpen(vec3 h){float x=abs(h.x),y=h.y+.10;float rx=.80-.34*smoothstep(-.05,-.62,y);float k=length(vec2(x/rx,y/.63));return (k-1.)*.60;}
vec2 hbSphUv(vec3 h){vec3 e=normalize(h-vec3(0,.05,-.10));float r=acos(clamp(e.z,-1.,1.));return e.xy/max(length(e.xy),1e-3)*r;}

void hatBMap(vec3 p,vec3 h,inout float d){
  float hd=9.;if(uHat>14&&d<1.4)hd=headShape(h);
  if(uHat==17){
    if(hd>.9)return;
    float o=hbOpen(h);float fr=smoothstep(-.35,.05,h.z);
    vec3 k=h-vec3(0.,-.735,.80);
    float an=atan(k.x,-k.y),rr=length(k.xy);
    float c=hd-mix(.055,.022,smoothstep(.9,1.3,h.y));
    if(!SH)c-=.030*sin(an*12.+2.*sin(rr*5.))*smoothstep(.12,.45,rr)*smoothstep(1.35,.6,rr)+.012*(ns(vec2(h.x*7.,h.y*4.+h.z*4.))-.5);
    float s=smax(c,-o-9.*(1.-fr),.03);s=max(s,-h.y-.92);
    put(d,s*.75,280.);
    float hem=max(length(vec2(c+.012,o-.03))-.048,-h.z-.1);put(d,hem*.7,281.);
    float kn=ell(k,vec3(.125,.10,.10));put(d,kn*.8,282.);
    for(int i=0;i<2;i++){float g=i==0?-1.:1.;vec3 t=k;t.x*=g;t.xy*=rt(i==0?.62:.42);t.z+=.10;float L=i==0?.42:.50;float v=clamp(-t.y/L,0.,1.);
      float wd=mix(.045,.17,v);t.z+=.03*sin(t.x*30.)*v;float tl=box(t+vec3(0,L*.5,-.02),vec3(wd,L*.5,.035),.03);put(d,tl*.6,283.+float(i));}
    return;
  }
  float bt=.2-h.y;if(uHat!=16&&uHat!=13&&bt>.25){d=min(d,bt+.1);return;} // nothing of these hats hangs lower
  if(uHat==14||uHat==15)hbBird(h,hd,d);
  if(uHat==10){
    if(M==1.&&d<.05&&h.y>.40+.35*ns(vec2(atan(h.x,h.y+.12)*26.,length(h.xy)*7.)))M=201.;
    vec3 q=hbHalo(h);put(d,tor(q,.50,.062),200.);
  }else if(uHat==11){
    vec3 q=hbFed(h);float r=length(q.xz*vec2(1.,1.04));float y=hbFedBrim(q);
    float br=(length(vec2(max(r-1.10,0.),max(abs(y)-.012,0.)))-.022);put(d,br*.65,210.);
    float ta=mix(1.04,.86,smoothstep(0.,.62,q.y));
    float c=(length(q.xz/vec2(.60,.68))-ta)*.60;
    float top=.66-.17*exp(-q.x*q.x*26.)*smoothstep(-.75,-.1,q.z)-.05*q.z;
    c=smax(c,q.y-top,.10);c=max(c,-q.y-.10);
    c=smax(c,-ell(vec3(abs(q.x),q.yz)-vec3(.42,.47,.52),vec3(.20,.24,.28)),.10);
    put(d,c*.75,211.);
    float bn=max((length(q.xz/vec2(.60,.68))-1.04)*.60-.022,abs(q.y-.095)-.085);put(d,bn*.8,212.);
    vec3 b=q-vec3(-.56,.10,.32);b.xz*=rt(-.95);put(d,box(b,vec3(.10,.075,.035),.025),212.);
    vec3 k=q-vec3(.25,.265,.715);k.xz*=rt(.42);k.xy*=rt(-.22);k.yz*=rt(-.12);put(d,box(k,vec3(.120,.165,.012),.008),214.);
  }else if(uHat==12){
    vec3 q=hbWiz(h);float r=length(q.xz),a=atan(q.x,q.z);
    float y=q.y-(.07*sin(a*2.+.7)+.04*sin(a*3.+2.))*smoothstep(.70,1.15,r)+.05*smoothstep(.7,1.2,r);
    float R=1.12+.03*sin(a*5.+1.);
    put(d,(length(vec2(max(r-R,0.),max(abs(y)-.012,0.)))-.026)*.65,220.);
    float c=hbWizCone(q);
    if(!SH&&c<.12)c+=.016*sin(q.y*26.+5.*sin(a*2.+q.y*3.))*smoothstep(.15,.35,q.y)*smoothstep(.75,.5,q.y);
    {vec2 u=hbPatch(q);c-=.012*smoothstep(.01,-.01,max(abs(u.x)-.100,abs(u.y)-.085));}
    put(d,c*.75,221.);
    put(d,max(abs(length(q.xz/vec2(1.14,1.))-.705+.86*q.y)-.030,abs(q.y-.075)-.070)*.8,222.);
    vec3 b=q-vec3(.02,.085,.665);b.yz*=rt(-.70);float bu=max(box(b,vec3(.12,.105,.03),.02),-box(b,vec3(.066,.055,.2),.01));put(d,bu,223.);
    vec3 s=hbWizStar(q);float an=atan(s.x,s.y);float sr=length(s.xy);an=abs(mod(an+PI/5.,2.*PI/5.)-PI/5.);float st=dot(vec2(cos(an),sin(an))*sr,normalize(vec2(.50,.80)))-.070;
    put(d,smax(st,abs(s.z)-.035,.03)*.8,224.);
  }else if(uHat==13){
    if(h.y<-.9)return;
    vec3 q=hbSou(h);float r=length(q.xz),a=atan(q.x,q.z);
    float f=smoothstep(-.2,.9,cos(a));                                       // 1 at the front
    float R=mix(1.50,1.06,f),r0=.70,x=max(r-r0,0.);
    float yb=mix(-.80*x-.60*x*x,.02*x+.30*x*x,f)-.02+.07*sin(a*4.+1.)*x;
    float y=q.y-yb;
    put(d,(length(vec2(max(r-R,0.),max(abs(y)-.010,0.)))-.026)*.58,230.);
    float sm=abs(cos(a*4.));
    float c=ell(q-vec3(0,-.06,0),vec3(.77,.64,.77));
    c=max(c,-q.y-.08);
    if(!SH&&c<.2)c-=.022*smoothstep(.14,.0,sm*r)+.075*(ns3(q*vec3(4.2,5.5,4.2)+2.)-.5);
    put(d,c*.85,231.);
    put(d,(length(vec2(r-.755,q.y-.03))-.035)*.8,232.);
    // drops hanging from the edge
    float n=17.,ca=(floor(a/(2.*PI)*n)+.5)/n*2.*PI,hh=hs(vec2(ca*7.,3.));
    if(hh>.30){float ff=smoothstep(-.2,.9,cos(ca)),R2=mix(1.50,1.06,ff),xx=R2-r0;float yy=mix(-.80*xx-.60*xx*xx,.02*xx+.30*xx*xx,ff)-.02+.07*sin(ca*4.+1.)*xx;
      vec3 c0=vec3(sin(ca)*R2,yy,cos(ca)*R2);vec3 e=q-c0;e.yz*=rt(.43);e.y+=.06+.06*hh;float dr=smin(length(e*vec3(1.,.85,1.))-.042-.014*hh,cap(e,vec3(0),vec3(0,.13,0),.034,.006),.05);put(d,dr*.8,234.);}
    // beads standing on the crown
    float na=15.,ia=floor(a/(2.*PI)*na),iy=floor(q.y/.17);float h1=hs(vec2(ia,iy*3.+1.)),h2=hs(vec2(ia+5.,iy+9.));
    if(h1>.68&&q.y>.0){float aa=(ia+.3+.4*h1)/na*2.*PI,ey=min((iy+.3+.4*h2)*.17+.06,.60)/.64;float rr=.76*sqrt(1.-ey*ey);vec3 e2=q-vec3(sin(aa)*rr,ey*.64-.06,cos(aa)*rr);put(d,length(e2)-.030-.014*h2,234.);}
  }else if(uHat==14){
    vec3 q=hbCage(h);float r=length(q.xz);float R=.52;
    float bnd=max(r-R-.1,abs(q.y-.35)-.50);if(bnd>.25){if(!SH)d=min(d,bnd);return;}
    put(d,cyl(q-vec3(0,-.03,0),R+.05,.055,.025),240.);
    put(d,tor(q-vec3(0,.045,0),R+.01,.032),241.);
    float n=10.,a=atan(q.x,q.z)-uHead.x,sa=2.*PI/n,fa=mod(a,sa)-sa*.5;
    float y1=.21,H=.38;float pr=q.y<y1?r-R:(length(vec2(r,(q.y-y1)*R/H))-R)*.75;
    float br=length(vec2(pr,r*sin(fa)))-.0175;br=max(br,-q.y);put(d,br*.85,241.);
    put(d,tor(q-vec3(0,.20,0),R,.020),241.);
    put(d,length(q-vec3(0,.610,0))-.045,241.);
    {vec3 t=q-vec3(0,.668,0);put(d,length(vec2(length(t.xy)-.046,t.z))-.017,241.);}
    put(d,cap(q,vec3(-.50,.085,.10),vec3(.50,.085,.10),.018,.018),243.);
  }else if(uHat==16){
    vec3 q=hbBot(h);float ik=9.;
    if(h.y>-.4&&hd<.3){float k=hbInk(h);ik=smax(hd-.062,k-.010,.09);if(h.z<-.35)ik=max(ik,-.35-h.z);}
    ik=smin(ik,cap(h,HBB+vec3(-.345,-.125,.165),vec3(-.26,.78,.44),.070,.10),.07);
    put(d,ik*.7,260.);
    float b=box(q-vec3(0,-.04,0),vec3(.240,.245,.240),.055);b=smin(b,cyl(q-vec3(0,.24,0),.105,.09,.02),.05);
    put(d,b,261.);
    put(d,cyl(q-vec3(0,.315,0),.140,.034,.02),262.);
  }
}

void hatBMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  vec3 v=hbView(p),rf=reflect(-v,n);float nv=max(dot(n,v),0.),env=hbEnv(rf);
    if(m<200.5){ // neon tube: white hot in the middle, amber at the edge
    al=vec3(.02);float c=nv;em=mix(hx(0xe07808)*1.0,hx(0xffc818)*1.7,smoothstep(.10,.62,c));em=mix(em,vec3(3.2,2.8,1.5),smoothstep(.80,.97,c));sp=0.;fz=0.;em*=1.-.45*step(.90,hs(vec2(floor(uTime*13.),3.)))*step(.5,uTime); // it is an old tube
  }else if(m<201.5){ // fur under the ring
    float ink;al=furCol(h,p,1.,n,ink);fz=uFurP.y;sp=uFurP.x*.8;sh=16.;
    float a=atan(h.x,h.y+.12),b=length(h.xy);float s1=ns(vec2(a*24.,b*6.+h.z*4.))-.5;vec3 tg=normalize(cross(n,vec3(-h.y,h.x,.3)));n=normalize(n+tg*s1*.55+vec3(0,1,0)*(ns(vec2(a*40.,b*9.))-.5)*.28);
    vec3 q=hbHalo(h);vec3 c=vec3(q.xz/max(length(q.xz),.001)*.50,0.);vec3 l=vec3(c.x,0.,c.y)-q;float dd=dot(l,l);
    vec3 hn=hbTo(n);vec3 lh=normalize(l);lh.yz*=rt(.50);lh.xy*=rt(-.10);lh.xz*=rt(uHead.x*.9);
    float g=clamp(dot(hn,lh)*.7+.3,0.,1.)/(1.+dd*14.);em=(al*5.+.10)*hx(0xffc21a)*g*4.+ink*uFurC*.5;
    vec3 e=vec3(abs(h.x),h.yz)-vec3(.56,.60,-.06);e.xy*=rt(.26);e.xz*=rt(-.25);float w=mix(.40,.03,clamp(e.y/.86+.12,0.,1.));
    float inn=smoothstep(.75,.45,abs(e.x)/w)*smoothstep(-.02,.10,e.y)*smoothstep(-.02,.03,e.z+.06)*smoothstep(.70,.82,h.y);al=mix(al,mix(uFurB,vec3(.42,.10,.13),.55)*(.55+.7*ns(e.xy*vec2(40.,9.))),inn*.85);em*=1.-.45*inn;
  }else if(m<219.){ // fedora
    vec3 q=hbFed(h);vec3 felt=mix(hx(0x8d8693),uTintB,.18)*.55;float nap=fb3(q*vec3(26.,18.,26.)),big=fb3(q*3.);
    al=felt*(.65+.45*nap+.35*big);fz=.9;sp=.10;sh=8.;
    if(m<210.5){float r=length(q.xz*vec2(1.,1.04));al*=mix(1.,.55,smoothstep(1.075,1.09,r));al*=1.-.35*smoothstep(.012,.0,abs(r-1.02));al*=mix(.55,1.,smoothstep(.62,.85,r));}
    else if(m<211.5){al*=mix(.75,1.08,smoothstep(.2,.65,q.y));}
    else if(m<213.){al=uTintA*(.75+.35*ns(vec2(q.y*90.,atan(q.x,q.z)*4.)));al*=mix(.55,1.,smoothstep(.0,.03,abs(abs(q.y-.095)-.070)));sp=.5;sh=18.;fz=.4;}
    else{vec3 k=q-vec3(.25,.265,.715);k.xz*=rt(.42);k.xy*=rt(-.22);k.yz*=rt(-.12);al=hx(0xf6e9c8)*(.9+.15*ns(k.xy*40.));
      vec2 u=k.xy;float g=min(max(abs(u.x)-mix(.014,.036,clamp((u.y+.03)/.15,0.,1.)),abs(u.y-.042)-.074),length(u-vec2(0,-.085))-.030);al=mix(al,hx(0x0d0b18),smoothstep(.006,-.004,g));fz=0.;sp=.1;}
  }else if(m<229.){ // wizard
    vec3 q=hbWiz(h);float a=atan(q.x,q.z);float weave=ns(vec2(a*60.,q.y*70.));
    al=uTintA*(.62+.20*weave+.40*fb3(q*4.));em=uTintA*.05;fz=.8;sp=.18;sh=10.;
    if(m<220.5){float r=length(q.xz);al*=mix(.6,1.,smoothstep(.65,.9,r));al=mix(al,uTintB*.8,smoothstep(1.085,1.095,r)*.85);}
    else if(m<221.5){
      vec2 u=vec2(atan(q.x+.05,q.z)*.42,q.y);
      float k=max(length(u-vec2(-.12,.33))-.100,-(length(u-vec2(-.070,.358))-.082));     // moon
      k=min(k,hbStar(u-vec2(-.045,.345),.030,.3));k=min(k,hbStar(q.xy-vec2(-.10,.55),.050,.1));k=min(k,hbStar(u-vec2(-.40,.28),.050,.5));
      k=min(k,hbStar(u-vec2(.02,.20),.034,.4));k=min(k,hbStar(u-vec2(.46,.25),.050,.4));k=min(k,hbStar(q.xy-vec2(.16,.65),.030,.2));k=min(k,hbStar(u-vec2(.80,.25),.050,.4));
      k=smoothstep(.008,-.008,k);al=mix(al,hx(0xffd21f)*1.1,k);em+=hx(0xffc21a)*k*.55;
      vec2 pu=hbPatch(q);float pd=max(abs(pu.x)-.100,abs(pu.y)-.085);if(pd<.02){al=mix(al,uTintB*(.40+.45*weave),smoothstep(.005,-.005,pd));em*=smoothstep(-.01,.01,pd);float run=abs(pu.x)-.100>abs(pu.y)-.085?pu.y:pu.x;al*=1.-.85*smoothstep(.014,.006,abs(pd))*step(.42,fract(run*14.));}
    }else if(m<222.5){al=uTintB*(.5+.4*weave);}
    else{al=hx(0xe0ab14)*(.25+1.4*env);sp=1.6;sh=50.;fz=0.;if(m>223.5)em=hx(0xffd21f)*.45;}
  }else if(m<239.){ // oilskin
    vec3 q=hbSou(h);float r=length(q.xz),a=atan(q.x,q.z);vec3 y=hx(0xffc414);float wet=fb3(q*vec3(5.,2.,5.));
    al=y*(.55+.3*wet);sp=2.2;sh=48.;fz=.15;al*=.65+.55*env;em+=vec3(1.,.92,.62)*smoothstep(1.45,1.75,env)*.35;
    if(m<230.5){float st=min(abs(r-.86),abs(r-.98));al*=1.-.4*smoothstep(.014,.004,st);if(r>1.1)al*=1.-.4*smoothstep(.014,.004,min(abs(r-1.10),abs(r-1.24)));}
    else if(m<231.5){float sm=abs(cos(a*4.))*r;al*=1.-.45*smoothstep(.02,.0,abs(sm-.10));}
    else if(m>233.5){float low=smoothstep(.45,-.75,n.y);bool bead=q.y>.0&&r<.8;al=mix(hx(0x183059),hx(0x9fd0e8),low)*.8;if(bead)al=mix(y*.25,y*1.3,low);em=(bead?y*.10:vec3(.10,.20,.30))*low;em+=vec3(1.6,1.8,1.9)*smoothstep(.90,.96,dot(n,normalize(vec3(-.42,.50,.78))));sp=1.5;sh=90.;}
  }else if(m<249.){ // brass
    vec3 q=hbCage(h);al=hx(0xb97a2c)*(.14+1.20*env)*(.8+.3*ns(vec2(atan(q.x,q.z)*30.,q.y*60.)));al*=mix(.35,1.,smoothstep(-.10,.05,q.z));sp=1.8;sh=55.;fz=0.;em=al*vec3(.10,.07,.02);
    if(m>242.5){al=hx(0x925530);sp=.2;}
  }else if(m<259.){ // canary
    vec3 q=hbBirdQ(h),a=vec3(abs(q.x),q.yz);float u=atan(q.x,q.z+.02);
    if(m<250.5||m>253.5){
      float s1=ns(vec2(u*26.,q.y*13.+q.z*4.)),s2=ns(vec2(u*9.,q.y*10.+3.));
      al=mix(hx(0xf5b400),hx(0xffe020),.35+.65*s1);
      vec2 g=vec2(u*5.5,q.y*9.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-vec2(.5,.0);float sc=smoothstep(.10,.0,abs(length(f*vec2(1.,.9))-.62))*smoothstep(.12,-.05,q.y);al*=1.-.30*sc; // breast feathers
      al=mix(al,hx(0xfff28a),.40*smoothstep(.36,.05,length((q-vec3(0,.0,.38))*vec3(1.,.8,.6))));
      al=mix(al,hx(0xff9a20),.45*smoothstep(.085,.03,length((a-vec3(.215,.115,.27)))));
      float gl=.26+.36*clamp(.35+.65*n.y+.2*n.z,0.,1.);al.r*=.90;
      if(m>253.5){vec3 w=a-vec3(.415,-.06,.02);w.xy*=rt(-.26);w.yz*=rt(.30);float f=fract(w.z*6.+w.y*4.);al=mix(hx(0xf2b408),hx(0x7d5207),smoothstep(.45,.95,f));gl=.10;}
      al*=mix(.30,1.,smoothstep(.060,.092,length(a-HBE)));
      n=normalize(n+hbFrom(vec3(s1-.5,s2-.5,0.))*.35);em=al*gl*(uHat==14?1.6:1.);fz=.8;sp=.08;sh=10.;
    }else if(m<251.5){al=mix(hx(0xe05a1c),hx(0xffa050),smoothstep(-.04,.04,q.y-.135));em=al*.10;sp=.9;sh=30.;}
    else if(m<252.5){al=vec3(.006,.005,.009);sp=1.;sh=90.;vec3 e=(a-HBE)/.060;float sx=sign(q.x);em=vec3(2.4)*smoothstep(.48,.34,length(e.xy-vec2(-sx*.30,.34)));if(fract(uTime*.21+.02)>.975){al=hx(0xf5b400);em=al*.3;}}
    else{al=hx(0xf0703a)*(.75+.25*sin(h.y*110.));em=al*.08;sp=.5;}
  }else if(m<279.){ // ink and bottle
    vec3 ic=uTintA*max(1.,.26/max(uTintA.r,max(uTintA.g,uTintA.b))); // even a dark cloth colour gives an ink with a hue
    if(m<260.5){al=ic*(.14+.30*(1.-nv))+.002;sp=1.6;sh=90.;fz=0.;em=ic*.075+(ic*.4+.55)*(smoothstep(.925,.970,dot(rf,normalize(vec3(-.40,.55,.70))))+.60*smoothstep(.94,.975,dot(rf,normalize(vec3(.62,.15,.75)))));em+=ic*pow(1.-nv,2.)*.30;}
    else{
      vec3 q=hbBot(h);float lv=smoothstep(.012,-.012,h.y-HBB.y+.02+.06*h.x);
      vec3 b=abs(q-vec3(0,-.04,0))-vec3(.240,.245,.240);float ed=max(max(min(b.x,b.y),min(b.y,b.z)),min(b.x,b.z));if(q.y>.17)ed=-.05;
      vec3 gl=mix(hx(0x8fb4c0)*.60,ic*.25,lv);al=gl*(.35+.8*env);em=ic*.08*lv+hx(0xaee8d6)*.30*smoothstep(-.060,-.030,ed);sp=2.5;sh=90.;fz=0.;
      em+=vec3(.75,.85,.9)*smoothstep(1.25,1.6,env)*.7;
      if(m<261.5&&q.z>.225){vec2 k=vec2(q.y+.03,q.x+.01);float pd=max(abs(k.x)-.150,abs(k.y)-.165);
        if(pd<0.){al=hx(0xf6e9c8)*(.75+.25*ns(k*30.));em=vec3(0.);sp=.3;float ex=min(max(abs(k.x)-mix(.022,.050,clamp((k.y+.03)/.14,0.,1.)),abs(k.y-.045)-.080),length(k-vec2(0,-.092))-.038);al=mix(al,ic*.14+.003,smoothstep(.006,-.004,ex));al*=1.-.5*smoothstep(-.022,-.014,pd)*smoothstep(-.004,-.012,pd);}}
      if(m>261.5){al=mix(gl,hx(0x7f9fae)*.5,.5)*(.4+env);}
    }
  }else{ // headscarf
    vec2 u=hbSphUv(h);if(m>282.5)u=h.xy*1.2+.2;if(m>281.5&&m<282.5)u=h.xy*1.4;
    float wv=ns(h.xy*vec2(46.,46.));al=uTintA*(.68+.14*wv);fz=.7;sp=.28;sh=14.;
    vec2 g=u*3.1;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g)-.5;float rn=hs(i+5.),an=atan(f.x,f.y)+rn*6.,r=length(f);
    float pe=r-.24-.07*cos(an*5.);vec3 fl=mix(uTintB,vec3(.95,.90,.80),.15);
    al=mix(al,fl*(.65+.45*smoothstep(-.2,.0,pe)),smoothstep(.03,-.03,pe));al=mix(al,uTintA*.35,smoothstep(.09,.06,r));
    vec2 f2=fract(g+.5)-.5;al=mix(al,fl*.85,smoothstep(.07,.04,length(f2)));
    if(m>280.5&&m<281.5)al=uTintB*(.62+.10*wv)*(.72+.28*smoothstep(-.6,.6,sin(atan(h.x,h.y+.10)*52.)));
  }
}
