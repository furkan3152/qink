// Neckwear and clothes. The body never turns, so everything here is cut to fit bodyShape():
// "s" is the distance from the skin, "a" the angle around the neck (0 = front), "v" the height on a collar.
const float NKZ=-.10;
float nkA(vec3 p){return atan(p.x,p.z-NKZ);}
float nkPoly(float x,vec4 c,float e){return (((e*x+c.w)*x+c.z)*x+c.y)*x+c.x;}
float nkOdd(float a,vec4 c){float q=a*a;return a*(c.x+q*(c.y+q*(c.z+q*c.w)));}
// the sitting cat has a slimmer chest: strings are pulled in to it, pendants hang further back, coats end above the paws
vec3 nkOn(float a,float y,float R){vec3 c=vec3(sin(a)*R,y,NKZ+cos(a)*R);if(uPose==1){float e=max(bodyShape(c)-.065,0.)*.95;c.xz-=vec2(sin(a),cos(a))*e;}return c;}
vec3 nkHang(vec3 p){if(uPose==1)p.z+=.15;return p;}
float nkHem(vec3 p,float y){return uPose==1?y-p.y-.02*sin(p.x*9.):-9.;}
float nkBx(vec2 q,vec2 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float nkSeg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float nkEdge(vec2 p,vec2 a,vec2 b){vec2 e=normalize(b-a);return dot(p-a,vec2(e.y,-e.x));} // >0 on the right hand side of a->b
float nkQuad(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){return max(max(nkEdge(p,a,b),nkEdge(p,b,c)),max(nkEdge(p,c,d),nkEdge(p,d,a)));} // counter-clockwise
// stockinette, one stitch per unit: x across the wales, y along them
float nkKnit(vec2 u){float x=abs(fract(u.x)-.5)*2.;float v=fract(u.y-x*.62)-.5;float leg=1.-pow(abs(x*2.-1.),2.5);return max(leg,0.)*sqrt(max(1.-3.6*v*v,0.));}
// cloth creases hanging from the shoulders
float nkRidge(float f){f=abs(fract(f)-.5)*2.;return f*f*(3.-2.*f);}
// cloth pulled towards the top button, and the groove where the sleeve starts
float nkFold(vec3 p){float x=abs(p.x),w=ns(vec2(p.x*1.7+4.,p.y*1.7)),k=smoothstep(.06,.30,x)*smoothstep(.78,.60,x)*smoothstep(-.86,-1.04,p.y);
  float r=nkRidge((p.y*.80-x*.62)*3.4+w*.8+(p.x>0.?.35:0.));float g=(x-.665-.10*(p.y+1.2)-.02*sin(p.y*9.))/.052;
  return (r-.6)*k*.9-exp(-g*g)*1.05*(uNeck==7&&p.x>0.?smoothstep(-1.22,-1.34,p.y):smoothstep(-.96,-1.10,p.y))+(nkRidge((x*.9+p.y*.3)*4.+w*1.5)-.5)*.45*smoothstep(.70,.80,x);}
float nkCollar(vec3 p,float a){return p.y+.74+.08*cos(a);}
vec3 nkOnCollar(float a,float off){return nkOn(a,-.74-.08*cos(a),nkPoly(cos(a),vec4(.5855,.0141,-.0526,.0141),-.0040)+off);}
vec3 nkOnChain(float a,float off){return nkOn(a,-.62-.28*pow(.5+.5*cos(a),1.5),nkPoly(cos(a),vec4(.6340,.0590,-.0564,-.0081),.0051)+off);}
// a stand-in for the room: metal is mostly what it reflects
float nkSheen(vec3 n,float k){float u=n.y+.25*n.x+k;return mix(.22,1.15,smoothstep(-.35,.25,u))+.9*smoothstep(.45,.62,u)*smoothstep(.95,.70,u)+.45*smoothstep(-.55,-.75,u);}

// two fat strands that pass over and under: height, inside the panel, offset from the strand on top, its direction
vec4 nkCable(float x,float y){float cw=smoothstep(.255,.235,abs(x)),ph=y*14.5+1.2,c=sin(ph)*.095,o=cos(ph);
  float u=x-c,w=x+c,A=max(1.-u*u/.0081,0.),B=max(1.-w*w/.0081,0.);float ha=A>0.?sqrt(A)*.62+.38*(.5+.5*o):0.,hb=B>0.?sqrt(B)*.62+.38*(.5-.5*o):0.;
  return ha>hb?vec4(ha,cw,u,o):vec4(hb,cw,w,-o);}
// flat metal is never quite flat: hammer it into a shallow dome so the lamp makes one spot, not a sheet
vec3 nkDome(vec3 n,vec2 q,float k){return normalize(n+vec3(q*k,0.)*smoothstep(.75,.95,n.z));}
vec3 nkBellQ(vec3 p){vec3 q=nkHang(p)-vec3(0,-.86,.55);q.xy*=rt(.07+.13*sin(uTime*2.1));return q+vec3(0,.250,-.07);}
vec3 nkKeyQ(vec3 p){vec3 q=nkHang(p)-vec3(-.03,-.80,.60);q.xy*=rt(-.44+.05*sin(uTime*1.3));q.yz*=rt(-.05);return q;}
vec3 nkMedQ(vec3 p){vec3 q=nkHang(p)-vec3(0,-.95,.585);q.xy*=rt(.05+.05*sin(uTime*1.5));q+=vec3(0,.255,0);q/=1.08;q.yz*=rt(.12);q.xz*=rt(-.14);return q;}
vec3 nkLockQ(vec3 p){vec3 q=nkHang(p)-vec3(0,-.90,.60);q.xy*=rt(-.07+.05*sin(uTime*1.7));return q+vec3(0,.27,-.03);}
vec3 nkBowQ(vec3 p){vec3 q=(nkHang(p)-vec3(0,-.875,.585))/1.16;q.xy*=rt(-.08);q.z+=q.x*q.x*.55;return q;}
vec2 nkEndQ(vec3 p){vec2 e=p.xy-vec2(-.27,-1.000);return e*rt(.13+.03*sin(uTime*1.2));}
float nkEndS(vec3 p){return mix(.095,.285,smoothstep(-1.06,-.84,p.y))-.12*smoothstep(-.80,-.68,p.y);}

void neckMap(vec3 p,vec3 h,inout float d){
  if(p.y>-.10){d=min(d,p.y+(uNeck==11&&p.z<.2?.27:.45));return;}
  float s=bodyShape(p);
  if(uNeck!=11&&s>.75){d=min(d,s-.40);return;}
  float a=nkA(p),x=abs(p.x);
  if(uNeck==1){
    float v=nkCollar(p,a);
    put(d,nkBx(vec2(s-.045,v),vec2(.042,.100),.030),300.);
    vec3 q=nkBellQ(p);
    if(length(q)<.5){
      float b=ell(q,vec3(.205,.195,.205));b=min(b,length(vec2(length(q.xz)-.198,q.y-.012))-.026);
      b=smin(b,cyl(q-vec3(0,.195,0),.060,.022,.012),.015);
      b=smax(b,-(length(vec2(max(abs(q.y+.140)-.070,0.),q.x))-.022),.010);
      b=smax(b,-(length(vec2(q.x,q.y+.082))-.054),.010);
      put(d,b,301.);
      vec3 r=q-vec3(0,.252,0);put(d,length(vec2(length(r.xy)-.056,r.z))-.020,302.);
    }
    vec3 bc=nkOnCollar(-.92,.095),bq=p-bc;bq.xz*=rt(-.92);bq.xy*=rt(.02);
    float bu=abs(nkBx(bq.xy,vec2(.092,.128),.03))-.019;put(d,max(bu,abs(bq.z)-.022)-.006,302.);
    put(d,cap(bq,vec3(-.07,0,.012),vec3(.09,0,.012),.013,.013),302.);
  }
  else if(uNeck==2){
    vec2 q1=vec2(s-.075,p.y+.625+.04*(p.z+.1)+.018*sin(a*3.+1.)),q2=vec2(s-.115,p.y+.800+.10*(p.z+.1)-.05*a+.02*sin(a*2.5));
    float r1=length(q1)-.115,r2=length(q2)-.132;
    if(!SH){
      if(r1<.06){float w=atan(q1.y,q1.x);r1-=.030*nkKnit(vec2(w*1.27+.5,a*7.2))+.010*sin(a*8.+w*2.);}
      if(r2<.06){float w=atan(q2.y,q2.x);r2-=.034*nkKnit(vec2(w*1.60+.5,a*7.2+.4))+.012*sin(a*7.+w*2.5+2.);}
    }
    put(d,r1*.8,307.);put(d,r2*.8,308.);
    vec2 e=nkEndQ(p);float sc=nkEndS(p);
    float b=box(vec3(e,s-sc),vec3(.170,.255,.055),.045);
    if(!SH&&b<.06)b-=.030*nkKnit(vec2(e.x/.085+.5,-e.y/.085));
    put(d,b*.72,309.);
    float fx=clamp(floor(e.x/.068+.5),-2.,2.);
    vec3 fq=vec3(e.x-fx*.068-.022*sin(fx*2.+e.y*13.),e.y+.335,s-sc);
    put(d,(length(vec2(length(fq.xz),max(abs(fq.y)-.085-.018*sin(fx*5.),0.)))-.027)*.8,310.);
  }
  else if(uNeck==3){
    float v=nkCollar(p,a);put(d,nkBx(vec2(s-.03,v),vec2(.022,.042),.018),314.);
    vec3 q=nkBowQ(p);
    if(length(q)<.85){
      for(int i=0;i<2;i++){
        vec3 w=q;if(i==1){w.xy*=rt(.15);w.z+=.075;}
        float X=abs(w.x),hh=mix(.062,i==0?.215:.225,smoothstep(.04,.42,X)),k=w.y/hh;
        float e=i==0?.44+.02*k*k:.475;
        float f=(.5+.5*cos(k*7.5+sign(w.x)*.5))*smoothstep(.52,.08,X);
        float th=mix(.030,.080,smoothstep(.02,.22,X))*sqrt(max(1.-k*k*.8,.05))-f*.024;
        float b=smax(max(X-e,(abs(w.y)-hh)*.86),abs(w.z)-th,.035);
        put(d,b*.85,i==0?315.:316.);
      }
      float kn=box(q-vec3(0,0,.045),vec3(.082,.092,.075),.05);if(!SH)kn+=.010*cos(q.x*75.+q.y*6.);
      put(d,kn*.95,317.);
    }
  }
  else if(uNeck==4){
    float y=-.60-.28*pow(.5+.5*cos(a),3.);float R=nkPoly(cos(a),vec4(.5347,.1089,.0438,-.0417),-.0281)+.03;
    vec3 c=nkOn(a,y,R);float tw=SH?0.:.007*sin(a*70.+atan(p.y-c.y,s-.03)*2.);
    put(d,(length(p-c)*.78-.026-tw),321.);
    vec3 q=nkKeyQ(p);
    if(length(q+vec3(0,.25,0))<.7){
      vec3 b=q+vec3(0,.130,0);
      float k=max(abs(length(b.xy*vec2(.90,1.))-.125)-.034,abs(b.z)-.036);
      vec2 er=vec2(abs(b.x),b.y),e0=vec2(.150,.030),e1=vec2(.165,.215),e2=vec2(.030,.145);k=min(k,max(max(max(nkEdge(er,e0,e1),nkEdge(er,e1,e2)),nkEdge(er,e2,e0)),abs(b.z)-.030));
      k=min(k,cap(q,vec3(0,-.27,0),vec3(0,-.665,0),.032,.030));
      k=min(k,cyl(q+vec3(0,.305,0),.062,.020,.012));k=min(k,cyl(q+vec3(0,.362,0),.050,.013,.008));k=min(k,cyl(q+vec3(0,.665,0),.046,.016,.010));
      vec3 t=q-vec3(.112,-.560,0);float bt=box(t,vec3(.092,.088,.028),.008);
      bt=max(bt,-box(t-vec3(.060,.004,0),vec3(.050,.018,.1),.004));bt=max(bt,-box(t-vec3(-.012,-.088,0),vec3(.017,.036,.1),.004));bt=max(bt,-box(t-vec3(-.012,.088,0),vec3(.017,.030,.1),.004));
      k=min(k,bt);put(d,k*.9-.004,322.);
    }
  }
  else if(uNeck==5){
    float ab=atan(p.x,p.z+.35),b=s-.072;
    float cx=p.x/(.80+.14*(p.y+1.2));
    if(!SH&&b<.08){
      float rib=pow(.5+.5*cos(ab*27.),.7);
      vec4 c=nkCable(cx,p.y);b-=mix(rib*.045,c.x*.095-.015,c.y);
    }
    float v=p.y+.665+.11*(p.z+.1);
    b=max(b,max(p.y+.66,nkHem(p,-2.12)));put(d,b*.72,328.);
    float t=nkBx(vec2(s-.110,v),vec2(.105,.150+.008*sin(a*2.+1.)),.095);
    if(!SH&&t<.08)t-=.034*pow(.5+.5*cos(a*24.),.7)*smoothstep(-.02,.04,s-.09);
    put(d,t*.75,329.);
  }
  else if(uNeck==6){
    float b=s-.070;if(!SH&&b<.08)b-=.032*nkFold(p);
    b=max(b,max(p.y+.60+.10*(p.z+.1),nkHem(p,-2.30)));put(d,b*.8,335.);
    float pl=max(nkBx(vec2(p.x-.035,p.y+(uPose==1?1.53:1.35)),vec2(.125,uPose==1?.76:.62),.02),abs(s-.095)-.030);put(d,pl*.85,336.);
    // storm collar: a stand and two broad points
    float v=p.y+.66+.12*(p.z+.1);put(d,nkBx(vec2(s-.075,v),vec2(.040,.10),.03),337.);
    vec2 u=vec2(x,p.y);float lift=.112+.045*smoothstep(-.70,-1.10,p.y);
    float f=nkQuad(u,vec2(.015,-.765),vec2(.250,-1.090),vec2(.72,-.90),vec2(.36,-.56));
    put(d,smax(f,abs(s-lift+(p.x<0.?.0:.012))-.030,.025)*.8,337.);
    vec3 c=nkHang(p)-vec3(.035,-1.235,.640);if(length(c)<.5){
      put(d,box(c+vec3(0,0,.012),vec3(.235,.050,.020),.014),339.);
      float m=max(min(abs(nkBx(c.xy,vec2(.125,.088),.030))-.020,abs(c.x+.012)-.014),max(abs(c.z-.010)-.020,abs(c.y)-.105));put(d,m*.9-.003,338.);}
  }
  else if(uNeck==7){
    float b=s-.066;if(!SH&&b<.08)b-=.036*nkFold(p);
    vec2 u=vec2(x,p.y);float V=nkEdge(u,vec2(.0,-1.40),vec2(.34,-.58));
    b=max(b,-V);b=max(b,max(p.y+.56+.10*(p.z+.1),nkHem(p,-2.38)));put(d,b*.8,342.);
    float off=abs(s-.098-.025*smoothstep(.0,.25,V))-.024;
    float l=nkQuad(u,vec2(-.01,-1.42),vec2(.235,-1.12),vec2(.365,-.905),vec2(.215,-.865));
    float c=nkQuad(u,vec2(.205,-.900),vec2(.325,-.850),vec2(.45,-.72),vec2(.30,-.555));c=max(c,-.0-V+.0);
    put(d,smax(l,off,.02)*.8,343.);put(d,smax(c,abs(s-.104-.025*smoothstep(.0,.2,V))-.026,.02)*.8,343.);
    float v=p.y+.63+.12*(p.z+.1);put(d,max(nkBx(vec2(s-.07,v),vec2(.045,.09),.04),-V-.03),343.);
    vec2 k=p.xy-vec2(.545,-1.265);k*=rt(-.06);
    put(d,smax(nkBx(k,vec2(.155,.150),.02),abs(s-.080)-.026,.02)*.8,344.);
    for(int i=0;i<2;i++){float f=float(i);vec2 e=k-vec2(-.068+f*.138,.190-.050*f);e*=rt(-.10+.26*f);
      put(d,cap(vec3(e,s-.115),vec3(0,-.10,0),vec3(0,.105,0),.042,.036)*.8,345.+f*2.);}
  }
  else if(uNeck==8){
    float L=nkOdd(a,vec4(.6344,.0202,-.0063,.0005)),i=clamp(round(L/.128),-9.,9.);float ac=nkOdd(i*.128,vec4(1.5753,-.1118,.0822,-.0163));
    vec3 c=nkOn(ac,-.60-.28*pow(.5+.5*cos(ac),1.5),nkPoly(cos(ac),vec4(.6243,.0743,-.0598,-.0117),.0066)+.005);
    put(d,length(p-c)-.064,349.);
    L=nkOdd(a,vec4(.6782,.0869,-.0321,.0034));i=clamp(round(L/.150),-9.,9.);ac=nkOdd(i*.150,vec4(1.4638,-.2877,.1927,-.0372));
    c=nkOn(ac,-.60-.56*pow(.5+.5*cos(ac),2.2),nkPoly(cos(ac),vec4(.6488,.1369,-.0394,-.0504),-.0286)+.01);
    put(d,length(p-c)-(abs(i)<.5?.094:.075),350.);
  }
  else if(uNeck==9){
    vec2 u=vec2(x,p.y);float w=.43+.16*smoothstep(-.90,-1.45,p.y);
    float f=max(max(x-w,p.y+.90+.035*cos(p.x*4.)-.02),nkHem(p,-2.25));
    float cr=SH?0.:.010*nkFold(p*1.3);
    float b=smax(f,abs(s-.052-cr)-.034,.02);put(d,b*.8,356.);
    float hm=smax(max(x-w-.012,abs(p.y+.955)-.060),abs(s-.066-cr)-.036,.022);put(d,hm*.8,357.);
    float st=nkSeg(u,vec2(.375,-.94),vec2(.335,-.45))-.062;put(d,smax(st,abs(s-.050)-.026,.018)*.8,358.);
    vec3 r=vec3(u-vec2(.365,-.955),s-.108);put(d,ell(r,vec3(.046,.046,.030)),359.);
    vec3 r2=vec3(u-vec2(.345,-.70),s-.078);float bk=max(abs(nkBx(r2.xy*rt(-.08),vec2(.090,.056),.02))-.014,abs(r2.z)-.018)-.004;put(d,bk*.85,360.);
  }
  else if(uNeck==10){
    float v=nkCollar(p,a);
    put(d,nkBx(vec2(s-.045,v),vec2(.042,.128),.028),363.);put(d,length(vec2(s-.078,abs(v)-.122))-.014,366.);
    float i=clamp(round(a/.34),-6.,6.),ai=i*.34;vec3 c=nkOnCollar(ai,.080),dr=normalize(vec3(sin(ai),-.52+.44*abs(sin(ai)),cos(ai)));
    vec3 q=p-c;float t=dot(q,dr),r=length(q-dr*t);
    float k=max((r*.25+t*.072-.0180)/.260,-t);put(d,k*.95-.004,364.);
    put(d,length(vec2(max(r-.072,0.),t-.006))-.014,365.);
  }
  else if(uNeck==11){
    vec3 q=p-vec3(0,-.655,-.06);q.yz*=rt(-.30);q.z*=.96;float r=length(q.xz),A=mix(.040,.092,smoothstep(.35,.75,r));
    float bd=max(abs(q.y)-A-.03,max(r-1.0,.30-r));
    if(bd>.10){d=min(d,bd*.95);}
    else{
      float an=atan(q.x,q.z),ph=an*38.;float w=sin(ph+.35*sin(ph*2.));
      float k=(abs(q.y-A*w)-.020)*mix(.34,.26,smoothstep(.45,.9,r));
      k=smax(k,r-.95,.02);put(d,max(k,.32-r),370.);
      put(d,(length(vec2(r-.95,q.y-A*w))-.022)*.28,371.);
    }
    float v=p.y+.70+.08*cos(a);put(d,nkBx(vec2(s-.03,v),vec2(.05,.07),.04),372.);
  }
  else if(uNeck==12){
    float b=s-.058;if(!SH&&b<.08)b-=.036*nkFold(p);
    vec2 u=vec2(x,p.y);float V=nkEdge(u,vec2(.0,-1.02),vec2(.36,-.58));
    b=max(b,-V);b=max(b,max(p.y+.56+.10*(p.z+.1),nkHem(p,-2.16)));put(d,b*.8,377.);
    float pl=max(max(max(abs(p.x)-.075,p.y+.98),nkHem(p,-2.18)),abs(s-.066)-.018);put(d,pl*.8,378.);
    float f=nkQuad(u,vec2(.105,-.880),vec2(.330,-1.130),vec2(.52,-.86),vec2(.32,-.560));
    put(d,smax(f,abs(s-.112-.03*smoothstep(-.8,-1.1,p.y))-.022,.018)*.8,379.);
    float v=p.y+.62+.12*(p.z+.1);put(d,max(nkBx(vec2(s-.070,v),vec2(.045,.085),.035),-V-.04),379.);
    // tie: loosened, so the knot has slid down and to one side
    vec2 k=p.xy-vec2(.035,-.965);k*=rt(.10);
    float tw=mix(.120,.078,smoothstep(.10,-.10,k.y));float kn=smax(max(abs(k.x)-tw,abs(k.y)-.098),abs(s-.155)-.070,.045);put(d,kn*.85,380.);
    vec2 e=k+vec2(0,.08);float bw=.082+.24*clamp(-e.y,0.,.7);if(uPose==1)bw=min(bw,.235)-max(-.72-e.y,0.)*1.1;float bl=smax(max(abs(e.x+.05*e.y)-bw,e.y),abs(s-.125-.02*cos(e.x*18.))-.030,.03);put(d,bl*.8,381.);
    float ls=max(nkSeg(u,vec2(.06,-.96),vec2(.33,-.60))-.045,abs(s-.050)-.026);put(d,ls*.8,382.);
  }
  else if(uNeck==13){
    for(int i=0;i<2;i++){float g=i==0?1.:-1.;vec2 A=vec2(-.42*g,-.50),B=vec2(.02*g,-.99);
      float w=nkSeg(p.xy,A,B)-.078;put(d,smax(w,abs(s-(i==0?.055:.028)-.02*smoothstep(-.7,-.95,p.y))-.013,.012)*.8,i==0?384.:385.);}
    vec3 q=nkMedQ(p);
    if(length(q)<.6){
      float k=cyl(q.xzy,.225,.026,.018);k=min(k,length(vec2(length(q.xy)-.208,q.z-.020))-.022);
      if(!SH){float g=length(max(vec2(abs(q.x)-mix(.018,.044,clamp((q.y+.03)/.16,0.,1.)),abs(q.y-.055)-.075),0.));g=min(g,length(q.xy+vec2(0,.090))-.030);
        k-=.018*smoothstep(.016,.002,g);}
      put(d,k*.9,386.);
      vec3 r=q-vec3(0,.255,0);put(d,length(vec2(length(r.xy)-.050,r.z))-.017,387.);
      put(d,box(r-vec3(0,.055,0),vec3(.105,.020,.024),.012),387.);
    }
  }
  else if(uNeck==14){
    float L=nkOdd(a,vec4(.6343,.0196,-.0059,.0005)),st=.128;
    for(int j=0;j<2;j++){ // neighbouring links overlap, so test both
      float i=floor(L/st)+float(j);if(abs(i)>9.)continue;float ac=nkOdd(i*st,vec4(1.5756,-.1088,.0768,-.0154));
      vec3 c=nkOnChain(ac,.028),T=normalize(nkOnChain(ac+.03,.028)-nkOnChain(ac-.03,.028)),N=normalize(vec3(sin(ac),.35,cos(ac)));N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);
      vec3 q=p-c;q=vec3(dot(q,T),dot(q,B),dot(q,N));float tn=mod(i,2.)<.5?.35:-1.15;q.yz*=rt(tn);
      q.x-=clamp(q.x,-.048,.048);put(d,length(vec2(length(q.xy)-.050,q.z))-.027,391.);
    }
    vec3 q=nkLockQ(p);
    if(length(q)<.7){
      float b=box(q,vec3(.195,.165,.085),.045);b=max(b,-(abs(abs(q.y)-.118)-.006)*1.+0.-max(0.,.0));
      b=box(q,vec3(.195,.165,.085),.045);
      put(d,b,392.);
      put(d,smax(nkBx(q.xy-vec2(0,-.005),vec2(.135,.110),.03),abs(q.z-.085)-.014,.010),393.);
      vec3 r=q-vec3(0,.165,0);r.y-=clamp(r.y,0.,.055);put(d,length(vec2(length(r.xy)-.118,r.z))-.034,394.);
      put(d,length(vec3(abs(q.x)-.160,abs(q.y)-.130,q.z-.080))-.018,395.);
    }
  }
}

float nkStitch(float u,float w){return smoothstep(.014,.006,abs(w))*step(.42,fract(u));}
void neckMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  float s=bodyShape(p),a=nkA(p);
  vec3 brass=vec3(.86,.50,.10),steel=vec3(.42,.44,.50),gold=vec3(1.05,.62,.08);
  if(uNeck==1){
    if(m<300.5){float v=nkCollar(p,a);float g=ns(vec2(a*46.,v*60.))*.6+ns(vec2(a*18.,v*26.))*.4;
      al=uTintA*(.62+.60*g);al*=mix(1.,.45,smoothstep(.078,.092,abs(v)));al=mix(al,vec3(.72,.62,.42),nkStitch(a*6.,abs(v)-.062)*.9);
      n=normalize(n+vec3(0,1,0)*(g-.5)*.35);sp=.40;sh=18.;fz=.1;}
    else{al=brass*nkSheen(n,.17);sp=2.3;sh=48.;
      if(m<301.5){vec3 q=nkBellQ(p);float br=ns(vec2(atan(q.x,q.z)*5.,q.y*90.));al*=.80+.35*br;al*=mix(.45,1.,smoothstep(.0,.020,abs(abs(q.y-.012)-.036)));
        float sl=min(length(vec2(max(abs(q.y+.140)-.070,0.),q.x))-.026,length(vec2(q.x,q.y+.082))-.057);if(q.z>0.)al=mix(vec3(.010,.005,.004),al,smoothstep(-.004,.010,sl));if(q.z>0.&&sl<0.)sp=0.;
        if(sp>0.)em=brass*.05*nkSheen(n,.17);}
    }
  }
  else if(uNeck==2){
    float u,st;vec2 k;
    if(m<307.5){vec2 q=vec2(s-.075,p.y+.625+.04*(p.z+.1)+.018*sin(a*3.+1.));k=vec2(atan(q.y,q.x)*1.27+.5,a*7.2);}
    else if(m<308.5){vec2 q=vec2(s-.115,p.y+.800+.10*(p.z+.1)-.05*a+.02*sin(a*2.5));k=vec2(atan(q.y,q.x)*1.60+.5,a*7.2+.4);}
    else {vec2 e=nkEndQ(p);k=vec2(e.x/.085+.5,-e.y/.085);}
    float x=abs(fract(k.x)-.5)*2.,row=floor(k.y-x*.62);float f=nkKnit(k);
    st=m<308.5?step(4.,mod(row+(m<307.5?1.:2.),7.)):(step(-.5,row)*step(row,1.5)+step(-3.5,row)*step(row,-3.));
    if(m>309.5)st=0.;
    al=mix(uTintA,uTintB,clamp(st,0.,1.));
    if(m<308.5){vec2 e=nkEndQ(p);al*=mix(.30,1.,smoothstep(.0,.075,max(nkBx(e,vec2(.17,.255),.03),p.y>-.70?.05:-1.)));}
    if(m<309.5)al*=mix(.30,1.15,smoothstep(.05,.75,f));else al*=.55+.6*ns(vec2(p.x*90.,p.y*20.));
    if(m>308.5&&m<309.5){vec2 e=nkEndQ(p);al*=mix(.35,1.,smoothstep(.172,.150,abs(e.x)));}
    al*=.88+.24*ns(p.xy*70.);sp=.10;sh=8.;fz=1.;
  }
  else if(uNeck==3){
    vec3 q=nkBowQ(p);al=uTintA;
    if(m<314.5){al*=.6;sp=.6;sh=18.;}
    else if(m<316.5){vec2 g=vec2(abs(q.x)*(m<315.5?1.:.98),q.y);vec2 r=g*rt(.25)/.118;r.x+=.5*step(1.,mod(floor(r.y),2.));float dt=length(fract(r)-.5);al=mix(al,uTintB,smoothstep(.31,.23,dt)*step(.085,abs(q.x)));if(m>315.5)al*=.55;}
    float t=pow(clamp(1.-abs(n.y*.9+.15*n.x-.28),0.,1.),7.);al*=.62+.95*t;sp=1.1;sh=20.;fz=.25;
    n=normalize(n+vec3(1,0,0)*(ns(vec2(q.x*20.,q.y*120.))-.5)*.10);
  }
  else if(uNeck==4){
    if(m<321.5){al=mix(vec3(.30,.05,.04),uTintA,.5)*(.55+.7*smoothstep(-.4,.6,sin(a*70.+p.y*40.)));sp=.2;sh=10.;fz=.6;}
    else{vec3 q=nkKeyQ(p);float g=fb(q.xy*17.+3.),w=ns(q.xy*70.);
      n=nkDome(n,q.xy+vec2(0,.2),.8);al=brass*vec3(.88,.86,.95)*nkSheen(n,.12)*(.85+.25*w);al=mix(al,vec3(.10,.045,.02),smoothstep(.56,.70,g)*.55);
      sp=1.7*smoothstep(.72,.45,g)+.3;sh=34.;em=al*.045;}
  }
  else if(uNeck==5){
    float ab=atan(p.x,p.z+.35);al=uTintA;float g=.8+.4*ns(p.xy*vec2(80.,60.));float f;
    if(m<328.5){vec4 c=nkCable(p.x/(.80+.14*(p.y+1.2)),p.y);
      float ch=abs(fract(ab*27./(2.*PI))-.5);f=pow(.5+.5*cos(ab*27.),.7)*(.78+.34*sin((p.y*13.+ch*1.3)*2.*PI));
      float k=abs(c.z)/.09,e=smoothstep(1.02,.50,k)*(.12+.88*c.x)*(.82+.32*sin((p.y*13.+k*.8)*2.*PI));f=mix(f,e*1.15,c.y);}
    else {f=pow(.5+.5*cos(a*24.),.7);float v=p.y+.665+.11*(p.z+.1);f*=.85+.22*sin((p.y*13.+abs(fract(a*24./(2.*PI))-.5)*1.3)*2.*PI);if(v<-.118)al=uTintB;}
    al*=mix(.20,1.10,clamp(f,0.,1.))*g;sp=.10;sh=8.;fz=1.;
  }
  else if(uNeck==6){
    if(m<337.5){
      float w=fb(p.xy*5.+2.);al=vec3(.88,.46,.015)*(.78+.40*w);
      vec2 u=vec2(abs(p.x),p.y);
      if(m<335.5)al*=.88;
      if(m>335.5&&m<336.5){float e=abs(p.x-.035);al=mix(al,al*.35,smoothstep(.012,.004,abs(e-.078)));}
      if(m>336.5){float f=nkQuad(u,vec2(.015,-.765),vec2(.250,-1.090),vec2(.72,-.90),vec2(.36,-.56));al=mix(al,al*.35,smoothstep(.012,.004,abs(f+.034))*step(.35,fract((p.x+p.y)*9.)));}
      n=normalize(n+(vec3(ns(p.xy*vec2(9.,5.)),ns(p.xy*vec2(9.,5.)+9.),.5)-.5)*.50);
      // rain that has not run off yet
      vec2 g=p.xy*7.;vec2 i=floor(g),f=fract(g)-.5;f-=(vec2(hs(i+3.),hs(i+17.))-.5)*.45;float r=.22+.12*hs(i+31.);f.y*=f.y>0.?.75:1.15;float q=length(f)/r;
      if(hs(i+7.)>.74&&q<1.){al*=mix(1.25,.45,smoothstep(-.3,.6,f.y/r));em=vec3(.50,.46,.34)*smoothstep(.50,.30,length(f/r-vec2(-.2,.40)));}
      sp=1.6;sh=52.;fz=.15;}
    else if(m<338.5){al=steel*nkSheen(n,.05);sp=1.5;sh=50.;}
    else{al=vec3(.009,.008,.011);sp=.25;sh=24.;}
  }
  else if(uNeck==7){
    vec2 u=vec2(abs(p.x),p.y);
    if(m<344.5){
      al=vec3(.40,.455,.51)*(.93+.10*ns(p.xy*80.));
      if(m>342.5&&m<343.5){al*=1.22;float l=nkQuad(u,vec2(-.01,-1.42),vec2(.235,-1.12),vec2(.365,-.905),vec2(.215,-.865)),c=nkQuad(u,vec2(.205,-.900),vec2(.325,-.850),vec2(.45,-.72),vec2(.30,-.555));float e=min(abs(l+.026),abs(c+.026));al*=mix(.55,1.,smoothstep(.004,.012,e));}
      if(m>343.5){vec2 k=p.xy-vec2(.545,-1.265);k*=rt(-.06);al*=mix(.5,1.,smoothstep(.004,.012,abs(nkBx(k,vec2(.155,.150),.02)+.024)));al*=mix(.7,1.,step(.012,abs(k.y-.085)));}
      // somebody left the cap off
      vec2 b=p.xy-vec2(.46,-1.325);float k=length(b*vec2(1.,.80))+.12*(fb(b*13.)-.5);float in1=smoothstep(.108,.094,k);
      vec2 c=p.xy-vec2(-.40,-1.22);c+=.035*(vec2(ns(c*17.),ns(c*17.+5.))-.5);k=length(c)-.080;k=min(k,length(c-vec2(.125,.075))-.030);k=min(k,length(c-vec2(-.135,.085))-.036);k=min(k,length(c-vec2(-.020,.170))-.024);k=min(k,length(c-vec2(.150,-.075))-.026);
      in1=max(in1,smoothstep(.006,-.006,k));
      al=mix(al,vec3(.010,.016,.070),in1*.97);sp=.10*(1.-in1);sh=10.;fz=.45*(1.-in1);}
    else if(m!=346.){vec2 k=p.xy-vec2(.545,-1.265);k*=rt(-.06);al=m<346.?uTintA*.8:vec3(.015,.014,.022);if(m<346.&&k.y<.170)al*=.22;if(m<346.&&k.y>.285)al=steel;if(m>346.&&k.y>.205)al=uTintB*.7;sp=.7;sh=40.;}
    else{al=steel*1.6;sp=2.;sh=40.;}
  }
  else if(uNeck==8){
    al=vec3(.78,.72,.66);float t=n.y*.5+.5;al*=mix(vec3(.62,.50,.62),vec3(1.12,1.05,.98),smoothstep(.1,.8,t));al+=vec3(.05,.10,.11)*smoothstep(.5,.0,abs(n.x+.35));al*=mix(.62,1.,smoothstep(-.9,.1,n.y));al+=.5*smoothstep(.965,.985,dot(n,normalize(vec3(0,.42,.9))));em=vec3(.030,.024,.030)*(1.-n.z);sp=2.4;sh=70.;fz=.4;
  }
  else if(uNeck==9){
    vec2 u=vec2(abs(p.x),p.y);float w=.43+.16*smoothstep(-.90,-1.45,p.y);
    float g=fb(p.xy*9.),k=ns(p.xy*vec2(60.,60.));vec3 L=vec3(.42,.125,.026);
    if(m<358.5){
      al=L*(.75+.40*g)*(.88+.22*k);float cr=smoothstep(.03,.0,abs(fract(fb(p.xy*4.+5.)*5.)-.5)-.0);al*=1.-.35*cr;
      if(m<356.5){al=mix(al,vec3(.60,.42,.20),nkStitch(p.y*9.,abs(p.x)-w+.045)*.9);}
      else if(m<357.5){al*=1.18;al=mix(al,vec3(.62,.44,.22),max(nkStitch(p.x*10.,p.y+.915),nkStitch(p.x*10.+.3,p.y+.998))*.9);}
      else al*=.85;
      sp=.26;sh=14.;fz=.15;
      if(m<356.5){
        // a paw was wiped here
        vec2 q=(p.xy-vec2(-.13,-1.285))*rt(.24)/1.15;float pw=length(q*vec2(.80,1.15)+vec2(0,.012*cos(q.x*30.)))-.078;pw=min(pw,length((vec2(abs(q.x)-.050,q.y-.148))*vec2(1.25,.9))-.037);pw=min(pw,length((vec2(abs(q.x)-.148,q.y-.080))*vec2(1.2,.9))-.036);
        float in1=smoothstep(.005,-.005,pw+.010*(ns(p.xy*60.)-.5));
        vec2 b=(p.xy-vec2(.30,-1.13))*rt(-.5);float sm=length(b*vec2(1.,2.6)+vec2(0,.03*sin(b.x*22.)))-.12+.05*(ns(vec2(b.x*8.,b.y*70.))-.3);sm=smoothstep(.012,-.012,sm);al=mix(al,uTintA*1.1,sm*.95);
        vec2 c=p.xy-vec2(.31,-1.37);float bl=length(c)-.060+.05*(fb(c*18.)-.5);bl=smoothstep(.008,-.008,bl);al=mix(al,uTintB*.9,bl*.95);
        al=mix(al,vec3(.006,.006,.012),in1*.97);sp*=1.-in1;fz*=1.-in1;}
      n=normalize(n+vec3(k-.5,g-.5,0.)*.35);}
    else{al=brass*nkSheen(n,.08)*1.1;sp=2.3;sh=44.;em=al*.05;}
  }
  else if(uNeck==10){
    if(m<363.5){float v=nkCollar(p,a),g=ns(vec2(a*46.,v*60.))*.6+ns(vec2(a*18.,v*26.))*.4;al=vec3(.0085,.007,.012)*(.6+.9*g);n=normalize(n+vec3(0,1,0)*(g-.5)*.3);sp=.13;sh=26.;fz=.12;}
    else{al=steel*nkSheen(n,-.05)*1.05;sp=2.;sh=60.;if(m>364.5)al*=.55;}
  }
  else if(uNeck==11){
    if(m<371.5){vec3 q=p-vec3(0,-.655,-.06);q.yz*=rt(-.30);q.z*=.96;float r=length(q.xz),A=mix(.040,.092,smoothstep(.35,.75,r));
      al=vec3(.74,.72,.70)*(.94+.1*ns(p.xy*90.));al*=mix(.40,1.05,smoothstep(-A,A*.7,q.y));if(m>370.5)al=vec3(.88,.86,.82);sp=.15;sh=10.;fz=.35;}
    else{al=vec3(.6,.58,.56);fz=.3;}
  }
  else if(uNeck==12){
    vec2 u=vec2(abs(p.x),p.y);
    if(m<379.5){al=vec3(.44,.47,.55)*(.94+.1*ns(p.xy*90.));al*=mix(vec3(.80,.86,1.),vec3(1.),smoothstep(.08,.16,abs(fract(p.x*9.)-.5)));
      if(m>378.5){al=vec3(.56,.57,.60);float f=nkQuad(u,vec2(.105,-.880),vec2(.330,-1.130),vec2(.52,-.86),vec2(.32,-.560));al*=mix(.55,1.,smoothstep(.004,.012,abs(f+.028)));}
      sp=.12;sh=10.;fz=.4;}
    else{vec2 k=p.xy-vec2(.035,-.965);k*=rt(.10);float t=m<380.5?k.x*.9-k.y:k.x*.75+k.y;float f=fract(t*6.2+.2);
      al=mix(uTintA,uTintB,smoothstep(.02,.06,f)*smoothstep(.30,.26,f));al=mix(al,uTintB,.0);if(m>381.5)al=uTintA*.6;
      float r=pow(clamp(1.-abs(n.y*.7+n.x*.5-.25),0.,1.),5.);al*=.70+.75*r;al*=.9+.2*step(.5,fract((k.x+k.y)*38.));sp=.7;sh=16.;fz=.3;}
  }
  else if(uNeck==13){
    if(m<385.5){float g=m<384.5?1.:-1.;vec2 A=vec2(-.42*g,-.50),B=vec2(.02*g,-.99);float w=nkSeg(p.xy,A,B);al=mix(uTintB,uTintA,smoothstep(.030,.022,w));al=mix(al,uTintB*.45,smoothstep(.062,.068,w));al*=.85+.25*step(.5,fract(dot(p.xy,normalize(B-A))*36.));if(m>384.5)al*=.75;sp=.45;sh=14.;fz=.35;}
    else{if(m<386.5)n=nkDome(n,nkMedQ(p).xy,1.3);al=gold*nkSheen(n,.05);sp=2.4;sh=46.;em=gold*.075*nkSheen(n,.05);
      if(m<386.5){vec3 q=nkMedQ(p);float r=length(q.xy);float g=length(max(vec2(abs(q.x)-mix(.018,.044,clamp((q.y+.03)/.16,0.,1.)),abs(q.y-.055)-.075),0.));g=min(g,length(q.xy+vec2(0,.090))-.030);
        if(r<.185){float f=smoothstep(.016,.004,g);float ry=.75+.35*step(.5,fract(atan(q.x,q.y)*9.));al=gold*mix(.36*ry,1.25,f)*mix(1.,nkSheen(n,.05),.35);sp=mix(.35,1.3,f);em=al*.11;}}}
  }
  else{
    if(m<391.5){al=steel*nkSheen(n,-.02)*1.05;al=mix(al,vec3(.16,.06,.02),smoothstep(.58,.72,fb(p.xy*13.))*.6);sp=2.3;sh=48.;}
    else if(m<392.5){vec3 q=nkLockQ(p);n=nkDome(n,q.xy,1.6);al=vec3(.13,.15,.21)*nkSheen(n,.1)*1.2;al*=mix(.45,1.,smoothstep(.004,.012,abs(abs(q.y)-.135)));sp=2.;sh=34.;}
    else if(m<393.5){vec3 q=nkLockQ(p);n=nkDome(n,q.xy,2.4);al=brass*nkSheen(n,.25)*(.80+.35*ns(vec2(q.x*8.,q.y*110.)));vec2 k=q.xy-vec2(0,.025);float kh=min(length(k)-.040,max(abs(k.x)-.016+.10*(k.y+.04)*.5,abs(k.y+.055)-.055));al*=mix(1.5,1.,smoothstep(.012,.024,kh));al=mix(vec3(.006,.004,.004),al,smoothstep(-.004,.008,kh));sp=1.3*smoothstep(.0,.02,kh);sh=40.;em=al*.05;}
    else {al=steel*nkSheen(n,.05)*1.2;sp=2.5;sh=60.;}
  }
}
