#include <morphtarget_pars_vertex>
uniform float age;
varying vec3 world;
varying vec3 detail;
varying float sheet;
void main(){
 #include <begin_vertex>
 #include <morphtarget_vertex>
 float a=uv.x*6.2831853;
 float h=uv.y;
 vec2 radial=vec2(cos(a),sin(a));
 float flutter=sin(82.*a+8.*h+age*16.)*.018+sin(59.*a+4.*h-age*11.)*.014;
 transformed.xz+=radial*flutter*h;
 transformed.y+=flutter*.74*h;
 world=(modelMatrix*vec4(transformed,1.)).xyz;
 detail=vec3(radial*(1.+h*.07),h);
 sheet=smoothstep(0.,.028,age)*(1.-smoothstep(.225,.445,age))*smoothstep(-.04,.016,transformed.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
