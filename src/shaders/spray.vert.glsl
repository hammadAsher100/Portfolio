attribute vec3 seed;
uniform float portal,route,surfaceY;
uniform vec2 cursor,vanish;
uniform float time,aspect,fall,depth,rise,impact;
varying vec2 tex;
varying float alpha,bubble;
varying float air;
void main(){
 tex=uv-.5;
 float hit=(fall-impact)/(1.-impact);
 float t=max(0.,hit);
 float a=seed.x*6.2831853;
 float r=fract(seed.y*148.371);
 float f=fract(seed.z*564.15);
 float z=fract(seed.x*271.87);
 alpha=0.;
 bubble=0.;
 air=0.;
 if(seed.z<.67 && hit>=0. && t<.62){
  float along=(seed.z-.38)*2.65;
  float s=t-.036*along*along-.064*pow(z,3.);
  float speed=2.5+seed.y*5.6+1.23*sin(a*9.)+sin(a*17.)+1.9*exp(-15.*(along+.46)*(along+.46));
  float radius=.12+s*(1.2+3.83*r);
  float y=s*(speed-18.4*s);
  // Low spray carries the backwash while larger droplets maintain their ballistic arcs.
  bool mist=seed.z<.08;
  if(mist){
    radius*=1.4;
    y*=.38;
  }
  vec3 point=vec3(.58*(along+cos(a)*radius),surfaceY+.72*y,.58*sin(a)*radius);
  vec4 eye=viewMatrix*vec4(point,1.);
  vec2 v=normalize(vec2(cos(a)*(1.2+3.83*r),speed-36.8*s));
  float size=.005+.017*pow(f,6.)+.006*z;
  if(mist)size*=5.8;
  vec2 plane=vec2(v.y,-v.x)*tex.x+v*tex.y*(1.+abs(speed-36.8*s)*.145);
  eye.xy+=plane*size;
  alpha=step(0.,s)*smoothstep(-.018,.026,y)*(1.-smoothstep(.22,.34,t))*(.32+.56*r);
  if(mist)alpha*=.067;
  air=1.;
  gl_Position=projectionMatrix*eye;
  return;
 }
 vec2 c=vec2(seed.x,fract(seed.y+time*.009+fall*.65+depth*2.-rise));
 float size=.0009+r*r*.0026;
 vec2 quad=vec2(size);
 if(hit<0.){
   float wind=smoothstep(.07,.48,fall);
   quad.y+=wind*.024*r;
   alpha=step(.75,seed.z)*(.26+.18*sin(time+seed.y*62.))*(1.-smoothstep(impact-.11,impact,fall));
 }else{
   bubble=smoothstep(.25,.45,t);
   float b=fract(seed.y+time*.086+depth*3.);
   float x=.5+.237*smoothstep(.65,1.05,t+depth)*smoothstep(.62,1.32,aspect);
   vec2 plume=vec2(x+(.019+b*.08)*(1.-depth*.4)*sin(a+time*.52)/aspect,.55+b*.66-depth*.19);
   float burst=1.-smoothstep(.0,.075,depth);
   vec2 wake=vec2(.5+cos(a)*(.048+r*.13)*(t+.32)/aspect,.09+seed.y*.89+(t-.53)*.96);
   c=mix(c,mix(plume,wake,burst),step(seed.z,.83)*(1.-smoothstep(.91,1.,depth)));
   quad*=1.+bubble*(.55+2.75*pow(f,7.));
   alpha=(.12+.39*r)*bubble*max(burst*.52,step(.68,seed.z));
   if(seed.z>.966){quad*=4.;alpha*=.27;bubble*=.1;}
   if(depth>vanish.x && depth<1. && seed.z>.68){
    float k=smoothstep(vanish.x,1.,depth);
    float glow=sin(k*3.14159);
    float gather=smoothstep(.0,.21,k)*(1.-smoothstep(.78,1.,k));
    vec2 cloud=vec2(x,.39)+vec2(cos(a)*(.24+k*.55)/aspect,sin(a)*.41+k*.86)*seed.y;
    c=mix(c,cloud,gather);
    alpha=mix(alpha,.94,glow)*(1.-smoothstep(vanish.y,1.,depth)*gather);
    quad*=1.+glow*1.18;
    bubble=1.-glow*.84;
   }
 }
 if(portal>0.){
   float focus=fract(seed.z+route*.34);
   vec2 dust=fract(vec2(seed.x+cursor.x*focus*.082+.08*sin(route+seed.x*8.),seed.y+time*.013+route*.13+cursor.y*focus*.06));
   vec2 away=dust-.5-cursor;
   dust+=away*.53*exp(-dot(away,away)*55.);
   c=mix(c,dust,portal);
   bubble*=1.-portal;
   quad=vec2(size*(1.+9.*pow(focus,18.)));
   alpha=mix(alpha,(.06+.64*f)*sin(focus*3.14159),portal);
 }
 gl_Position=vec4((c+tex*quad*vec2(1./aspect,1.)-.5)*2.,0.,1.);
}

