uniform sampler2D diver,canyon,cavern;uniform float track,surfaceY,viewHeight;
uniform sampler2D sky;
uniform bool stacked;
uniform float portal,route,velocity;
uniform vec2 cursor,actor;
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
 float portrait=stacked?1.:0.;
 float scale=mix(1.,mix(.61,1.,smoothstep(0.,.09,fall)),portrait);
 vec2 uv=(p-vec2(.5,1.-portrait*.045))/scale+vec2(.5,1.);
 float anchor=mix(.5,.72,1.-smoothstep(.75,1.35,aspect));
 uv.x=(uv.x-anchor)*min(aspect*.5,1.)+anchor;
 uv.y=(uv.y-.5)*min(2./aspect,1.)+.5;
 float drop=smoothstep(.02,impact,fall);
 uv=mix(uv,vec2(.64,.24)+(p-vec2(.5,.416))*vec2(aspect,2.)*min(.35,.70/aspect),drop);
 uv+=cursor*vec2(.013,.009)*(1.-drop);
 float darken=smoothstep(-.075,.07,uv.y);
 float sea=1.-smoothstep(.2,.25,uv.y);
  // Translucent foreground vapor splits independently of the distant moon.
 vec2 cloud=vec2(p.x*aspect,p.y*3.);
 cloud.x-=tanh((p.x-.5)*16.)*drop*.46;
 float mist=noise(cloud*4.+time*.05)*.47+noise(cloud*11.)*.3+noise(cloud*26.+time*.1)*.23;
 mist=smoothstep(.32,.87,mist)*ring(p.y,.46,.19)*sin(drop*3.14159);
 uv.y+=sea*.002*sin(uv.x*91.+time+sin(uv.y*311.+time));
 uv.y=abs(uv.y);
 vec3 col=texture2D(sky,clamp(uv,.001,.999)).rgb;
 col+=vec3(.015,.04,.073)*mist;
 // Fine windblown ice in the moonlight.
 vec2 air=vec2(p.x*aspect,p.y);
 air.x+=.32*air.y;
 vec2 dust=air*vec2(38.,16.)-vec2(0.,time*.32+fall*18.);
 vec2 cell=floor(dust);
 float seed=hash(cell);
 vec2 local=fract(dust)-.5+.62*(vec2(hash(cell+8.),hash(cell+51.))-.5);
 float sparks=exp(-dot(local*vec2(23.,20.),local*vec2(23.,20.)));
 col+=vec3(.075,.18,.25)*sparks*smoothstep(.91,1.,seed)*smoothstep(.28,.65,p.y)*(1.-drop);
 col*=darken*(1.-smoothstep(.98,1.065,uv.y));
return col;
}
vec2 frameUV(vec2 p,float offset){
 return (p-vec2(offset,.5))*min(vec2(aspect*.5,2./aspect),vec2(1.))+vec2(offset,.5);
}
vec3 abyss(vec2 p){
 float glow=.96-.86*depth+.62*rise;
 float beam=(p.x-.72-.19*sin(rise*11.))*aspect/(1.46-p.y);
 float rays=noise(vec2(beam*13.,time*.09))*.75+noise(vec2(beam*67.,time*.11))*.25;
 float light=p.y*p.y/(1.+beam*beam*6.);
 vec2 c=vec2(p.x*aspect,p.y+depth*.5-rise)*13.;
 float caustic=pow(1.-abs(sin(c.x+sin(c.y+time*.42))+sin(c.y+cos(c.x-time*.35)))*.49,12.);
 float gate=smoothstep(.08,.94,portal);
 vec2 view=frameUV(p,.76);
 vec2 deepUV=view*vec2(.95,.82)+vec2(.026,.18*(1.-depth+rise));
 vec3 rock=texture2D(canyon,deepUV).rgb;
 vec3 water=rock*(.33+glow*.48);
 if(portal>0.){
   vec2 q=(p-.5)*vec2(aspect,1.);
   float r=length(q);
   float rim=r-mix(-.1,length(vec2(aspect,1.))*.58,gate);
   float wave=ring(rim,0.,.115);
   float streaks=noise(q*64.+time*.24);
   float fracture=(noise(q*12.+time*.12)-.5)*.04+(streaks-.5)*.013;
   rim+=fracture;
   float edge=ring(rim,0.,.006)+.44*ring(rim,fracture+.018,.003)+.17*ring(rim,-.035,.004);
   vec2 bend=q/max(r,.001)*wave*(.065+.032*sin(80.*rim));
   float pan=.60+.17*cos(route*1.5);
   vec2 sceneUV=frameUV(p+bend,pan);
   sceneUV=(sceneUV-.5)*(.90-.12*rise)+.5+vec2(.042*sin(route*1.6),.04*cos(route*1.35))+cursor*.034;
   vec3 city=texture2D(cavern,sceneUV,1.6*wave).rgb;
   float fog=noise(sceneUV*5.+time*.022)*.6+noise(sceneUV*14.-time*.04)*.4;
   city=city*(.95-.24*fog)+vec3(.0004,.012,.022)*fog;
   city*=1.-.73*smoothstep(.72,1.,portal);
   water=mix(water,city,1.-smoothstep(-.058,.058,rim));
   water+=vec3(.2,.89,1.)*(wave*(.015+streaks*.095)+edge*(.48+1.05*streaks))*sin(portal*3.14159);
 }
 float ceiling=smoothstep(.72,1.,rise)*pow(max(0.,p.y),8.)*(.09+.44*caustic);
 return water+vec3(.0008,.003,.008)+ceiling*vec3(.1,.54,.76)+vec3(.018,.25,.34)*glow*light*(rays*rays+.06+caustic*.18);
}
void main(){
 vec2 p=vUv;
 p+=(p-.5)*dot(p-.5,p-.5)*velocity*.065;
 float hit=(fall-impact)/(1.-impact);
 float t=max(0.,hit);
 float level=.5+(surfaceY+3.+track)/viewHeight;
 float wet=0.;
 float spray=0.;
 float lens=0.;
 float foam=0.;
 vec2 offset=vec2(0.);
 float crossing=smoothstep(.16,.52,t);
 if(t>0.&&depth<.19){
  float seed=hash(vec2(floor(p.x*aspect*7.),0.));
  vec2 lensUv=p*vec2(aspect,1.)*7.;
  lensUv.y+=seed*(.9*t+depth*17.);
  vec2 drift=vec2(hash(floor(lensUv)+5.),hash(floor(lensUv)+19.))-.5;
  vec2 drop=(fract(lensUv)-.5-drift*.62)*vec2(1.,.77);
  float radius=length(drop),r=.012+.042*hash(floor(lensUv)+3.);
  float blur=smoothstep(.79,.995,hash(floor(lensUv)))*(1.-smoothstep(.015,.15,depth))*smoothstep(.07,.32,t);
  lens=(.15*ring(radius,r,.014)+.58*ring(length(drop-vec2(.35,.55)*r),0.,.014))*blur*(1.-crossing);
  offset=drop*(1.-smoothstep(.6*r,r,radius))*blur*.32;
  p+=offset;
 }
 float dx=(p.x-.5)*aspect;
 if(t<.62){
  float rush=smoothstep(.08,.43,t);
  vec2 ripple=vec2(dx*1.34,(p.y-level)*mix(6.8,3.4,rush));
  float d=length(ripple);
  float turbul=.65*noise(ripple*96.+t*6.)+.35*hash(floor(ripple*480.));
  float crest=noise(ripple*23.-t*3.)*.7+.3*turbul;
  float front=d-.13-.77*t+.027*(crest-.5);
  float signal=smoothstep(.0,.024,t)*(1.-smoothstep(.24,.43,t));
  float rings=sin(front*137.+crest*3.)*exp(-abs(front)*11.);
  foam=(1.-smoothstep(.20,.33,t))*signal*(smoothstep(.42,.76,crest)*turbul*ring(d,.06+t*.6,.07+t*.32)+.17*ring(front,.0,.017)*turbul);
  p.y+=rings*.006*signal;
  level+=mix(.003,.032,rush)*(noise(vec2(dx*11.,time*.55))-.5);
  float waterline=mix(-.02,1.08,crossing)+.048*sin(9.*dx+t*18.)+.037*(crest-.5)+.014*sin(24.*dx-t*28.);
  wet=smoothstep(-.01,.01,waterline-p.y)*smoothstep(.15,.20,t);
  spray=(ring(p.y,waterline,.008)+.36*ring(p.y,waterline,.033)*turbul)*(.35+crest)*smoothstep(.16,.26,t)*(1.-smoothstep(.44,.52,t));
  p.y+=.034*spray*sin(6.*dx+11.*t);
 }else wet=1.;
 vec3 col=vec3(0.);
 if(wet<1.)col=surface(p-vec2(0.,track*.12),hit);
 if(wet>0.)col=mix(col,abyss(p),wet);
 if(rise>.9){
   vec2 horizon=frameUV(p,.72);
   horizon.y+=.07*(1.-smoothstep(.90,1.,rise));
   vec3 moon=texture2D(sky,clamp(horizon,.001,.999)).rgb;
   col=mix(col,moon*.53,smoothstep(.90,1.,rise));
 }
 if(depth<1.){
  vec2 halo=(p-actor)*vec2(aspect,1.);
  col+=vec3(.013,.048,.098)*exp(-dot(halo,halo)*29.)*(1.-smoothstep(0.,impact,fall));
  float submerged=1.-smoothstep(-.004,.004,p.y-level);
  float caustic=noise(vec2(p.y*94.+time*1.8,dx*11.));
  vec2 bend=vec2(sin(32.*p.y+time),caustic-.5)*mix(.002,.006,ring(t,.39,.18));
  vec4 body=texture2D(diver,p+bend*submerged);
  float transmission=.57*exp(-5.*max(level-p.y,0.));
  float reveal=mix(1.,mix(transmission,1.,wet),submerged)*(1.-.35*depth);
  vec3 tint=mix(vec3(1.),vec3(.22,.64,.82)*(1.-depth*.35),max(wet,submerged));
  float ray=pow(max(0.,sin(17.*p.x+4.*p.y+.45*time)),4.);
  tint+=wet*vec3(.11,.28,.34)*ray;
  col=col*(1.-body.a*reveal)+body.rgb*tint*reveal;
  if(submerged>0.&&wet<1.){
    vec2 mirror=vec2(p.x+(caustic-.5)*.048,level*2.-p.y+.023*sin(162.*p.y+time));
    vec4 echo=texture2D(diver,mirror);
    col+=echo.rgb*submerged*.31*caustic*(1.-wet)*(1.-smoothstep(.03,.18,t))*exp(-abs(level-p.y)*6.);
  }
  if(t>.13&&depth<.135){
   vec2 wake=vec2(dx,p.y-.24-.22*smoothstep(.3,1.,t));
   float f=noise(wake*96.-t*6.)*.37+noise(wake*176.+t)*.31+hash(floor(wake*480.))*.32;
   float trail=abs(dx)-(.026+.155*max(.0,wake.y));
   float jet=ring(trail,.0,.095)*smoothstep(.42,.86,f)*smoothstep(.24,.82,p.y);
   col+=vec3(.33,.69,.82)*jet*.18*wet*(1.-smoothstep(.0,.115,depth))*(1.-body.a);
  }
 }
 col+=vec3(.61,.88,1.)*(foam*.81+spray*.28+lens*.33);
 // Keep the displaced mist close to the water instead of lighting the entire lens.
 float veil=ring(p.y,level+.04,.136)*ring(dx,0.,.42);
 col+=vec3(.34,.59,.8)*ring(hit,.073,.073)*.086*veil;
 vec2 mouse=(vUv-.5-cursor)*vec2(aspect,1.);
 col+=vec3(.001,.062,.092)*exp(-10.*length(mouse))*wet;
 col*=1.-.68*dot(vUv-.5,vUv-.5);
 // Retain texture detail in the dark fabrics and moon under the ACES shoulder.
 col+=.074*sqrt(max(col,vec3(0.)))*(1.-smoothstep(.04,.32,col.g));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(hash(gl_FragCoord.xy+floor(time*12.))-.5)*.009;
}


