// Places 9..16: matte paintings, computed per pixel. The key hangs just outside the frame, the rim light answers from the other side.
float pbH(float i){return hs(vec2(i*7.13+1.7,floor(uSeed)*1.37+.31));}              // seeded dice
float pbC(float d){return clamp(.5-d*170.,0.,1.);}                                   // coverage of a distance, one pixel soft
float pbQ(float x){return x*x;}
float pbB(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float pbSg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
vec2 pbK,pbR;vec3 pbKC; // where the painted key and rim stand, and the key's colour; set once per pixel
vec2 pbKP(){return pbK;}
vec3 pbKey(){return pbKC;}
float pbSide(){return uKeyD.x<-.01?-1.:1.;}
vec3 pbHue(vec3 c){return c/max(max(c.r,c.g),max(c.b,1e-3));}
float pbLu(vec3 c){return dot(c,vec3(.25,.65,.1));}
void pbInit(){vec2 k=uKeyD.xy;k.x+=k.x<0.?-.02:.02;pbK=normalize(k)*.74;pbR=normalize(uRimD.xy);pbKC=uKeyC*mix(1.,1.15/(.25+pbLu(uKeyC)),.55);} // very bright lamps are held back, dim ones helped
vec3 pbLit(vec2 uv,vec3 n){
  vec2 d=pbK-uv,e=pbR*.74-uv;float dd=dot(d,d),ee=dot(e,e);
  float k=max((dot(n.xy,d)+n.z*.40)*inversesqrt(dd+.16)*.85+.15,0.)/(.50+3.*dd),b=max((dot(n.xy,e)+n.z*.12)*inversesqrt(ee+.0144),0.)/(.5+4.*ee);
  return pbKC*k*.42+uRimC*b*.13+uFillC*(.80+.35*n.y)+uUpC*max(-n.y,0.)*.3;}
float pbSp(vec2 uv,vec3 n,float s){vec3 l=normalize(vec3(pbK-uv,.40));return pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),s);}
vec3 pbSat(vec3 c,float k){return max(mix(vec3(pbLu(c)),c,k),0.);}
vec3 pbHaze(vec2 uv){vec2 d=pbK-uv,e=pbR*.8-uv;return pbSat(pbKC*.012/(.22+3.*dot(d,d))+uRimC*.0020/(.35+3.*dot(e,e))+uFillC*.30+uBackC*.006,1.8);}
float pbFlip(float hero){return uTail>0?hero:pbH(1.)<.5?-1.:1.;} // layout mirror; a raised tail stands on the right, so the best prop goes left
vec3 pbOwn(vec3 c,vec3 hue,float k){return mix(c,hue*pbLu(c)/max(pbLu(hue),1e-3),k);} // paint that keeps some of its own colour under a tinted lamp
vec3 pbTube(vec3 c,vec3 e){c=pbHue(c);return mix(e,c,smoothstep(.40,.65,1.-min(c.r,min(c.g,c.b))));} // a white lamp has no tube of its own
vec3 pbLeather(float h){return h<.22?vec3(.26,.055,.035):h<.38?vec3(.055,.12,.075):h<.54?vec3(.05,.085,.17):h<.72?vec3(.30,.15,.055):h<.86?vec3(.15,.045,.10):h<.95?vec3(.10,.07,.05):vec3(.55,.44,.28);}
vec3 pbLibrary(vec2 uv){
  float fl=pbFlip(1.);vec2 q=vec2(uv.x*fl,uv.y),d=q-vec2(.06*(pbH(2.)-.5),.03);
  float s=d.x<0.?-1.:1.,z=min(1./max(abs(d.x),1e-4),5.2);vec3 P=vec3(d*z,z);vec3 hz=pbHaze(uv),c;
  vec2 lp=vec2(-.405,-.225);float ld=length((q-lp)*vec2(1.,1.15)-vec2(0,-.02));vec3 lampL=vec3(.55,.95,.35)*.42/(1.+46.*ld*ld);
  vec3 win=pbSat(uBackC*.16+uRimC*.022+uFillC*.4,1.35);
  if(z>5.19){ // the far end: a tall arched window in the haze
    vec2 w=P.xy-vec2(0,1.55);float a=w.y>0.?length(w)-.66:abs(w.x)-.66;float m=min(abs(abs(w.x)-.22),abs(fract(w.y*1.5)-.5)/1.5);
    c=hz*.6+win*.30*exp(-max(a,0.)*3.);if(a<0.)c=mix(win*.35,win*(.75+.6*ns(P.xy*3.)+.25*smoothstep(.5,2.2,P.y)),smoothstep(.015,.05,m)*smoothstep(0.,-.06,a));
  }else{
    float bz=P.z+pbH(3.)*1.3,by=P.y+.17+.1*pbH(4.);const float B=1.5,S=.60;
    float bay=floor(bz/B),fz=(fract(bz/B)-.5)*B,row=floor(by/S),f=fract(by/S);
    vec3 n=vec3(-s*.55,.1,.83);n.x*=fl;float wood=fb(vec2(P.z*3.,P.y*30.));vec3 oak=vec3(.17,.085,.035)*(.55+.9*wood);
    float up=B*.5-abs(fz);                                                         // distance from the upright between two bays
    vec3 al;float g=0.,sh=1.;
    if(up<.085){al=oak*1.15;n=normalize(vec3(-s*.5*fl,0,.8+.8*sign(fz)*smoothstep(.03,.085,up)));al*=mix(.45,1.,smoothstep(.0,.02,abs(up-.045)));}
    else if(f<.115){al=oak*(f>.085?1.9:1.);n=vec3(0.,f>.085?.8:0.,.6);}
    else{
      float x=bz/.205+row*5.3,i=floor(x),fx=x-i;float j0=.55*(hs(vec2(i,row+bay*9.))-.5),j1=1.+.55*(hs(vec2(i+1.,row+bay*9.))-.5);
      if(fx<j0){j1=j0;j0=-1.+.55*(hs(vec2(i-1.,row+bay*9.))-.5);i-=1.;}else if(fx>j1){j0=j1;j1=2.+.55*(hs(vec2(i+2.,row+bay*9.))-.5);i+=1.;}
      float k=(fx-j0)/(j1-j0),e=min(k,1.-k)*(j1-j0),id=hs(vec2(i,row*3.+bay*17.)+uSeed*.13),h2=hs(vec2(i+31.,row+bay)),y=(f-.115)/.885;
      float hh=.60+.30*h2;if(id>.93)hh=0.;
      float lean=0.;
      if(y>hh+lean){al=vec3(.022,.013,.010);sh=.5+.5*smoothstep(1.,hh,y);}
      else{
        float v=y/hh;al=pbLeather(fract(id*7.3+h2))*(.35+1.35*hs(vec2(i,row)+5.))*(.72+.5*fb(vec2(k*3.+i*7.,v*7.+row)));
        n=normalize(vec3(-s*.55*fl,0,.8)+vec3(0,0,-1.6)*(k-.5)*-1.);
        float wear=smoothstep(.10,.02,min(v,1.-v))*step(.4,ns(vec2(i*3.+k*4.,row*7.)));al=mix(al,vec3(.34,.22,.12),wear*.5);
        float t=fract(id*31.);float band=abs(v-.80);if(t>.45)band=min(band,abs(v-.22));
        g=smoothstep(.030,.010,band)*.75;if(t>.62)g=max(g,smoothstep(.02,-.01,pbB(vec2(k-.5,v-.60),vec2(.22,.075)))*.8);
        if(t<.2)al=mix(al,vec3(.50,.40,.26)*.8,smoothstep(.02,-.01,pbB(vec2(k-.5,v-.62),vec2(.30,.10))));  // paper label
        al*=mix(.10,1.,smoothstep(.0,.20,e));sh=mix(1.,.35,smoothstep(.70,1.05,y))*(.70+.45*fract(id*13.));
      }
    }
    vec3 L=pbLit(uv,n);c=pbOwn(al*(L+lampL*(1.+.6*wood))*sh,al,.28);
    c+=g*sh*vec3(1.,.60,.15)*(vec3(pbLu(L))*.75+L*.25+lampL*.6+.008)*(.35+1.3*ns(vec2(P.z*34.,P.y*26.)));
    c=mix(c,hz,smoothstep(2.0,4.8,z)*.88);
    c+=win*.16*smoothstep(2.8,5.2,z);
  }
  // rolling ladder, leaning on the right hand shelves
  {float dm=9.,sd=0.,rz=0.;vec2 A=vec2(.60,-1.4)/2.25,A2=vec2(1.,1.35)/2.25,D=vec2(.60,-1.4)/2.75,D2=vec2(1.,1.35)/2.75;vec2 o=d;
   float a=pbSg(o,A,A2)-.0085,b=pbSg(o,D,D2)-.0068,r=9.;float ry=9.;for(int i=0;i<10;i++){float t=(float(i)+.5)/10.;float e=pbSg(o,mix(A,A2,t),mix(D,D2,t))-.0058;if(e<r){r=e;}}
   float sdw=min(min(pbSg(o-vec2(.022,-.010),A,A2),pbSg(o-vec2(.018,-.010),D,D2))-.008,9.);c*=mix(1.,.45,smoothstep(.012,-.004,sdw));
   vec3 L=pbLit(uv,normalize(vec3(-.35*fl,.35,.85)))+lampL*.4;vec3 w=vec3(.42,.23,.09)*(.65+.6*ns(o*vec2(60.,240.)));
   c=mix(c,w*L*.75,pbC(b));c=mix(c,w*L*1.25,pbC(r));c*=mix(1.,.7,smoothstep(.006,.0,abs(r))*step(0.,r));c=mix(c,w*L*1.45*(.7+.6*smoothstep(.006,-.006,a+.004)),pbC(a));}
  // the desk corner: a pile of folios and the green lamp on it
  for(int i=0;i<4;i++){float fi=float(i),y0=-.485+.047*fi,w=.17-.022*fi+.05*pbH(20.+fi),x0=-.42+.03*(pbH(24.+fi)-.5);vec2 p=q-vec2(x0,y0);float e=pbB(p,vec2(w,.021))-.002;
    c*=mix(1.,.5,smoothstep(.02,.0,e));if(e<.004){vec3 al=pbLeather(pbH(30.+fi))*1.2*(.7+.6*fb(p*vec2(20.,60.)));float page=step(p.x,w-.02)*0.;vec3 n=normalize(vec3(0,p.y*34.,.7));
      float gl=smoothstep(.006,.002,abs(abs(p.x-.02)-.055));vec3 cc=al*(pbLit(uv,n)*.8+lampL*2.2*max(n.y+.4,0.))+gl*vec3(1.,.6,.16)*(lampL*.8+pbLit(uv,n)*.25);c=mix(c,cc,pbC(e));}}
  {vec2 p=q-lp;float st=min(pbB(p-vec2(.0,-.050),vec2(.0045,.045)),pbB(p-vec2(0,-.094),vec2(.030,.0055))-.003);
   vec3 br=vec3(1.,.62,.2);float hl=smoothstep(.006,.0,abs(p.x+.0015));c=mix(c,br*(pbLit(uv,vec3(0,.3,.9))*.5+vec3(.10,.12,.05)+hl*.22),pbC(st));
   float ch=max(abs(p.x-.040)-.002,abs(p.y+.040)-.022);c=mix(c,br*.20,pbC(ch)*step(.4,fract(p.y*90.)));
   float x=p.x/.082,top=.027*sqrt(max(1.-x*x*x*x,0.));float sh=max(abs(p.x)-.082,max(p.y-top,-p.y-.013));
   vec3 gc=vec3(.02,.34,.12)*(1.15+1.3*smoothstep(.02,-.013,p.y))+vec3(.05,.10,.03);gc+=vec3(.5,.8,.55)*.55*smoothstep(.006,.0,abs(p.y-top*.62))*smoothstep(.9,.2,abs(x+.25));
   gc=mix(gc,vec3(1.25,1.1,.55),smoothstep(-.0075,-.0105,p.y));c=mix(c,gc,pbC(sh));
   float gw=exp(-length(p*vec2(.8,1.)-vec2(0,-.012))*13.);c+=vec3(.07,.26,.09)*gw*.40;c+=vec3(.45,.36,.13)*.16*exp(-abs(p.x)*13.)*smoothstep(-.0,-.02,p.y)*smoothstep(-.13,-.02,p.y);}
  return c;}
// canary, about one unit from breast to tail, looking towards +x
vec3 pbBird(vec3 c,vec2 p,vec3 L,float px,float fog,vec3 hz){
  float bob=.02*sin(uTime*3.);p.y-=bob;vec2 b=p*rt(-.55);
  float body=length(b*vec2(1.,1.65))-.36,head=length(p-vec2(.23,.30))-.185,tail=max(abs(b.y+.02)-.055-.05*step(b.x,-.55),abs(b.x+.52)-.30);
  float d=min(smin(body,head,.10),tail);float leg=min(pbSg(p,vec2(.02,-.25),vec2(.05,-.46)),pbSg(p,vec2(-.07,-.25),vec2(-.05,-.46)))-.018;
  float bk=max(abs(p.y-.29)-.055*(1.-(p.x-.38)/.17),abs(p.x-.46)-.085);
  c=mix(c,mix(vec3(.5,.2,.05)*L,hz,fog),clamp(.5-leg/px,0.,1.));
  c=mix(c,mix(vec3(.95,.33,.08)*(L+.06),hz,fog),clamp(.5-bk/px,0.,1.));
  float sh=smoothstep(-.42,.42,p.y+p.x*.15);float wing=length((b-vec2(-.10,-.02))*vec2(1.,1.9))-.25;
  vec3 a=mix(vec3(.62,.27,.01),vec3(1.,.72,.05),sh);a=mix(a,vec3(.52,.24,.02),smoothstep(.0,-.05,wing)*.55);a*=mix(.75,1.,step(.0,abs(wing)-.02));
  vec3 k=pbOwn(a*(L*.9+vec3(.16,.13,.04)),vec3(1.,.60,.015),.80);c=mix(c,mix(k,hz,fog),clamp(.5-d/px,0.,1.));
  c=mix(c,vec3(.01),clamp(.5-(length(p-vec2(.28,.33))-.045)/px,0.,1.)*(1.-fog));
  return c;}
// one cage; p in cage radii, up = how far above the eye it hangs (bends the rings)
vec3 pbCage(vec3 c,vec2 p,vec2 uv,float r,float id,float fog,int k){
  float ax=abs(p.x);if(ax>1.5||p.y<-1.5)return c;
  float px=.0062/r,up=clamp((uv.y-p.y*r)*1.1,-.5,.5);vec3 hz=pbHaze(uv)*.95;
  float h1=hs(vec2(id,1.7)),st=hs(vec2(id,4.1));
  float y0=-1.,ys=.30,yt=st<.4?1.32:st<.7?1.05:1.62;               // floor, spring of the dome, crown
  float t=clamp((p.y-ys)/(yt-ys),0.,1.);float R=st<.4?sqrt(max(1.-t*t,0.)):st<.7?sqrt(max(1.-t*t,0.)):mix(1.,.0,t)*(1.-.35*sin(t*PI))+.10*sin(t*PI*.5)*step(t,.999);
  if(st>.7)R*=1.;else R*=1.;if(p.y<ys)R=1.-.05*(ys-p.y)*step(.5,h1);
  vec3 L=pbLit(uv,vec3(0,.2,.95))+vec3(.075,.050,.026),br=mix(vec3(.92,.50,.11),vec3(.75,.34,.12),h1);
  // chain and hook
  if(p.y>yt){float ch=abs(p.x)-mix(.5,1.,step(.5,fract(p.y*r*42.)))*px*.8;c=mix(c,mix(br*L*.55,hz,fog),clamp(.5-ch/px,0.,1.)*.85);
    float rg=abs(length(p-vec2(0,yt+.13))-.12)-.03;c=mix(c,mix(br*L*1.3,hz,fog),clamp(.5-rg/px,0.,1.));return c;}
  if(p.y<y0-.32)return c;
  float in_=R-ax;vec3 inC=c;
  if(in_>0.&&p.y>y0){
    c=mix(c,c*.62+hz*.10+uBackC*.004,.8);                                     // the air in a cage is a little darker
    float ph=asin(clamp(p.x/max(R,.01),-1.,1.)),N=9.;
    float bb=abs(fract(ph/PI*N+.5)-.5)/N*PI*R*cos(ph);c=mix(c,mix(br*L*.30,hz,min(1.,fog+.25)),clamp(.75-bb/px,0.,1.)*.8);   // bars at the back
    float rb=min(abs(p.y+.35-up*.35*sqrt(max(1.-p.x*p.x,0.))),abs(p.y-ys-up*.35*sqrt(max(1.-p.x*p.x,0.))));c=mix(c,mix(br*L*.35,hz,fog),clamp(.75-rb/px,0.,1.)*.8);
    if((k&1)==1){float pe=abs(p.y+.42)-px*.35;c=mix(c,mix(vec3(.25,.12,.05)*L,hz,fog),clamp(.5-pe/px,0.,1.)*step(ax,.8));
      float f=h1<.5?-1.:1.;vec2 b=(p-vec2(f*-.10,.10))/1.05;b.x*=f;c=pbBird(c,b,L*1.25,px,fog*.8,hz);}
  }
  bool dw=(k&2)==2;float hole=dw?pbB(p-vec2(-.12,-.38),vec2(.36,.44)):9.;
  if(in_>-px&&p.y>y0){
    float ph=asin(clamp(p.x/max(R,.01),-1.,1.)),N=9.;float bf=abs(fract(ph/PI*N)-.5)/N*PI*R*cos(ph);
    bf=min(bf,abs(in_));vec3 n=normalize(vec3(sin(ph),.15+t*.6,cos(ph)+.2));float hl=pbSp(uv,n,5.);
    vec3 b=br*(pbLit(uv,n)*1.35+vec3(.10,.066,.03))+vec3(1.,.75,.35)*pbKey()*hl*.10*(.6+.8*hs(vec2(floor(ph*3.),id)));
    b=pbOwn(b,vec3(1.,.50,.12),.30);if(hole>0.)c=mix(c,mix(b,hz,fog),clamp(.62-bf/px,0.,1.));
  }
  // rings, tray, crown
  float cx=sqrt(max(1.-p.x*p.x,0.));
  vec3 nr=normalize(vec3(p.x,.35,cx+.1));vec3 bL=br*(pbLit(uv,nr)*1.55+vec3(.11,.072,.033))+vec3(1.,.8,.4)*pbKey()*pbSp(uv,nr,14.)*.22;
  bL=pbOwn(bL,vec3(1.,.52,.12),.35);if(ax<1.02){float rg=min(abs(p.y+.35+up*.35*cx),abs(p.y-ys+up*.35*cx))-px*.45;if(hole>0.)c=mix(c,mix(bL,hz,fog),clamp(.5-rg/px,0.,1.));}
  if(ax<1.10){float ty=p.y+1.08+up*.30*cx;float tr=max(abs(ty)-.10,ax-1.08);c=mix(c,mix(bL*(.60+.5*smoothstep(-.10,.08,ty)),hz,fog),clamp(.5-tr/px,0.,1.));c=mix(c,c*.4,clamp(.5-abs(ty+.02)/px,0.,1.)*step(ax,1.05)*.6);}
  float cr=length(p-vec2(0,yt-.02))-.13;c=mix(c,mix(bL*1.3,hz,fog),clamp(.5-cr/px,0.,1.));
  if(dw){c=mix(c,mix(bL,hz,fog),clamp(.6-abs(hole)/px,0.,1.));
    vec2 d=p-vec2(-.48,-.38);float u=-d.x/.52;d.y+=u*.20;                      // the door, swung out towards us
    float pn=max(abs(u-.5)-.5,abs(d.y)-.44-.07*u);float gr=min(abs(abs(u-.5)-.5)*.52,abs(abs(d.y)-.44-.07*u));gr=min(gr,abs(fract(u*3.)-.5)/3.*.52);gr=min(gr,abs(d.y));
    if(pn<px)c=mix(c,mix(bL*1.15,hz,fog),clamp(.68-gr/px,0.,1.));}
  if((k&4)==4){vec2 b=(p-vec2(-.62,.92))/.95;b.x=-b.x;c=pbBird(c,b,L*1.3,px,fog,hz);}
  return c;}
vec3 pbAviary(vec2 uv){
  vec3 hz=pbHaze(uv)*.62;float fl=pbFlip(-1.);vec2 q=vec2(uv.x*fl,uv.y);
  // far wall: tall windows lost in haze
  float wx=abs(fract(uv.x*2.6+.5)-.5)/2.6,wy=uv.y-.20;float a=wy>0.?length(vec2(wx,wy))-.115:wx-.115;
  vec3 win=pbSat(uBackC*.09+uRimC*.012+uFillC*.35,1.3);vec3 c=hz*(.55+.35*uv.y);
  float m=min(abs(wx-.0),abs(fract(uv.y*7.)-.5)/7.);c+=win*.42*smoothstep(.02,-.05,a)*(.45+.55*smoothstep(.0,.014,m))*(.5+.8*ns(uv*7.));
  c*=.88+.24*fb(uv*vec2(5.,2.5)+uTime*.02);
  // shafts from the key side
  vec2 k=pbKP()*1.5;float an=atan(uv.x-k.x,uv.y-k.y);c+=pbKey()*.012*smoothstep(.30,.90,ns(vec2(an*17.,1.)))*smoothstep(1.7,.5,length(uv-k));
  for(int i=-2;i<6;i++){float f=float(i),r,cid,fog;vec2 l;int kd;
    if(i<0){float fj=f+2.,g=i==-2?.125:.205;r=i==-2?.030:.048;vec2 p=q+vec2(fj*.07+pbH(5.)*.3,0.);float n=floor(p.x/g);float yy=(hs(vec2(n,fj+3.)+floor(uSeed))-.5)*.75+.12;
      l=vec2((fract(p.x/g)-.5)*g+.02*sin(n*4.),q.y-yy);cid=n*3.+fj*50.+uSeed;fog=.80-.24*fj;kd=hs(vec2(n,9.))<.3?1:0;}
    else{vec3 g=i==0?vec3(.16,.36,.062):i==1?vec3(-.13,.40,.056):i==2?vec3(.33,-.34,.082):i==3?vec3(-.31,.30,.074):i==4?vec3(-.420,-.17,.108):vec3(.395,.08,.120);
      g.xy+=vec2(pbH(40.+f)-.5,pbH(50.+f)-.5)*vec2(.03,.07);g.x+=.004*sin(uTime*.7+f*2.);r=g.z;l=q-g.xy;cid=f*17.+uSeed*3.+2.;fog=i<2?.52:i==2?.26:i==3?.36:.02;
      kd=i==4?1:i==5?6:i==2?(pbH(60.)<.6?1:2):i==0?1:0;}
    c=pbCage(c,l/r,uv,r,cid,fog,kd);}
  // loose feathers
  for(int i=0;i<4;i++){float f=float(i);vec2 p=q-vec2(pbH(70.+f)-.5,fract(pbH(80.+f)-uTime*.02)-.5);p*=rt(pbH(90.+f)*3.+.5*sin(uTime+f));float d=length(p*vec2(1.,3.2+8.*p.x))-.014;c=mix(c,vec3(.75,.50,.08)*pbLit(uv,vec3(0,.3,.9)),pbC(d)*.9);}
  return c;}
// an alphabet nobody reads: strokes on a small grid, chosen by dice
float pbGlyph(vec2 g,float id){
  float a=hs(vec2(id,1.3)),b=hs(vec2(id,2.7)),e=hs(vec2(id,5.1)),f=hs(vec2(id,7.9));float x=a<.33?.26:a<.66?.5:.74;
  float d=pbSg(g,vec2(b<.25?.30:.08,.84),vec2(.92,.84));
  d=min(d,pbSg(g,vec2(x,f<.5?1.02:.84),vec2(x,e<.6?.06:.40)));
  d=min(d,pbSg(g,vec2(b<.5?.10:x,.50),vec2(b>.8?x:.90,.50)));
  if(e<.35)d=min(d,pbSg(g,vec2(.08,.06),vec2(.92,.06)));else if(e<.7){d=min(d,pbSg(g,vec2(x,.5),vec2(x<.4?.92:.08,.06)));if(f>.6)d=min(d,pbSg(g,vec2(x,.5),vec2(x<.4?.08:.92,.06)));}
  else d=min(d,abs(length(g-vec2(x<.6?.72:.26,.22))-.17));
  if(f<.28)d=min(d,pbSg(g,vec2(.10,.84),vec2(.10,.5)));
  return d;}
vec3 pbNeon(float h){vec3 a=pbTube(uKeyC,vec3(1.,.42,.05)),b=pbTube(uRimC,vec3(.10,.60,1.));return h<.28?a:h<.50?b:h<.66?vec3(1.,.10,.33):h<.80?vec3(.10,.85,.75):h<.92?vec3(1.,.55,.06):vec3(.55,.25,1.);}
// signs along both walls; y is flipped for the mirror in the wet ground. d = view ray, w = blur
void pbSigns(inout vec3 c,vec2 d,vec2 uv,float mir,float w,float H,vec3 hz){
  for(int i=0;i<9;i++){float f=float(i),z=5.4-.41*f,s=mod(f,2.)<.5?-1.:1.,h=pbH(100.+f),h2=pbH(120.+f);
    vec2 P=vec2(d.x*z,mir>.5?-2.*H-d.y*z:d.y*z);bool fish=i==8&&h2<.5;float n=fish?2.:h<.45?3.:h<.75?2.:1.;float hw=(i>=7?.19:.15+.07*h2),gh=hw*1.9,hh=n*gh*.5+.05;
    float cy=i==8?.40:i==7?.62:mix(-.15,1.55,fract(h2*3.7+f*.37));if(i<4)cy=mix(.9,1.9,h2);
    vec2 p=P-vec2(s*(1.02-hw),cy);float bx=pbB(p,vec2(hw,hh)-.03)-.03;float hue=pbH(140.+f);vec3 col=pbNeon(fract(hue+f*.27));float fl=1.-.75*step(.985,hs(vec2(floor(uTime*9.),f)))*step(.5,hue);
    float fog=smoothstep(2.2,5.6,z);float px=.0065*z*(1.+w*2.);
    float gl=exp(-max(bx,0.)*(4.2-1.2*w));c+=col*(gl*gl*.055+.10*gl*gl*gl*gl*gl*gl)*fl*(1.-.5*fog)*(mir>.5?.8:1.);
    float arm=max(abs(abs(p.y)-hh*.6)-.012,max(-(p.x*s)-0.,p.x*s-hw-.06));c=mix(c,hz*.3,clamp(.5-arm/px,0.,1.)*step(0.,bx));
    if(bx<px){float tb=9.;
      if(fish){vec2 g=p/hw;g.y-=.72;float bx2=clamp((g.x+.22)/.60,-1.,1.),fy=.40*(1.-bx2*bx2);tb=length(vec2(max(abs(g.x+.22)-.60,0.),(abs(g.y)-fy)/sqrt(1.+1.78*bx2*bx2)));
        tb=min(tb,min(pbSg(vec2(g.x,abs(g.y)),vec2(.38,.0),vec2(.80,.36)),pbSg(g,vec2(.80,.36),vec2(.80,-.36))));tb=min(tb,length(g-vec2(-.52,.08))-.03);tb*=hw;
        vec2 g2=vec2(p.x/(hw*1.36)+.5,(p.y+hh*.52)/(gh*.72)+.5);tb=min(tb,pbGlyph(g2,h*91.+f)*hw*1.3);}
      else{float yy=(p.y+hh-.05)/gh,r=floor(clamp(yy,0.,n-.01));vec2 g=vec2(p.x/(hw*1.30)+.5,(yy-r-.5)/.74+.5);tb=pbGlyph(g,r*5.3+h*91.+f)*hw*1.30;}
      float bord=abs(bx+.028);float tw=.016+.010*w;bool inv=hue>.72;                     // inverted signs: lit box, dark strokes
      vec3 box=inv?col*.30*fl:hz*.10+col*.030;
      float core=smoothstep(tw+px*.5,tw-px*.35,tb),bc=smoothstep(.010+px*.5,.010-px*.4,bord);
      vec3 on=inv?vec3(.012):mix(col,vec3(1.),.16)*.86*fl;vec3 k=mix(box,on,core);k+=inv?vec3(0):col*.20*exp(-tb*16.)*fl;
      k=mix(k,(inv?col*.55:col*.42)*fl,bc);k=mix(k,hz+col*.10,fog*.55);c=mix(c,k,clamp(.5-bx/px,0.,1.)*(mir>.5?.62:1.));}
  }}
vec3 pbAlley(vec2 uv){
  const float H=.62;vec3 hz=pbHaze(uv)*.72;vec2 d=uv-vec2(.05*(pbH(2.)-.5),-.02);float s=d.x<0.?-1.:1.;
  float zw=1.02/max(abs(d.x),1e-4),zf=H/max(-d.y,1e-4),z=min(min(zw,zf),9.);bool fl=zf<zw&&zf<9.;vec3 c;
  vec3 g1=pbNeon(fract(pbH(148.)+8.*.27)),g2=pbNeon(fract(pbH(147.)+7.*.27)); // what the two nearest signs spill
  vec3 sky=hz*1.3+uFillC*.10+(g1+g2)*.012;
  if(fl){vec2 w=vec2(d.x*z,z);float pud=smoothstep(.42,.62,fb(w*vec2(2.2,1.3)+uSeed));vec2 rp=(vec2(ns(w*vec2(9.,22.)),ns(w*vec2(9.,22.)+40.))-.5);
    float st=ns(w*vec2(14.,9.));c=vec3(.034,.030,.040)*(.4+1.*st)*(pbLit(uv,vec3(0,.9,.3))*.6+.1);
    vec3 rf=sky*.35;pbSigns(rf,d+rp*vec2(.010,.085)*(1.3-.8*pud),uv,1.,1.-.7*pud,H,hz);c+=rf*mix(.45,1.15,pud);
    c*=mix(.5,1.,smoothstep(0.,.10,1.02-abs(w.x)));
    c=mix(c,hz*1.2,smoothstep(3.,8.,z)*.8);
  }else if(z<8.9){
    vec2 w=vec2(z,d.y*z);float hh=2.3+1.2*hs(vec2(floor(z*.8+s*3.),s+floor(uSeed)));
    if(w.y>hh){c=sky*(.75+.9*smoothstep(.15,.5,uv.y)+.25*fb(uv*vec2(3.,9.)));}
    else{
      vec2 bk=vec2(w.x*5.5+.5*mod(floor(w.y*13.),2.),w.y*13.);vec2 bf=abs(fract(bk)-.5);float mt=step(.40,bf.x*.55+.18)*0.+smoothstep(.36,.47,max(bf.y,bf.x*.92));
      float det=smoothstep(3.6,2.,z);vec3 al=mix(vec3(.105,.052,.055),vec3(.052,.062,.092),step(.5,hs(vec2(floor(z*.8+s*3.),s*2.+4.+floor(uSeed)))))*(.55+.8*hs(floor(bk))*det+.5*fb(w*vec2(1.5,2.5)));
      al*=mix(1.,.45,mt*det);al*=mix(.55,1.,smoothstep(-H,-H+.5,w.y));al*=1.-.45*smoothstep(.5,.75,ns(vec2(w.x*7.,w.y*.7)));
      vec3 n=normalize(vec3(-s*.8,.05,.55));vec3 L=pbLit(uv,n)*.62;
      float gz=(w.x-2.35)*1.2;L+=((s<0.?g1:g2)*1.1/(1.+3.*gz*gz+2.5*(w.y-.5)*(w.y-.5))+(s<0.?g2:g1)*.35/(1.+gz*gz+1.5*w.y*w.y));
      c=al*L;
      // windows and what hangs on the wall
      vec2 wi=vec2(w.x*1.25+s*.3,w.y*1.15+.2),wf=fract(wi)-.5;vec2 id=floor(wi);float ho=hs(id*3.1+s*7.+floor(uSeed));float wb=pbB(wf,vec2(.26,.33));
      if(wb<.05&&id.y>=0.){float lit=step(.62,ho);vec3 gc=lit>.5?mix(vec3(.55,.26,.06),pbHue(uKeyC)*.4,.3)*(.35+.4*ho)*(.6+.5*step(wf.y,.05)):hz*.5+vec3(.004);float mu=min(abs(wf.x),abs(wf.y-.05));gc=mix(gc*.25,gc,smoothstep(.02,.045,mu));c=mix(al*L*1.7,gc,smoothstep(.02,-.01,wb));}
      float pz=fract(w.x*.62+s*.21+.13)-.5;if(abs(pz)<.045){float k=pz/.045;c=vec3(.10,.09,.09)*(pbLit(uv,normalize(vec3(-s*.5,0.,.6+k*-.9)))+(s<0.?g1:g2)*.35/(1.+gz*gz+w.y*w.y))*(.55+.6*ns(w*vec2(9.,5.)));c*=mix(1.,.5,step(.93,fract(w.y*1.1)));}
      c=mix(c,hz*1.25,smoothstep(2.3,6.5,z)*.90);
    }
  }else c=hz*1.7;
  // cables across the slit of sky
  for(int i=0;i<4;i++){float f=float(i);float a=mix(.30,.52,pbH(160.+f)),b=mix(.26,.52,pbH(170.+f));float y=mix(a,b,uv.x+.5)-.10*(1.-4.*uv.x*uv.x)*(.4+pbH(180.+f))+.05;c=mix(c,hz*.12,pbC(abs(uv.y-y)-.0022-.0012*f*.5)*.9);}
  pbSigns(c,d,uv,0.,0.,H,hz);
  // steam from a grating, and drizzle
  float sx=pbH(190.)<.5?-.36:.37;vec2 sp=uv-vec2(sx,-.5);float wd=.05+.20*sp.y;float stm=smoothstep(wd,0.,abs(sp.x+.06*sin(sp.y*7.+uTime*.5)*sp.y*2.))*fb(vec2(sp.x*9.,sp.y*6.-uTime*.35))*smoothstep(.95,.1,sp.y);
  c=mix(c,hz*1.6+(sx<0.?g1:g2)*.075,clamp(stm*1.25,0.,.72));
  float rn=hs(vec2(floor((uv.x+uv.y*.10)*170.),floor(uv.y*9.+uTime*14.)));c+=(hz*.5+.006)*step(.965,rn)*smoothstep(.0,.3,fract(uv.y*9.+uTime*14.));
  return c;}
// One arm: a logarithmic spiral. Everything on it (width, suckers) grows with the radius, as it does on the animal.
// p centred on the curl, a = radius at phi 0, b growth, w width ratio, t0..t1 the turns that exist
void pbArm(inout vec3 c,vec2 p,vec2 uv,float a,float b,float w,float ph,float hd,float t0,float t1,vec3 skin,float fog,vec3 hz,float id){
  p.x*=hd;float r=length(p)/a;if(r<.02)return;float t=atan(p.y,p.x)-ph,k=(log(r)/b-t)/(2.*PI);
  for(int j=0;j<2;j++){ // the two nearest windings, inner one on top
    float f=t+2.*PI*(floor(k)+(j==0?1.:0.));if(f>t1)continue;
    float g=clamp(f,t0,t1),R=exp(b*g),dr=r-R;float tp=smoothstep(t0,t0+3.2,g);float W=w*R*(.30+.70*tp);
    if(f<t0){vec2 e=vec2(cos(t0+ph),sin(t0+ph))*R*a;dr=length(p-e)/a;}
    float s=dr/W;float d=(abs(dr)-W)*a;
    float sdw=(length(vec2(dr))-W*1.5)*a;c*=mix(1.,.55,smoothstep(.02,-.02,sdw)*(1.-fog)*step(0.,d)*step(t0,f));
    if(d>.006)continue;s=clamp(s,-1.,1.);
    vec2 er=p/max(length(p),1e-4);er.x*=hd;float nz=sqrt(max(1.-s*s,.0));vec3 n=normalize(vec3(er*s,nz+.12));
    float mot=fb(vec2(g*2.4+id,s*1.6+3.)*2.);vec3 al=skin*(.45+1.*mot);al=mix(al,skin.brg*1.1+skin*.5,smoothstep(.56,.70,mot)*.55);
    float un=smoothstep(.05,-.35,s);al=mix(al,vec3(.42,.24,.22)*.75+skin*.6,un*.75);           // pale underside, towards the inside of the curl
    n.xy+=(vec2(ns(uv*90.+id),ns(uv*90.+id+30.))-.5)*.35;n=normalize(n);
    vec3 L=pbLit(uv,n);vec3 k3=al*L*1.5;k3+=pbKey()*pbSp(uv,n,22.)*.10+uRimC*pow(max(1.-nz,0.),2.5)*max(dot(n.xy,pbR),0.)*.10;
    // suckers: one bold row, one half hidden behind the edge
    for(int q=0;q<2;q++){float sp=w*(q==0?.80:.80),sr=q==0?-.38:-.90,rad=(q==0?.33:.26)*(.35+.65*tp);float gi=g/sp+(q==0?0.:.5);vec2 u=vec2((fract(gi)-.5)*sp/w,(s-sr)*(q==0?1.12:1.5));float rr=length(u);
      if(rr<rad+.12){vec3 sc=vec3(.60,.38,.33)*.66+skin*.45;float lit=.70+.8*smoothstep(-rad,rad,dot(u,vec2(.3,-1.)));vec3 kk=sc*L*1.9*lit;kk=mix(kk,sc*L*.16,smoothstep(rad*.66,rad*.40,rr));kk+=pbKey()*.05*smoothstep(rad*.30,.0,length(u-vec2(.10,-.55)*rad));
        k3*=mix(.40,1.,smoothstep(rad-.02,rad+.12,rr));k3=mix(k3,kk,smoothstep(rad+.04,rad-.03,rr));}}
    k3=pbOwn(k3,skin+vec3(.03),.60*(1.-.4*un));k3*=.55+.45*smoothstep(-1.,-.1,s);
    c=mix(c,mix(k3,hz,fog),pbC(d));
  }}
vec3 pbDeep(vec2 uv){
  vec3 lt=pbKey(),hz=pbHaze(uv);float fl=pbFlip(1.);vec2 q=vec2(uv.x*fl,uv.y);
  vec2 k=pbKP()*vec2(.8,1.);float up=smoothstep(-.65,.70,uv.y+uv.x*k.x*.5);
  vec3 sea=mix(vec3(.004,.030,.044),vec3(.004,.022,.050),pbH(2.));sea=mix(sea,sea*(.4+pbHue(uKeyC)*1.2),.15);float nr=1.-smoothstep(.25,.95,length(uv-pbK));nr*=smoothstep(-.2,.3,uKeyC.r-uKeyC.b);sea*=1.-.80*nr; // close to a warm lamp the water still has the lamp's colour
  vec3 c=mix(sea*.24+hz*.04,sea*1.35+hz*.12,up*up);
  // light coming down through the surface
  vec2 so=vec2(k.x*.75+.05,1.05);vec2 dd=uv-so;float an=atan(dd.x,-dd.y);float sh=ns(vec2(an*12.+uTime*.05,uSeed))*.65+ns(vec2(an*27.-uTime*.08,uSeed+4.))*.35;
  float ray=smoothstep(.35,.78,sh)*smoothstep(1.70,.35,length(dd));vec3 rc=mix(lt,lt.brg*.0+pbLu(lt)*vec3(.06,1.,1.12),.88-.70*nr);
  c+=rc*(.034*ray+.020*smoothstep(1.05,.45,length(dd)));
  vec2 cp=vec2(uv.x*7.,uv.y*17.-uTime*.3);float ca=abs(sin(cp.x*2.+3.*ns(cp)+uSeed)+sin(cp.y+4.*ns(cp*.7+9.)));c+=rc*.030*smoothstep(.45,.0,ca)*smoothstep(.36,.54,uv.y);
  vec3 fogc=c;
  float gr=-.32+.12*fb(vec2(uv.x*5.+uSeed,1.))+.10*abs(uv.x);c=mix(c,c*.40+sea*.1,smoothstep(.014,-.014,uv.y-gr));
  float w1=.06*sin(uTime*.35),w2=.07*sin(uTime*.28+2.);float col=pbH(3.);
  vec3 sk=col<.4?vec3(.42,.075,.075):col<.7?vec3(.20,.10,.30):vec3(.38,.17,.05);
  // arms, far to near; the second hangs down between the ears
  for(int i=0;i<5;i++){vec4 g;vec3 m;float ph,hd=-1.;vec3 k=sk; // g: centre, size, growth; m: width, last turn, fog
    if(i==0){g=vec4(-.13,.20,.17,.22);m=vec3(.17,7.4,.80);ph=PI*.5-6.2+w1;k*=.6;}
    else if(i==1){g=vec4(.02+.05*(pbH(9.)-.5),.405,.072,.23);m=vec3(.25,5.6,.45);ph=PI*.5-5.+w1;k*=.8;hd=1.;}
    else if(i==2){g=vec4(.325+.06*pbH(13.),-.33+.07*pbH(14.),.080+.03*pbH(15.),.22);m=vec3(.24,6.1,.36);ph=-PI*.5-4.8+w2;k*=.8;}
    else if(i==3){g=vec4(.400+.03*pbH(4.),.15+.09*pbH(5.),.105+.030*pbH(12.),.235);m=vec3(.285,6.4,.06);ph=-5.2+w1+.9*pbH(6.);k*=.8;hd=1.;}
    else{g=vec4(-.430+.03*pbH(10.),-.13+.13*pbH(7.),.115+.030*pbH(11.),.235);m=vec3(.285,6.3,.0);ph=PI+.5-5.2+w2+.6*pbH(8.);k*=.72;}
    pbArm(c,q-g.xy,uv,g.z,g.w,m.x,ph,hd,-9.,m.y,k,m.z,fogc*.58,3.+4.*float(i));}
  // plankton and bubbles
  for(int i=0;i<3;i++){float f=float(i),g=22.-6.*f;vec2 p=uv*g+vec2(uSeed+f*9.,-uTime*.12*(f+1.));vec2 id=floor(p),fr=fract(p)-.5;float h=hs(id+f*31.);if(h>.80){vec2 o=(vec2(hs(id+3.),hs(id+7.))-.5)*.6;float d=length(fr-o)/g;c+=(rc*.10+vec3(.01,.05,.05))*smoothstep(.0045+.001*f,.0,d)*(.4+h);}}
  for(int i=0;i<11;i++){float f=float(i);float col=i<6?0.:1.;float yy=fract(pbH(200.+f)+uTime*(.03+.02*pbH(210.+f)));vec2 o=vec2((col<.5?.335:-.33)+.06*(pbH(220.+f)-.5)*(1.+yy)+.012*sin(uTime*2.+f*3.+yy*14.),yy*1.1-.55);float r=.007+.015*pbH(230.+f)*pbH(231.+f);
    float d=length(q-o)-r;float rim=smoothstep(.0045,.0,abs(d));vec2 u=(q-o)/r;c=mix(c,c*.85+rc*.03,step(d,0.));c+=(rc*.16+vec3(.02,.06,.07))*rim*(.35+.65*smoothstep(-.5,1.,u.y))+rc*.35*smoothstep(.55,.15,length(u-vec2(k.x*fl*.55,.42)));}
  return c;}
vec3 pbInterf(vec2 uv){
  float s=uTail>0?-1.:pbSide();vec2 q=vec2(uv.x*-s,uv.y);   // the source stands on the key side, unless a tail would hide the slits; q.x grows downstream
  vec3 hz=pbHaze(uv),lt=mix(pbTube(uKeyC,vec3(1.,.60,.16)),vec3(1.),.08);float bx=-.365,sx=.372,la=.054-.008*pbH(1.);
  vec2 A=vec2(bx,.255+.02*pbH(2.)),B=vec2(bx,.015+.02*pbH(2.));float t=uTime*1.4;
  // the laboratory in the dark: a panelled wall
  vec3 c=hz*.55*(.75+.5*fb(uv*vec2(4.,3.)));vec2 pw=vec2(uv.x*3.3+.4,uv.y*2.1+.1);vec2 pf=abs(fract(pw)-.5);c*=1.-.35*smoothstep(.465,.495,max(pf.x,pf.y));c+=hz*.18*smoothstep(.455,.47,pf.y)*step(fract(pw.y),.5);
  // two waves and their sum
  float r1=length(q-A),r2=length(q-B),k=2.*PI/la;float dn=smoothstep(bx,bx+.02,q.x)*smoothstep(sx+.12,sx-.02,q.x);
  float en=pbQ(cos(k*(r1-r2)*.5));float dust=.45+.9*fb(vec2(q.x*7.-uTime*.05,q.y*7.+uSeed))*(.6+.8*ns(q*46.+uTime*.1));
  float fade=1./(.55+1.7*min(r1,r2));float env=exp(-pbQ((q.y-.135)/(.16+.62*max(q.x-bx,0.))));
  float w1=pow(.501+.499*cos(k*r1-t),3.)/(.55+2.4*r1),w2=pow(.501+.499*cos(k*r2-t),3.)/(.55+2.4*r2);
  float nr=smoothstep(.42,.10,min(r1,r2));float field=mix(.35,1.1,nr)*max(w1,w2)+1.1*sqrt(w1*w2);
  vec3 E=lt*(pbLu(pbKey())*.5/max(pbLu(lt),.05)+.55);
  c+=E*dn*env*(en*.052*fade*dust+field*.085*(mix(.12,.75,nr)+.80*en));
  // before the wall: the lamp's plane waves
  float pre=smoothstep(bx,bx-.015,q.x)*smoothstep(.26,.10,abs(q.y-.135));c+=E*pre*(.055+.10*pow(.501+.499*cos(k*q.x-t),4.))*dust;
  // the screen, seen at a slant: grains arrive one by one and add up to bands
  float u=(q.x-sx)/(.5-sx+.03),pp=mix(.80,1.12,u);vec2 sp=vec2(u,(q.y-.10)/pp);float ed=max(max(-u,u-1.05)*.15,abs(sp.y-.02)-.425);
  c*=mix(1.,.55,smoothstep(.02,-.0,ed)*step(0.,ed));
  if(ed<.004){float yy=sp.y+.10;float a1=length(vec2(sx,yy)-A),a2=length(vec2(sx,yy)-B);float I=pbQ(cos(k*(a1-a2)*.5))*exp(-pbQ((yy-.135)/.40));
    vec3 al=vec3(.34,.32,.30)*(.7+.4*fb(vec2(u*5.,sp.y*14.)));vec3 sc=al*(pbLit(uv,normalize(vec3(s*.7,0.,.6)))*.30+hz*.8);
    vec2 g=vec2(floor(u*22.),floor(sp.y*128.));float gr=step(hs(g+floor(uSeed)),I*1.02);sc+=E*(I*.16+gr*I*.26)*(.75+.25*u);
    float fr=smoothstep(.012,.006,min(abs(abs(sp.y-.02)-.418),u*.13));sc=mix(sc,vec3(.09,.06,.045)*pbLit(uv,vec3(0,.4,.8))*1.4,fr);
    vec2 cr=vec2(u*8.,sp.y*40.);sc*=1.-.25*smoothstep(.45,.5,abs(fract(sp.y*10.)-.5))*step(.85,u);c=mix(c,sc,pbC(ed));}
  float leg=max(abs(q.x-.455-.0*q.y)-.007,q.y+.355);c=mix(c,vec3(.05,.045,.05)*pbLit(uv,vec3(.3,0,.9)),pbC(leg));
  // the wall with two slits: a brass plate seen at a slant, a mirror to the screen; a scale is engraved between the slits
  const float pwid=.092;float v=(q.x-bx+pwid)/pwid,pp2=mix(1.24,1.,v);float cy=.5*(A.y+B.y),y=(q.y-cy)/pp2,hs2=.5*(A.y-B.y);
  float bd=max(max(-v,v-1.)*pwid,abs(y+.02)-.44),sl=max(abs(abs(y)-hs2)-.0135,(abs(v-.50)-.36)*pwid);
  c*=mix(1.,.5,smoothstep(.02,.0,bd)*step(0.,bd)*step(v,.5));
  if(bd<.004){vec3 n=normalize(vec3(.55*-s,.05,.75));float br=ns(vec2(v*5.,y*210.))*.7+.6*ns(vec2(v*3.,y*9.));vec3 al=vec3(.42,.225,.075)*(.45+.75*br);al=mix(al,vec3(.05,.12,.09),smoothstep(.56,.74,fb(vec2(v*5.,y*12.)+uSeed))*.65);
    vec3 m=pbOwn(al*pbLit(uv,n)*1.0,al,.60);float edg=smoothstep(.10,.0,1.-v);m=mix(m,al*2.*pbLit(uv,normalize(vec3(-s,0.,.35))),edg);m*=mix(.35,1.,smoothstep(.0,.03,abs(v-.89)));
    float tk=max(abs(fract(y*40.)-.5)/40.-.0030,abs(v-.16)-(.05+.07*step(abs(fract(y*8.+.1)-.5),.12)));m*=mix(1.,.40,pbC(tk)*step(abs(y),hs2-.03));
    float bolt=length(vec2((v-.5)*pwid,abs(abs(y)-.245)))-.0105;m=mix(m*mix(1.,.5,smoothstep(.010,.0,bolt)),al*2.4*pbLit(uv,normalize(vec3((v-.5)*3.,.6,.8))),pbC(bolt));m*=mix(1.,.35,pbC(max(abs((v-.5)*pwid+(abs(y)-.245)*.8)-.0018,bolt)));
    m+=E*(.26*exp(-max(sl,0.)*42.)+.05*exp(-max(sl,0.)*12.));m=mix(m*.8,m,smoothstep(.0,.006,abs(sl-.006)));m=mix(E*1.15+.25,m,smoothstep(-.003,.004,sl));c=mix(c,m,pbC(bd));}
  {float lg=max(abs(q.x-bx+pwid*.45)-.009,q.y-cy+.47);c=mix(c,vec3(.06,.05,.05)*pbLit(uv,vec3(.3,0,.9)),pbC(lg)*step(.0,bd));}
  c+=E*(.20*exp(-length((q-A)*vec2(1.,1.3))*17.)+.20*exp(-length((q-B)*vec2(1.,1.3))*17.));
  // motes that happen to cross a beam
  for(int i=0;i<2;i++){float g=30.+16.*float(i);vec2 p=q*g+vec2(-uTime*.1,uTime*.06+uSeed);vec2 id=floor(p),o=(vec2(hs(id+2.),hs(id+5.))-.5)*.7;float d=length(fract(p)-.5-o)/g;c+=E*.35*smoothstep(.0045,.0,d)*step(.72,hs(id+11.))*(en*.8+.08)*dn*env;}
  return c;}
vec3 pbObserv(vec2 uv){
  float fl=pbFlip(1.);vec2 q=vec2(uv.x*fl,uv.y);vec3 hz=pbHaze(uv),c;
  // dome seen from inside: meridians meet at the zenith, a wide slot stands open on the left
  vec2 Z=vec2(.10,1.06),v=q-Z;float an=atan(v.x,-v.y),r=length(v*vec2(1.,1.05));const float E0=-.92,E1=.10;float hy=q.y+.16-.10*(q.x+.1)*(q.x+.1);
  float sl=max(max(E0-an,an-E1)*r,-hy);                                             // <0 : open sky
  vec3 warm=vec3(1.,.50,.16);
  if(sl<.004){
    float mw=fb(vec2(dot(q,vec2(.8,.6))*3.+uSeed,dot(q,vec2(-.6,.8))*7.));float bd=exp(-pbQ(dot(q-vec2(-.28,.30),vec2(-.55,.83))*4.2+.6*(mw-.5)));
    vec3 nk=mix(vec3(.004,.007,.020),vec3(.012,.022,.055),smoothstep(.55,-.15,q.y))+hz*.16;c=nk+(vec3(.012,.014,.040)+uBackC*.012+pbKey()*.003)*bd*smoothstep(.28,.75,mw)*1.4;
    c+=pbKey()*.012*exp(-max(q.y+.12,0.)*7.);
    for(int i=0;i<3;i++){float f=float(i),g=26.-6.*f;vec2 p=q*g+f*17.+floor(uSeed),id=floor(p);float h=hs(id+f*5.);if(h>.70-.18*bd){vec2 o=(vec2(hs(id+1.),hs(id+2.))-.5)*.7;float d=length(fract(p)-.5-o)/g;float tw=.75+.25*sin(uTime*3.+h*90.);float m=pow(hs(id+8.),3.);c+=mix(vec3(.75,.85,1.),vec3(1.,.80,.55),step(.7,hs(id+4.)))*smoothstep(.0052,.0010,d)*(.10+.75*m)*tw;}}
    // constellations that are not in the catalogue: a cat, or a question and an exclamation
    vec2 o=vec2(-.372,.335);float k=.090;bool qe=pbH(7.)>.62;vec2 P[8]=vec2[8](vec2(-1.,.0),vec2(-.86,1.02),vec2(-.34,.52),vec2(.34,.56),vec2(.92,1.06),vec2(1.,.05),vec2(.42,-.72),vec2(-.46,-.70));
    if(qe){P[0]=vec2(-1.,.50);P[1]=vec2(-.72,1.);P[2]=vec2(-.18,1.);P[3]=vec2(.06,.52);P[4]=vec2(-.38,.12);P[5]=vec2(-.45,-.28);P[6]=vec2(.82,1.05);P[7]=vec2(.70,-.22);}
    float ln=9.,st=9.;for(int i=0;i<8;i++){vec2 a=o+k*P[i],b=o+k*P[(i+1)%8];vec2 e=normalize(b-a)*.012;if(!qe||(i!=5&&i!=7))ln=min(ln,pbSg(q,a+e,b-e));st=min(st,length(q-a)-.0010-.0025*pbH(60.+float(i)));}
    c+=vec3(.30,.42,.62)*.34*smoothstep(.0048,.0012,ln);c+=vec3(.9,.95,1.)*(1.1*smoothstep(.0050,.0,st)+.12*exp(-max(st,0.)*90.));
    float ey=min(length(q-o-k*(qe?vec2(-.48,-.74):vec2(-.40,-.08))),length(q-o-k*(qe?vec2(.66,-.72):vec2(.42,-.06))));c+=vec3(1.,.72,.06)*(1.2*smoothstep(.0085,.0035,ey)+.28*exp(-ey*85.));
  }else{
    float g=(an-E1)/.150,i=floor(g),f=fract(g)-.5;float lat=r*4.2,li=floor(lat),lf=fract(lat)-.5;float ed=min(.5-abs(f),.5)*.150*r;
    vec3 al=mix(vec3(.150,.095,.060),vec3(.060,.090,.095),.50)*(.55+.6*hs(vec2(i,li)+3.)*.6+.55*fb(q*vec2(11.,7.)));al*=1.-.35*smoothstep(.45,.7,ns(vec2(an*40.,r*5.)));
    vec3 n=normalize(vec3(-.55*fl*sign(an),-.35,.75));vec3 L=pbLit(uv,n);
    vec3 lampP=warm*.34/(1.+26.*dot(q-vec2(.44,-.12),q-vec2(.44,-.12)));L+=lampP;
    c=al*L*1.35;c*=mix(.42,1.,smoothstep(.0,.006,abs(abs(lf)-.5)/4.2));
    float rv=length(vec2(ed-.014,(abs(fract(r*21.)-.5))/21.));c+=al*L*1.1*smoothstep(.0055,.002,rv);
    float rb=ed-.0085;vec3 ir=vec3(.16,.125,.11)*(pbLit(uv,normalize(vec3(-.4*fl+f*2.*fl,-.2,.7)))+lampP)*1.7;c=mix(c*mix(.5,1.,smoothstep(.0,.014,rb)),ir,pbC(rb));
    c=mix(c,hz*.9,.12);
    c*=mix(.45,1.,smoothstep(.0,.05,sl));vec3 rim=vec3(.42,.24,.09)*(pbLit(uv,normalize(vec3(-.6*fl,.1,.6)))+lampP)*1.35;c=mix(c,rim,pbC(abs(sl-.012)-.009));c*=mix(1.,.4,smoothstep(.006,.0,abs(sl-.022)));
  }
  // gallery with a railing running round the wall
  {float y=q.y+.205-.16*q.x*q.x;vec3 L=pbLit(uv,vec3(0,.3,.9));float dk=y;if(dk<.0){vec3 w=vec3(.070,.045,.040)*(.6+.8*fb(vec2(q.x*30.,q.y*5.)));vec3 lp=warm*.30/(1.+22.*dot(q-vec2(.44,-.12),q-vec2(.44,-.12)));c=mix(w*(L+lp)*.8,hz*.6,.25);c*=mix(1.,.35,smoothstep(-.05,.0,dk));}
   float ra=min(abs(y-.0)-.0065,abs(y-.080)-.0045);float po=max(abs(fract(q.x*13.)-.5)/13.-.0022,max(-y,y-.08));vec3 b=vec3(.52,.30,.10)*(L*1.1+warm*.10/(1.+30.*dot(q-vec2(.44,-.12),q-vec2(.44,-.12))));c=mix(c,b*.65,pbC(po)*.9);c=mix(c,b*(1.+.4*step(.05,y)),pbC(ra));
   vec2 l=q-vec2(.44,-.095);float gl=exp(-length(l)*24.);c+=warm*gl*.35;c=mix(c,vec3(1.,.62,.24),pbC(length(l*vec2(1.,.8))-.011));}
  // the great refractor, aimed at the constellation
  {vec2 A=vec2(-.455,-.52),B=vec2(-.372,.150);vec2 ax=normalize(B-A);vec2 p=vec2(dot(q-A,vec2(ax.y,-ax.x)),dot(q-A,ax));float T=length(B-A),t=p.y/T;
    float w=t<.30?.030:t<.36?mix(.030,.050,(t-.30)/.06):t<.86?.050:.060;w=mix(w,.066,smoothstep(.955,.96,t));
    float ring=min(min(abs(t-.375),abs(t-.62)),abs(t-.85));float rg=smoothstep(.016,.012,ring);w+=.0055*rg;float d=max(abs(p.x)-w,abs(p.y-T*.5)-T*.5);
    float shd=max(abs(p.x-.022)-w,abs(p.y-T*.5+.02)-T*.5);c*=mix(1.,.55,smoothstep(.02,-.01,shd));
    // fork and hour circle behind the tube
    vec2 g=q-vec2(-.425,-.255);float gr=length(g),ga=atan(g.y,g.x);float wh=abs(gr-.092)-.013-.004*step(0.,sin(ga*34.+uTime*.05));float sp=max(abs(sin(ga*2.5))*gr-.007,gr-.085);vec3 gn=normalize(vec3(g.x*fl,g.y,.05));vec3 gm=vec3(.40,.20,.09)*pbLit(uv,gn)*1.2;
    c=mix(c,gm*.8,pbC(min(wh,sp)));
    if(d<.005){float u=clamp(p.x/w,-1.,1.);vec3 n=normalize(vec3(u*ax.y*fl,-u*ax.x*.5+.1,sqrt(max(1.-u*u,0.))+.12));vec3 br=mix(vec3(.62,.33,.09),vec3(.075,.095,.085),step(.40,t)*step(t,.60)+step(.64,t)*step(t,.83));br=mix(br,vec3(.85,.50,.15),rg);
      float wear=fb(vec2(p.x*24.,p.y*60.));br*=.65+.7*wear;vec3 k=br*pbLit(uv,n)*1.45+mix(vec3(1.,.8,.45),vec3(1.),.2)*pbKey()*pbSp(uv,n,26.)*.17+uRimC*.03*pow(abs(u),6.)*step(0.,u*fl*uRimD.x);
      k+=br*warm*.05*max(u,0.);k*=mix(.45,1.,smoothstep(.0,.008,abs(ring-.018)));c=mix(c,pbOwn(k,br+.01,.3),pbC(d));}
    // objective: we just see the glass
    vec2 e=vec2(p.x/.060,(p.y-T)/.017);float el=(length(e)-1.)*.017;c=mix(c,vec3(.80,.48,.16)*pbLit(uv,vec3(0,.7,.7))*1.6,pbC(el-.0035));vec3 gc=mix(vec3(.01,.02,.05),vec3(.16,.26,.42),smoothstep(-.6,1.,e.x*-.5+e.y*.6))+pbKey()*.10*smoothstep(.35,.0,length(e-vec2(-.4,.2)));c=mix(c,gc,pbC(el+.002));
    // finder
    vec2 f=p-vec2(.074,T*.70);float fd=max(abs(f.x)-.012-.004*step(.085,abs(f.y-.0)),abs(f.y)-.105);float fu=f.x/.013;c=mix(c,vec3(.75,.42,.12)*pbLit(uv,normalize(vec3(fu*fl,.1,.8)))*(1.1+.8*smoothstep(.5,.0,abs(fu+.3))),pbC(fd));
    float br=max(abs(abs(f.y)-.055)-.005,max(-f.x-.03,f.x));c=mix(c,vec3(.35,.2,.08)*pbLit(uv,vec3(0,0,1)),pbC(br)*step(.0,d));}
  // armillary sphere on the gallery
  {vec2 o=vec2(.415,-.315),p=(q-o)*rt(.35);float R=.088;float d1=abs(length(p)-R)-.0052,d2=abs(length(p/vec2(1.,.34))-R)*.42-.0038,d3=abs(length(p/vec2(.36,1.))-R)*.44-.0034,d4=abs(length(p*rt(.8)/vec2(1.,.55))-R)*.62-.0030;float s0=min(max(abs(q.x-o.x)-.007,abs(q.y-o.y+.150)-.062),pbB(q-o+vec2(0,.205),vec2(.05,.012)));
    vec3 n=normalize(vec3(p.x*fl,p.y,.06)/R*.09);vec3 b=vec3(.85,.47,.13)*(pbLit(uv,n)*1.15+warm*.05)+vec3(1.,.8,.4)*pbKey()*pbSp(uv,n,8.)*.05;
    c*=mix(1.,.72,smoothstep(.01,-.01,length(p)-R));c=mix(c,b*.55,pbC(d3));c=mix(c,b*.8,pbC(d4));c=mix(c,b*(.7+.5*step(p.y,0.)),pbC(d2));c=mix(c,b,pbC(min(d1,s0)));c=mix(c,b*1.3+warm*.05,pbC(length(p)-.017));}
  return c;}
float pbTassel(vec2 p,float s){p/=s;float k=length(p-vec2(0,.0))-.30,b=max(abs(p.x)-.16,abs(p.y+.32)-.10),sk=max(abs(p.x)-mix(.24,.40,clamp((-p.y-.4)/1.3,0.,1.)),max(p.y+.40,-p.y-1.72-.06*sin(p.x*40.)));return min(min(k,b),sk)*s;}
vec3 pbGold(vec2 uv,vec2 p,float s,vec3 L){float th=.55+.75*step(.5,fract(p.x/s*5.))*step(p.y/s,-.4)+.35*step(-.4,p.y/s);vec3 n=normalize(vec3(p.x/s*1.6,.2,.8));return vec3(.80,.42,.07)*(pbLit(uv,n)*1.25+L)*th+vec3(1.,.75,.3)*pbKey()*pbSp(uv,n,12.)*.10;}
vec3 pbTheatre(vec2 uv){
  float ss=uv.x<0.?-1.:1.,ax=abs(uv.x);vec3 hz=pbHaze(uv),c;
  float hue=pbH(1.);vec3 vel=hue<.62?vec3(.50,.030,.040):hue<.82?vec3(.24,.035,.22):vec3(.035,.17,.13);
  // footlights
  vec3 fw=vec3(1.,.56,.20);float fx=1e3;float flick=1.+.05*sin(uTime*11.);vec3 foot=fw*flick*.30*exp(-(uv.y+.46)*4.2)*(.55+.45*smoothstep(.05,.40,ax));
  // the house curtain, closed, far behind
  {float x=uv.x*30.+1.2*sin(uv.x*9.+uSeed)+.25*sin(uTime*.4+uv.x*6.);float h=sin(x)*.75+.35*sin(x*2.1+1.),dx=cos(x)*.75+.73*cos(x*2.1+1.)*.5;vec3 n=normalize(vec3(-dx*.95,.05,.7));
   float sp=exp(-dot((uv-vec2(0,.12))*vec2(1.,.85),(uv-vec2(0,.12))*vec2(1.,.85))*7.);vec3 L=pbLit(uv,n)*(.40+.55*sp)+foot*.30*max(n.z-.2,0.);
   c=vel*.80*L*(.35+.65*smoothstep(-1.05,.55,h))*(.75+.5*fb(uv*vec2(40.,7.)));c=mix(c,hz*.8,.26);}
  // stage boards
  if(uv.y<-.365){float z=.30/(-uv.y+.02);float bd=uv.x*z*9.;vec3 w=vec3(.21,.105,.045)*(.5+.5*hs(vec2(floor(bd),1.))+.5*ns(vec2(bd*2.,z*30.)));w*=mix(.4,1.,smoothstep(.0,.07,abs(fract(bd)-.5)*-1.+.5));vec3 k=w*(pbLit(uv,vec3(0,.8,.5))*.8+foot*1.1);c=mix(k,c*.5,smoothstep(-.385,-.365,uv.y));}
  // drapes, swept aside and tied
  float yt=-.115,up=clamp((uv.y-yt)/(.52-yt),0.,1.),dn=clamp((yt-uv.y)/.36,0.,1.);
  float I=uv.y>yt?.418-.235*pow(up,1.45):.418-.085*sqrt(dn)*(1.-.25*dn),O=uv.y>yt?.500+.20*pow(up,1.1):.500+.09*sqrt(dn);I+=.004*sin(uTime*.5+uv.y*5.+ss);
  float t=(ax-I)/(O-I);float e=I-ax;
  c*=mix(1.,.38,smoothstep(.045,.0,e)*step(0.,e));
  if(e<.004&&uv.y>-.47){float ph=t*(4.6+.6*ss)*2.*PI+ss*1.3+1.3*up*sin(t*3.);float h=sin(ph)*.8+.3*sin(ph*2.+.7+uv.y*4.),dx=cos(ph)*.8+.45*cos(ph*2.+.7+uv.y*4.);vec3 n=normalize(vec3(-dx*ss*.95,.18*(uv.y>yt?-1.:1.)*.8,.62));
    float nap=.72+.55*fb(vec2(t*36.,uv.y*16.+t*9.));vec3 L=pbLit(uv,n)*.92+foot*(.25+.9*max(-n.y*.0+n.z*.6+abs(n.x)*.4,0.));float oc=.16+.84*smoothstep(-1.,.45,h);
    vec3 k=vel*L*oc*nap;k+=vel*(pbKey()*.10*pow(max(1.-n.z,0.),1.6)*max(n.x*sign(uKeyD.x+1e-3),0.)+uRimC*.07*pow(max(1.-n.z,0.),1.6)*max(n.x*sign(uRimD.x),0.));  // the nap lights up at its edges
    float cr=smoothstep(.09,.0,abs(uv.y-yt));k*=mix(1.,.62+.5*sin(uv.y*120.+t*7.)*.4,cr);
    float hem=smoothstep(.010,.004,abs(-e-.011));k=mix(k,vec3(.70,.36,.06)*(pbLit(uv,vec3(0,.2,.9))+foot*.6)*(.55+.7*step(.5,fract(uv.y*46.))),hem);c=mix(c,pbOwn(k,vel,.30*(1.-hem)),pbC(e));}
  // tieback rope and its tassel
  {vec2 p=vec2(ax,uv.y)-vec2(.46,yt-.028*cos((ax-.46)*22.));float r=abs(p.y)-.0125;float tw=fract((p.x*1.+p.y*1.2)*46.);vec3 n=normalize(vec3((tw-.5)*ss,p.y*60.,.7));vec3 g=vec3(.85,.45,.08)*(pbLit(uv,n)*1.35+foot*.45)*(.45+.75*smoothstep(.0,.35,tw));if(ax>I-.010){c*=mix(1.,.5,smoothstep(.014,.0,r)*step(0.,r));c=mix(c,g,pbC(r));}
   vec2 a=vec2(ax-.428,uv.y-yt+.052);a*=rt(.05*sin(uTime*1.1+ss));float d=pbTassel(a,.062);c*=mix(1.,.55,smoothstep(.016,.0,d)*step(0.,d));c=mix(c,pbGold(uv,vec2(a.x*ss,a.y),.062,foot*.5),pbC(d));}
  // valance: swags, bullion fringe, two tassels, gilt pelmet
  {float cx=ax<.345?0.:.69,dx=(ax-cx)/.345;float sag=(1.-dx*dx)*.105,yb=.448-sag-.02;float d=yb-uv.y;c*=mix(1.,.42,smoothstep(.055,.0,d)*step(0.,d));
   float fr=max(-(uv.y-yb+.030+.004*sin(ax*190.)),uv.y-yb);vec3 L=pbLit(uv,vec3(0,-.25,.9))+foot*.18;c=mix(c,vec3(.78,.41,.07)*L*(.40+.95*step(.45,fract(uv.x*62.)))*1.15,pbC(fr));
   if(d<.004){float v=(uv.y-yb)/(.50-yb);float ph=(uv.y+sag*.86)*62.+dx*dx*2.2;float h=sin(ph)+.3*sin(ph*2.3);vec3 n=normalize(vec3(-dx*.35*(cx>0.?ss:ss),-cos(ph)*.75,.65));vec3 k=vel*(pbLit(uv,n)*.95+foot*.12)*(.25+.75*smoothstep(-1.,.6,h))*(.75+.5*fb(uv*vec2(12.,50.)));k*=mix(.45,1.,smoothstep(1.,.80,abs(dx)));float br=smoothstep(.0065,.003,abs(uv.y-yb-.006));k=mix(pbOwn(k,vel,.30),vec3(.85,.46,.08)*L*1.3,br);c=mix(c,k,pbC(d));}
   vec2 a=vec2(ax-.345,uv.y-.425);a*=rt(.04*sin(uTime*.9+ss*2.));float ts=pbTassel(a,.075);c*=mix(1.,.5,smoothstep(.02,.0,ts)*step(0.,ts));c=mix(c,pbGold(uv,vec2(a.x*ss,a.y),.075,foot*.25),pbC(ts));
   float pm=.468-uv.y;vec3 g=vec3(.62,.33,.07)*pbLit(uv,normalize(vec3(0,(uv.y-.484)*50.,.6)))*(.8+.5*step(.5,fract(uv.x*17.))*step(.476,uv.y))*1.2;c=mix(c,g,pbC(pm));c*=mix(1.,.5,smoothstep(.006,.0,abs(pm)));}
  // lip of the stage and the shell lamps
  {float lip=uv.y+.455+.004*sin(uv.x*3.);vec3 w=vec3(.30,.15,.06)*(.6+.7*ns(vec2(uv.x*14.,uv.y*160.)))*(pbLit(uv,vec3(0,.3,.8))*.7+fw*.03);c=mix(c,w,pbC(lip));
   for(int i=0;i<2;i++){float x=.352+.098*float(i);vec2 p=vec2(ax-x,uv.y+.452);float d=max(length(p*vec2(1.,.92))-.030,-p.y);float a=atan(p.x,p.y);vec3 m=vec3(.52,.27,.07)*(pbLit(uv,normalize(vec3(p.x*ss*14.,.4,.6)))*1.1)*(.55+.7*smoothstep(-.4,.7,cos(a*9.)));c+=fw*flick*.085*exp(-length(p-vec2(0,.036))*17.);c=mix(c,m,pbC(d));c=mix(c,fw*1.15+vec3(.05,.10,.06),smoothstep(.0075,.0035,abs(length(p*vec2(1.,.92))-.030))*step(.014,p.y)*.9);}}
  // follow spot with dust in it
  {vec2 k=pbKP()*1.35,a=normalize(vec2(0,.05)-k),p=uv-k;float l=dot(p,a),w=abs(dot(p,vec2(a.y,-a.x)));float b=smoothstep(.10+.20*l,.02+.12*l,w);c+=pbKey()*.013*b*(.6+.8*fb(p*7.+uTime*.05))*smoothstep(1.5,.2,l);}
  return c;}
// a leaf: base at the origin, tip at (1,0). kind 0 banana, 1 monstera, 2 fern
void pbLeaf(inout vec3 c,vec2 uv,vec2 o,float an,float len,float bend,int kind,float id,float fog,vec3 lp,vec3 lc,float mir){
  vec2 p=(vec2(uv.x*mir,uv.y)-o)*rt(-an)/len;if(dot(p,p)>2.4)return;p.y+=bend*p.x*p.x;float x=p.x,y=p.y,ay=abs(y);
  float w;if(kind==0)w=.165*pow(max(sin(PI*pow(clamp(x,0.,1.),.75)),0.),.55);else if(kind==1)w=.46*pow(max(sin(PI*pow(clamp(x*.92+.08,0.,1.),.62)),0.),.62)*(1.-.10*x);else w=.20*pow(max(sin(PI*pow(clamp(x,0.,1.),.60)),0.),.8);
  float d=max(ay-w,max(-x,x-1.));
  float vn=kind==0?26.:kind==1?5.2:17.,sl=kind==0?.55:kind==1?.62:.45;float v=(x-ay*sl)*vn+hs(vec2(id,1.))*3.;float vf=abs(fract(v)-.5)/vn;
  if(kind==1){float cut=.5/vn-vf;float i=floor(v);cut=(cut-.030*smoothstep(.10,.40,ay/max(w,.01)*.40)*(1.1+hs(vec2(i,id+sign(y)))));if(ay>w*.42)d=max(d,-cut);float hol=length(vec2((fract(v)-.5)/vn,(ay-w*.27)*.55))-.020;if(hs(vec2(i,id+sign(y)*2.+5.))>.25)d=max(d,-hol);}
  if(kind==0){float i=floor(v*.23+id);float tear=(.5-abs(fract(v*.23+id)-.5))/vn*4.3-.012;if(hs(vec2(i,id))>.55&&ay>w*.45)d=max(d,-tear);}
  if(kind==2)d=max(d,(vf-.5/vn*(.92-.55*ay/max(w,.01)))*.8);
  float st=max(ay-.010-.012*step(kind==1?0.:9.,x)*0.,max(x-.96,-x-.45));                           // stalk and midrib
  float D=d*len;c*=mix(1.,.34,smoothstep(.028,.0,D)*step(0.,D)*(1.-fog*1.4));
  float a=min(D,st*len);if(a>.004)return;
  vec2 e=vec2(uv.x*mir,uv.y)-lp.xy;float side=sign(y);
  vec3 nl=normalize(vec3(-(.10+.5*x*0.),side*.34+cos(v*2.*PI)*.13*side,.80));vec2 nw=rt(-an)*nl.xy;vec3 n=vec3(nw.x*mir,nw.y,nl.z);
  float age=hs(vec2(id,4.4));vec3 al=mix(vec3(.055,.25,.075),vec3(.12,.27,.045),age)*(.80+.36*fb(p*vec2(5.,7.)+id));al=mix(al,vec3(.24,.17,.05),smoothstep(.62,.8,ns(p*7.+id))*.4*age+smoothstep(.02,.0,-d)*.25);
  float rib=smoothstep(.14/vn,.02/vn,abs(.5/vn-vf));if(kind!=2)al=mix(al,al*1.9+vec3(.02,.03,.01),rib*(kind==0?.28:.55));al=mix(al,vec3(.16,.26,.09),smoothstep(.016,.008,ay));
  float ld=dot(e,e);vec3 l=normalize(vec3((lp.xy-vec2(uv.x*mir,uv.y))*vec2(mir,1.),.25));vec3 LL=lc*(max(dot(n,l)*.75+.25,0.))/(1.+17.*ld);
  vec3 k=al*(pbLit(uv,n)*1.05+LL+vec3(.05,.10,.06));k+=(pbKey()*pbSp(uv,n,16.)*.045+lc*.06*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),14.)/(1.+12.*ld));
  k*=.45+.55*smoothstep(-.02,.30,x);k+=al*(uRimC*.05+pbKey()*.03)*smoothstep(.012,.0,-D)*step(D,0.);k*=kind==1?1.22:kind==0?.80:1.;
  c=mix(c,mix(pbOwn(k,vec3(.10,.26,.06),.38),pbHaze(uv)*.7,fog),pbC(a));}
vec3 pbGreen(vec2 uv){
  float fl=pbFlip(-1.);vec2 q=vec2(uv.x*fl,uv.y);vec3 hz=pbHaze(uv),c;vec2 d=q-vec2(.04*(pbH(2.)-.5),-.06);
  const float W=1.12,EV=.66,RI=.95;float zw=W/max(abs(d.x),1e-4),z,u,ln;float zr=(1.+EV/RI)/max(abs(d.x)/W+d.y/RI,1e-4);bool roof=d.y*zw>EV;z=roof?zr:zw;bool back=z>5.;if(back)z=5.;
  vec2 P=d*z;vec2 lpos=vec2(.375,.235);vec3 lc=vec3(1.,.62,.24)*1.05*(1.+.03*sin(uTime*7.));float ld=length(q-lpos);
  // night outside: a moon behind wet glass, trees
  vec2 mo=vec2(-.30+.10*pbH(3.),.40);float tr=smoothstep(.02,-.10,uv.y-.02-.30*fb(vec2(uv.x*5.+uSeed,2.))-.16*abs(uv.x));
  vec3 nt=mix(hz*.80+vec3(.002,.018,.026),hz*.20+vec3(.001,.010,.009),tr);nt+=pbSat(uBackC*.10+uRimC*.012,1.2)*(exp(-length(q-mo)*5.5)*.55+.9*smoothstep(.062,.040,length(q-mo)))*(1.-.7*tr);
  // panes
  float gx,gy,sx,sy;if(back){gx=P.x/.40;gy=P.y/.44;sx=.40;sy=.44;}else if(roof){gx=z/.60;gy=length(vec2(W-abs(P.x),P.y-EV))/.50;sx=.60;sy=.50;}else{gx=z/.60;gy=(P.y-EV)/.56;sx=.60;sy=.56;}
  vec2 id=vec2(floor(gx),floor(gy)+(roof?20.:back?40.:0.)+(d.x<0.?7.:0.)),f=vec2(fract(gx),fract(gy));float h=hs(id+floor(uSeed));
  float dr=ns(vec2(gx*13.+h*9.,1.5)),run=smoothstep(.62,.80,dr)*step(f.y,.3+.65*hs(id+floor(gx*13.)));
  float fogp=.35+.5*h+.35*fb(vec2(gx*3.,gy*3.))-.25*f.y;vec3 wet=hz*.9+vec3(.006,.014,.013)+lc*.034/(1.+22.*ld*ld);
  c=mix(nt,wet,clamp(fogp*.72,0.,.85));c*=.80+.4*h;c=mix(c,nt*.75,run*.7);c+=wet*.8*run*smoothstep(.06,.0,abs(f.y-.3*hs(id+floor(gx*13.)+2.)-.05));
  if(hs(id*1.7+floor(uSeed))>.95)c=mix(nt,vec3(.002),.3);                             // a pane that went missing
  // iron
  vec2 b=min(f,1.-f)*vec2(sx,sy);float main_=step(abs(mod(floor(gx+.5),3.)-1.),.5);float bw=mix(.020,.052,main_);float fr=min(b.x-bw,b.y-(back?.02:.018));
  if(!back){fr=min(fr,abs(d.y*z-EV)-(roof?.055:.055));fr=min(fr,roof?length(P-vec2(0,EV+RI))-.10:9.);}else{float ar=abs(length(P-vec2(0,.2))-1.0)-.035;fr=min(fr,ar);fr=min(fr,abs(abs(P.x)/W+(P.y-EV)/RI-1.)*.6-.03);}
  float px=.0062*z;vec3 n=normalize(vec3((d.x<0.?.55:-.55)*fl,roof?-.35:.1,.75));vec3 L=pbLit(uv,n)+lc*.55/(1.+22.*ld*ld);
  float ru=fb(vec2(gx*9.,gy*9.));vec3 ir=mix(vec3(.125,.165,.135),vec3(.21,.085,.035),smoothstep(.48,.66,ru))*(.6+.6*ru);
  c*=mix(1.,.6,smoothstep(.035,.0,fr)*step(0.,fr));vec3 ic=ir*L*1.15;ic*=.65+.6*step(b.x-bw,b.y-.018)*step(.5,f.x);c=mix(c,ic,clamp(.5-fr/px,0.,1.));
  c=mix(c,hz*1.1,smoothstep(2.8,5.2,z)*.55);
  // planting, back to front
  vec3 lp3=vec3(lpos,0.);float sw=.03*sin(uTime*.6);
  for(int i=0;i<10;i++){vec4 g;vec3 m; // g: base, angle, length; m: bend, kind, fog
    if(i==0){g=vec4(-.20,-.45,1.95,.86);m=vec3(.30,0,.52);}
    else if(i==1){g=vec4(.20,-.42,1.12,.66);m=vec3(-.20,0,.50);}
    else if(i==2){g=vec4(-.22,-.60,2.22,.80);m=vec3(.45,0,.24);}
    else if(i==3){g=vec4(.24,-.56,1.02,.66);m=vec3(-.42,0,.22);}
    else if(i==4){g=vec4(-.56,.56,-.72,.40);m=vec3(.35,2,.10);}
    else if(i==5){g=vec4(-.58,.46,-1.05,.34);m=vec3(.20,2,.04);}
    else if(i==6){g=vec4(.255,-.27,.42,.31);m=vec3(-.25,1,.05);}
    else if(i==7){g=vec4(-.250,-.23,2.55,.33);m=vec3(.25,1,.0);}
    else if(i==8){g=vec4(-.25,-.50,2.72,.31);m=vec3(.25,1,.0);}
    else{g=vec4(.27,-.53,.48,.33);m=vec3(-.30,1,.0);}
    pbLeaf(c,uv,g.xy,g.z+sw*(mod(float(i),2.)-.5)+.12*(pbH(60.+float(i))-.5),g.w,m.x,int(m.y),3.+7.*float(i)+floor(uSeed),m.z,lp3,lc,fl);}
  // lamp and its admirers
  {vec2 p=q-lpos;float cord=max(abs(p.x)-.0022,-p.y);c=mix(c,vec3(.012),pbC(cord));float wd=mix(.018,.070,smoothstep(.055,.0,p.y));float s=max(abs(p.x)-wd,abs(p.y-.026)-.030);vec3 en=vec3(.045,.15,.105);vec3 nn=normalize(vec3(p.x*fl*16.,.45,.7));
   c+=lc*(.30*exp(-length(p-vec2(0,-.012))*11.)+.016*exp(-ld*3.5));float cn=smoothstep(.0,.02,-p.y)*smoothstep(.075+.75*max(-p.y,0.),.03+.40*max(-p.y,0.),abs(p.x));c+=lc*.055*cn*exp(p.y*5.);
   vec3 k=en*(pbLit(uv,nn)*1.7+.10)+vec3(.8,.9,.8)*pbKey()*pbSp(uv,nn,20.)*.10+lc*.02;k=mix(k,vec3(1.,.70,.32)*1.1,smoothstep(.0,-.0035,p.y+.0));c=mix(c,k,pbC(s));c=mix(c,vec3(1.6,1.25,.75),pbC(length(p-vec2(0,-.010))-.017)*step(p.y,.0));
   for(int i=0;i<6;i++){float g=float(i),a=pbH(300.+g)*6.28+uTime*(.6+.5*pbH(310.+g))*(mod(g,2.)<.5?1.:-1.),r=.075+.075*pbH(320.+g);vec2 m=p-vec2(cos(a)*r*1.1,sin(a)*r*.75-.030);m*=rt(pbH(330.+g)*2.-1.);float fp=.55+.45*abs(sin(uTime*17.+g*2.+.9));float sz=.022+.008*pbH(340.+g);vec2 w=vec2(abs(m.x)/fp,m.y)/sz;
     float wg=max(max(w.x-1.,w.y-.25-w.x*.62),-w.y-.62+w.x*.55);float bo=length(w*vec2(3.6,1.05)+vec2(0,.1))-.75;float lt=1./(1.+60.*dot(m+vec2(cos(a),sin(a))*r,m+vec2(cos(a),sin(a))*r));vec3 mc=vec3(.80,.66,.44)*(lc*1.0*lt+pbLit(uv,vec3(0,.2,.9))*.9)*(.60+.6*step(.5,fract(w.x*2.3)));mc=pbOwn(mc,vec3(.95,.80,.50),.7);c=mix(c,mc,clamp(.5-wg*sz*170.,0.,1.));c=mix(c,vec3(.05,.03,.02),clamp(.5-bo*sz*170.,0.,1.)*.9);}}
  return c;}
vec3 placeB(vec2 uv,int k){
  vec3 c;pbInit();
  if(uPlace==9)c=pbLibrary(uv);
  else if(uPlace==10)c=pbAviary(uv);
  else if(uPlace==11)c=pbAlley(uv);
  else if(uPlace==12)c=pbDeep(uv);
  else if(uPlace==13)c=pbInterf(uv);
  else if(uPlace==14)c=pbObserv(uv);
  else if(uPlace==15)c=pbTheatre(uv);
  else c=pbGreen(uv);
  c=pbSat(c,1.35);
  // Grade. The air glows in the key's colour later on, so greys are judged with that glow in place:
  // the shadows of a warm lamp go violet, those of a cold one blue. Then a soft shoulder keeps the place below the cat.
  vec3 a=uKeyC*.04*exp(-length(uv-vec2(sign(uKeyD.x)*.62,.55))*2.4),t=c+a;
  float m=max(t.r,max(t.g,t.b)),lo=min(t.r,min(t.g,t.b)),gy=smoothstep(.62,.22,(m-lo)/max(m,1e-4))*smoothstep(.45,.15,m);
  t*=mix(vec3(1.),mix(uPlace==12||uPlace==16?mix(vec3(.42,1.02,1.16),vec3(1.10,.52,.98),smoothstep(.15,.45,(a.r-a.g)/m)):vec3(.72,.94,1.28),vec3(1.10,.66,1.16),uPlace==12?0.:smoothstep(-.3,.3,uKeyC.r-uKeyC.b)),gy);c=max(t-a,0.);m=max(c.r,max(c.g,c.b));
  return c*mix(.60+.044/max(m,.11),1.,max(smoothstep(.12,.10,m),smoothstep(.40,.95,m)));}
