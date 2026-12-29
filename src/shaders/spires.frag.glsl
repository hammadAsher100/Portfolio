uniform float time,visibility;
uniform bool engineering;
varying float beacon;
varying vec3 local,eye;
varying float light;
void main(){
 float fog=1.-exp(-.058*eye.z);
 float height=local.y;
 float facet=abs(fract(local.x*6.)-.5);
 float edge=smoothstep(.44,.5,facet);
 float seam=1.-smoothstep(.0,.006,abs(height-.925));
 float cap=smoothstep(.99,1.,height);
 float shimmer=.5+.5*sin(local.z+height*5.+time*.43);
 float vein=pow(.5+.5*sin(local.x*472.+local.z),12.);
 vec3 ice=mix(vec3(.0006,.003,.013),vec3(.002,.081,.115),smoothstep(-.4,.85,light)*height);
 float windows=step(.79,fract(local.x*32.))*step(.83,fract(height*47.))*step(.64,fract(sin(floor(height*47.)*local.z)*875.23));
 ice+=vec3(.075,.56,.72)*(edge*.42+vein*.18+seam*.65+cap*.63+windows*.65)*(.23+shimmer);
 ice+=beacon*vec3(.035,.68,.56)*(windows+cap+.5*seam+.05*height);
 if(engineering){
   float floors=1.-smoothstep(.0,.045,abs(fract(height*14.)-.5));
   ice=ice*.18+vec3(.055,.65,.87)*(edge+floors*.44+seam+cap)+beacon*vec3(.1,.85,.62)*windows;
 }
 float fade=smoothstep(1.,4.,eye.z)*(1.-smoothstep(13.,29.,eye.z));
 gl_FragColor=vec4(mix(ice,vec3(.002,.04,.066),fog*.6),visibility*fade*.67);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
