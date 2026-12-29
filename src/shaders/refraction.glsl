varying vec2 vUv;
uniform sampler2D photo;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 p=vUv-pointer;
 vec2 borders=min(vUv,1.-vUv);
 float bevel=1.-smoothstep(0.,.048,min(borders.x,borders.y));
 float d=length(p);
 float lens=1.-smoothstep(.0,.45,d);
 float wave=sin(d*32.-time*3.)*(1.-smoothstep(0.,.58,d));
 vec2 slopes=wave*p*.47+bevel*(vUv-.5)*.96;
 vec3 n=normalize(vec3(slopes,1.));
 vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.31);
 vec2 uv=vUv+ray.xy*.22-p*lens*.15;
 vec2 fringe=ray.xy*.018;
 vec3 through=vec3(texture2D(photo,uv+fringe).r,texture2D(photo,uv).g,texture2D(photo,uv-fringe).b);
 float spec=pow(max(dot(n,normalize(vec3(-.11,.18,1.))),0.),64.);
 gl_FragColor=vec4(through+vec3(.51,.91,1.)*(.067*spec+.29*bevel*spec+.044*bevel),1.);
 #include <colorspace_fragment>
}
