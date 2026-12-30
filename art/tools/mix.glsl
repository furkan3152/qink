// Two wet cats, one of each ink. They flow into each other, and no pulling gets them apart again.
uniform vec3 uKeyD,uKeyC,uRimD,uRimC,uFillC;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec2 uRes; uniform int uSS; float M; const float R=.34;
uniform vec4 uA,uB;     // where a head is: across, how far up, lean, how tall it is squeezed
uniform vec4 uEyA,uEyB; // where it looks (x, y), how open the eyes are, how big the inner eye is
uniform vec4 uPud;      // the two puddles: across, across, how much one they are, ripple
uniform vec4 uMix;      // turns of the stir, width of the border, how far it is mixed, how softly the heads touch
uniform vec4 uDr[6]; uniform float uZoom;
vec3 hd(vec3 p,vec4 h){p-=vec3(h.x,0,0);p.y/=h.w;p.xy*=rt(h.z*smoothstep(-.2,1.3,p.y));return p;}
float head(vec3 p,vec4 h){
  vec3 q=hd(p,h);float d=ell(q-vec3(0,.26+h.y,-.02),vec3(.94,.76,.64));
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 e=q-vec3(s*.60,.98+h.y,-.14);e.xy*=rt(s*.30);e.z*=1.5;d=smin(d,cone(e,.30,.03,.34,.02)*.8,.14);}
  return d*min(1.,h.w)*.92;
}
float pud(vec3 p,float x,float sd){vec3 q=p-vec3(x,0,0);float a=atan(q.x,q.z),r=length(q.xz);float e=1.24+.14*sin(a*3.+1.+sd)+.10*sin(a*5.+.4+sd*2.)+.06*sin(a*9.+sd);return (length(vec3(q.x*.88,q.y*3.6,q.z))-e*.93)*.30;}
float ink(vec3 p){
  float d=smin(pud(p,uPud.x,0.),pud(p,uPud.y,2.3),mix(.04,.45,uPud.z));
  float k=max(.002,mix(.05,.42,uPud.z)*uMix.w);float a=head(p,uA),b=head(p,uB);d=smin(d,smin(a,b,k),.28);
  for(int i=0;i<6;i++)if(uDr[i].w>0.)d=smin(d,length(p-uDr[i].xyz)-uDr[i].w,.12);
  return d;
}
vec3 eye(vec4 h,float s){vec3 q=vec3(s*.43,.66+h.y,.46);float a=h.z*smoothstep(-.2,1.3,q.y);float c=cos(a),n=sin(a);q.xy=vec2(q.x*c+q.y*n,-q.x*n+q.y*c);q.y*=h.w;return q+vec3(h.x,0,0);} 
float big(int i){return i==1?uEyA.w:i==2?uEyB.w:1.;}
vec3 at(int i){return i<2?eye(uA,i==0?-1.:1.):eye(uB,i==2?-1.:1.);}
float map(vec3 p){M=0.;float d=p.y;float k=ink(p);if(k<d){d=k;M=1.;}
  for(int i=0;i<4;i++){float g=big(i);if(g<.05)continue;float rr=R*g,op=i<2?uEyA.z:uEyB.z;vec3 q=p-at(i);float e=length(q)-rr;if(e<d){d=e;M=2.+float(i);}
    float lid=max(length(q)-rr*1.09,op*rr-q.y+.30*q.z);if(lid<d){d=smin(d,lid,.02);M=1.;}}
  return d;}
vec3 nrm(vec3 p){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.;n+=k*map(p+k*.003);}return normalize(n);}
float shd(vec3 o,vec3 l){float r=1.,t=.05;for(int i=0;i<24;i++){float d=map(o+l*t);r=min(r,9.*d/t);if(r<.01)break;t+=clamp(d,.04,.28);if(t>3.5)break;}return clamp(r,0.,1.);}
float quest(vec2 u){vec2 q=u-vec2(0,.24);float r=max(length(q)-.275,-(length(q)-.125));if(q.x<0.&&q.y<0.)r=.2;float st=max(abs(u.x)-.075,abs(u.y+.09)-.13);float b=length(u-vec2(0,-.47))-.12;return min(min(r,st),b);}
float bang(vec2 u){float w=mix(.055,.155,smoothstep(-.22,.62,u.y));float st=max(abs(u.x)-w,abs(u.y-.17)-.40);return min(st,length(u-vec2(0,-.47))-.12);}
vec3 room(vec3 r){float k=dot(r,normalize(vec3(-.62,.70,.36))),b=smoothstep(.966,.974,k);return uKeyC*b*1.5+hx(0x7c63b4)*.20*pow(clamp(1.-abs(r.y),0.,1.),3.)+uRimC*.55*smoothstep(.80,.90,dot(r,normalize(uRimD)));}
// the colour of the ink at a place: a border that is stirred, stretched, and gone
vec3 dye(vec3 p){
  vec2 q=vec2(p.x,p.z*.8+p.y*.55-.35);float r=length(q);float tw=uMix.x*exp(-r*r*.42);q*=rt(tw);
  q+=(.30*vec2(fb(q*1.6+3.),fb(q*1.6+9.))-.15)*min(1.,uMix.x*.7);float s=smoothstep(-uMix.y,uMix.y,q.x+.12*sin(q.y*5.)*min(1.,uMix.x));
  s=mix(s,.5+.17*sin(q.x*7.+2.*sin(q.y*4.)+tw*2.),uMix.z);
  vec3 a=vec3(.86,.030,.24),b=vec3(.010,.50,.62);return pow(a,vec3(1.-s))*pow(b,vec3(s))*mix(vec3(1),vec3(2.3,.62,1.25),4.*s*(1.-s));
}
vec3 shade(vec2 fc,out vec4 nd){
  vec2 uv=(fc-.5*uRes)/uRes.y;vec3 ro=vec3(0,2.95,5.9),ta=vec3(0,.40,.05),f=normalize(ta-ro),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f),rd=normalize(f*.967*uZoom+uv.x*x+uv.y*y);
  float t=3.;for(int i=0;i<110;i++){float d=map(ro+rd*t);if(d<.0016*t)break;t+=d*.72;if(t>15.)break;}
  vec3 p=ro+rd*t;map(p);float m=M;vec3 n=nrm(p),l=normalize(uKeyD),c;
  if(m<.5){
    vec2 g=p.xz;float fb1=fb(g*vec2(9.,40.)),fb2=ns(g*70.);vec3 al=mix(hx(0xe0a00c),hx(0xffd21f),.55+.45*fb1)*(.90+.16*fb2);
    float fold=smoothstep(.035,.0,abs(g.x+.02*sin(g.y*3.)-3.35))*.25;al*=1.-fold;float ring=abs(length(g-vec2(-2.7,-2.2))-.62);al*=1.-.30*smoothstep(.07,.02,ring)*step(.35,ns(g*vec2(6.,5.)));
    float seep=smoothstep(.20,.0,ink(p));al=mix(al,al*(.25+.75*dye(p)),seep*seep*.8);
    float s=shd(p+n*.02,l);c=al*(uKeyC*max(dot(n,l),0.)*(.22+.78*s)*.72+uFillC*.9);c*=.50+.50*smoothstep(4.6,1.2,length(g*vec2(.8,1.)));n=vec3(0,1,0);
  }else if(m<1.5){
    vec2 cc=vec2(p.x<(uPud.x+uPud.y)*.5?uPud.x:uPud.y,0.);vec2 e=p.xz-cc;float r=length(e);n=normalize(n+vec3(e.x,0,e.y)/max(r,.1)*.12*sin(r*15.-uPud.w)*smoothstep(1.0,1.15,r)*smoothstep(1.6,1.25,r));
    vec3 rf=reflect(rd,n),D=dye(p);float fr=.05+.95*pow(1.-max(dot(n,-rd),0.),4.),s=max(dot(n,l),0.),sh=shd(p+n*.03,l);
    c=D*(uKeyC*(s*(.35+.65*sh)*.55+.05)+uFillC*1.1+uRimC*.35*pow(max(dot(n,normalize(uRimD)),0.),2.))+room(rf)*(.10+fr*.7)+uKeyC*pow(max(dot(rf,l),0.),70.)*1.4;
  }else{ int i=int(m-1.5);vec3 C=at(i);float g=R*big(i);vec4 E=i<2?uEyA:uEyB;vec3 w=normalize(ro+vec3(E.x*-9.,E.y*-9.,0.)*-1.-C);vec3 ex=normalize(cross(vec3(0,1,0),w)),ey=cross(w,ex),q=(p-C)/g;vec2 u=vec2(dot(q,ex),dot(q,ey))*.98;float r=length(u);
    vec3 ir=pow(i<2?vec3(1.,.824,.122):vec3(.72,.95,.86),vec3(2.2));c=ir*mix(1.35,.50,smoothstep(.2,.95,r));c=mix(c,vec3(.004,.003,.008),smoothstep(.84,.95,r));c=mix(c,vec3(.003,.002,.006),smoothstep(.03,-.03,(i<2?bang(u*.92):quest(u*.92+vec2(0.,.02)))-.012));if(dot(q,w)<0.)c=vec3(.004,.003,.008);
    c*=.75+.45*max(dot(n,l),0.);vec3 v=normalize(ro-C),vx=normalize(cross(vec3(0,1,0),v)),vy=cross(v,vx);vec2 k=vec2(dot(q,vx),dot(q,vy));c+=smoothstep(.17,.10,length(k-vec2(-.55,.42)))*(uKeyC*.4+.5);c+=.5*smoothstep(.09,.05,length(k-vec2(.52,-.36)));}
  nd=vec4(n,m<.5?40.:t);return c;
}
void main(){vec2 fc=floor(gl_FragCoord.xy);vec3 c=vec3(0);vec4 nd,n0;int S=uSS;for(int j=0;j<S;j++)for(int i=0;i<S;i++){vec3 k=shade(fc+(vec2(i,j)+.5)/float(S),nd);c+=min(k,vec3(6.));if(i==S/2&&j==S/2)n0=nd;}o0=vec4(c/float(S*S),0);o1=n0;}
