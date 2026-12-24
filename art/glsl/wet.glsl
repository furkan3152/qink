// A cat that has not been revealed: a puddle that is starting to look back.
uniform vec3 uKeyD,uKeyC,uRimD,uRimC,uFillC; 
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec2 uRes; uniform int uSS; float M;
const vec3 EL=vec3(-.43,.66,.46),ER=vec3(.43,.66,.46); const float R=.34;
float ink(vec3 p){
  vec3 q=p;float a=atan(q.x,q.z),r=length(q.xz);
  float edge=1.42+.16*sin(a*3.+1.)+.11*sin(a*5.+.4)+.07*sin(a*9.);
  float d=(length(vec3(q.x*.86,q.y*3.4,q.z))-edge*.93)*.30;                       // the puddle
  d=smin(d,ell(p-vec3(0,.26,-.02),vec3(1.02,.74,.66)),.30);                            // a head coming up
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 e=p-vec3(s*.66,.98,-.14);e.xy*=rt(s*.30);e.z*=1.5;d=smin(d,cone(e,.30,.03,.32,.02)*.8,.14);}
  d=smin(d,ell(p-vec3(1.86,.02,.66),vec3(.20,.10,.17)),.05);d=smin(d,ell(p-vec3(-1.72,.02,.98),vec3(.26,.11,.20)),.05);d=smin(d,ell(p-vec3(-2.10,.0,.42),vec3(.11,.07,.10)),.03);d=smin(d,ell(p-vec3(1.45,.0,1.30),vec3(.12,.07,.10)),.03);
  float dr=length((p-vec3(.02,1.86,-.05))*vec3(1.,.80,1.))-.10;d=smin(d,dr,.10);    // the last drop
  return d;
}
float map(vec3 p){M=0.;float d=p.y;float k=ink(p);if(k<d){d=k;M=1.;}
  for(int i=0;i<2;i++){float e=length(p-(i==0?EL:ER))-R;if(e<d){d=e;M=i==0?2.:3.;}
    vec3 q=p-(i==0?EL:ER);float lid=max(length(q)-R*1.09,(.335-q.y+.30*q.z)*1.);if(lid<d){d=smin(d,lid,.02);M=1.;}}
  return d;}
vec3 nrm(vec3 p){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.;n+=k*map(p+k*.003);}return normalize(n);}
float shd(vec3 o,vec3 l){float r=1.,t=.05;for(int i=0;i<30;i++){float d=map(o+l*t);r=min(r,9.*d/t);if(r<.01)break;t+=clamp(d,.03,.25);if(t>3.5)break;}return clamp(r,0.,1.);}
float quest(vec2 u){vec2 q=u-vec2(0,.24);float r=max(length(q)-.275,-(length(q)-.125));if(q.x<0.&&q.y<0.)r=.2;float st=max(abs(u.x)-.075,abs(u.y+.09)-.13);float b=length(u-vec2(0,-.47))-.12;return min(min(r,st),b);}
// a tall window that the wet ink reflects
vec3 room(vec3 r){float k=dot(r,normalize(vec3(-.62,.70,.36))),b=smoothstep(.966,.974,k);vec2 w=vec2(dot(r,normalize(vec3(.62,.10,.90))),dot(r,vec3(0,1,0)));
  return uKeyC*b*1.5+hx(0x7c63b4)*.20*pow(clamp(1.-abs(r.y),0.,1.),3.)+uRimC*.55*smoothstep(.80,.90,dot(r,normalize(uRimD)));}
vec3 shade(vec2 fc,out vec4 nd){
  vec2 uv=(fc-.5*uRes)/uRes.y;vec3 ro=vec3(0,3.30,5.10),ta=vec3(0,.50,.05),f=normalize(ta-ro),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f),rd=normalize(f*1.66+uv.x*x+uv.y*y);
  float t=3.;for(int i=0;i<120;i++){float d=map(ro+rd*t);if(d<.0015*t)break;t+=d*.7;if(t>14.)break;}
  vec3 p=ro+rd*t;map(p);float m=M;vec3 n=nrm(p),l=normalize(uKeyD),c;
  if(m<.5){ // canary label stock, with a ring where a jar stood
    vec2 g=p.xz;float fb1=fb(g*vec2(9.,40.)),fb2=ns(g*70.);vec3 al=mix(hx(0xe0a00c),hx(0xffd21f),.55+.45*fb1)*(.90+.16*fb2);
    float fold=smoothstep(.035,.0,abs(g.x+.02*sin(g.y*3.)-2.12))*.25;al*=1.-fold;
    float ring=abs(length(g-vec2(1.55,-1.9))-.62);al*=1.-.30*smoothstep(.07,.02,ring)*step(.35,ns(g*vec2(6.,5.)));float seep=smoothstep(.16,.0,ink(p));al*=mix(1.,.55,seep*seep);
    float s=shd(p+n*.02,l);c=al*(uKeyC*max(dot(n,l),0.)*(.22+.78*s)*.72+uFillC*.9);c*=.55+.45*smoothstep(3.6,.8,length(g*vec2(.9,1.)));n=vec3(0,1,0);
  }else if(m<1.5){ // ink
    float r=length(p.xz);n=normalize(n+vec3(p.x,0,p.z)/max(r,.1)*.12*sin(r*15.)*smoothstep(1.05,1.2,r)*smoothstep(1.75,1.35,r));
    vec3 rf=reflect(rd,n);float fr=.06+.94*pow(1.-max(dot(n,-rd),0.),4.);c=vec3(.006,.004,.012)+room(rf)*(.16+fr*.8);float s=max(dot(n,l),0.);c+=vec3(.05,.03,.11)*s*.16+uRimC*pow(max(dot(n,normalize(uRimD)),0.),2.)*.05;
    c+=uKeyC*pow(max(dot(rf,l),0.),60.)*1.3;
  }else{ vec3 C=m<2.5?EL:ER;vec3 w=normalize(ro-C);vec3 ex=normalize(cross(vec3(0,1,0),w)),ey=cross(w,ex),q=(p-C)/R;vec2 u=vec2(dot(q,ex),dot(q,ey));u=(u-vec2(0.,.0))*.98;float r=length(u);
    vec3 ir=pow(vec3(1.,.824,.122),vec3(2.2));c=ir*mix(1.35,.50,smoothstep(.2,.95,r));c=mix(c,vec3(.004,.003,.008),smoothstep(.84,.95,r));c=mix(c,vec3(.003,.002,.006),smoothstep(.03,-.03,quest(u*.92+vec2(0.,.02))-.012));
    c*=.75+.45*max(dot(n,l),0.);c+=smoothstep(.17,.10,length(u-vec2(-.60,.42)))*(uKeyC*.4+.5);c+=.5*smoothstep(.09,.05,length(u-vec2(.56,-.38)));}
  nd=vec4(n,m<.5?40.:t);return c;
}
void main(){vec2 fc=floor(gl_FragCoord.xy);vec3 c=vec3(0);vec4 nd,n0;int S=uSS;for(int j=0;j<S;j++)for(int i=0;i<S;i++){vec3 k=shade(fc+(vec2(i,j)+.5)/float(S),nd);c+=min(k,vec3(6.));if(i==S/2&&j==S/2)n0=nd;}o0=vec4(c/float(S*S),0);o1=n0;}
