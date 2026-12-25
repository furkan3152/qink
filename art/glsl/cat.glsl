// The ink cat. Everything is a distance field, so the same maths draws the printed portrait,
// the live portrait on the site and the mesh that sits in the rooms.
uniform vec3 uHead;    // yaw, pitch, roll
uniform vec4 uLid;     // left upper, right upper (1 open .. 0 shut), tilt, lower lid
uniform vec2 uGaze;
uniform int uEdition; // 0 awake, 1 asleep behind the porthole of a vault, 2 alarm: the canary has stopped
uniform int uPupil;    // 0 bang, 1 question, 2 slit, 3 ring, 4 star, 5 cross
uniform vec3 uIrisL,uIrisR;
uniform int uCoat; uniform vec3 uFurA,uFurB,uFurC; uniform vec4 uFurP; // gloss, sheen, tuft, seed
uniform int uHat,uNeck,uFace,uMouth,uTail;
uniform vec3 uTintA,uTintB; // cloth colours of the token
uniform float uTime;
uniform int uPose; // 0 bust, 1 sitting
uniform float uTailX;
uniform int uJob; // 0 none, 1 swings a hammer with the leg on the right, 2 only holds that paw up
uniform vec3 uElb,uPaw; // where that leg bends and where it ends

float M; bool SH; // material of the last map() call, and "shadow ray" flag
const vec3 HC=vec3(0.,.18,0.);
const vec3 EY=vec3(.405,.03,.565);
vec3 gH;

vec3 toHead(vec3 p){p-=HC-vec3(0,.55,0.);p.xy*=rt(uHead.z);p.yz*=rt(uHead.y);p.xz*=rt(uHead.x);return p-vec3(0,.55,0.);}
void put(inout float d,float e,float m){if(e<d){d=e;M=m;}}
vec3 eyeQ(vec3 h,float s){vec3 q=h-vec3(s*EY.x,EY.y,EY.z);q.x*=s;q.xz*=rt(.30);q.yz*=rt(.05);return q;} // outward is +x

float headShape(vec3 h){
  vec3 a=vec3(abs(h.x),h.yz);
  float d=ell(h-vec3(0,.10,-.05),vec3(.96,.82,.82));
  d=smin(d,ell(a-vec3(.50,-.27,.20),vec3(.50,.40,.50)),.22);            // cheeks
  d=smin(d,ell(h-vec3(0,-.10,.62),vec3(.24,.30,.34)),.18);              // bridge
  d=smin(d,length(a-vec3(.150,-.335,.80))-.205,.10);                    // whisker pads
  d=smin(d,ell(h-vec3(0,-.53,.66),vec3(.17,.13,.17)),.10);              // chin
  d=smax(d,-(length(a-vec3(EY.x,EY.y,EY.z+.10))-.30),.14);              // sockets
  // ears
  vec3 e=a-vec3(.56,.60,-.06);e.xy*=rt(.26);e.xz*=rt(-.25);
  float w=mix(.40,.03,clamp(e.y/.86+.12,0.,1.));
  float ear=length(vec2(e.x/w,(e.z)/(w*.55)))-1.;ear*=w*.50;ear=smax(ear,-e.y-.30,.05);ear=smax(ear,e.y-.80,.05);
  float ho=length(vec2(e.x/(w*.72),(e.z-.17*w-.05)/(w*.42)))-1.;ho*=w*.36;ho=max(ho,-e.y+.02);
  ear=smax(ear,-ho,.03);
  d=smin(d,ear,.10);
  return d;
}
float sitShape(vec3 p){ // floor at y=-2.95
  vec3 a=vec3(abs(p.x),p.yz);
  float d=ell(p-vec3(0,-2.02,-.62),vec3(.92,.92,.86));                    // haunches
  d=smin(d,ell(p-vec3(0,-1.32,-.18),vec3(.62,.80,.56)),.34);              // chest
  d=smin(d,ell(a-vec3(.70,-2.40,-.12),vec3(.36,.52,.60)),.14);            // thighs
  vec3 b=uJob>0?vec3(-p.x,p.yz):a;
  d=smin(d,cap(b,vec3(.27,-1.70,.16),vec3(.23,-2.74,.40),.205,.140),.12); // front legs
  d=smin(d,ell(b-vec3(.235,-2.83,.54),vec3(.185,.125,.25)),.07);          // paws
  d=smin(d,ell(a-vec3(.72,-2.84,.36),vec3(.19,.115,.32)),.08);
  if(uJob>0){d=smin(d,cap(p,vec3(.34,-1.52,.22),uElb,.235,.165),.12);d=smin(d,cap(p,uElb,uPaw,.165,.15),.05);d=smin(d,length(p-uPaw)-.205,.06);}
  return d;
}
float bodyShape(vec3 p){
  if(uPose==1)return sitShape(p);
  float d=ell(p-vec3(0,-1.72,-.32),vec3(1.02,1.02,.80));
  d=smin(d,ell(p-vec3(0,-1.05,-.10),vec3(.66,.62,.60)),.25);
  d=smin(d,ell(vec3(abs(p.x)-.52,p.y+1.95,p.z-.22),vec3(.36,.75,.36)),.22);
  return d;
}
float tailShape(vec3 p){ // held up behind: 1 = "!", 2 = "?"
  if(uTail==0)return 9.;
  if(uPose==1){ // tail rises beside the cat and ends in the shape of its name
    if(uJob>0)p.x=-p.x; // out of the way of the paw
    vec3 q=p-vec3(1.30,-2.0,-1.0);q.x-=uTailX*smoothstep(-.6,2.6,q.y)+.05*sin(uTime*1.1+q.y*1.4)*smoothstep(-.4,2.,q.y);
    float d=cap(q,vec3(-1.0,-.80,.1),vec3(-.12,-.78,0),.17,.15);d=smin(d,cap(q,vec3(-.12,-.78,0),vec3(0,.1,0),.15,.14),.30);
    if(uTail==1)return smin(d,cap(q,vec3(0,.1,0),vec3(.02,2.0,0),.14,.27),.12);
    d=smin(d,cap(q,vec3(0,.1,0),vec3(.14,1.02,0),.14,.14),.12);vec3 r=q-vec3(-.16,1.38,0);float an=clamp(atan(r.y,r.x),-.78,2.75);
    return smin(d,length(r-vec3(cos(an),sin(an),0)*.46)-mix(.14,.21,(an+.78)/3.5),.10);
  }
  vec3 q=p-vec3(1.18,-.9,-1.05);q.x+=.05*sin(uTime*1.3+q.y*1.6);
  if(uTail==1){float d=cap(q,vec3(-.25,-1.,0),vec3(0,.75,0),.13,.13);d=smin(d,cap(q,vec3(0,.75,0),vec3(.04,2.15,0),.13,.25),.1);return d;}
  float d=cap(q,vec3(-.25,-1.,0),vec3(.02,.72,0),.13,.13);
  d=smin(d,cap(q,vec3(.02,.72,0),vec3(.20,1.02,0),.13,.14),.08);
  vec3 r=q-vec3(-.12,1.36,0);float an=atan(r.y,r.x);an=clamp(an,-.78,2.75);
  return smin(d,length(r-vec3(cos(an),sin(an),0)*.44)-mix(.14,.20,(an+.78)/3.5),.08);
}
#include <props>

float map(vec3 p){
  M=1.;float d=9.;
  vec3 h=toHead(p);
  float hd=headShape(h);
  float tuft=0.;
  if(!SH&&hd<.12){vec3 n=normalize(h*vec3(1.,1.,.8));float a=atan(h.x,h.y+.15),b=length(h.xy);tuft=(ns(vec2(a*17.,b*4.+h.z*3.))-.5)*.045*uFurP.z;hd+=tuft;}
  put(d,hd,1.);
  float bd=bodyShape(p);
  if(!SH&&bd<.12){bd+=(ns(vec2(atan(p.x,p.z+.3)*20.,p.y*4.))-.5)*.055*uFurP.z;}
  float jn=smin(d,bd,.16);if(bd<d)M=2.;d=jn;
  {vec3 t=p;float td=tailShape(p);if(!SH&&td<.12)td+=(ns(vec2(atan(p.x-1.18,p.z+1.05)*4.,p.y*6.))-.5)*.05*uFurP.z;put(d,td,2.);}
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=eyeQ(h,s);
    put(d,length(q)-.292,i==0?3.:4.);
    float up=mix(-.08,.25,i==0?uLid.x:uLid.y),lo=-.25+uLid.w*.2;
    if((i==0?uLid.x:uLid.y)<.08){up=-.075+q.x*q.x*1.1;lo=up-.022;}
    float v=q.y-uLid.z*q.x;
    float lid=max(length(q)-.322,min(up-v,v-lo));
    if(lid<d)M=1.;d=smin(d,lid,.012);
  }
  {vec3 q=h-vec3(0,-.215,.975);q.y+=.25*abs(q.x)*abs(q.x)*4.;float no=ell(q,vec3(.090,.055,.055));no=smax(no,abs(q.x)*.8+(-q.y)*1.-.060,.02);put(d,no,5.);}
  props(p,h,d);
  return d;
}
vec3 nrm(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.;n+=k*map(p+k*e);}return normalize(n);} // a loop, so map is compiled once
