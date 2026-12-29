attribute vec3 seed;
uniform vec4 sparks[10];
uniform float wakeTime;
varying float glowPoint;
uniform float portal,route,surfaceY;
uniform vec2 cursor,vanish,actor;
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
 glowPoint=0.;
 // Repurpose spent droplets. Ten dedicated instances can draw tap rings.
 if(t>.46 && (seed.z<.18 || gl_InstanceID<10) && rise<.9){
   vec4 mark=sparks[gl_InstanceID%10];
   float age=wakeTime-mark.z;
   if(age<0. || age>=1.12){
     // A few slow, intermittent clusters mark the current when the pointer rests.
     float group=float(gl_InstanceID%3);
     float phase=time*.47+group*2.094+depth*2.;
     float bloom=smoothstep(.64,1.,sin(phase));
     if(bloom<=0. || seed.z>.09){gl_Position=vec4(2.,2.,2.,1.);return;}
     vec2 centre=vec2(.5+.32*cos(group*2.35+time*.06),.46+.26*sin(time*.16+group*3.));
     vec2 drift=vec2((r-.5)*.21,.025*sin(r*7.+phase*2.)+.065*(f-.5));
     vec2 spot=centre+(drift+tex*(.008+.021*z))/vec2(aspect,1.);
     alpha=.42*bloom*smoothstep(.54,.85,t)*(1.-smoothstep(.56,.9,rise));
     glowPoint=1.;
     gl_Position=vec4(spot*2.-1.,0.,1.);
     return;
   }
   float pulse=smoothstep(0.,.045,age)*(1.-smoothstep(.06,1.12,age));
   float strength=abs(mark.w)*pulse*smoothstep(.46,.62,t)*(1.-smoothstep(.79,.9,rise));
   float reach=(.008+.051*r+age*(.024+.093*abs(mark.w)))*(.35+.65*f);
   vec2 offset=vec2(cos(a),sin(a))*reach+vec2(.019*sin(age*3.+a),age*.061);
   float size=(.008+.029*f*f)*(.8+.2*sin(6.*age+a));
   glowPoint=1.;
   alpha=strength*(.5+.5*r);
   if(mark.w<0. && gl_InstanceID<10){
     size=.044+.42*age;
     offset=vec2(0.);
     glowPoint=2.;
     alpha*=.52;
   }
   vec2 p=mark.xy+(offset+tex*size)/vec2(aspect,1.);
   gl_Position=vec4(2.*p-1.,0.,1.);
   return;
 }
 if(seed.z<.67 && hit>=0. && t<.32){
  float along=(seed.z-.38)*2.65;
  float s=t-.036*along*along-.064*pow(z,3.);
  float speed=2.5+seed.y*5.6+1.23*sin(a*9.)+sin(a*17.)+1.9*exp(-15.*(along+.46)*(along+.46));
  speed*=.94-.18*sin(a)+.11*cos(a);
  float radialSpeed=1.2+3.83*r;
  float radius=.12+s*radialSpeed;
  float y=s*(speed-18.4*s);
  // Low spray carries the backwash while larger droplets maintain their ballistic arcs.
  bool mist=seed.z<.08;
  if(mist){
    radius*=1.4;
    y*=.38;
  }
  // At the second root of the ballistic arc, reuse a subset of quads as
  // expanding rings on the water plane, anchored at the actual landing point.
  float landing=speed/18.4;
  float elapsed=s-landing;
  if(elapsed>=0.){
    if(!mist && f>.85 && elapsed<.105 && t<.31){
      float reach=.12+landing*radialSpeed;
      vec2 centre=vec2(along,0.)+vec2(cos(a),sin(a))*reach;
      vec2 plane=.58*centre+tex*(.028+elapsed*2.3);
      gl_Position=projectionMatrix*viewMatrix*vec4(plane.x,surfaceY,plane.y,1.);
      bubble=1.;
      alpha=.43*(1.-smoothstep(.0,.105,elapsed))*(1.-smoothstep(.22,.31,t));
    }else gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  vec3 point=vec3(.58*(along+cos(a)*radius),surfaceY+.72*y,.58*sin(a)*radius);
  vec4 eye=viewMatrix*vec4(point,1.);
  vec2 v=normalize(vec2(cos(a)*(1.2+3.83*r),speed-36.8*s));
  float size=.005+.017*pow(f,6.)+.006*z;
  if(mist)size*=5.8;
  vec2 plane=vec2(v.y,-v.x)*tex.x+v*tex.y*(1.+abs(speed-36.8*s)*.145);
  eye.xy+=plane*size;
  alpha=step(0.,s)*smoothstep(-.018,.026,y)*(1.-smoothstep(.19,.31,t))*(.26+.51*r);
  alpha*=.35+.65*smoothstep(.03,.72,abs(point.x));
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
   bubble=smoothstep(.22,.4,t);
   float b=fract(seed.y+time*.086+depth*3.);
   float x=actor.x;
   vec2 plume=vec2(x+(.019+b*.08)*(1.-depth*.4)*sin(a+time*.52)/aspect,actor.y+.045+b*.69);
   float burst=1.-smoothstep(.0,.075,depth);
   // Air clings to the cavity wall before the column pinches shut.
   float height=seed.y*.91;
   float pinch=smoothstep(.26,.8,t)*sin(height*3.14159);
   float width=(.12+height*.16)*(1.-.79*pinch)*(.84+.32*r);
   vec2 wake=vec2(actor.x+(cos(a)*width+.026*height*sin(9.*height+t*6.))/aspect,
                  actor.y+.024+height+.14*smoothstep(.45,1.,t));
   c=mix(c,mix(plume,wake,burst),step(seed.z,.83)*(1.-smoothstep(.91,1.,depth)));
   quad*=1.+bubble*(.55+2.75*pow(f,7.));
   alpha=(.12+.39*r)*bubble*max(burst*.42,step(.68,seed.z));
   if(seed.z<.67)alpha*=smoothstep(.32,.48,t);
   if(t<.51)alpha*=smoothstep(.015,.08,waterlineAt((c.x-.5)*aspect,t)-c.y);
   if(depth<1. && alpha>0.){
    float beam=shaftLight(shaftCoord(c,aspect,time,depth),time);
    alpha*=.68+1.55*beam;
   }
   if(seed.z>.966){quad*=4.;alpha*=.27;bubble*=.1;}
   if(depth>vanish.x && depth<1. && seed.z>.68){
    float k=smoothstep(vanish.x,1.,depth);
    float glow=sin(k*3.14159);
    float gather=smoothstep(.0,.21,k)*(1.-smoothstep(.78,1.,k));
    vec2 cloud=vec2(x,.27)+vec2(cos(a)*(.24+k*.55)/aspect,sin(a)*.41+k*.86)*seed.y;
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

