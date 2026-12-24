// Dispatch: each accessory family lives in its own file and owns a range of material ids.
#include <hats_a>
#include <hats_b>
#include <neck>
#include <face>
#include <mouth>
void props(vec3 p,vec3 h,inout float d){
  if(uHat>0&&uHat<10)hatAMap(p,h,d);else if(uHat>=10&&!(uHat==15&&uEdition==2))hatBMap(p,h,d); // no canary sits on a head during the alarm
  if(uNeck>0)neckMap(p,h,d); if(uFace>0)faceMap(p,h,d); if(uMouth>0)mouthMap(p,h,d);
}
void propMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){
  if(uHat>0&&uHat<10&&m<200.)hatAMat(m,p,h,n,al,em,sp,sh,fz);else if(uHat>=10&&m<300.)hatBMat(m,p,h,n,al,em,sp,sh,fz);
  else if(uNeck>0&&m<400.)neckMat(m,p,h,n,al,em,sp,sh,fz);else if(uFace>0&&m<500.)faceMat(m,p,h,n,al,em,sp,sh,fz);else if(uMouth>0)mouthMat(m,p,h,n,al,em,sp,sh,fz);
}
