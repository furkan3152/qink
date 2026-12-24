#include <surface>
#include <place>
const float PORT=.432;
// The round window in a vault door. Returns false where you look through the glass.
bool porthole(vec2 uv,out vec3 c,out vec4 nd){
  float r=length(uv),a=atan(uv.y,uv.x);c=vec3(0);if(r<PORT)return false;
  vec2 d=uv/r;vec3 n=vec3(0,0,1),al=mix(hx(0x3d3c49),hx(0x7f7c8a),.55*ns(uv*vec2(60.,60.))+.45*ns(vec2(a*3.,r*120.)));float sp=30.,oc=1.;
  float w=(r-PORT)/.105;
  if(w<.16){al=hx(0x12101d);n=normalize(vec3(-d*.9,.6));oc=.7;}                               // rubber
  else if(w<1.){float t=(w-.16)/.84,h=t*2.-1.;n=normalize(vec3(d*h*abs(h)*1.5,.75));
    al=mix(hx(0x8a4a10),hx(0xffb84a),.40+.4*ns(vec2(a*9.,r*90.)))*vec3(1.7,.95,.42);sp=46.;                   // brass ring
    float k=12.,f=fract(a/(2.*PI)*k+.5)-.5;vec2 q=vec2(f*2.*PI/k*r,r-(PORT+.105*.60));float b=length(q);
    if(b<.021){n=normalize(vec3(rt(-0.)*(d*q.y+vec2(-d.y,d.x)*q.x)*34.,.8));al=hx(0xa9a6b0);if(abs(dot(q,vec2(cos(floor(a*9.)),sin(floor(a*9.)))))<.0035)al*=.15;}else if(b<.029)oc=.25;}
  else{float y=uv.y*7.+.5;oc=smoothstep(0.,.35,w-1.)*.8+.2;al*=.8+.25*ns(uv*vec2(8.,190.));if(ns(uv*vec2(3.,40.)+uSeed)>.86)al*=1.5;}
  vec3 kd=normalize(uKeyD+vec3(0,0,.4)),v=vec3(0,0,1);
  c=al*(uKeyC*(max(dot(n,kd),0.)*.95+.10)+uFillC*.8)*oc+uKeyC*pow(max(dot(n,normalize(kd+v)),0.),sp)*.55*oc+al*uRimC*max(dot(n,normalize(uRimD)),0.)*.8*oc;
  nd=vec4(n,w<1.?1.:1.6);return true;
}
vec3 glass(vec2 uv,vec3 c){ // what the thick pane adds
  float r=length(uv);c*=mix(1.,.42,smoothstep(.27,PORT,r));vec2 q=uv*rt(.62);
  float s=step(abs(q.x+.235),.026)+step(abs(q.x+.292),.009);s*=smoothstep(PORT,PORT-.03,r)*smoothstep(-.42,.10,q.y);return c+uKeyC*.055*s+uKeyC*.03*smoothstep(.36,PORT,r)*max(uv.y,0.)*2.;
}
// Feathers of a bird that is not there any more.
void feathers(vec2 uv,inout vec3 c,inout vec4 nd){
  for(int i=0;i<6;i++){float f=float(i),h=hs(vec2(f*7.3,uSeed+1.)),g=hs(vec2(f*3.1,uSeed+9.));float s=i%2==0?-1.:1.;
    vec2 o=vec2(s*(.27+.19*h),.5-fract(g+f*.381+uTime*(.05+.03*h))*1.06);o.x+=.03*sin(uTime*1.3+f*2.);
    if(length((o-vec2(0,.07))*vec2(.8,1.))<.24)continue;
    vec2 q=(uv-o)*rt(h*6.28+.5*sin(uTime*1.1+f))/(.060+.030*g);q.y+=q.x*q.x*.13;
    float w=.40*sqrt(max(1.-q.x*q.x,0.))*smoothstep(-1.1,-.2,q.x+.15),e=abs(q.y)-w;e+=.16*step(.80,fract(q.x*3.+abs(q.y)*2.6));
    bool quill=abs(q.y)<.06&&q.x>-1.45&&q.x<.8;if(e<0.||quill){vec3 al=mix(hx(0xe0920a),hx(0xffe56b),clamp(.55+q.y*1.5+.2*sin(q.x*16.),0.,1.));if(quill)al=hx(0xfff0b8);c=al*vec3(1.5,1.4,1.2);nd=vec4(0,0,1,2.);}}
}
vec3 shade(vec2 fc,out vec4 nd){
  vec2 uv=(fc-.5*uRes)/uRes.y; // y up
  vec3 c;if(uEdition==1&&porthole(uv,c,nd))return c;
  vec3 ro=vec3(uCam.x,uCam.y,uCam.z),rd=normalize(vec3(uv,-uCam.w));float t;
  if(!trace(ro,rd,uCam.z-2.6,uCam.z+2.6,t)){nd=vec4(0,0,1,60.);vec3 e;c=place(uv,e);if(uEdition==1)c*=.55;}
  else c=surface(ro,rd,t,nd);
  if(uEdition==1)c=glass(uv,c);else if(uEdition==2)feathers(uv,c,nd);
  return c;
}
void main(){
  vec2 fc=floor(gl_FragCoord.xy);vec3 c=vec3(0);vec4 nd,n0;float id=0.;
  int S=uSS;for(int j=0;j<S;j++)for(int i=0;i<S;i++){gH=vec3(0);vec3 k=shade(fc+(vec2(i,j)+.5)/float(S),nd);c+=min(k,vec3(6.));if(i==S/2&&j==S/2){n0=nd;id=gH.x;}}
  o0=vec4(c/float(S*S),id);o1=n0;
}
