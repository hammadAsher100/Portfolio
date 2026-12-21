uniform float age;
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
 float lace=smoothstep(.24,.49,folds-.24*h-.27*smoothstep(.23,.4,age));
 float lip=smoothstep(.92,1.,h);
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 v=normalize(cameraPosition-world);
 float fresnel=pow(1.-abs(dot(v,n)),2.);
 float glint=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.45,.49,-.75)))),6.);
 float foam=clamp(2.*abs(folds-.43)+lip*.52+.36*(1.-smoothstep(0.,.25,h)),0.,1.);
 vec3 liquid=mix(vec3(.009,.052,.12),vec3(.37,.77,1.),fresnel);
 vec3 colour=mix(liquid,vec3(.8,.96,1.),foam)+glint*.96;
 float alpha=(.27+foam*.53+.18*fresnel)*max(lace,.16*lip)*sheet;
 if(detail.y<0.)alpha*=.55;
 gl_FragColor=vec4(colour,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}

