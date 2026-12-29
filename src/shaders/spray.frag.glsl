varying vec2 tex;
varying float alpha,bubble,air;
varying float glowPoint;
void main(){
 float d=length(tex);
 if(d>.5||alpha<.01)discard;
 if(glowPoint>0.){
   float core=1.-smoothstep(.018,.104,d);
   float haze=1.-smoothstep(.0,.49,d);
   float shape=glowPoint>1.5 ? 1.-smoothstep(.0,.018,abs(d-.45)) : core+.32*haze*haze;
   gl_FragColor=vec4(mix(vec3(.05,.92,1.),vec3(.84,1.,1.),core),alpha*shape);
   return;
 }
 float rim=smoothstep(.25,.41,d)*(1.-smoothstep(.41,.5,d));
 float drop=1.-smoothstep(.09,.5,d);
 float glint=1.-smoothstep(.01,.15,length(tex-vec2(.13,.24)));
 float a=mix(drop,rim*.85+glint+.074*drop,bubble);
 gl_FragColor=vec4(mix(vec3(.38,.87,1.),vec3(.93,1.,1.),air+glint),alpha*mix(a,drop+.24*rim,air));
}
