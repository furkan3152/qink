// What the cat wears at work: the miner's helmet from the collection, and a hammer.
#include <hats_a>
uniform vec3 uAxe,uSide; // which way the handle points, and the normal of the plane it swings in
const float AXE=1.16;
vec3 inHand(vec3 p){vec3 q=p-uPaw;return vec3(dot(q,cross(uSide,uAxe)),dot(q,uAxe),dot(q,uSide));} // y runs up the handle, x through the head
void props(vec3 p,vec3 h,inout float d){
  hatAMap(p,h,d);vec3 l=inHand(p);if(max(abs(l.x),abs(l.z))>1.){d=min(d,length(l.xz)-.6);return;}
  put(d,cap(l,vec3(0,-.30,0),vec3(0,AXE,0),.084,.070),600.);put(d,length(l-vec3(0,-.30,0))-.095,600.);
  vec3 q=l-vec3(0,AXE,0);put(d,box(q,vec3(.26,.145,.145),.035),601.);
  put(d,cyl(vec3(abs(q.x)-.315,q.yz).yxz,.195,.060,.028),602.);put(d,box(q-vec3(0,.16,0),vec3(.05,.03,.03),.01),600.);
}
void propMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  if(m<300.){hatAMat(m,p,h,n,al,em,sp,sh,fz);return;}
  vec3 l=inHand(p);
  if(m<600.5){float g=ns(vec2(l.y*3.,atan(l.x,l.z)*3.))*.6+ns(vec2(l.y*9.,atan(l.x,l.z)*8.))*.4;al=mix(hx(0xf0b060),hx(0xb06a2c),g);sp=.35;sh=18.;}
  else{float w=fb3(l*9.);al=mix(hx(0xb9c6ea),hx(0x5a6ba4),smoothstep(.45,.7,w)*.8);if(m>601.5)al=mix(al,hx(0xe8effa),.6);sp=2.2;sh=34.;}
}
