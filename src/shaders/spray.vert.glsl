attribute vec3 seed;
uniform float time,aspect,fall,depth,rise,impact;
varying vec2 tex;
varying float alpha,bubble;
void main(){
 tex=uv-.5;
 float hit=(fall-impact)/(1.-impact);
 float t=max(0.,hit);
 float a=seed.x*6.283;
 vec2 c=vec2(seed.x,fract(seed.y+time*.008+fall*.7+depth*2.-rise));
 float size=.0006+seed.z*seed.z*.0026;
 vec2 quad=vec2(size);
 alpha=seed.z*.55;
 bubble=0.;
 if(seed.z<.36){
 c=vec2(.5,.205)+vec2(cos(a)*(.2+seed.y)*t/aspect,(1.2+seed.y*1.85)*t-3.8*t*t+sin(a)*.13*t);
 quad=vec2(.002+seed.z*.01,.006+seed.y*.007);
 alpha=step(0.,hit)*(1.-smoothstep(.38,.85,t));
 }else if(hit<0.){
 quad.y+=smoothstep(.04,.52,fall)*.046;
 alpha*=.45+.4*sin(time+seed.y*62.);
 }else{
 bubble=smoothstep(.05,.72,t);
 float b=fract(seed.y+time*.072+depth*3.);
 float x=.5+.21*smoothstep(0.,.12,depth)*smoothstep(.7,1.3,aspect);
 vec2 plume=vec2(x+(.1+b*.34)*sin(a+time*.5)/aspect,.56+b*.68-depth*.14);
 float burst=1.-smoothstep(.0,.085,depth);
 c=mix(c,mix(plume,vec2(.5,.2)+vec2(cos(a)*.36/aspect,seed.y)*t,burst),step(seed.z,.74)*(1.-smoothstep(.91,1.,depth)));
 if(seed.z>.963){quad*=4.;alpha*=.24;bubble*=.1;}
 quad*=1.+bubble*(1.+4.*pow(seed.x,9.));
 alpha*=.9;
 if(depth>.89 && seed.z>.81 && rise==0.){
 float k=smoothstep(.89,1.,depth);
 c=vec2(x,.39)+vec2(cos(a)*(.24+k*.55)/aspect,sin(a)*.41+k*.86)*seed.y;
 alpha=sin(k*3.14159);quad*=1.35;
 }
 }
 gl_Position=vec4((c+tex*quad*vec2(1./aspect,1.)-.5)*2.,0.,1.);
}


