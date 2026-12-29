uniform float time;
uniform int lights;
varying float beacon;
uniform vec2 cursor;
varying vec3 local;
varying vec3 eye;
varying float light;
void main(){
 // Each row repeats two towers for each project.
 beacon=float((lights >> (gl_InstanceID % 8)) & 1);
 vec4 world=instanceMatrix*vec4(position,1.);
 vec3 center=instanceMatrix[3].xyz;
 float seed=center.z*6.+center.x;
 float lift=.23*sin(seed+time*.35);
 world.y+=lift;
 world.x+=.075*cos(time*.24+seed)+cursor.x*.17;
 vec4 clip=projectionMatrix*viewMatrix*vec4(center,1.);
 vec2 away=clip.xy/max(clip.w,.1)-2.*cursor;
 world.xy+=.7*away*exp(-dot(away,away)*4.);
 vec4 pos=viewMatrix*world;
 eye=-pos.xyz;
 local=vec3(uv,seed);
 vec3 n=normalize(mat3(instanceMatrix)*normal);
 light=dot(n,normalize(vec3(.5,.65,-.3)));
 gl_Position=projectionMatrix*pos;
}
