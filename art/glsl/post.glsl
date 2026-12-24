uniform sampler2D tC,tN; uniform highp usampler2D tL; uniform sampler2D tP; uniform vec2 uRes; uniform float uExp,uTime; uniform vec4 uWh[12]; uniform vec3 uWhC,uGlow,uGlowP; uniform int uNoDither; uniform float uIris;
out vec4 o;
int bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return v;}
vec3 tone(vec3 v){v=max(v*uExp,0.);v=v*(1.+v*.18)/(1.+v*.78);return pow(min(v,1.),vec3(1./2.2));}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);vec4 C=texelFetch(tC,p,0),N=texelFetch(tN,p,0);vec3 c=C.rgb;
  float ol=1.,hi=0.;
  for(int k=0;k<4;k++){ivec2 e=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1);ivec2 q=clamp(p+e,ivec2(0),ivec2(uRes)-1);vec4 B=texelFetch(tN,q,0);float dd=B.w-N.w;float nd=dot(B.xyz,N.xyz);
    if(N.w<50.){if(dd<-.10&&(N.w>3.||dd<-.5))ol=min(ol,.50);else if(dd>.10&&k==2)hi+=.30;else if(nd<.55&&dd<-.015)ol=min(ol,.72);}
    else if(dd<-1.)ol=min(ol,.40);}
  c*=ol*(1.+hi);
  vec2 f=(vec2(p)+.5);vec2 uv=(f-.5*uRes)/uRes.y;
  // whiskers: one pixel wide, lit from the key side
  if(N.w>2.5)for(int i=0;i<12;i++){vec4 w=uWh[i];if(w.x==w.z)continue;vec2 a=w.xy,b=w.zw;vec2 pa=f-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);vec2 g=pa-ba*h;g.y+=h*h*3.*uRes.y/160.*.6;float dd=length(g);if(dd<.62)c=mix(c,uWhC*(1.-.55*h),.80);}
  // light hanging in the air
  float gl=exp(-length(uv-uGlowP.xy)*uGlowP.z);c+=uGlow*gl*(N.w>50.?1.:.35);
  float du=hs(vec2(p)+floor(uTime*.8)*3.+71.);if(du>.9975)c+=uGlow*(.25+gl)*.9;
  c*=1.-.50*smoothstep(.45,.80,length(uv*vec2(1.,.96)));
  c=tone(c);
  if(uNoDither==1){o=vec4(c,1);return;}
  ivec3 l=ivec3(clamp(c,0.,1.)*31.+.5);uvec4 L=texelFetch(tL,ivec2(l.r+l.g*32,l.b),0);
  float th=(float(bayer(p&7))+.5)/64.;uint ix=float(L.z)/255.>th?L.y:L.x;
  o=vec4(texelFetch(tP,ivec2(int(ix),0),0).rgb,1);
}
