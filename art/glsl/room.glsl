// One room: baked lights mixed live, pictures on the drying lines, the actors, then the house palette.
uniform sampler2D tG0,tG1,tG2,tG3,tG4,tData,tNormal,tAlbedo,tUV,tActC,tActN,tP; uniform highp usampler2D tL; uniform highp sampler2DArray tSlots;
uniform vec3 uW0,uW1,uW2,uW3,uW4; uniform vec2 uOrg,uCurP; uniform vec4 uCam3[3]; uniform float uLens,uExp,uTime,uSlotsOn,uRain; uniform vec4 uCur; uniform vec3 uCurC;
uniform vec4 uAct[2]; // sdf units to room units per actor, box split in x
uniform vec4 uWh[12]; uniform vec3 uWhC; uniform vec4 uSp[24]; uniform float uSpK[24]; uniform int uSpN; // sparks: head and tail, and how hot they still are
uniform vec3 uGlare; // room pixel and strength of the light where the hammer lands uniform float uHover; uniform vec3 uBird;
uniform vec3 uLitA,uLitB; // how much stronger the lamps are than when the cat was drawn
const bool DRAWN=false; // true: the cat comes from finished drawings, the main lamp in one sheet and the rest in the other
out vec4 o;
const ivec2 SZ=ivec2(640,300);
int bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return v;}
vec3 tone(vec3 v){v=max(v*uExp,0.);v=v*(1.+v*.18)/(1.+v*.78);return pow(min(v,1.),vec3(1./2.2));}
vec3 un(vec3 e){e=e*e;return e/max(1.-e,.004);}
ivec2 T(ivec2 p){p=clamp(p,ivec2(0),SZ-1);return ivec2(p.x,SZ.y-1-p.y);} // pictures are stored top row first
vec3 lights(ivec2 p){ivec2 t=T(p);return un(texelFetch(tG0,t,0).rgb)*uW0+un(texelFetch(tG1,t,0).rgb)*uW1+un(texelFetch(tG2,t,0).rgb)*uW2+un(texelFetch(tG3,t,0).rgb)*uW3+un(texelFetch(tG4,t,0).rgb)*uW4;}
float depthOf(float b){return exp2(b*6.-1.);}
vec3 ray(vec2 f){vec2 q=(f-.5*vec2(SZ))/(float(SZ.x)*uLens);return vec3(dot(uCam3[0].xyz,vec3(q,-1.)),dot(uCam3[1].xyz,vec3(q,-1.)),dot(uCam3[2].xyz,vec3(q,-1.)));}
void main(){
  ivec2 p=ivec2(floor(gl_FragCoord.xy-uOrg));if(p.y<0||p.y>=SZ.y||p.x<0||p.x>=SZ.x)discard;
  vec4 D=texelFetch(tData,T(p),0);int id=int(D.g*255.+.5);float z=depthOf(D.b),ol=D.r*2.;vec3 c;
  if(id==1&&uRain>0.){ // rain runs down the pane
    ivec2 q=p;vec2 g=vec2(p)/vec2(7.,11.);float col=floor(g.x),sp=.25+.9*hs(vec2(col,3.));float y=g.y+uTime*sp+hs(vec2(col,9.))*20.;vec2 f=vec2(fract(g.x),fract(y))-.5;float k=hs(vec2(col,floor(y)));
    float drop=step(.55,k)*smoothstep(.30,.10,length((f-vec2((k-.75)*1.2,0.))*vec2(1.,.8)));float trail=step(.55,k)*step(0.,f.y)*smoothstep(.10,.02,abs(f.x-(k-.75)*1.2))*(1.-f.y*2.);
    if(drop+trail>.2){q+=ivec2(int(f.x*8.),int(9.*drop+3.));if(int(texelFetch(tData,T(q),0).g*255.+.5)!=1)q=p;}c=lights(q)*(1.+.7*drop+.25*trail);
    float fx=float(p.x)+float(p.y)*.18;float r=hs(vec2(floor(fx),floor(float(p.y)*.045+uTime*5.+hs(vec2(floor(fx),1.))*30.)));c+=step(.985,r)*uW0*.05;
  }else if(id==3){int s=int(floor(1.6*sin(float(p.y)*1.1+uTime*1.7+.05*float(p.x))));c=lights(p+ivec2(s,0));}
  else c=lights(p);
  if(id>=128&&uSlotsOn>0.){vec2 u=texelFetch(tUV,T(p),0).rg;vec2 k=(u-.5)*1.13+.5;vec3 pic=vec3(.82,.76,.66);
    if(k.x>0.&&k.y>0.&&k.x<1.&&k.y<1.)pic=mix(pic,textureLod(tSlots,vec3(k.x,1.-k.y,float(id-128)),max(0.,1.1)).rgb*1.15+.004,uSlotsOn);c=c/.42*pic;}
  vec3 dir=ray(vec2(p)+.5);vec3 pos=vec3(uCam3[0].w,uCam3[1].w,uCam3[2].w)+dir*z;
  vec4 A=texelFetch(tActC,p,0),N=texelFetch(tActN,p,0);bool act=false;vec3 mine=vec3(0);
  if(DRAWN){if(A.a>.5){mine=un(A.rgb)*uLitA+un(N.rgb)*uLitB;if(A.a>.8){act=true;c=mine;ol=1.;}}}
  else if(N.w<800.){int w=float(p.x)>=uAct[1].y&&uAct[1].x>0.?1:0;float az=N.w*uAct[w].x/length(dir);act=az<z+.05;
    if(act){c=A.rgb;ol=1.;float hi=0.;
      for(int k=0;k<4;k++){ivec2 e=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1);vec4 B=texelFetch(tActN,clamp(p+e,ivec2(0),SZ-1),0);float dd=B.w-N.w,nd=dot(B.xyz,N.xyz);
        if(dd>.10&&dd<100.&&k==2)hi+=.25;else if(dd<-.10)ol=min(ol,.55);else if(nd<.45&&dd<-.02)ol=min(ol,.75);}
      ol*=1.+hi;}}
  if(uCur.w>0.&&!act){vec3 n=texelFetch(tNormal,T(p),0).rgb*2.-1.,al=pow(texelFetch(tAlbedo,T(p),0).rgb,vec3(2.2)),l=uCur.xyz-pos;float r2=dot(l,l);c+=al*uCurC*uCur.w*max(dot(n,l)/sqrt(r2),0.)/(r2+.12);}
  c*=ol;if(DRAWN&&!act&&A.a>.5)c=mix(c,mine,.7);
  if(uWhC.x+uWhC.y+uWhC.z>0.)for(int i=0;i<12;i++){vec4 w=uWh[i];if(w.x==w.z)continue;vec2 f=vec2(p)+.5,pa=f-w.xy,ba=w.zw-w.xy;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);vec2 g=pa-ba*h;g.y+=h*h*1.2;if(length(g)<.55)c=mix(c,uWhC*(1.-.5*h),.7);}
  if(uGlare.z>0.){float r=length((vec2(p)+.5-uGlare.xy)*vec2(1.,1.25));c+=vec3(2.6,1.1,.22)*uGlare.z*exp(-r*r/120.)+vec3(.55,.17,.03)*uGlare.z*exp(-r/26.);}
  for(int i=0;i<uSpN;i++){vec4 w=uSp[i];vec2 pa=vec2(p)+.5-w.xy,ba=w.zw-w.xy;float h=clamp(dot(pa,ba)/max(dot(ba,ba),.01),0.,1.);if(length(pa-ba*h)<.62)c=mix(c,mix(vec3(6.,1.1,.12),vec3(9.,6.,2.4),uSpK[i])*(1.-.65*h)*(.25+uSpK[i]),.92);}
  c*=1.-.35*smoothstep(.55,1.05,length((vec2(p)/vec2(SZ)-.5)*vec2(1.5,1.7)));
  c=tone(c);ivec3 l=ivec3(clamp(c,0.,1.)*31.+.5);uvec4 L=texelFetch(tL,ivec2(l.r+l.g*32,l.b),0);
  float th=(float(bayer(p&7))+.5)/64.;uint ix=float(L.z)/255.>th?L.y:L.x;o=vec4(texelFetch(tP,ivec2(int(ix),0),0).rgb,1);
}
