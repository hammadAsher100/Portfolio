uniform float age;
uniform sampler2D sky;
varying vec3 world;
varying vec3 detail;
varying float sheet;
float random(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+31.32);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(random(i),random(i+vec2(1,0)),f.x),mix(random(i+vec2(0,1)),random(i+1.),f.x),f.y);
}
void main(){
 float h=detail.z;
 vec2 field=detail.xy*39.+h*vec2(3.,8.)-age*19.;
 float folds=noise(field)*.56+noise(field*3.26)*.26+noise(field*7.)*.18;
 float holes=noise(detail.xy*13.+vec2(h*4.,age*6.));
 float lace=smoothstep(.17,.43,folds-.21*h-.43*smoothstep(.19,.403,age)+.16*(holes-.5));
 float lip=smoothstep(.92,1.,h);
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 v=normalize(cameraPosition-world);
 n=faceforward(n,-v,n);
 n=normalize(n+.13*vec3(folds-.5,holes-.5,.17));
 float fresnel=.02+.98*pow(1.-abs(dot(v,n)),4.);
 vec3 reflected=reflect(-v,n);
 vec3 through=refract(-v,n,.751);
 vec3 environment=texture2D(sky,vec2(.61,.44)+reflected.xy*vec2(.31,.37),.8).rgb;
 vec3 deep=texture2D(sky,vec2(.65,.14)+through.xy*vec2(.28,.13)).rgb;
 float glint=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.45,.49,-.75)))),6.);
 float foam=clamp(1.6*abs(folds-.43)+lip*.26+.48*(1.-smoothstep(0.,.28,h)),0.,1.);
 vec3 liquid=mix(deep*.73+vec3(.007,.062,.094),environment*1.35+vec3(.12,.31,.39),fresnel);
 vec3 colour=mix(liquid,vec3(.8,.96,1.),foam)+glint*1.26;
 float alpha=(.37+foam*.49+.16*fresnel)*max(lace,.052*lip)*sheet;
 alpha*=.78+.22*abs(detail.x);
 gl_FragColor=vec4(colour,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}

