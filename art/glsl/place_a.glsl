// Backgrounds 1-8: 1 rain window, 2 ink shelf, 3 vault door, 4 printing press, 5 blackboard, 6 inside the box, 7 rooftops, 8 harbour.
// Painted per pixel with real normals and lit by the light set of the token, so every place sits in the same air as the cat.
vec3 paL,paK,paR,paF,paU,paG,paM,paD,paP,paO; float paS,paV,paW;

void paHalf(){paP=normalize(paL+vec3(0,0,1));paO=normalize(paD+vec3(0,0,1));}
void paSetup(vec2 uv){
  paS=abs(uKeyD.x)<.15?(hs(vec2(uSeed,3.7))>.5?1.:-1.):sign(uKeyD.x);
  paL=normalize(vec3(uKeyD.xy,max(uKeyD.z,.45)));
  paK=mix(uKeyC,vec3(dot(uKeyC,vec3(.34))),.10);paR=mix(uRimC,vec3(dot(uRimC,vec3(.34))),.10);
  paG=mix(uKeyC,vec3(dot(uKeyC,vec3(.40,.40,.20))),.55);          // key light with most of its colour washed out: for glass and lamps
  {vec3 b=max(uBackC-.45*min(uBackC.r,min(uBackC.g,uBackC.b)),0.);paM=b/(dot(b,vec3(.30,.55,.15))+.004);}   // the third colour of the set, at full chroma
  paD=normalize(vec3(uRimD.xy,.30));
  paHalf();
  paF=uFillC*1.1+vec3(.010,.010,.015);paU=uUpC;
  vec2 k=uKeyD.xy/(length(uKeyD.xy)+.3),r=uRimD.xy/(length(uRimD.xy)+.3);
  paV=.13+.95*pow(clamp(.50+dot(uv,k)*1.05,0.,1.2),1.7);
  paW=.25+.75*pow(clamp(.50+dot(uv,r),0.,1.1),1.6);
}
vec3 paLit(vec3 al,vec3 n,float sp,float sh,float sd){ // albedo, normal, gloss, tightness, shadow
  n=normalize(n);vec2 q=max(vec2(dot(n,paP),dot(n,paO)),.001);q=sp*exp2(log2(q)*sh);sd*=paV;
  return paK*(al*(max(dot(n,paL),0.)*.36)+q.x*.30)*sd+paR*(al*(max(dot(n,paD),0.)*.12)+q.y*.15)*paW+al*(paF*(.9+.5*n.y)+paU*(max(.2-n.y,0.)*.6));
}
float paSq(float x){return x*x;}
float paE(float d){return smoothstep(.0032,-.0032,d);}
float paB(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float paSg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
vec3 paBv(vec2 p,vec2 b,float w){vec2 e=clamp((abs(p)-b+w)/w,0.,1.);return normalize(vec3(sign(p)*e*1.3,1.));}
vec3 paDome(vec2 p,float r){vec2 q=p/r;float l=min(dot(q,q),.96);return vec3(q,sqrt(1.-l));}
float paQ(vec2 p){ // a question mark, one unit high
  vec2 r=p-vec2(0,.22);float a=atan(r.y,r.x);a=a<-2.2?2.9:clamp(a,-1.,2.9);
  float d=length(r-.25*vec2(cos(a),sin(a)));d=min(d,paSg(p,vec2(.135,.01),vec2(0,-.12)));d=min(d,paSg(p,vec2(0,-.12),vec2(0,-.22)));
  return min(d,length(p-vec2(0,-.45))-.02);}
float paX(vec2 p){return min(paSg(p,vec2(0,.45),vec2(0,-.18)),length(p-vec2(0,-.45))-.02);} // an exclamation mark
// wood: grain runs along x; returns a tone and leaves the bend of the surface in g
float paGr(vec2 p,out float g){
  float w=ns(vec2(p.x*2.2,p.y*7.))*.10;float a=ns(vec2(p.x*5.,(p.y+w)*70.)),b=ns(vec2(p.x*5.,(p.y+w)*70.+.35)),c=ns(vec2(p.x*9.,p.y*150.));
  g=(a-b)*1.6;return .55+.45*a+.18*(c-.5);}

// ---- 1 rain window -------------------------------------------------------------------------------------------------
vec3 paCity(vec2 q,float b){
  float hz=smoothstep(.55,-.12,q.y);
  vec3 air=mix(vec3(.005,.006,.026),paM*.150,hz*hz)+vec3(.045,.008,.012)*hz;
  vec3 c=air*(.60+.8*fb(q*vec2(3.,7.)+uSeed));
  for(int i=0;i<2;i++){
    float f=float(i),sc=5.4-1.4*f,x=q.x*sc+f*3.7+uSeed*1.3,id=floor(x),u=fract(x),ny=26.-4.*f;
    float h=.27-.23*f+.27*(hs(vec2(id,f*7.+1.))-.5);h-=.045*smoothstep(.20,.24,abs(u-.5))*step(.4,hs(vec2(id,4.)));h=(floor(h*ny)+.35)/ny;
    float m=smoothstep(b*.7,-b*.7,q.y-h)*smoothstep(-b*sc,b*sc,u-.03)*smoothstep(-b*sc,b*sc,.97-u);
    m=max(m,smoothstep(.005+b*.5,.001,abs(u-.42)/sc)*smoothstep(b,-b,q.y-h-.07)*step(.45,hs(vec2(id,9.))));
    vec3 w=mix(paM*.012+vec3(.002,.002,.010),vec3(.002,.001,.006),f);w*=.7+.6*smoothstep(h-.25,h,q.y);
    float nx=4.+floor(hs(vec2(id,2.))*2.);vec2 g=vec2(u*nx,q.y*ny),cl=floor(g),e=abs(fract(g)-.5),s=clamp(b*vec2(sc*nx,ny)*.8,.04,.34);
    float lit=step(.30+.42*hs(vec2(id*5.,f+uSeed)),hs(cl+vec2(id*17.,f*31.)+floor(uSeed)));
    float o=smoothstep(.30+s.x,.30-s.x,e.x)*smoothstep(.27+s.y,.27-s.y,e.y)*lit*step(cl.y+1.5,h*ny)*step(.5,cl.x)*step(cl.x,nx-1.5);
    float k=hs(vec2(id,f+5.));vec3 wc=k<.60?vec3(1.,.47,.08):k<.80?vec3(1.,.72,.30):k<.90?uRimC*.32:vec3(.25,.55,.70);
    w+=wc*o*(.26+.55*hs(cl+3.))*(.55+.45*f);
    c=mix(c,w,m);
  }
  // two neon signs and their halo
  vec3 n1=uRimC*.30+vec3(.02,.10,.10),n2=mix(paK*.30,vec3(1.,.10,.42),.6);
  float sz=uTail>0?.205:.25;vec2 sg=uTail>0?vec2(.414,-.160):vec2(.405,.085);
  float fl=.92+.08*sin(uTime*9.)*step(.8,ns(vec2(uTime*2.,1.)));
  float d1=paQ((q-sg)/sz)*sz,d2=paX((q-vec2(-.405,.10))/.25)*.25;
  c=mix(c,vec3(.006,.005,.012),.75*smoothstep(.01+b,-b,paB(q-sg,vec2(.3,.58)*sz))+.75*smoothstep(.01+b,-b,paB(q-vec2(-.405,.095),vec2(.045,.145))));
  c+=fl*n1*(1.1*smoothstep(.012+b*.6,.004-b*.2,d1)+.22*exp(-max(d1,0.)*26.));
  c+=n2*(1.0*smoothstep(.013+b*.6,.004-b*.2,d2)+.22*exp(-max(d2,0.)*26.));
  {vec2 p=q*vec2(70.,7.);p.x+=q.y*9.;float i=floor(p.x),k=fract(p.y+hs(vec2(i,uSeed))*9.+uTime*2.2);c+=paM*.030*step(.62,hs(vec2(i,floor(p.y+hs(vec2(i,uSeed))*9.+uTime*2.2))))*smoothstep(.0,.2,k)*smoothstep(.55,.3,k)*smoothstep(.5,.2,abs(fract(p.x)-.5));}
  // traffic far below, thrown out of focus
  for(int i=0;i<8;i++){float f=float(i),a=hs(vec2(f,uSeed)),k=fract(hs(vec2(f,8.))+uTime*.012*(a-.5));vec2 p=vec2(k*1.2-.6,-.30-.13*hs(vec2(f,2.)));float r=.016+.020*a,d=length(q-p);
    c+=(a<.4?vec3(.9,.10,.06):a<.75?vec3(1.,.62,.22):vec3(.55,.75,.85))*.22*smoothstep(r+.004,r-.004,d)*(.55+.6*smoothstep(r*.4,r,d));}
  return c;
}
vec4 paDrops(vec2 p){ // xy place inside the bead, z cover, w its own number (0 for the lane of a runner)
  vec4 r=vec4(0);
  for(int i=0;i<2;i++){float s=i==0?8.5:18.;vec2 g=p*s+float(i)*13.+uSeed,id=floor(g),f=fract(g)-.5;
    vec2 e=f-(vec2(hs(id),hs(id+7.))-.5)*.40;e.y=e.y*.84+.10*abs(e.x);float R=(i==0?.13:.17)*(1.+1.2*hs(id+3.))*step(i==0?.60:.80,hs(id+11.))*step(.17,length((p-vec2(-.385,-.25))*vec2(1.,.9))),l=length(e);if(l<R)r=vec4(e/R,smoothstep(1.,.80,l/R),.1+hs(id+2.));}
  // runners: a heavy head and the clean lane it leaves behind
  float s=6.5,x=p.x*s+uSeed*.7,id=floor(x),a=hs(vec2(id,21.));
  float y=.62-1.35*fract(a+uTime*(.018+.02*hs(vec2(id,5.)))),wy=.16*sin(p.y*17.+a*30.)+.07*sin(p.y*41.);
  vec2 e=vec2((fract(x)-.5-wy)/s,p.y-y);
  if(a>.30){float t=step(0.,e.y)*smoothstep(.55,.0,e.y),w=.0090+.003*sin(p.y*60.+id);float n=e.x/w;
    if(abs(n)<1.&&t>0.)r=vec4(n*.6,.0,.80*t*smoothstep(1.,.6,abs(n)),0.);
    vec2 h=e/vec2(.019,.027);h.y+=.25*h.x*h.x;float l=length(h);if(l<1.)r=vec4(h,smoothstep(1.,.80,l),.1+a);}
  return r;
}
vec3 paWindow(vec2 uv){
  vec4 d=paDrops(uv);bool lane=d.z>.2&&d.w<=0.&&length(uv-vec2(-.385,-.25))>.13;
  vec3 c=paCity(lane?uv+vec2(d.x*.03,0):uv,lane?.0030:.0075);
  float fg;
  // breath on the lower panes, and a face drawn in it with a finger
  float mist=smoothstep(-.02,-.26,uv.y+.10*fb(uv*4.+uSeed))*.90+.04;
  {vec2 k=(uv-vec2(-.374,-.268))/.108;k.x*=1.+.05*k.y;vec2 m=vec2(abs(k.x),k.y);float f=abs(length(k*vec2(.95,1.1))-.60);if(k.y>.36&&m.x>.14&&m.x<.52)f=9.;f=min(f,min(paSg(m,vec2(.14,.52),vec2(.44,.98)),paSg(m,vec2(.44,.98),vec2(.55,.30))));
    f=min(f,length(m-vec2(.23,.10))-.03);f=min(f,paSg(m,vec2(0,-.12),vec2(.12,-.24)));f=min(f,min(paSg(k,vec2(-.30,-.52),vec2(-.31,-1.0)),paSg(k,vec2(.38,-.46),vec2(.37,-.78)))+.04);fg=smoothstep(.13,.05,f);}
  if(lane&&uv.x>-.26)mist*=.10;
  c=mix(c,(paM*.078+paK*.006+uFillC*.20)*(.35+1.2*fb(uv*vec2(7.,4.)+3.)),mist*.80);c*=1.-.90*fg;
  if(d.w>0.){vec3 b=mix(paM*.16+vec3(1.,.45,.10)*.16*step(.65,d.w)+uRimC*.03,vec3(.003,.003,.010),smoothstep(-.75,.30,d.y));b+=paG*.16*smoothstep(.42,.16,length(d.xy-vec2(paS*.34,.36)));c=mix(c,b,d.z*.92);}
  {float a=exp(-length(uv-vec2(paS*.50,.44))*7.);c+=mix(paM*.55,paK,a*a)*a*.085;}   // the room lamp, caught in the pane
  // sash
  vec2 q=uv;q.x-=.012;float a=paB(q-vec2(0,.02),vec2(.462,.455)),v=abs(q.x)-.0145,h=abs(q.y+.045)-.0125,o=-a;
  float sh=smoothstep(0.,.035,min(o,min(v,h)));c*=.45+.55*sh;
  float fr=max(max(paE(v),paE(h)),paE(o)),g;
  if(fr>0.){vec3 n=vec3(0,0,1);float al;
    if(o<.003){bool hz=abs(q.y-.02)-.455>abs(q.x)-.462;al=paGr(hz?q:q.yx+3.,g);n=vec3(hz?0.:g,hz?g:0.,1.);float e=smoothstep(-.018,0.,o);n.xy+=(hz?vec2(0,-sign(q.y)):vec2(-sign(q.x),0))*e*1.4;}
    else if(v<h){al=paGr(q.yx,g);n=vec3(clamp(q.x/.0145,-1.,1.)*1.1+g*.5,0,1);}
    else{al=paGr(q,g);n=vec3(0,clamp((q.y+.045)/.0125,-1.,1.)*1.1+g*.5,1);}
    vec3 w=mix(vec3(.13,.085,.060),vec3(.26,.17,.11),al)*(.6+.5*fb(uv*9.));
    c=mix(c,paLit(w,n,.10,14.,1.),fr);}
  return c;
}

// ---- 2 ink shelf ---------------------------------------------------------------------------------------------------
float paProf(int k,float t){
  float b;
  if(k==0)b=t<.65?sqrt(max(1.-paSq((t-.31)/.36),.05))*.46:.13;
  else if(k==1)b=mix(.40,.14,smoothstep(.56,.70,t));
  else if(k==2)b=mix(.47,.12,clamp((t-.03)/.70,0.,1.));
  else if(k==3)b=mix(.27,.12,smoothstep(.68,.80,t));
  else if(k==4)b=mix(.50,.17,smoothstep(.42,.56,t));
  else b=.13+.30*pow(max(sin(clamp(t/.72,0.,1.)*2.6+.45),0.),1.4)*step(t,.75);
  return b+.045*smoothstep(.90,.92,t);}
vec4 paBottle(vec2 p,float H,int k,vec3 ink,float h,float far){
  float t=p.y/H;if(t<-.03||t>1.16||abs(p.x)>H*.6)return vec4(0);
  if(t>.985){float w=.105*H;vec3 n=vec3(p.x/w,.25,.7);vec3 c=paLit(mix(vec3(.30,.17,.09),vec3(.06,.05,.06),step(.55,h))*(.7+.5*ns(p*160.)),n,.15,20.,1.)*far;return vec4(c,paE(abs(p.x)-w)*paE(p.y-H*1.13));}
  float w=paProf(k,max(t,0.))*H,a=paE(abs(p.x)-w)*paE(-p.y);if(a<=0.)return vec4(0);
  float x=clamp(p.x/w,-1.,1.),ax=abs(x),sl=(paProf(k,min(t+.03,.88))-paProf(k,max(t-.03,0.)))/.06;
  bool sq=k==1||k==4;float fx=sq?sign(x)*smoothstep(.62,1.,ax)+x*.12:x;
  vec3 n=normalize(vec3(fx,-sl*.6*ax,sqrt(max(1.-fx*fx,.02))));
  float lv=(k==4?.36:.47)+.14*h,in_=smoothstep(lv+.015,lv-.015,t-.02*x*x);
  float foc=exp(-paSq((x+paS*.40)/.36))*exp(-paSq((t-.17)/.24));
  vec3 gl=paG*paV;
  vec3 c=vec3(.010,.014,.018)+paF*.10;                                             // empty glass
  vec3 li=ink*(gl*(.045+.62*foc)+paF*.55+paR*paW*.030)*mix(1.,.30,smoothstep(.55,.92,ax));
  li+=ink*gl*.10*smoothstep(.05,.0,abs(t-lv+.03));
  c=mix(c,li,in_);
  float ed=smoothstep(.70,.98,ax);
  c+=ed*(paK*paV*step(0.,x*paS)*.10+paR*paW*step(0.,-x*paS)*.06)*(.5+.5*step(.07,t));
  c+=paK*paV*.05*smoothstep(.03,.0,abs(t-.925));
  // paper label
  float ly=sq?.24:.27;vec2 q=vec2(x,(t-ly)/.15);
  if(h>.18&&k!=2){float m=smoothstep(.66,.60,abs(q.x))*smoothstep(1.05,.92,abs(q.y));
    vec3 pa=mix(vec3(.50,.43,.31),vec3(.40,.30,.19),fb(p*60.+h*9.));float s=.17*H;vec2 g=p-vec2(0,ly*H);
    float tx=h>.72?paE(paQ(g/s*.72)*s*1.4-.006):h>.46?paE(paX(g/s*.72)*s*1.4-.006):step(.35,fract(q.y*1.6+.2))*step(.28,ns(vec2(p.x*230.,floor(q.y*1.6+.2)*7.+h*20.)))*step(abs(q.x),.46);
    pa*=1.-.85*tx;pa*=mix(.55,1.,smoothstep(.98,.80,abs(q.y)));
    c=mix(c,paLit(pa,vec3(x*.8,0,.8),0.,8.,1.),m);}
  float sx=(x-paS*.52)/.13;c+=paK*paV*.30*exp(-sx*sx)*smoothstep(.04,.10,t)*smoothstep(.60,.50,t)*(1.-.75*smoothstep(.02,.0,abs(t-.30)));
  float rx=(x+paS*.72)/.10;c+=paR*paW*.09*exp(-rx*rx)*smoothstep(.04,.14,t)*smoothstep(.58,.44,t);
  return vec4(c*far,a);
}
vec3 paInk(float h){
  return h<.13?hx(0x1c3fd0):h<.25?hx(0xd01030):h<.38?hx(0x10a070):h<.50?hx(0x8a2be0):h<.62?hx(0xffa010):h<.74?hx(0x18b8d0):h<.87?hx(0xe0207a):hx(0xffd21f);}
vec3 paShelf(vec2 uv){
  float sp=.262,off=-.470+.024*(hs(vec2(uSeed,1.))-.5),j=floor((uv.y-off+.015)/sp),Y=off+j*sp;const float vy=.03;
  float g,bk=vy+(Y-vy)*.80,up=vy+(Y+sp-vy)*.80;
  // back wall
  vec2 q=(uv-vec2(0,vy))/.80;float pl=fract(q.x*7.+.3),pi=floor(q.x*7.+.3);float al=paGr(q.yx+pi*3.1,g);
  float se=smoothstep(.0,.05,min(pl,1.-pl));
  vec3 c=paLit(mix(vec3(.10,.050,.030),vec3(.20,.105,.060),al)*(.75+.5*hs(vec2(pi,2.)))*mix(.25,1.,se),vec3(g,0,1),0.,8.,.42);
  c*=mix(.45,1.,smoothstep(up+.01,up-.13,uv.y))*mix(.6,1.,smoothstep(bk,bk+.05,uv.y));
  if(uv.y<bk&&Y<vy){float z=(uv.y-Y)/(bk-Y);al=paGr(vec2(uv.x/mix(1.,.8,z),z*.10+j),g);c=paLit(mix(vec3(.14,.075,.045),vec3(.30,.17,.10),al),vec3(0,.9+g,.5),.05,10.,.9)*mix(1.,.45,z);}
  if(uv.y>up&&Y+sp>vy){c=vec3(.10,.055,.035)*(paF*1.2+paU*1.2)*(.7+.6*ns(vec2(uv.x*7.,uv.y*90.)));}
  // two ranks of bottles
  for(int r=0;r<2;r++){
    float f=float(r),k=mix(.875,.955,f),cw=mix(.108,.140,f),fy=vy+(Y-vy)*k,x=(uv.x)/cw+hs(vec2(j,f+uSeed))*3.,id=floor(x);
    float h=hs(vec2(id*1.7+j*9.,f*5.+uSeed)),h2=hs(vec2(id*3.1+j*4.,f*3.+2.+uSeed));
    float H=mix(.125,.165,f)*(.86+.22*h2)*mix(1.,.93,step(.5,f));vec2 p=vec2((fract(x)-.5+.12*(h-.5))*cw,uv.y-fy);
    int kd=int(floor(h2*5.99));vec3 ink=paInk(h);vec3 gl=paG*paV;
    if(r==1){float dx=p.x+paS*.035;c+=ink*gl*.16*exp(-dx*dx/.0012)*smoothstep(-.05,.0,p.y)*smoothstep(.045,.0,p.y);
      c*=1.-.55*smoothstep(H*.62,H*.30,abs(p.x-(-paS)*.03))*smoothstep(.02,-.004,p.y)*smoothstep(-.03,-.005,p.y);
      c+=ink*gl*.035*exp(-dot(p-vec2(-paS*.05,.07),p-vec2(-paS*.05,.07))/.004);}
    if(h2>.94&&r==1)continue;
    vec4 b=paBottle(p,H,kd,ink,fract(h*7.3),mix(.42,1.,f));c=mix(c,b.rgb,b.a);
  }
  // front edge of the board
  float fb_=abs(uv.y-Y);if(fb_<.0165){al=paGr(uv+vec2(j*2.,j),g);vec3 n=vec3(0,clamp((uv.y-Y)/.015,-1.,1.)*.9+g,.9);
    vec3 w=mix(vec3(.16,.085,.050),vec3(.34,.20,.12),al)*(.55+.75*fb(uv*vec2(8.,20.)));w*=1.-.6*step(.80,ns(vec2(uv.x*30.,j*7.)))*step(0.,uv.y-Y);
    c=mix(c,paLit(w,n,.06,10.,1.),smoothstep(.0165,.0125,fb_));}
  // uprights
  float ux=abs(uv.x)-.474;if(ux>-.010){al=paGr(uv.yx+vec2(0,4.),g);vec3 w=mix(vec3(.13,.07,.04),vec3(.28,.16,.09),al);c=mix(c,paLit(w,vec3(-sign(uv.x)*(1.-smoothstep(-.010,.004,ux))*1.6+g,0,1),.05,10.,1.),paE(-ux-.007));}
  return c;
}

// ---- 3 vault door --------------------------------------------------------------------------------------------------
vec3 paRing(vec2 d,float r,float bev,vec3 al,float sp,float sd){ // turned steel: tool marks and the two bright wedges they make
  float a=atan(d.y,d.x),br=ns(vec2(r*230.,a*2.))*.6+ns(vec2(r*90.,a*5.+3.))*.4;vec2 k=normalize(paL.xy+1e-3),q=normalize(paD.xy+1e-3);
  float an=pow(abs(dot(d,k)),7.),ar=pow(abs(dot(d,q)),9.);
  vec3 c=paLit(al*(.72+.5*br),vec3(d*bev,1.),0.,20.,sd);
  return c+al*sp*(.55+.7*br)*(paK*paV*an*.42*sd+paR*paW*ar*.12);}
vec3 paVault(vec2 uv){
  if(uTail>0||hs(vec2(uSeed,8.))>.5){uv.x=-uv.x;paL.x=-paL.x;paD.x=-paD.x;paHalf();}
  vec2 C=vec2(0,.03),D=uv-C;float r=length(D);vec2 d=D/r;
  vec3 st=vec3(.23,.24,.26);vec3 lk=mix(vec3(1.5,.78,.16),uRimC*.40,.18)*(1.+.05*sin(uTime*1.7));
  // riveted wall
  vec2 g=(uv+vec2(.5,.47))/vec2(.25,.235),f=(fract(g)-.5)*vec2(.25,.235);vec3 n=paBv(f,vec2(.125,.1175),.008);
  float gr=fb(uv*14.+3.);vec3 al=mix(vec3(.13,.15,.16),vec3(.17,.10,.06),smoothstep(.55,.75,gr))*(.7+.6*gr);
  vec2 rv=vec2(abs(f.x)-.105,abs(f.y)-.098);float rd=length(rv);if(rd<.0105)n=paDome(rv*vec2(sign(f.x),sign(f.y)),.0105);
  vec3 c=paLit(al,n,.25,18.,1.);c*=mix(.35,1.,smoothstep(.0,.05,r-.52));
  // the fan of light on the wall and frame
  float an=atan(D.y,D.x),be=.30+.45*ns(vec2(an*9.+uTime*.05,1.))+.45*ns(vec2(an*23.-uTime*.07,4.)),fan=smoothstep(1.15,.55,abs(an))*be;
  // frame ring with its bolts
  if(r<.565){float bev=smoothstep(.548,.565,r)*1.6-smoothstep(.482,.462,r)*1.8;c=mix(c,paRing(d,r,bev,st*.80,.8,1.),paE(r-.565));
    float N=18.,ai=(floor(an/6.2831853*N)+.5)/N*6.2831853;vec2 bp=uv-C-.515*vec2(cos(ai),sin(ai));float bd=length(bp);
    c*=mix(.40,1.,smoothstep(.012,.030,length(bp+paL.xy*.008)));
    vec2 hx_=abs(bp*rt(ai));float hd=max(hx_.x*.866+hx_.y*.5,hx_.y)-.0185;if(hd<.003){vec3 hn=bd<.011?paDome(bp,.013):vec3(bp/bd*smoothstep(.010,.020,bd)*1.2,1.);c=mix(c,paLit(st*.9,hn,.7,22.,1.),paE(hd));}}
  c+=(lk*.26*exp(-max(r-.46,0.)*26.)+vec3(lk.r,lk.g*.45,lk.b+paM.b*.12)*(.012+c*2.2)*exp(-max(r-.46,0.)*7.))*fan*smoothstep(.40,.46,r);
  // opening, bright inside
  if(r<.462){float dp=smoothstep(.455,.415,length(D+vec2(.012,0.)));vec3 in_=mix(lk*vec3(.62,.42,.30),vec3(1.7,1.35,.72),dp*dp)*(.75+.35*be);in_*=.10+.90*smoothstep(1.45,.75,abs(an));c=mix(c,in_,paE(r-.458));}
  // body of the door with its steps and locking bars
  vec2 B=uv-C+vec2(.020,0.);float rb=length(B);vec2 bd=B/rb;float ab=atan(B.y,B.x);
  {float k=clamp(floor(ab/.40+.5),-2.,2.)*.40;vec2 u=B*rt(-k);float pw=.0150;if(u.x>.38&&u.x<.447&&abs(u.y)<pw+.003){vec3 pn=vec3(vec2(0,u.y/pw)*rt(k),.5);vec3 pc=paLit(st*.8,pn,.5,20.,.5)+lk*st*1.1*smoothstep(.38,.447,u.x);c=mix(c,pc,paE(abs(u.y)-pw)*paE(u.x-.445));}}
  if(rb<.424){float s=step(.404,rb);vec3 bc=paRing(bd,rb,2.2,st*.55,.4,.5)+lk*st*(.55+.45*s)*smoothstep(.05,.9,bd.x)*.9;c=mix(c,bc,paE(rb-.421));}
  // face
  vec2 F=uv-C+vec2(.058,0.);float q=length(F);vec2 e=F/q;float af=atan(e.y,e.x);
  if(q<.432){
    float bev=smoothstep(.408,.430,q)*1.7;
    float gv=exp(-paSq((q-.340)/.0060))+.8*exp(-paSq((q-.3665)/.0035))+exp(-paSq((q-.402)/.0045))+exp(-paSq((q-.225)/.005));
    vec3 al=st*mix(1.,.62,step(q,.342));al=mix(al,vec3(.42,.25,.08),smoothstep(.0085,.0060,abs(q-.3535)));vec3 fc=paRing(e,q,bev+(q<.342?-.25:0.),al,1.,1.)*(1.-.75*gv);
    fc+=st*paK*paV*.10*exp(-paSq((q-.348)/.004))*max(dot(e,-paL.xy),0.);
    float N=24.,ai=(floor(af/6.2831853*N)+.5)/N*6.2831853;vec2 rp=F-.384*vec2(cos(ai),sin(ai));fc*=mix(.35,1.,smoothstep(.008,.022,length(rp+paL.xy*.007)));
    if(length(rp)<.0125)fc=mix(fc,paLit(st*1.1,paDome(rp,.0125),.8,20.,1.),paE(length(rp)-.011));
    // claw marks: somebody wanted in
    {vec2 w=(F-vec2(-.335,.115))*rt(-.45);float s=9.;for(int i=0;i<4;i++){float o=float(i)*.016;s=min(s,abs(w.x-o+.05*w.y*w.y*20.+.003*sin(w.y*70.))+.4*max(abs(w.y+o*.6)-.045,0.));}fc=mix(fc,fc*.35,smoothstep(.0045,.0015,s));fc+=paK*paV*.05*smoothstep(.004,.001,abs(s-.005));}
    // wheel
    float tw=.12*sin(uTime*.35)+.22;for(int pass=0;pass<2;pass++){vec2 W=pass==0?F+paL.xy*.022:F;float wr=length(W);float wa=atan(W.y,W.x)+tw;float sN=6.2831853/6.,wk=(floor(wa/sN)+.5)*sN;vec2 u=W*rt(tw-wk);
      float rim=abs(wr-.265)-.0175,sp=max(abs(u.y)-.0125-.004*smoothstep(.20,.06,u.x),u.x-.325),kn=length(u-vec2(.327,0))-.0225,hb=wr-.07,al_=min(min(rim,sp),min(kn,hb));
      if(pass==0)fc*=1.-.62*smoothstep(.010,-.008,al_);
      else if(al_<.003){vec3 wn;vec2 er=W/wr;mat2 ir=rt(wk-tw);if(kn<.002)wn=paDome(u-vec2(.327,0),.0225),wn.xy=wn.xy*ir;else if(hb<.0)wn=vec3(er*smoothstep(.045,.07,wr),1.);else if(rim<sp){float s=(wr-.265)/.0175;wn=vec3(er*s,sqrt(max(1.-s*s,.02)));}else{float s=u.y/.0125;wn=vec3(vec2(0,s)*ir,sqrt(max(1.-s*s,.02)));}
        vec3 br=kn<.002?vec3(.42,.26,.10):st*1.1;fc=mix(fc,paLit(br,wn,1.1,20.,1.),paE(al_));}}
    c=mix(c,fc,paE(q-.430));
  }
  // hinge
  {vec2 h=uv-vec2(-.487,.03);h.y=abs(h.y)-.155;float w=paB(h,vec2(.022,.062));if(w<.003){float s=h.x/.022;vec3 hc=paLit(st*.75,vec3(s,0,sqrt(max(1.-s*s,.05))),.6,16.,1.);hc*=1.-.7*exp(-paSq((abs(h.y)-.021)/.003));c=mix(c,hc,paE(w));}}
  
  return c;
}

// ---- 4 printing press ----------------------------------------------------------------------------------------------
vec3 paIron(vec3 n,float w){return paLit(vec3(.045,.058,.060)*(.8+.6*w),n,.80,11.,1.);}
vec4 paProof(vec2 p,float id){ // a sheet drying on the line
  float sw=.06*sin(uTime*.7+id*2.)+.10*(hs(vec2(id,uSeed))-.5);p*=rt(sw);vec2 b=vec2(.079,.108);p.y+=b.y;
  p.x+=.006*sin(p.y*22.+id);float d=paB(p,b);if(d>.004)return vec4(0);
  float cu=sin(p.x*26.+id*2.+p.y*9.);vec3 pa=vec3(.46,.42,.34)*(.88+.18*fb(p*40.+id));
  float k=hs(vec2(id*3.3,uSeed+2.)),t=9.;vec2 q=p/.155;vec3 ik=k<.34?mix(uTintA,vec3(.5,.02,.05),.4):k<.67?vec3(.02,.03,.08):mix(uTintB,vec3(.02,.15,.30),.5);
  if(k<.34)t=paX(q)*.155-.013;else if(k<.67)t=paQ(q)*.155-.0105;
  else{vec2 h=vec2(abs(q.x),q.y+.05);t=(length(h*vec2(.85,1.))-.27);t=min(t,max(max(h.x-.30+(h.y-.1)*.10,.13-h.x+(h.y-.18)*.35),h.y-.43)+step(h.y,.0)*9.);t=max(t,-(length(h-vec2(.115,.03))-.065));t*=.155;}
  float hw=length(fract(p*rt(.5)*95.)-.5);float inkm=paE(t)*(p.y<0.?smoothstep(.62,.30,hw)*.5+.5:1.);
  pa=mix(pa,ik*.5+.01,inkm);pa*=1.-.6*paE(abs(abs(p.x)-.066)-.0014)*step(abs(p.y),.098)-.6*paE(abs(abs(p.y)-.096)-.0014)*step(abs(p.x),.067);
  vec3 c=paLit(pa,vec3(.35*cu,.05,.95),0.,8.,1.);c*=mix(.72,1.,smoothstep(0.,-.02,d));return vec4(c,paE(d));
}
vec3 paPress(vec2 uv){
  float g;
  // brick wall, sooty
  vec2 b=uv/vec2(.118,.050);b.x+=.5*mod(floor(b.y),2.);vec2 bi=floor(b),bf=(fract(b)-.5)*vec2(.118,.050);float so=fb(uv*7.+uSeed);
  vec3 n=paBv(bf,vec2(.0555,.0215),.007);n.xy+=(vec2(ns(uv*90.),ns(uv*90.+9.))-.5)*.5;float mo=paE(paB(bf,vec2(.0545,.0205))-.002);
  vec3 al=mix(vec3(.10,.09,.09),mix(vec3(.17,.075,.055),vec3(.24,.115,.075),hs(bi)),mo)*(.45+.8*so);
  vec3 c=paLit(al,n,0.,8.,.62);c*=mix(1.,.55,smoothstep(-.05,-.45,uv.y));
  // type cases along the wall
  {vec2 q=uv-vec2(0,-.30);if(uv.y<-.055){vec2 k=vec2(q.x/.19,uv.y/.066),ki=floor(k),kf=(fract(k)-.5)*vec2(.19,.066);float al2=paGr(kf+ki*1.3,g);vec3 w=mix(vec3(.070,.040,.028),vec3(.130,.078,.048),al2);
     vec3 kn=paBv(kf,vec2(.0915,.0295),.006);kn.y+=g;vec3 wc=paLit(w*mix(.25,1.,paE(paB(kf,vec2(.0915,.0295)))),kn,.05,10.,.7);
     float pd=paB(kf,vec2(.026,.012));if(pd<.003)wc=mix(wc,paLit(pd>-.004?vec3(.22,.14,.05):vec3(.17,.15,.12)*(1.-.6*step(.5,ns(kf*vec2(260.,90.)+ki*7.))),vec3(0,0,1),.4,14.,.8),paE(pd));
     float tp=uv.y+.055;wc=mix(wc,paLit(vec3(.25,.15,.09),vec3(0,.9,.5),.05,8.,.8),smoothstep(-.016,-.012,tp));c=wc;}
     else c*=mix(.55,1.,smoothstep(-.055,.02,uv.y));}
  // the line and what hangs on it
  float ln=.452-.030*cos(uv.x*5.);
  for(int i=0;i<4;i++){float f=float(i),x=-.385+f*.257+.02*(hs(vec2(f,uSeed))-.5),y=.452-.030*cos(x*5.);vec2 p=uv-vec2(x,y);
    c*=1.-.5*smoothstep(.03,-.03,paB(p+vec2(paL.x*.035,.108+.03),vec2(.079,.108)));}
  for(int i=0;i<4;i++){float f=float(i),x=-.385+f*.257+.02*(hs(vec2(f,uSeed))-.5),y=.452-.030*cos(x*5.);vec2 p=uv-vec2(x,y);
    vec4 s=paProof(p,f+1.);c=mix(c,s.rgb,s.a);
    vec2 pg=vec2(abs(p.x)-.052,p.y+.002);float pd=paB(pg,vec2(.0065,.017));c=mix(c,paLit(vec3(.32,.20,.11),vec3(pg.x*90.,0,1),.1,10.,1.),paE(pd));}
  c=mix(c,paLit(vec3(.20,.16,.12),vec3(0,.5,.8),0.,8.,1.),smoothstep(.0045,.0015,abs(uv.y-ln)));
  // flywheel
  vec2 F=uv-vec2(-.375,-.155);{
    c*=1.-.45*smoothstep(.04,-.03,abs(length(F+vec2(paL.x,paL.y)*.05)-.20)-.02);
    float r=length(F),a=atan(F.y,F.x)+uTime*.25+.3;float sN=6.2831853/5.;float w=a+.55*sin(clamp(r/.19,0.,1.)*6.2831853)*.55;float k=(floor(w/sN)+.5)*sN,df=(w-k)*r;
    float sw=.0150+.010*smoothstep(.10,.03,r)+.008*smoothstep(.15,.19,r);
    if(r<.20&&abs(df)<sw+.003){float s=df/sw;vec2 tn=vec2(-F.y,F.x)/r;c=mix(c,paIron(vec3(tn*s,sqrt(max(1.-s*s,.04))),ns(F*80.)),paE(abs(df)-sw));}
    float rm=abs(r-.205)-.030;if(rm<.003){float s=clamp((r-.205)/.030,-1.,1.),fl=s*s*s*1.2;c=mix(c,paIron(vec3(F/r*fl,sqrt(max(1.-min(fl*fl,.96),.04))),ns(vec2(a*9.,r*120.))),paE(rm));
      c+=mix(uTintB,vec3(.8,.5,.1),.6)*(paK*paV*.26+paF*.8)*paE(abs(abs(r-.205)-.0150)-.0016);}
    float hb=r-.042;if(hb<.003){vec3 hn=r<.020?paDome(F,.022):vec3(F/r*smoothstep(.028,.042,r)*1.3,1.);c=mix(c,paIron(hn,.6),paE(hb));}}
  // ink disc on top, rollers below it, all held by one casting
  {vec2 P=uv-vec2(.385,0.);vec3 gd=mix(uTintB,vec3(.8,.5,.1),.6)*(paK*paV*.16+paF*.5),ik=mix(uTintA,vec3(.45,.02,.10),.35);
    c*=1.-.60*smoothstep(.04,-.04,paB(P+vec2(.0+paL.x*.04,.20),vec2(.15,.24)));
    float cs=P.x-.050-.022*sin(uv.y*11.+.6)-.03*smoothstep(-.33,-.42,uv.y);
    if(cs>-.003&&uv.y<.10){float e=smoothstep(.020,0.,cs);vec3 ic=paIron(vec3(-e*1.4,0.,1.),ns(uv*70.));ic*=mix(.55,1.,ns(uv*vec2(20.,8.)));ic+=gd*paE(abs(cs-.027)-.0016);c=mix(c,ic,paE(-cs)*paE(uv.y-.095));}
    for(int i=0;i<5;i++){float f=float(i),y=-.045-f*.078,R=i==1||i==3?.028:.037;float dy=uv.y-y,x=P.x;if(abs(dy)<R+.004&&x>-.20&&x<.082){bool nk=x>.052;if(nk)R*=.42;float sn=clamp(dy/R,-1.,1.);vec3 rn=vec3(0,sn,sqrt(max(1.-sn*sn,.03)));vec3 rc;
        if(nk)rc=paLit(vec3(.34,.24,.10),rn,.9,20.,1.);
        else if(i==1||i==3)rc=paLit(vec3(.22,.24,.27),rn,.8,22.,1.);
        else{float sm=ns(vec2(x*24.,dy*9.+f*4.+uTime*.3));rc=paLit(ik*(.32+.35*sm),rn,0.,8.,1.);float h1=exp(-paSq((sn-paL.y*.62-.05*(sm-.5))/.15)),h2=exp(-paSq((sn+.62)/.12));rc+=paK*paV*.30*h1*(.45+.75*sm)+paR*paW*.08*h2;}
        rc*=nk?1.:mix(1.,.40,smoothstep(.034,.052,x));c=mix(c,rc,paE(abs(dy)-R));}}
    vec2 dk=(P-vec2(.005,.095))*vec2(1.,1.62),dl=(P-vec2(.005,.077))*vec2(1.,1.62);float dr=length(dk),dq=length(dl);
    c*=1.-.6*smoothstep(.17,.11,length(dl+vec2(0,.05)));
    if(dq<.142){float x=clamp(P.x/.140,-1.,1.);c=mix(c,paIron(vec3(x*1.3,-.2,sqrt(max(1.-x*x,.1))),.7),smoothstep(.142,.136,dq));}
    if(dr<.142){float a=atan(dk.y,dk.x),sm=ns(vec2(a*1.2+3.,dr*110.))*.6+ns(vec2(a*.8,dr*40.))*.4,lu=.5+.5*cos(2.*(a-atan(paL.y,paL.x)));lu=clamp(lu*(.72+.28*cos(a-atan(paL.y,paL.x))),0.,1.);vec3 dc;
      if(dr>.129)dc=paIron(vec3(0,.7,.7),.7)+gd*paE(abs(dr-.1355)-.0012);
      else{dc=ik*(paK*paV*.16+paF*1.2+paR*paW*.02)*(.55+.7*sm);dc+=paK*paV*.26*pow(lu,9.)*smoothstep(.015,.07,dr)*(.25+1.0*sm)+paR*paW*.07*pow(1.-lu,6.)*sm*smoothstep(.02,.07,dr);}
      if(dr<.016)dc=paIron(paDome(dk,.018),.8);
      c=mix(c,dc,smoothstep(.142,.136,dr));}
  }
  return c;
}

// ---- 5 blackboard --------------------------------------------------------------------------------------------------
float paSym(vec2 p,int k){ // chalk signs, one unit high
  float d=9.;
  if(k==1){vec2 r=p-vec2(0,.10);float a=atan(r.y,r.x);d=abs(length(r*vec2(1.,.8))-.30);if(r.y>0.)d=length(vec2(abs(r.x)-.30,max(r.y-.28,0.)));return min(d,paSg(p,vec2(0,.50),vec2(0,-.50)));}
  if(k==2)return paSg(p,vec2(0,.5),vec2(0,-.5));
  if(k==3){p.y=abs(p.y);return paSg(p,vec2(-.14,.5),vec2(.16,0));}
  if(k==4){p.y=abs(p.y);return paSg(p,vec2(-.26,.13),vec2(.26,.11));}
  if(k==5)return min(paSg(p,vec2(-.26,0),vec2(.26,.02)),paSg(p,vec2(0,.26),vec2(.01,-.26)));
  if(k==6)return paX(p);
  if(k==7)return paQ(p);
  if(k==8){p.x=abs(p.x);return min(paSg(p,vec2(.26,.42),vec2(.24,-.42)),paSg(p,vec2(0,0),vec2(.25,0)));}
  if(k==9){d=paSg(p,vec2(-.2,.42),vec2(-.2,-.42));p.y=abs(p.y);return min(d,min(paSg(p,vec2(-.2,.42),vec2(.24,.42)),paSg(p,vec2(-.2,0),vec2(.16,0))));}
  if(k==10)return min(min(paSg(p,vec2(0,.42),vec2(-.32,-.42)),paSg(p,vec2(0,.42),vec2(.32,-.42))),paSg(p,vec2(-.32,-.42),vec2(.32,-.42)));
  if(k==11){p.y+=.15;p=abs(p);return paSg(p,vec2(0),vec2(.22,.27));}
  if(k==12){d=paSg(p,vec2(-.2,.12),vec2(-.22,-.55));return min(d,abs(length(p-vec2(0,-.10))-.21));}
  if(k==13){d=paSg(p,vec2(-.26,-.36),vec2(.26,-.34));p.y=abs(p.y-.08);return min(d,paSg(p,vec2(-.24,.26),vec2(.24,0)));}
  if(k==14){d=min(paSg(p,vec2(-.18,.5),vec2(-.18,-.42)),paSg(p,vec2(-.30,.30),vec2(.06,.40)));vec2 r=p-vec2(.0,-.12);d=min(d,r.y>0.?abs(length(r)-.19):length(vec2(r.x-.19,max(-r.y-.30,0.))));return d;}
  if(k==15)return paSg(p,vec2(.22,.5),vec2(-.22,-.5));
  if(k==16){vec2 r=p-vec2(0,.20);float a=clamp(atan(r.y,r.x),-.6,3.);d=length(r-.22*vec2(cos(a),sin(a)));d=min(d,paSg(p,vec2(.18,.08),vec2(-.24,-.42)));return min(d,paSg(p,vec2(-.24,-.42),vec2(.26,-.42)));}
  if(k==17)return min(min(paSg(p,vec2(-.4,0),vec2(-.2,-.45)),paSg(p,vec2(-.2,-.45),vec2(.0,.5))),paSg(p,vec2(0,.5),vec2(.9,.5)));
  return d;}
const int paT1[16]=int[16](2,1,3,4,0,2,6,3,5,2,7,3,0,15,17,16);
const int paT2[5]=int[5](8,1,4,9,1); // read as two short lines
const int paT3[4]=int[4](10,11,10,12);
const int paT4[4]=int[4](13,14,15,16);
float paTxt(vec2 p,int w,float s,float ad){ // p from the left end
  int n=w==0?16:w==1?2:w==4?3:4;float x=p.x/ad;int i=int(floor(x));if(i<0||i>=n||abs(p.y)>s*.8)return 9.;int k=w==0?paT1[i]:w==1?paT2[i]:w==4?paT2[i+2]:w==2?paT3[i]:paT4[i];if(k==0)return 9.;
  vec2 q=vec2((fract(x)-.5)*ad,p.y+.12*s*sin(float(i)*2.3+float(w)+1.))/s;return paSym(q*rt(.06*sin(float(i)*4.)),k)*s;}
vec3 paBoard(vec2 uv){
  float g;vec3 c;
  vec2 q=uv*rt(.012);float in_=paB(q-vec2(0,.035),vec2(.468,.437));
  if(in_<.004){
    float sw=fb(q*vec2(3.,5.)*rt(.5)+uSeed),st=fb(vec2(dot(q,vec2(.86,.5))*4.,dot(q,vec2(-.5,.86))*26.)+uSeed);
    vec3 al=mix(vec3(.018,.060,.048),vec3(.045,.115,.090),sw*.6+st*.5);
    float du=smoothstep(.42,.80,sw*.55+st*.55);al+=vec3(.060,.080,.070)*du;
    // chalk
    float gr=.35+.65*smoothstep(.25,.6,ns(uv*210.)),W=.0052;float d=9.,y=9.;
    float gh=9.;vec2 at=vec2(-.452,.428),ss=vec2(.062,.0565);
    for(int i=0;i<7;i++){int w=i;
      if(i==1){at=uTail>0?vec2(.375,-.215):vec2(.352,-.075);ss=vec2(.056,.041);}else if(i==2){at=vec2(-.455,-.105);ss=vec2(.056,.041);}else if(i==3){at=vec2(-.455,-.185);}
      else if(i==4){at=uTail>0?vec2(.345,-.290):vec2(.322,-.150);}
      else if(i==5){w=0;at=vec2(-.30,.31);ss=vec2(.050,.052);}else if(i==6){w=3;at=vec2(.10,-.30);ss=vec2(.090,.075);}
      float t=paTxt(q-at,w,ss.x,ss.y);if(i<5)d=min(d,t);else gh=min(gh,t);}
    // the cat in its box: one eye open, one crossed out
    {vec2 k=(q-vec2(-.375,.155))/.170;k.x*=1.+.03*sin(k.y*9.);
      float b=abs(paB(k-vec2(0,-.28),vec2(.42,.24)));b=min(b,paSg(k,vec2(-.42,-.04),vec2(-.60,.16)));b=min(b,paSg(k,vec2(.42,-.04),vec2(.60,.16)));
      vec2 m=vec2(abs(k.x),k.y);float ct=abs(length((k-vec2(0,.16))*vec2(1.,1.12))-.27);if(k.y<-.04)ct=9.;if(m.y>.30&&m.x>.05&&m.x<.24)ct=9.;
      ct=min(ct,min(paSg(m,vec2(.055,.40),vec2(.20,.62)),paSg(m,vec2(.20,.62),vec2(.255,.26))));
      ct=min(ct,abs(length(k-vec2(-.11,.18))-.045));vec2 xx=abs(k-vec2(.11,.18));ct=min(ct,paSg(xx,vec2(0),vec2(.055,.055)));ct=min(ct,paSg(m,vec2(0,.07),vec2(.05,.03)));
      d=min(d,min(b,ct)*.170);y=min(y,paQ((k-vec2(0,-.29))/.34)*.34*.170);}
    // the wave
    vec2 tl=uTail>0?vec2(.004,-.165):vec2(0);
    {vec2 k=q-tl-vec2(.390,.170);d=min(d,min(paSg(k,vec2(-.085,-.095),vec2(.080,-.095)),paSg(k,vec2(-.080,-.105),vec2(-.080,.085))));
      float e=exp(-k.x*k.x/.0016),f=.075*e*cos(k.x*150.)-.02;if(abs(k.x)<.078)y=min(y,abs(k.y-f)/sqrt(1.+paSq(11.*e*sin(k.x*150.))));
      if(abs(k.x)<.078){float ev=min(abs(k.y-.075*e+.02),abs(k.y+.075*e+.02));if(fract(k.x*42.)<.55)d=min(d,ev+.0015);}}
    al+=.055*smoothstep(.010,.0,gh)*st*1.6;  // half wiped
    vec3 wh=vec3(.95,.95,.88),yl=vec3(1.1,.66,.10);
    al+=.05*smoothstep(.030,.0,min(d,y));
    al=mix(al,wh,smoothstep(W+.002,W-.0025,d)*gr);al=mix(al,yl,smoothstep(W+.002,W-.0025,y)*gr);
        // the cat's own shadow falls on the slate
    vec2 so=uv+vec2(paL.x*.11,paL.y*.07);float sh=min(length((so-vec2(0,.05))*vec2(1.,1.15))-.29,paB(so-vec2(0,-.45),vec2(.27,.26)));sh=min(sh,length((vec2(abs(so.x)-.20,so.y-.30))*vec2(1.3,.8))-.09);sh=mix(.30,1.,smoothstep(-.04,.08,sh));
    c=paLit(al,vec3((st-.5)*.12,(st-.5)*.12,1.),.030,5.,sh)*vec3(.60,1.08,1.30)+al*vec3(.01,.24,.19)*(.40+.8*paV*sh);
    c*=mix(.40,1.,smoothstep(0.,-.030,in_));
  }
  if(in_>-.003){bool hz=abs(q.y-.035)-.437>abs(q.x)-.468;float al=paGr(hz?q:q.yx+2.,g);float e=smoothstep(.014,0.,in_),o=smoothstep(.018,.030,in_);
    vec2 dr=hz?vec2(0,sign(q.y-.035)):vec2(sign(q.x),0);vec3 w=mix(vec3(.17,.085,.045),vec3(.36,.21,.11),al);
    vec3 fc=paLit(w,vec3(dr*(o-e)*1.3+(hz?vec2(0,g):vec2(g,0)),1.),.12,14.,1.);c=mix(c,fc,paE(-in_));}
  // tray: chalk ends and the duster
  if(uv.y<-.385){float y=uv.y+.385;float al=paGr(uv+7.,g);vec3 w=mix(vec3(.18,.09,.05),vec3(.38,.22,.12),al);vec3 t=paLit(w+.20*smoothstep(.55,.8,fb(uv*vec2(9.,30.)))*step(-.030,y),y>-.030?vec3(0,.9,.45):vec3(0,-.2+g,1),.05,9.,y>-.030?.9:1.);
    t*=y>-.030?mix(.5,1.,smoothstep(0.,-.02,y)):1.;c=t;}
  for(int i=0;i<5;i++){float f=float(i),x=(i<3?-.46+f*.062:.40+(f-3.)*.055)+.012*(hs(vec2(f,uSeed))-.5),l=.012+.014*hs(vec2(f,3.));vec2 p=(uv-vec2(x,-.397))*rt(.10*(hs(vec2(f,4.))-.5));float d=paB(p,vec2(l,.0085))-.001;
    vec3 k=i==1?vec3(.62,.42,.10):i==4?vec3(.55,.18,.26):vec3(.55,.55,.52);if(d<.003)c=mix(c,paLit(k,vec3(0,p.y/.0095,.6),0.,8.,1.),paE(d));}
  {vec2 p=uv-vec2(.325,-.385);float d=paB(p,vec2(.045,.024))-.003;if(d<.003)c=mix(c,paLit(p.y>.006?vec3(.30,.17,.09):vec3(.24,.23,.24)*(.7+.6*ns(p*vec2(200.,60.))),paBv(p,vec2(.047,.026),.007),.1,9.,1.),paE(d));}
  // dust in the light
  {vec2 p=uv*vec2(26.,26.)+vec2(uTime*.12,uTime*.3+uSeed);vec2 i=floor(p);float k=hs(i+5.);if(k>.90){float d=length(fract(p)-.5-(vec2(hs(i),hs(i+3.))-.5)*.7);c+=paK*paV*.12*smoothstep(.13,.04,d);}}
  return c;
}

// ---- 6 inside the box ----------------------------------------------------------------------------------------------
float paBit(int b,vec2 p){ // 5x6 stencil letter in the unit square, y down
  if(p.x<0.||p.y<0.||p.x>=1.||p.y>=1.)return 0.;return float((b>>(29-(int(p.y*6.)*5+int(p.x*5.))))&1);}
float paStencil(vec2 p){ // DO / NOT / OPEN, read from the wrong side
  p.x=-p.x;float s=.050;vec2 g=vec2(p.x/s,-p.y/(s*1.38));int r=int(floor(g.y));if(r<0||r>2)return 0.;
  float n=r==0?2.:r==1?3.:4.;g.x+=n*.5;int i=int(floor(g.x));if(i<0||float(i)>=n)return 0.;
  const int D=0x3d18c63e,O=0x1d18c62e,N=0x239ad671,T=0x3e421084,P=0x3d18fa10,E=0x3f0f421f;
  int k=r==0?(i==0?D:O):r==1?(i==0?N:i==1?O:T):(i==0?O:i==1?P:i==2?E:N);
  vec2 f=vec2(fract(g.x)/.84,fract(g.y)/.86);return paBit(k,f);}
vec3 paPlank(vec2 p,float w,float id0,float sd,vec3 nb,out float gap){ // boards along x, w wide, seams in gap
  float g,k=p.y/w,i=floor(k),f=(fract(k)-.5)*w;float h=hs(vec2(i,id0));p.x+=h*7.;
  float al=paGr(vec2(p.x,p.y+h*3.),g);
  vec2 kn=vec2(mod(p.x+h,.62)-.31,f-(h-.5)*w*.4);float kd=length(kn*vec2(.55,1.));al*=mix(.35,1.,smoothstep(.006,.014,kd));al+=.10*sin(kd*420.)*smoothstep(.045,.012,kd);
  vec3 c=mix(vec3(.150,.082,.045),vec3(.370,.225,.125),al)*(.72+.5*h)*(.7+.5*fb(p*vec2(6.,14.)));
  gap=abs(f)-w*.5;float e=smoothstep(-.010,-.001,gap)*sign(f);
  vec3 n=vec3(0,g+e*1.1,1.);n=normalize(vec3(nb.xy+n.xy*vec2(1.,1.),nb.z*n.z));
  return paLit(c*mix(1.,.55,smoothstep(-.006,.0,gap)),n,.05,9.,sd);}
vec3 paCrate(vec2 uv){
  float g,s1=paS;vec2 q=vec2(uv.x*s1,uv.y)-vec2(-.03,.02);
  const float R=.300,L=.62,T=.365,B=.385;
  float a=max(max(q.x/R,-q.x/L),max(q.y/T,-q.y/B));bool side=a==q.x/R,top=a==q.y/T,bot=a==-q.y/B;
  if(a<1.){side=false;top=false;bot=false;}
  vec3 c;vec3 out_=mix(paG,paK,.6)*.42;
  // direction of the shafts: from the slats on the key side, down across the room
  vec2 dir=normalize(vec2(-1.,-clamp(uKeyD.y,-.55,.62)-.02));vec2 pr=vec2(-dir.y,dir.x);
  bool back=!side&&!top&&!bot;float z=1./a;vec2 pp=vec2(uv.x,uv.y+.013);vec4 pk=vec4(.106,3.,.50,0.);vec3 pn=vec3(0,0,1);
  if(side){float i=floor(q.y*z/.112+.35);pp=vec2(z*.99+i,q.y*z+.112*.35);pk=vec4(.112,9.,.10,0.);pn=vec3(-s1*.8,0,.6);}
  else if(!back){pp=vec2(z*1.1,q.x*z+.02);pk=vec4(.125,top?5.:7.,.35,0.);pn=vec3(0,top?-.8:.8,.6);}
  c=paPlank(pp,pk.x,pk.y,pk.z,pn,g);
  if(back){
    c=mix(c,vec3(.004,.003,.004),smoothstep(-.0035,.0005,g));
    bool tk=uTail>0&&s1<0.;vec2 ap=tk?vec2(.424,.075):vec2(-s1*.392,.330),bp=tk?vec2(.426,-.165):vec2(-s1*.392,-.045);float zs=tk?.80:1.;
    float st=paStencil((uv-ap)/zs);
    // trefoil and the arrow that says which way is up (it is wrong)
    vec2 k=(uv-bp)/zs;float r=length(k),an=atan(k.y,k.x);float tf=min(r-.016,max(max(r-.066,.027-r),r*(abs(mod(an+2.6179939,2.0943951)-1.0471976)-.52)));st=max(st,paE(tf));st=max(st,paE(abs(r-.083)-.0045));
    vec3 cu=mix(paG,uRimC,.60)*(.21+.13*ns(uv*30.+uTime*.2));
    c+=cu*.10*exp(-max(length((uv-ap+vec2(0,.105))*vec2(1.,.8))-.07,0.)*16.);c=mix(c,cu*1.15,st);
    // claw tally
    {vec2 t=uv-vec2(bp.x,bp.y-.160);float d=9.;for(int i=0;i<4;i++)d=min(d,paSg(t,vec2(-.045+float(i)*.026,.034+.004*sin(float(i)*5.)),vec2(-.050+float(i)*.026,-.034)));d=min(d,paSg(t,vec2(-.066,-.020),vec2(.052,.022)));c=mix(c,c*.25,smoothstep(.0052,.0022,d));c+=vec3(.34,.21,.12)*paK*paV*.12*smoothstep(.003,.0,abs(d-.006))*step(0.,dot(t,paL.xy)+.2);}
    // light from the gaps lying on the boards
    float s=dot(uv,pr)/.093+.35,b=smoothstep(.5,.15,abs(fract(s)-.5))*(.55+.6*hs(vec2(floor(s),uSeed)));float ff=smoothstep(-.75,.35,q.x);
    c+=mix(vec3(.30,.18,.10),c*2.4,.5)*out_*b*ff*.95*(1.-.7*smoothstep(-.0035,.0005,g))*(1.-.8*st);
    c*=mix(.35,1.,smoothstep(R,R-.09,q.x))*mix(.45,1.,smoothstep(T,T-.08,q.y))*mix(.5,1.,smoothstep(-B,-B+.08,q.y));
  }else{
    if(side){vec2 p=vec2(z*1.1,q.y*z);float k=p.y/.112+.35,i=floor(k),f=abs(fract(k)-.5)*.112;
      c*=.55;
      float w=.0085+.006*hs(vec2(i+step(.5,fract(k)),uSeed)),m=smoothstep(.056-w-.003,.056-w+.003,f+.0025*sin(p.x*37.+i*4.));
      c=mix(c,out_*(1.5+.6*ns(vec2(p.x*5.,i))),m);c+=out_*.34*exp(-max(.056-w-f,0.)*70.);
      float cl=paB(vec2(p.x-.82,p.y),vec2(.045,9.));if(cl<.004){float gg;float al=paGr(p.yx+4.,gg);vec3 bc=mix(vec3(.13,.07,.04),vec3(.30,.18,.10),al)*(paF*1.6+paK*.025);bc+=out_*.25*smoothstep(-.012,.0,cl);c=mix(c,bc,paE(cl));}
    }else{vec2 p=vec2(z*1.1,q.x*z);c=mix(c,vec3(.004,.003,.004),smoothstep(-.004,.0005,g));c*=top?.55:.8;
      if(top){float m=smoothstep(.006,.001,abs(fract(p.y/.125*.5)-.25)*.25);c+=out_*.10*m;}
      if(bot){float sw=ns(vec2(uv.x*60.,uv.y*22.)*rt(.5))*ns(vec2(uv.x*50.,uv.y*26.)*rt(-.7)+5.);c=mix(c,paLit(vec3(.42,.28,.10),vec3(0,.8,.6),0.,8.,.8),smoothstep(.22,.42,sw));}}
    c*=mix(.40,1.,smoothstep(1.,1.12,a));
  }
  // nails with a rust tear
  if(back){vec2 p=vec2(mod(uv.x*s1+.47,.36)-.02,mod(uv.y+.013+.026,.106)-.053);p.y=abs(p.y)-.026;float d=length(p);if(abs(uv.x)<.6){c*=1.-.45*smoothstep(.007,.002,abs(p.x))*smoothstep(-.03,-.004,p.y)*step(p.y,0.);if(d<.0095)c=mix(c,paLit(vec3(.26,.24,.24),paDome(p,.0085),.9,14.,1.),paE(d-.0072));}}
  // the shafts hang in the dust
  {float s=dot(uv,pr)/.093+.35,i=floor(s),b=smoothstep(.5,.08,abs(fract(s)-.5))*(.35+.8*hs(vec2(i,uSeed)));float al=dot(uv-vec2(s1*.30,0.),dir),ff=smoothstep(-.03,.03,al)*exp(-max(al,0.)*2.1);
    float du=.55+.75*fb(vec2(dot(uv,dir)*5.-uTime*.03,s*2.+uTime*.05));c+=out_*b*ff*du*.27;
    vec2 p=uv*21.+vec2(uTime*.10,-uTime*.07);vec2 j=floor(p);float k=hs(j+uSeed);if(k>.86){float d=length(fract(p)-.5-(vec2(hs(j),hs(j+3.))-.5)*.7);c+=out_*(b*ff+.10)*.9*smoothstep(.12,.04,d);}}
  return c;
}

// ---- 7 rooftops ----------------------------------------------------------------------------------------------------
float paCat(vec2 p,float t){ // sitting cat, one unit high, t<.5 tail is "!" else "?"
  float d=length((p-vec2(0,.22))*vec2(1.25,1.))-.23;d=min(d,length((p-vec2(0,.36))*vec2(1.6,1.))-.20);
  d=min(d,length((p-vec2(0,.62))*vec2(.92,1.))-.165);vec2 q=vec2(abs(p.x),p.y);d=min(d,max(max(q.y-.92+(q.x-.10)*.9,q.x-.19),max(.03-q.x+(q.y-.7)*.45,.62-q.y)));
  d=min(d,p.y>.02&&t<.5?paSg(p,vec2(.20,.06),vec2(.33,.50))-.045:9.);d=min(d,t<.5?length(p-vec2(.355,.66))-.055:paQ((p-vec2(.40,.46))/.62)*.62-.045);
  return d;}
vec3 paTiles(vec2 p,float sd,float id){ // p.x along the ridge, p.y down the slope, metres of about .04
  float r=floor(p.y),f=fract(p.y),x=p.x+.5*mod(r,2.),i=floor(x),u=fract(x)-.5;float h=hs(vec2(i,r+id));
  float lip=f-.80+.55*u*u*2.;vec3 al=mix(vec3(.10,.075,.085),vec3(.19,.115,.095),h)*(.7+.5*ns(vec2(x*5.,p.y*4.)));if(h>.93)al*=.35;al=mix(al,vec3(.06,.09,.05),smoothstep(.62,.8,ns(p*.9+id)));
  vec3 n=vec3(u*1.5,.55+.7*smoothstep(.55,.85,f),.85);vec3 c=paLit(al,n,.28,12.,sd);
  c*=mix(.30,1.,smoothstep(.0,.30,f))*mix(.45,1.,smoothstep(.5,.40,abs(u)));return c;}
float paRidge(float qx,float f,out float u,out vec2 k,out float wl){ // skyline of the far town: height, place in the house, house number, wall height
  float x=qx*(5.6-1.2*f)+f*2.3+uSeed*.9;k=vec2(floor(x),f);u=fract(x)-.5;float h=hs(vec2(k.x,f+3.));wl=.115-.085*f+.07*(h-.5);
  float y=wl+.085*(1.-abs(u)*2.)*(h>.35?1.:.15);return abs(u-.24)<.055?max(y+.055,.215-.085*f+.03*h):y;}
vec3 paRoofs(vec2 uv){
  bool bk=uTail>0&&paS>0.;float s=bk?-1.:paS;vec2 q=vec2(uv.x*s,uv.y); // the moon stands at +x, and never behind the tail
  vec3 mc=mix(vec3(1.,.92,.70)*.86,bk?paR*.22:paK*.30,.36);vec2 M=vec2(.350,.325);float md=length(q-M);
  float hz=smoothstep(.50,-.10,uv.y);
  vec3 c=mix(vec3(.004,.008,.030),vec3(.018,.034,.092),hz)+paF*.25*hz+mc*.30*exp(-max(md-.10,0.)*26.)+paM*(.030*hz*hz+.085*exp(-max(md-.1,0.)*7.)+.020*exp(-md*2.4));
  {vec2 p=uv*62.,i=floor(p);float k=hs(i+uSeed);if(k>.965){float d=length(fract(p)-.5);c+=vec3(.55,.60,.70)*(.25+.6*hs(i+2.))*smoothstep(.42,.12,d)*smoothstep(.05,.30,uv.y)*smoothstep(.12,.30,md)*(.8+.2*sin(uTime*2.+k*90.));}}
  if(md<.122){vec2 p=(q-M)/.118;float ma=fb(p*2.3+vec2(uSeed*.37,4.)),k=ma*1.0+.15*ns(p*7.);vec3 m=mc*(1.18-.34*smoothstep(.42,.62,k)-.16*smoothstep(.5,1.,length(p)));
    for(int i=0;i<5;i++){float f=float(i);vec2 o=(vec2(hs(vec2(f,uSeed)),hs(vec2(f+9.,uSeed)))-.5)*1.3;float r=.09+.13*hs(vec2(f,3.)),d=length(p-o)/r;if(d<1.25)m*=1.+.22*dot((p-o)/r,vec2(.6,.6))*smoothstep(1.25,.9,d)-.10*smoothstep(1.,.8,d);}
    c=mix(c,m,smoothstep(.120,.115,md));}
  // cloud, silver where the moon is behind it
  {float t=uTime*.006;float d=fb(vec2(uv.x*2.6+t+uSeed,uv.y*9.))*.7+fb(vec2(uv.x*7.+t*2.,uv.y*20.)+uSeed)*.3,k=smoothstep(.50,.72,d+.10*smoothstep(.05,.22,abs(uv.y-.24)*-1.+.22));k*=smoothstep(-.05,.10,uv.y);
    vec3 cc=vec3(.020,.023,.050)+paF*.25+(mc*.42*exp(-md*11.)+paM*.075*exp(-md*2.6))*(1.25-.8*smoothstep(.55,.85,d));c=mix(c,cc,k*mix(.40,.86,smoothstep(.10,.13,md)));}
  vec3 hzc=vec3(.016,.026,.070)+paF*.35+mc*.05;
  // far town
  for(int i=0;i<2;i++){float f=float(i),u,wl;vec2 hk;float t=paRidge(q.x,f,u,hk,wl);float id=hk.x;
    vec3 w=mix(hzc*.52,hzc*.26,f);w*=.85+.3*step(.5,fract(uv.y*38.+u*2.));w+=mc*.10*smoothstep(.010,.0,t-uv.y)*(.4+.6*step(0.,-u));
    vec2 g=vec2(u*7.,uv.y*22.),gi=floor(g),e=abs(fract(g)-.5);if(hs(gi+id*7.+f*3.+uSeed)>.80&&uv.y<wl-.02)w=mix(w,vec3(1.,.55,.15)*(.30+.12*f),smoothstep(.32,.24,e.x)*smoothstep(.34,.26,e.y));
    c=mix(c,w,paE(uv.y-t));
    c=mix(c,hzc*1.15,.35*smoothstep(.10,-.12,uv.y));}
  // friends on the far ridges
  // water tower on the dark side
  {vec2 p=q-vec2(-.400,.0);float leg=min(abs(abs(p.x)-.052-.10*(.10-p.y)*.5),min(abs(p.y-.055),min(paSg(vec2(p.x,p.y),vec2(-.055,.045),vec2(.052,.110)),paSg(p,vec2(.055,.045),vec2(-.052,.110)))+.0015));if(p.y<.115&&p.y>-.2&&abs(p.x)<.085)c=mix(c,vec3(.010,.009,.016)+paR*.004,paE(leg-.0052));
    float w=.074;if(p.y>.108&&p.y<.262&&abs(p.x)<w+.004){float x=clamp(p.x/w,-1.,1.),a=asin(x)*5.;float se=smoothstep(.0,.16,abs(fract(a)-.5));vec3 al=vec3(.17,.105,.075)*(.65+.5*hs(vec2(floor(a+.5),2.)))*mix(.4,1.,se)*(.7+.5*ns(vec2(a*3.,p.y*30.)));
      vec3 t=paLit(al,vec3(x*s,0,sqrt(max(1.-x*x,.03))),.06,9.,1.);t+=mc*.09*smoothstep(.55,.95,x);float hp=min(abs(p.y-.135),min(abs(p.y-.185),abs(p.y-.235)));t=mix(t,paLit(vec3(.10,.10,.11),vec3(x*s,.3,sqrt(max(1.-x*x,.03))),.4,12.,1.),paE(hp-.0035));t*=mix(.45,1.,smoothstep(.262,.235,p.y));c=mix(c,t,paE(abs(p.x)-w));}
    float k=(p.y-.255)/.078;if(k>0.&&k<1.05){float ww=.088*(1.-k)+.003,x=clamp(p.x/ww,-1.,1.);vec3 t=paLit(vec3(.12,.11,.13)*(.7+.5*step(.5,fract(asin(x)*2.5))),vec3(x*s*.9,.6,sqrt(max(1.-x*x,.03))),.35,10.,1.)+mc*.11*smoothstep(.4,.9,x);c=mix(c,t,paE(abs(p.x)-ww));}}
  // chimney under the moon with a cat on it
  {vec2 p=q-vec2(.385,0.);float w=.062;if(abs(p.x)<w+.018&&p.y<.215){float cap_=step(.178,p.y),ww=w+.010*cap_;vec2 b=vec2(p.x/.048+.5*mod(floor(p.y/.022),2.),p.y/.022),bf=abs(fract(b)-.5);
      vec3 al=mix(vec3(.17,.075,.060),vec3(.25,.12,.085),hs(floor(b)))*mix(.35,1.,smoothstep(.5,.40,max(bf.x*1.03,bf.y)))*(.55+.7*fb(p*24.));vec3 t=paLit(al,vec3(s*.75*smoothstep(-.02,.0,p.x-.030)-s*.25,.2*cap_,.9),.03,8.,.8);
      t+=mc*.16*smoothstep(ww-.010,ww-.002,p.x);t*=mix(1.,.5,smoothstep(.178,.170,p.y)*smoothstep(.150,.170,p.y));c=mix(c,t,paE(abs(p.x)-ww)*paE(p.y-.212));}
    bool fa=q.x<0.;float z=fa?.080:.125,u0,wl;vec2 k0;vec2 k=q-(fa?vec2(-.250,paRidge(-.250,0.,u0,k0,wl)-.004):vec2(.365,.208));float d=paCat(k/z*vec2(fa?-1.:1.,1.),fa?.2:.8)*z;c=mix(c,vec3(.005,.005,.010),paE(d));c+=mc*(fa?.10:.22)*smoothstep(.0040,.0005,abs(d+.0015))*smoothstep(-.02,.03,k.x)*step(d,.001);}
  // the near roofs
  {float y1=-.085-.36*abs(q.x-.43),r2=-.125-.42*max(-q.x-.34,0.)-.36*max(q.x+.34,0.);bool nr=uv.y<r2+.010;float rg=nr?r2:y1;
    if(uv.y<rg+.010){vec2 t=nr?vec2((q.x-uv.y*.35)/.070,(rg-uv.y)/.058):vec2((q.x+uv.y*.35)/.062,(rg-uv.y)/.052);vec3 w=paTiles(t,.82,uSeed+(nr?7.:0.));
      w=mix(w,paLit(vec3(.19,.12,.10),vec3(0,.8,.7),.3,10.,1.)+mc*.13*smoothstep(-.002,.006,uv.y-rg),smoothstep(-.012,-.006,uv.y-rg));c=mix(c,w,paE(uv.y-rg-.006));}
    if(nr){
      // skylight
      vec2 k=vec2(q.x+.415+(uv.y+.235)*.25,uv.y+.235);float d=paB(k,vec2(.045,.040));if(d<.012){vec3 g=vec3(1.,.55,.16)*(.55+.25*smoothstep(-.04,.04,k.y));float ct=paCat((k-vec2(.012,-.042))/.058,.2)*.058;g=mix(g,vec3(.02,.008,.004),paE(ct));g*=.25+.75*paE(.003-abs(k.x));c=mix(c,vec3(.030,.022,.022)+paK*.015,paE(d-.007));c=mix(c,g,paE(d));}
      c+=vec3(1.,.50,.14)*.10*exp(-max(d,0.)*22.);}}
  // smoke
  {vec2 p=q-vec2(.425,.225);float w=.010+.10*p.y;p.x-=.10*p.y+.018*sin(p.y*24.-uTime*.8);float k=smoothstep(1.,.2,abs(p.x)/w)*smoothstep(0.,.03,p.y)*smoothstep(.30,.05,p.y)*(.4+.8*ns(vec2(p.x*40.,p.y*24.-uTime*.7)));c=mix(c,vec3(.040,.042,.070)+mc*.12,k*.45);}
  return c;
}

// ---- 8 harbour -----------------------------------------------------------------------------------------------------
vec4 paBoat(vec2 p,float id){ // fishing boat, about .26 long, waterline at y=0
  p.y-=.003*sin(uTime*.9+id);p*=rt(.02*sin(uTime*.6+id));vec4 o=vec4(0);
  float sh=.030+.034*paSq(abs(p.x)/.13)+.012*p.x/.13,ln=.125-.03*smoothstep(.05,-.01,p.y);
  float mast=abs(p.x+.030)-.0032;float rg=min(paSg(p,vec2(-.030,.205),vec2(.120,.062)),paSg(p,vec2(-.030,.205),vec2(-.120,.052)));
  if(p.y>0.&&p.y<.215&&mast<.003)o=mix(o,vec4(paLit(vec3(.20,.13,.08),vec3((p.x+.03)*200.,0,1),.1,9.,1.),1),paE(mast));
  o=mix(o,vec4(vec3(.05,.05,.06)*(paK*paV+paF+paR*paW),1),.8*smoothstep(.0030,.0008,rg));
  vec2 q=p-vec2(.038,.074);float cb=paB(q,vec2(.034,.036));if(cb<.003){vec3 w=paLit(vec3(.34,.33,.30)*(.7+.4*ns(p*70.)),paBv(q,vec2(.034,.036),.008),.05,8.,1.);w*=mix(1.,.5,step(.026,q.y));float wn=paB(vec2(abs(q.x)-.0155,q.y-.008),vec2(.0095,.0105));w=mix(w,vec3(1.,.58,.18)*.75,paE(wn));o=mix(o,vec4(w,1),paE(cb));}
  float rf=paB(p-vec2(.038,.112),vec2(.041,.0045));if(rf<.003)o=mix(o,vec4(paLit(vec3(.28,.06,.05),vec3(0,.8,.6),.1,8.,1.),1),paE(rf));
  float hu=max(max(p.y-sh,-p.y),abs(p.x)-ln);if(hu<.003){float t=p.y/sh;vec3 al=id<1.5?vec3(.06,.24,.28):vec3(.22,.05,.05);al=mix(al,vec3(.36,.33,.27),smoothstep(.72,.78,t));al=mix(al,vec3(.16,.05,.04),smoothstep(.22,.16,t));al*=(.7+.5*fb(p*vec2(18.,60.)))*mix(.34,1.6,smoothstep(.70,.76,t));al*=mix(.6,1.,smoothstep(.0,.10,abs(fract(t*4.)-.5)*2.));
    vec3 w=paLit(al,vec3(p.x*5.,-.10+t*.4,.9),.12,10.,1.)+al*vec3(1.,.6,.25)*.45*exp(-abs(p.x+.01)*14.);o=mix(o,vec4(w,1),paE(hu));}
  float lp=length(p-vec2(-.030,.170));o.rgb+=vec3(1.,.62,.22)*(1.1*smoothstep(.0085,.004,lp));o.a=max(o.a,smoothstep(.0085,.004,lp));
  return o;}
vec3 paHarbour(vec2 uv){
  float s=uTail==0&&hs(vec2(uSeed,6.))>.65?-1.:1.;vec2 q=vec2(uv.x*s,uv.y);const float H=-.095; // lighthouse on -x
  vec2 LP=vec2(-.385,.300);vec3 lm=mix(vec3(1.,.74,.30),paK*.4,.30);
  float ph=uTime*.45+.30+hs(vec2(uSeed,2.))*.45;
  bool wt=uv.y<H;float dp=max(H-uv.y,.0);
  float rp=wt?(ns(vec2(uv.x*9./(dp*3.+.12)+uTime*.15,60.*log(dp+.03)-uTime*.5))-.5):0.,rq=wt?(ns(vec2(uv.x*26./(dp*3.+.12)-uTime*.2,130.*log(dp+.03)))-.5):0.;
  vec2 r=wt?vec2(q.x+(rp*.05+rq*.018)*(.35+dp*3.),2.*H-uv.y+(rp*.05+rq*.02)*(.3+dp*4.)):q; // what the water shows is the world upside down
  // sky and fog
  float hz=smoothstep(.45,-.05,r.y);
  vec3 fog=vec3(.004,.022,.040)+paF*.40+paM*.030;
  vec3 c=mix(vec3(.005,.009,.022)+paF*.12,fog,hz*hz)*(.8+.45*fb(r*vec2(2.5,8.)+vec2(uTime*.02,uSeed)));
  if(!wt){vec2 p=uv*58.,i=floor(p);float k=hs(i+uSeed);if(k>.972)c+=vec3(.45,.50,.60)*(.2+.6*hs(i+2.))*smoothstep(.42,.12,length(fract(p)-.5))*smoothstep(.12,.36,uv.y);}
  // beams
  {vec2 p=r-LP;float cx=cos(ph),fs=abs(cx),op=smoothstep(.04,.45,fs);for(int i=0;i<2;i++){float e=i==0?1.:-1.;vec2 d=normalize(vec2(cx*e,(i==0?.24:.09)*fs+.05*sin(ph)*e));float al=dot(p,d),pe=abs(dot(p,vec2(-d.y,d.x))),w=.007+.115*al*(1.+.6*(1.-fs));
      if(al>0.)c+=lm*op*(.62*exp(-paSq(pe/w)*1.6)*exp(-al*1.55/max(fs,.25))/(1.+al*2.))*(.72+.5*fb(vec2(al*7.-uTime*.1,pe*20.)))*(wt?.5:1.);}
    float d=length(p);c+=lm*(.34+.5*(1.-op))*exp(-d*(17.-6.*(1.-op)))+paM*.075*exp(-d*6.);}
  // far shore with its lamps
  {float h=H+.022+.045*fb(vec2(r.x*3.2+uSeed,1.))+.030*smoothstep(.1,.5,r.x);float m=smoothstep(.004,-.004,r.y-h);c=mix(c,fog*.42,m);
    float x=r.x*21.+uSeed,i=floor(x),k=hs(vec2(i,3.));if(k>.35){vec2 e=vec2((fract(x)-.5)/21.,r.y-H-.012-.020*hs(vec2(i,5.)));float d=length(e);vec3 lc=k<.72?vec3(1.,.55,.16):k<.87?vec3(.30,.85,.65):uRimC*.35;c+=lc*(.75*smoothstep(.0068,.0025,d)+.055*exp(-d*52.));}}
  // lighthouse on its rock
  {vec2 p=r-vec2(LP.x,0.);
    float rk=H+.085*smoothstep(.17,.03,abs(p.x+.02)+.05*ns(vec2(p.x*24.,2.)))+.022*ns(vec2(p.x*40.,5.))-.022;if(r.y<rk+.003&&abs(p.x)<.19){vec3 w=paLit(vec3(.13,.115,.12)*(.5+.9*ns(r*46.)),vec3((ns(r*30.)-.5)*2.,.5,.8),.10,10.,1.);c=mix(c,w,paE(r.y-rk));}
    float t=(r.y+.052)/.317;if(t>0.&&t<1.){float w=mix(.044,.028,t),x=clamp(p.x/w,-1.,1.);float b=step(.5,fract(t*2.5+.25));vec3 al=mix(vec3(.46,.43,.38),vec3(.36,.045,.040),b)*(.75+.4*fb(vec2(p.x*30.,r.y*14.)));al*=1.-.35*smoothstep(.55,.8,ns(vec2(p.x*60.,r.y*7.)));
      vec3 k=paLit(al,vec3(x*s,0.,sqrt(max(1.-x*x,.03))),.10,9.,1.)+al*lm*.30*(.35+.65*sqrt(1.-x*x));k*=mix(.5,1.,smoothstep(1.,.93,t))*mix(1.,.45,smoothstep(.45,1.,-x*s*paS));float wi=min(paB(p-vec2(.004,.06),vec2(.0055,.010)),paB(p-vec2(.003,.165),vec2(.005,.009)));k=mix(k,vec3(1.,.58,.18)*.6,paE(wi));c=mix(c,k,paE(abs(p.x)-w));}
    float g1=paB(p-vec2(0,.271),vec2(.043,.0065));c=mix(c,paLit(vec3(.12,.11,.12),vec3(0,.4,.8),.3,10.,1.),paE(g1));
    float rl=min(abs(p.y-.293),abs(mod(p.x+.006,.012)-.006)+step(.293,p.y)*9.+step(p.y,.27)*9.);
    float rm=paB(p-vec2(0,.303),vec2(.022,.026));if(rm<.003){vec3 k=lm*(1.5*exp(-dot(p-vec2(0,.302),p-vec2(0,.302))/.00025)+.55);k*=mix(.25,1.,smoothstep(.0008,.0030,abs(abs(p.x)-.0085)));c=mix(c,k,paE(rm));}
    if(abs(p.x)<.043)c=mix(c,vec3(.02,.02,.025)+paK*paV*.03,paE(rl-.0014)*.85);
    float dm=max(length((p-vec2(0,.326))*vec2(1.,1.))-.029,.326-p.y);dm=min(dm,paB(p-vec2(0,.362),vec2(.0022,.014)));c=mix(c,paLit(vec3(.30,.05,.045),vec3(p.x*30.*s,(p.y-.32)*28.,.6),.35,12.,1.),paE(dm));}
  // boats at their moorings
  {vec2 p=q-vec2(.395,H-.030);bool mi=p.y<0.;if(mi)p=vec2(p.x+(r.x-q.x),-p.y+(rp*.05+rq*.02)*(.3+dp*3.));vec4 b=paBoat(p*vec2(-1.,1.)/1.18,1.);c=mix(c,b.rgb*(mi?.62:1.),b.a*(mi?.85:1.));
    c+=vec3(1.,.60,.20)*.085*exp(-length(q-vec2(.425,H+.140))*17.);}
  if(wt){c=mix(c*.80,vec3(.004,.010,.016),.18+.30*smoothstep(0.,.35,dp));
    c+=(paK*paV*.05+paR*paW*.035+lm*.03)*smoothstep(.24,.46,rp)*smoothstep(.0,.06,dp);
    c+=lm*.34*smoothstep(.10,.42,rp+.5*rq)*exp(-paSq((q.x-LP.x)/(.018+dp*.16)))*exp(-dp*3.2);
    // near row boat, riding on its own reflection
    vec2 p=(q-vec2(-.395,-.315))/1.30;p.y-=.003*sin(uTime*.8);p*=rt(.05+.02*sin(uTime*.5));float x2=p.x*p.x/.0169,sh=.026+.034*x2+.014*p.x/.13,kl=-.040+.050*x2*x2;
    c*=1.-.72*smoothstep(.03,-.03,paB(q-vec2(-.395,-.385),vec2(.145,.012)));
    if(p.y<sh+.004&&p.y>kl-.004&&abs(p.x)<.140){float t=clamp((p.y-kl)/(sh-kl),0.,1.),in_=sh-.022*(1.-x2*.8);
      vec3 al=mix(vec3(.24,.13,.075),vec3(.44,.28,.16),ns(vec2(p.x*20.,p.y*120.)))*mix(.38,1.,smoothstep(.0,.16,abs(fract(t*3.2+.2)-.5)));vec3 w=paLit(al*1.35,vec3(p.x*4.*s,-.2+.6*t,.8),.10,9.,1.)+al*lm*.13*smoothstep(-.12,.10,p.x);
      if(p.y>in_)w=vec3(.10,.06,.04)*(paF*1.5+paK*paV*.05);
      float gw=min(abs(p.y-sh),abs(p.y-in_)+step(.9,x2)*9.);w=mix(w,paLit(vec3(.62,.56,.44),vec3(0,.8,.6),.2,10.,1.),paE(gw-.0042));w=mix(w,paLit(vec3(.40,.26,.15),vec3(0,.7,.6),.1,9.,1.),paE(paB(p-vec2(-.03,sh-.012),vec2(.007,.010)))+paE(paB(p-vec2(.05,sh-.012),vec2(.007,.010))));
      c=mix(c,w,paE(p.y-sh-.003)*paE(kl-p.y)*paE(abs(p.x)-.131));}
    // piles of the jetty
    for(int i=0;i<3;i++){float f=float(i);vec2 k=q-vec2(.315+f*.075,-.36+.012*sin(f*3.));float w=.0165+.003*f;if(abs(k.x)<w+.003&&k.y<.085+.02*sin(f*5.)){float x=clamp(k.x/w,-1.,1.);vec3 al=mix(vec3(.10,.065,.045),vec3(.24,.16,.10),ns(vec2(k.x*110.,k.y*9.+f)));al=mix(al,vec3(.045,.075,.035),smoothstep(-.02,-.06,k.y));vec3 n=vec3(x*s,.0,sqrt(max(1.-x*x,.03)));float tp=.085+.02*sin(f*5.);if(k.y>tp-.012)n=vec3(0,1,.4);vec3 w3=paLit(al,n,.10,9.,1.);{vec2 g=q-vec2(.445,-.262);w3+=al*vec3(1.,.60,.22)*.9*exp(-length(g)*13.)*(.35+.65*smoothstep(-.6,.6,x*sign(g.x)*-1.));}c=mix(c,w3,paE(abs(k.x)-w)*paE(k.y-tp));}}
  }
  // lantern of the jetty and the path it lays on the water
  if(q.x>.22&&uv.y<-.10){vec2 g=q-vec2(.447,-.245);g.x-=.004*sin(uTime*1.1);float d=length(g);vec3 lc=vec3(1.,.58,.18);c+=lc*.13*exp(-d*13.)+lc*.24*smoothstep(.12,.42,rp+.6*rq)*exp(-paSq(g.x/(.02+max(-g.y,0.)*.22)))*smoothstep(-.03,-.06,g.y)*exp(g.y*4.);
    float b=paB(g,vec2(.0105,.0150));c=mix(c,vec3(.03,.02,.02),paE(min(b-.003,paB(g-vec2(0,.021),vec2(.0055,.006)))));c=mix(c,lc*(.55+1.3*exp(-dot(g,g)/.00007)),paE(b)*smoothstep(.0,.003,abs(g.x)-.0010+.02*step(abs(g.y),.009)));}
  // fog lying on the water
  {float d=(uv.y-H)/.075;float k=.8*exp(-d*d)*(.35+.9*fb(vec2(uv.x*3.-uTime*.03,uv.y*13.+uSeed)));c=mix(c,fog*1.55+lm*.02,clamp(k*.50,0.,.6));}
  return c;
}

// split toning: the shadows lean to the fill light, the rest gains colour
vec3 paGrade(vec3 c,vec2 k){
  const vec3 Y=vec3(.30,.55,.15);float l=dot(c,Y),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
  c=mix(c,l*uFillC/(dot(uFillC,Y)+.004),k.x*(1.-smoothstep(.012,.15,l)));
  c=mix(c,l*paM,k.y*smoothstep(.80,.35,(mx-mn)/(mx+.004))*smoothstep(.0,.02,l)*smoothstep(.34,.13,l)); // no mud between two lights
  l=dot(c,Y);c=max(l+(c-l)*1.25,0.);c*=1.-.30*smoothstep(.25,.62,(c.g-max(c.r,c.b))/(c.g+.004));return c*.78/(1.+.35*l+.38*max(c.r/(l+.002)-1.8,0.));}
vec3 placeA(vec2 uv,int k){
  paSetup(uv);vec3 c;
  if(uPlace==1)c=paWindow(uv);else if(uPlace==2)c=paShelf(uv);else if(uPlace==3)c=paVault(uv);else if(uPlace==4)c=paPress(uv);
  else if(uPlace==5)c=paBoard(uv);else if(uPlace==6)c=paCrate(uv);else if(uPlace==7)c=paRoofs(uv);else c=paHarbour(uv);
  return paGrade(max(c,0.),uPlace==2?vec2(.12,.25):uPlace==4?vec2(.25,.45):uPlace==5?vec2(.10,.0):uPlace==1?vec2(.35,.75):uPlace==3?vec2(.40,.65):vec2(.50,.85))*mix(.72,1.,smoothstep(.20,.46,length(uv-vec2(0,.04))));
}
