uniform float dissolve;
varying vec3 samplePosition;
float field(vec3 p){
 vec3 cell=floor(p);
 vec3 f=smoothstep(vec3(0.),vec3(1.),fract(p));
 float n=dot(cell,vec3(1.,57.,113.));
 vec4 ids=n+vec4(0.,1.,57.,58.);
 vec4 v=mix(fract(sin(ids)*43758.5),fract(sin(ids+113.)*43758.5),f.z);
 vec2 b=mix(v.xz,v.yw,f.x);
 return mix(b.x,b.y,f.y);
}
void dissolveEdge(inout vec4 color){
 if(dissolve<=0.)return;
 float edge=field(samplePosition*15.)*.76+field(samplePosition*59.)*.24-dissolve;
 if(edge<0.) discard;
 color.rgb+=vec3(.13,.8,1.)*(1.-smoothstep(0.,.075,edge));
}
