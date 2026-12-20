varying vec2 vUv;
uniform sampler2D photo;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 offset=vUv-pointer;
 float d=length(offset);
 float ripple=sin(d*31.-time*4.)*(1.-smoothstep(.05,.6,d))*.082;
 gl_FragColor=texture2D(photo,vUv+offset*ripple);
 #include <colorspace_fragment>
}
