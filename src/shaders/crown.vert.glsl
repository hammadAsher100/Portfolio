uniform float age;
varying vec3 world;
varying vec3 detail;
varying float sheet;
void main(){
 float a=uv.x*6.2831853;
 float h=uv.y;
 vec2 radial=vec2(cos(a),sin(a));
 float ridge=sin(9.*a+.8*sin(5.*a)+1.2*age)*.43+sin(17.*a+1.)*.25+sin(37.*a+5.*age)*.19+sin(68.*a)*.13;
 float launch=clamp(age/.425,0.,1.);
 float flight=4.*launch*(1.-launch);
 float finger=pow(.5+.5*ridge,3.);
 float flutter=sin(92.*a+5.*h+sin(23.*a)*3.)*.026+sin(29.*a+11.*h)*.039;
 float y=h*flight*(.48+.24*ridge+.72*finger)+.026*ridge;
 float r=.20+age*2.93+h*h*(.21+.18*ridge+age*.8)+flutter*(h+.3);
 r+=.06*sin(h*5.+age*16.+ridge);
 vec3 pos=vec3((r*1.11+.62)*radial.x,y*(1.12+.19*sin(a*3.)),r*radial.y);
 world=(modelMatrix*vec4(pos,1.)).xyz;
 detail=vec3(radial*(1.+h*.07),h);
 sheet=smoothstep(0.,.045,age)*(1.-smoothstep(.24,.412,age));
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}

