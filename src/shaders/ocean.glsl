uniform sampler2D sky;
uniform float time,aspect,fall,depth,rise,impact;
varying vec2 vUv;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float ring(float d,float radius,float w){return 1.-smoothstep(0.,w,abs(d-radius));}
vec3 surface(vec2 p,float hit){
 float portrait=1.-smoothstep(.72,1.25,aspect);
 float scale=mix(1.,.61,portrait);
 vec2 uv=(p-vec2(.5,1.-portrait*.045))/scale+vec2(.5,1.);
 float anchor=mix(.5,.72,portrait);
 uv.x=(uv.x-anchor)*min(aspect*.5,1.)+anchor;
 uv.y=(uv.y-.5)*min(2./aspect,1.)+.5;
 float drop=smoothstep(.02,.8,fall);
 uv=mix(uv,vec2(.64,.22)+(p-vec2(.5,.22))*vec2(aspect,2.)*min(.38,.71/aspect),drop);
 float sea=1.-smoothstep(.2,.25,uv.y);
  // Translucent foreground vapor splits independently of the distant moon.
 vec2 cloud=vec2(p.x*aspect,p.y*3.);
 cloud.x-=tanh((p.x-.5)*16.)*drop*.46;
 float mist=noise(cloud*4.+time*.05)*.65+noise(cloud*11.)*.35;
 mist=smoothstep(.32,.87,mist)*ring(p.y,.46,.19)*sin(drop*3.14159);
 uv.y+=sea*.002*sin(uv.x*91.+time+sin(uv.y*311.+time));
 vec3 col=texture2D(sky,clamp(uv,.001,.999)).rgb;
 col+=vec3(.08,.19,.29)*mist;
 col*=smoothstep(.0,.09,uv.y)*(1.-smoothstep(.98,1.065,uv.y));
 vec2 diff=(p-vec2(.5,.205))*vec2(aspect,3.5);
 float d=length(diff);
 float t=max(0.,hit);
 float foam=noise(diff*110.+t*2.);
 float ripples=ring(d,t*.62,.013)+.45*ring(d,t*.48,.009)+.25*ring(d,t*.31,.006);
 col+=vec3(.5,.85,1.)*(foam*ripples+smoothstep(.41,.9,foam)*ring(d,t*.4,.13))*step(0.,hit)*(1.-smoothstep(.3,1.,t));
 return col;
}
vec3 abyss(vec2 p){
 float glow=.96-.86*depth+.62*rise;
 float beam=(p.x-.72-.19*sin(rise*11.))*aspect/(1.46-p.y);
 float rays=noise(vec2(beam*13.,time*.09))*.75+noise(vec2(beam*67.,time*.11))*.25;
 float light=pow(max(0.,p.y),2.)/(1.+beam*beam*6.);
 vec2 c=vec2(p.x*aspect,p.y+depth*.5-rise)*13.;
 float caustic=pow(1.-abs(sin(c.x+sin(c.y+time*.42))+sin(c.y+cos(c.x-time*.35)))*.49,12.);
 float ceiling=smoothstep(.72,1.,rise)*pow(max(0.,p.y),8.)*(.09+.44*caustic);
 return vec3(.0008,.003,.008)+ceiling*vec3(.1,.54,.76)+vec3(.035,.36,.57)*glow*light*(rays*rays+.06+caustic*.2)+vec3(.001,.019,.038)*glow;
}
void main(){
 vec2 p=vUv;
 float hit=(fall-impact)/(1.-impact);
 float splash=smoothstep(.07,.28,hit)*(1.-smoothstep(.7,1.,hit));
 p+=splash*.009*vec2(sin(hit*90.),cos(hit*68.));
 float lens=0.;
 if(hit>0. && depth<.2){
 vec2 cell=p*vec2(aspect,1.)*9.;
 float seed=hash(vec2(floor(cell.x),0.));
 cell.y+=(hit+depth*18.)*seed;
 vec2 droplet=(fract(cell)-.5)*vec2(1.,.7);
 float radius=length(droplet);
 lens=ring(radius,.085,.018)*seed*smoothstep(.42,.8,hash(floor(cell)))*(1.-smoothstep(.01,.16,depth));
 p+=droplet*lens*.2;
 }
 float wet=smoothstep(.1,.46,hit-.5*p.y+noise(p*16.)*.12);
 vec3 color=vec3(0.);
 if(wet<1.)color=surface(p,hit);
 if(wet>0.)color=mix(color,abyss(p),wet);
 color+=.14*lens+.62*ring(hit,.12,.12);
 color*=1.-.78*dot(p-.5,p-.5);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(hash(gl_FragCoord.xy+floor(time*12.))-.5)*.009;
}



