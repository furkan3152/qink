// The canary. One unit is about its own height; its feet are at y=0 on the perch.
uniform vec2 uRes; uniform int uSS; uniform float uTime,uSing,uHop,uSilent; uniform vec2 uTurn;
uniform vec3 uKeyD,uKeyC,uRimD,uRimC,uFillC,uUpC,uBackC;
uniform mat3 uCamM; uniform vec3 uCamO; uniform float uLens; uniform vec2 uView; uniform vec4 uBall;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float M;
void put(inout float d,float e,float m){if(e<d){d=e;M=m;}}
float map(vec3 p){
  M=1.;p.y-=uHop*.18;p.yz*=rt(-.10*uSing+.55*uSilent);
  vec3 b=p-vec3(0,.36,0);float br=.012*sin(uTime*7.)*(1.-uSilent);
  float d=ell(b*vec3(1,1,1)-vec3(0,0,-.02),vec3(.235+br,.27,.25));
  vec3 h=p-vec3(0,.70,.07);h.xz*=rt(uTurn.x);h.yz*=rt(uTurn.y+.35*uSing-.5*uSilent);
  d=smin(d,length(h)-.175,.13);
  d+=(ns(vec2(atan(p.x,p.z)*9.,p.y*16.))-.5)*.016;
  vec3 a=vec3(abs(b.x),b.yz);vec3 w=a-vec3(.215,.02,-.08);w.xy*=rt(-.10);w.yz*=rt(-.42);put(d,ell(w,vec3(.055,.17,.27)),2.);
  vec3 t=b-vec3(0,-.10,-.36);t.yz*=rt(-.62);put(d,box(t,vec3(.055+.05*smoothstep(0.,-.25,t.z),.020,.22),.015),2.);
  vec3 k=h-vec3(0,-.01,.19);float op=.05*uSing;put(d,min(max(ell(k-vec3(0,op*.4,0),vec3(.045,.036,.085)),-k.y),max(ell(k+vec3(0,op,0),vec3(.040,.030,.070)),k.y+op*.6)),3.);
  put(d,length(vec3(abs(h.x),h.yz)-vec3(.105,.045,.118))-.030,4.);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;put(d,cap(p-vec3(s*.085,0,0),vec3(0,.14,-.02),vec3(0,.015,.02),.016,.016),3.);put(d,cap(p-vec3(s*.085,0,0),vec3(0,.015,-.05),vec3(0,.015,.10),.018,.014),3.);}
  return d;
}
vec3 nrm(vec3 p){vec2 k=vec2(1,-1)*.004;return normalize(k.xyy*map(p+k.xyy)+k.yyx*map(p+k.yyx)+k.yxy*map(p+k.yxy)+k.xxx*map(p+k.xxx));}
void main(){
  vec2 fc=floor(gl_FragCoord.xy);vec3 c=vec3(0);vec4 n0=vec4(0,0,1,900.);float a=0.;int S=uSS;
  for(int j=0;j<S;j++)for(int i=0;i<S;i++){
    vec2 q=(fc+(vec2(i,j)+.5)/float(S)-.5*uView)/(uView.x*uLens);vec3 rd=normalize(uCamM*vec3(q,-1.));vec3 oc=uCamO-uBall.xyz;float b=dot(oc,rd),h=b*b-dot(oc,oc)+uBall.w*uBall.w;
    if(h<0.)continue;h=sqrt(h);float t=-b-h,d;bool hit=false;for(int k=0;k<60;k++){d=map(uCamO+rd*t);if(d<.004){hit=true;break;}t+=d*.85;if(t>-b+h)break;}
    if(!hit)continue;
    vec3 p=uCamO+rd*t;map(p);float m=M;vec3 n=nrm(p),v=-rd;float st=ns(vec2(atan(p.x,p.z)*12.,p.y*22.));
    vec3 al=m<1.5?mix(hx(0xe0ab14),hx(0xffe56b),st*.7+.3*smoothstep(.2,.8,p.y)):m<2.5?mix(hx(0x8a5a08),hx(0xffd21f),smoothstep(.3,.7,fract(p.z*9.+p.y*5.))):m<3.5?hx(0xff7a4a):vec3(.004);
    float A=.5+.5*n.y;vec3 col=al*(uFillC*(.6+.4*n.y)+uUpC*(1.-A)*.5);
    col+=al*uKeyC*(max(dot(n,normalize(uKeyD)),0.)*.8+.12);float f=pow(1.-max(dot(n,v),0.),2.5);col+=uRimC*(al*.8+.05)*f*smoothstep(-.3,.4,dot(n,normalize(uRimD)))*2.2+al*uRimC*max(dot(n,normalize(uRimD)),0.)*.5;
    if(m>3.5)col+=vec3(.9)*pow(max(dot(n,normalize(normalize(uKeyD)+v)),0.),40.);
    c+=min(col,vec3(6.));a+=1.;if(t<n0.w)n0=vec4(n,t);
  }
  if(a<.5*float(S*S)||a==0.)discard;
  o0=vec4(c/a,1.);o1=n0;
}
