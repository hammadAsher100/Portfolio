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
 // Break the rim into uneven fingers. Lift the far side and leave a window
 // through the near wall so the descending silhouette remains legible.
 float back=.5-.5*radial.y;
 float flutes=sin(7.*a+.7)+.56*sin(13.*a-1.1)+.27*sin(23.*a);
 float impulse=smoothstep(0.,.065,age)*(1.-smoothstep(.15,.31,age));
 float lip=h*h*impulse;
 transformed.xz+=radial*(flutter*h+(.07+.038*flutes)*lip);
 transformed.x+=.088*lip;
 transformed.y*=.69+.78*back+.18*radial.x;
 transformed.y+=flutter*.74*h+(.095*flutes+.105)*lip*(.35+.65*back);
 world=(modelMatrix*vec4(transformed,1.)).xyz;
 detail=vec3(radial*(1.+h*.07),h);
 sheet=smoothstep(0.,.028,age)*(1.-smoothstep(.18,.32,age))*smoothstep(-.04,.016,transformed.y);
 sheet*=.24+.76*smoothstep(.08,.64,back+.45*abs(radial.x));
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
