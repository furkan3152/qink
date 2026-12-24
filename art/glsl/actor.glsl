// The cat standing in a room: same surface as the portrait, seen through the camera of the room.
#include <surface>
uniform mat3 uCamM; uniform vec3 uCamO; uniform float uLens; uniform vec2 uView; uniform vec4 uBall; // bounding ball, actor space
void main(){
  vec2 fc=floor(gl_FragCoord.xy);vec3 c=vec3(0);vec4 n0=vec4(0,0,1,900.);float a=0.,id=0.;int S=uSS;
  for(int j=0;j<S;j++)for(int i=0;i<S;i++){
    vec2 q=(fc+(vec2(i,j)+.5)/float(S)-.5*uView)/(uView.x*uLens);vec3 rd=normalize(uCamM*vec3(q,-1.));
    vec3 oc=uCamO-uBall.xyz;float b=dot(oc,rd),h=b*b-dot(oc,oc)+uBall.w*uBall.w,t;
    if(h<0.)continue;h=sqrt(h);
    if(!trace(uCamO,rd,max(-b-h,0.),-b+h,t))continue;
    vec4 nd;gH=vec3(0);c+=min(surface(uCamO,rd,t,nd),vec3(6.));a+=1.;if(t<n0.w){n0=nd;id=gH.x;}
  }
  if(a<.5*float(S*S)||a==0.)discard;
  o0=vec4(c/a,id);o1=n0;
}
