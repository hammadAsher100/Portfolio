import{W as g,f as y}from"./fullscreen-D4w1T86i.js";import{S as x,C as w,T as E,a as b,V as L,M as S,P as U,b as C}from"./three.core-CwPf8mA8.js";const P=`varying vec2 vUv;
uniform sampler2D photo;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 p=vUv-pointer;
 vec2 borders=min(vUv,1.-vUv);
 float bevel=1.-smoothstep(0.,.048,min(borders.x,borders.y));
 float d=length(p);
 float wave=sin(d*32.-time*3.)*(1.-smoothstep(0.,.58,d));
 vec2 slopes=wave*p*.47+bevel*(vUv-.5)*.96;
 vec3 n=normalize(vec3(slopes,1.));
 vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.31);
 vec2 uv=vUv+ray.xy*.22;
 vec2 fringe=ray.xy*.018;
 vec3 through=vec3(texture2D(photo,uv+fringe).r,texture2D(photo,uv).g,texture2D(photo,uv-fringe).b);
 float spec=pow(max(dot(n,normalize(vec3(-.11,.18,1.))),0.),64.);
 gl_FragColor=vec4(through+vec3(.51,.91,1.)*(.067*spec+.29*bevel*spec+.044*bevel),1.);
 #include <colorspace_fragment>
}\r
`;function D(){const o=new g({alpha:!0});o.setPixelRatio(Math.min(devicePixelRatio,1.35));const c=o.domElement,l=new x,h=new w,n=new E;n.colorSpace=b,n.anisotropy=4;const i={photo:{value:n},pointer:{value:new L},time:{value:0}},s=new S(new U,new C({uniforms:i,vertexShader:y,fragmentShader:P}));s.frustumCulled=!1,l.add(s);let m=0;const p=e=>{i.time.value=e*.001,o.render(l,h),m=requestAnimationFrame(p)};function r(){cancelAnimationFrame(m),c.parentElement?.style.removeProperty("transform"),c.remove()}function v(e){const a=e.currentTarget,t=a.getBoundingClientRect();i.pointer.value.set((e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height);const f=i.pointer.value;a.style.transform="perspective(1050px) rotateX("+(f.y-.5)*-8+"deg) rotateY("+(f.x-.5)*10+"deg)"}function d(e){const a=e.currentTarget,t=a.querySelector("img");!t.naturalWidth||e.pointerType!=="mouse"||(r(),n.image!==t&&n.dispose(),n.image=t,n.needsUpdate=!0,o.setSize(t.clientWidth,t.clientHeight,!1),a.append(c),v(e),p(performance.now()))}document.addEventListener("visibilitychange",r),document.addEventListener("click",r,!0);const u=document.querySelectorAll(".preview");return u.forEach(e=>{e.addEventListener("pointerenter",d),e.addEventListener("pointermove",v),e.addEventListener("pointerleave",r)}),()=>{document.removeEventListener("visibilitychange",r),document.removeEventListener("click",r,!0),u.forEach(e=>{e.removeEventListener("pointerenter",d),e.removeEventListener("pointermove",v),e.removeEventListener("pointerleave",r)}),r(),s.geometry.dispose(),s.material.dispose(),n.dispose(),o.dispose()}}export{D as refraction};
