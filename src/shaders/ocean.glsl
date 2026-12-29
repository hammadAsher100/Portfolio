uniform sampler2D diver,canyon,cavern;uniform float track,surfaceY,viewHeight;
uniform sampler2D sky;
uniform bool stacked;
uniform float portal,route,velocity,detail;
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
vec3 surface(vec2 p){
 float portrait=stacked?1.:0.;
 float scale=mix(1.,mix(.61,1.,smoothstep(0.,.09,fall)),portrait);
 vec2 uv=(p-vec2(.5,1.-portrait*.045))/scale+vec2(.5,1.);
 float anchor=mix(.5,.72,1.-smoothstep(.75,1.35,aspect));
 uv.x=(uv.x-anchor)*min(aspect*.5,1.)+anchor;
 uv.y=(uv.y-.5)*min(2./aspect,1.)+.5;
 float approach=clamp(fall/impact,0.,1.);
 float drop=smoothstep(.02,1.,approach*(.7+.3*approach));
 // Near mist moves faster than the moon. Ease the horizon down on approach.
 float glide=drop*(1.-drop)*4.;
 uv=mix(uv,vec2(.64,.24)+(p-vec2(.5,.416))*vec2(aspect,2.)*min(.35,.70/aspect),drop);
 uv+=cursor*vec2(.013,.009)*(1.-drop)+glide*vec2(.012,-.018);
 float darken=smoothstep(-.075,.07,uv.y);
 float sea=1.-smoothstep(.2,.25,uv.y);
  // Translucent foreground vapor splits independently of the distant moon.
 vec2 cloud=vec2(p.x*aspect,p.y*3.);
 cloud.x-=tanh((p.x-.5)*16.)*drop*.63;
 cloud.y-=.26*glide;
 float mist=noise(cloud*4.+time*.05)*.47+noise(cloud*11.)*.3+noise(cloud*26.+time*.1)*.23;
 mist=smoothstep(.32,.87,mist)*ring(p.y,.46,.19)*sin(drop*3.14159);
 uv.y+=sea*.002*sin(uv.x*91.+time+sin(uv.y*311.+time));
 uv.y=abs(uv.y);
 vec3 col=texture2D(sky,clamp(uv,.001,.999)).rgb;
 col+=vec3(.017,.046,.084)*mist;
 float path=ring(p.x,.80,.19)*sea*drop;
 col+=min(col,vec3(.35))*path*.54;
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
// Refracted light sticks to the projected canyon instead of sliding across the screen.
float caustics(vec2 uv){
 vec2 q=uv*vec2(26.,16.);
 q+=.78*sin(q.yx*1.48+vec2(time*.33,-time*.28));
 float web=abs(sin(q.x+time*.16)+sin(q.y-time*.22));
 return 1.-smoothstep(.018,.18,web);
}
vec3 abyss(vec2 p,out float shaft){
 float glow=.96-.86*depth+.62*rise;
 float beam=shaftCoord(p,aspect,time,depth);
 float light=p.y*p.y/(1.+beam*beam*6.);
 shaft=shaftLight(beam,time);
 float rays=shaft*(.28+.72*p.y*p.y);
 float gate=smoothstep(.08,.94,portal);
 vec2 view=frameUV(p,.76);
 vec2 deepUV=view*vec2(.95,.82)+vec2(.026,.18*(1.-depth+rise));
 vec3 rock=texture2D(canyon,deepUV).rgb;
 vec3 water=rock*(.33+glow*.48);
 if(depth<1.){
   float shallow=1.-smoothstep(.0,.96,depth);
   float pattern=caustics(deepUV);
   float glimmer=pattern*(.2+.8*shaft);
   if(detail>.5){
     glimmer+=.36*pattern*caustics(deepUV*1.41+vec2(.0,time*.009));
   }
   float relief=smoothstep(.025,.16,rock.g);
   water+=min(rock,vec3(.18))*vec3(.18,.89,1.17)*glimmer*shallow*relief;
   // More red light is lost as the camera descends.
   water*=mix(vec3(1.),vec3(.38,.73,.93),depth);
   if(p.y>.72){
     float slope=swell(beam,time);
     float ripple=sin((1.-p.y)*108.+slope*3.+time*.45);
     float underside=smoothstep(.72,.98,p.y)*shallow;
     water+=vec3(.025,.18,.23)*underside*light*(.38+.62*shaft)*
       smoothstep(.2,.98,ripple+.32*pattern);
   }
 }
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
 float ceiling=smoothstep(.72,1.,rise)*pow(max(0.,p.y),8.)*(.09+.44*shaft);
 return water+vec3(.0008,.003,.008)+ceiling*vec3(.1,.54,.76)+vec3(.018,.25,.34)*glow*(.09*light+rays*.53);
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
 float crossing=smoothstep(.13,.51,t);
 if(t>.07&&t<.51){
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
 if(hit>=0.&&t<.52){
  float rush=smoothstep(.08,.43,t);
  vec2 ripple=vec2(dx*1.34,(p.y-level)*mix(6.8,3.4,rush));
  float d=length(ripple);
  float turbul=.65*noise(ripple*96.+t*6.)+.35*hash(floor(ripple*480.));
  float crest=noise(ripple*23.-t*3.)*.7+.3*turbul;
  // The cavity depresses the surface until the outgoing wave train takes over.
  float signal=smoothstep(.0,.024,t)*(1.-smoothstep(.22,.42,t));
  float bowl=ring(d,.0,.185)*signal*(1.-smoothstep(.055,.2,t));
  float front=d-.105-1.16*t+.023*(crest-.5);
  float rings=sin(front*108.+crest*2.)*exp(-abs(front)*10.)*signal;
  float froth=smoothstep(.43,.76,crest)*turbul*ring(d,.085+t*.53,.067+t*.32);
  foam=(froth+.22*ring(front,.0,.019)*crest)*signal*(1.-smoothstep(.15,.32,t));
  p.y+=.017*bowl+.008*rings;
  level-=.023*bowl;
  level+=mix(.003,.032,rush)*(noise(vec2(dx*11.,time*.55))-.5);
  float waterline=waterlineAt(dx,t)+.037*(crest-.5);
  wet=smoothstep(-.01,.01,waterline-p.y)*smoothstep(.13,.19,t);
  spray=(ring(p.y,waterline,.008)+.36*ring(p.y,waterline,.033)*turbul)*(.35+crest)*smoothstep(.13,.21,t)*(1.-smoothstep(.42,.50,t));
  p.y+=.034*spray*sin(6.*dx+11.*t);
 }else if(t>=.52) wet=1.;
 float shaft=0.;
 vec3 col=vec3(0.);
 if(wet<1.)col=surface(p-vec2(0.,track*.12));
 if(wet>0.)col=mix(col,abyss(p,shaft),wet);
 if(rise>.9){
   vec2 horizon=frameUV(p,.72);
   horizon.y+=.07*(1.-smoothstep(.90,1.,rise));
   vec3 moon=texture2D(sky,clamp(horizon,.001,.999)).rgb;
   col=mix(col,moon*.53,smoothstep(.90,1.,rise));
 }
 if(depth<1.){
  vec2 halo=(p-actor)*vec2(aspect,1.);
  col+=vec3(.013,.048,.098)*exp(-dot(halo,halo)*29.)*(1.-smoothstep(0.,impact,fall));
  float belowLine=1.-smoothstep(-.004,.004,p.y-level);
  float submerged=step(0.,hit)*belowLine;
  float caustic=noise(vec2(p.y*94.+time*1.8,dx*11.));
  vec2 bend=vec2(sin(32.*p.y+time),caustic-.5)*mix(.002,.006,ring(t,.39,.18));
  vec4 body=texture2D(diver,p+bend*submerged);
  float transmission=.93*exp(-1.45*max(level-p.y,0.));
  float reveal=mix(1.,mix(transmission,1.,wet),submerged)*(1.-.35*depth);
  vec3 tint=mix(vec3(1.),vec3(.22,.64,.82)*(1.-depth*.35),max(wet,submerged));
  tint+=wet*vec3(.13,.36,.41)*shaft;
  // Reduce sky reflection immediately around the trapped air.
  float cavity=submerged*smoothstep(.0,.046,t)*(1.-smoothstep(.26,.66,t));
  float tail=max(halo.y,0.);
  float wall=abs(halo.x+.02*sin(9.*tail+t*6.)*tail)-(.115+.12*tail)*(1.-.54*smoothstep(.19,.49,t));
  float pocket=cavity*(1.-smoothstep(-.075,.035,wall))*
    smoothstep(-.1,.02,halo.y)*(1.-smoothstep(.32,.75,tail));
  col=mix(col,vec3(.003,.048,.077),.71*pocket*(1.-wet));
  foam*=1.-.87*body.a;
  col=col*(1.-body.a*reveal)+body.rgb*tint*reveal;
  col+=vec3(.002,.015,.026)*body.a*cavity*(1.-wet)*(.48+caustic);
  if(belowLine>0.&&hit>-.3&&t<.18){
    vec2 mirror=vec2(p.x+(caustic-.5)*.048,level*2.-p.y+.023*sin(162.*p.y+time));
    vec4 echo=texture2D(diver,mirror);
    float reflection=smoothstep(-.3,-.04,hit)*(1.-smoothstep(.03,.18,t));
    col+=echo.rgb*belowLine*.41*caustic*(1.-wet)*reflection*exp(-abs(level-p.y)*6.);
  }
  if(t>.04&&depth<.135){
   vec2 wake=vec2(dx,p.y-.24-.22*smoothstep(.3,1.,t));
   float trail=mix(wall,abs(dx)-(.026+.155*max(.0,wake.y)),smoothstep(.38,.76,t));
   if(abs(trail)<.09 && halo.y>-.03){
     float drift=noise(wake*17.+t*4.)-.5;
     float f=noise(wake*96.-t*6.)*.43+noise(wake*231.+t)*.32+hash(floor(wake*640.))*.25;
     float jet=ring(trail+drift*.064,.0,.052)*smoothstep(.37,.86,f)*smoothstep(-.03,.14,halo.y);
     float air=mix(.13,.055,smoothstep(.44,.93,t))*(1.-smoothstep(.0,.1,depth));
     col+=vec3(.33,.69,.82)*jet*air*max(wet,cavity)*(1.-body.a);
   }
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


