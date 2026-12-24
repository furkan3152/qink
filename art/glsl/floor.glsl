// What passes between two rooms: joists, brick, pipes and the cable of the lift.
uniform sampler2D tP; uniform highp usampler2D tL; uniform vec2 uOrg,uSize; uniform float uTime; uniform vec3 uTone;
out vec4 o;
int bayer(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return v;}
void main(){
  vec2 f=floor(gl_FragCoord.xy-uOrg);if(f.y<0.||f.y>=uSize.y)discard;float y=f.y,H=uSize.y;vec3 c=vec3(0);
  float n=fb(f*.05),m=ns(f*.6);
  if(y>H-9.){float b=floor(f.x/38.+hs(vec2(floor(y/9.),2.)));c=mix(hx(0x472314),hx(0x925530),.35*n+.3*hs(vec2(b,1.))+.2*m);c*=y>H-2.?1.5:y<H-7.?.35:1.;if(mod(f.x+17.*hs(vec2(b,3.)),38.)<1.)c*=.2;}
  else if(y<7.){c=mix(hx(0x211a3c),hx(0x42326f),n)*(y>5.?1.4:.8);}
  else{ // the hollow between ceiling and floor
    vec2 b=vec2(f.x+mod(floor(y/7.),2.)*9.,y);vec2 bi=floor(b/vec2(18.,7.)),bf=mod(b,vec2(18.,7.));c=mix(hx(0x2c150d),hx(0x6a381d),.4*hs(bi)+.35*n+.2*m)*.75;if(bf.x<1.||bf.y<1.)c*=.35;if(bf.y>5.)c*=1.3;
    float jx=mod(f.x+40.,128.);if(jx<26.){float e=abs(jx-13.);c=mix(hx(0x161228),hx(0x5b5967),.35+.3*m)*(e>10.?1.5:.55);if(e>11.5&&mod(y,9.)<2.)c*=1.7;}
    float py=y-H*.36;if(abs(py)<5.){c=mix(hx(0x4f3205),hx(0xe0ab14),.25+.55*smoothstep(-4.,3.,py)*(.7+.5*m))*(abs(py)>4.?.4:1.);if(mod(f.x,96.)<7.)c*=1.35;}
    float qy=y-H*.62;if(abs(qy)<3.){c=mix(hx(0x0b2425),hx(0x2f918a),.2+.6*smoothstep(-3.,2.,qy));}
    c*=.55+.45*smoothstep(0.,.5,(y-7.)/(H-16.));}
  c*=uTone*(.55+.6*exp(-pow((f.x-270.)/190.,2.)));
  c=pow(min(c*1.9,vec3(1)),vec3(1./2.2));ivec3 l=ivec3(clamp(c,0.,1.)*31.+.5);uvec4 L=texelFetch(tL,ivec2(l.r+l.g*32,l.b),0);
  ivec2 p=ivec2(f);float th=(float(bayer(p&7))+.5)/64.;uint ix=float(L.z)/255.>th?L.y:L.x;o=vec4(texelFetch(tP,ivec2(int(ix),0),0).rgb,1);
}
