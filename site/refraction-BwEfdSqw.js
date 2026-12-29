import{W as y,f as x}from"./fullscreen-Ck3VGtJF.js";import{S as E,C as w,T as b,a as L,V as S,M as U,P as C,b as P}from"./three.core-CwPf8mA8.js";const R=`varying vec2 vUv;
uniform sampler2D photo;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 p=vUv-pointer;
 vec2 borders=min(vUv,1.-vUv);
 float bevel=1.-smoothstep(0.,.048,min(borders.x,borders.y));
 float d=length(p);
 float lens=1.-smoothstep(.0,.45,d);
 float wave=sin(d*32.-time*3.)*(1.-smoothstep(0.,.58,d));
 vec2 slopes=wave*p*.47+bevel*(vUv-.5)*.96;
 vec3 n=normalize(vec3(slopes,1.));
 vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.31);
 vec2 uv=vUv+ray.xy*.22-p*lens*.15;
 vec2 fringe=ray.xy*.018;
 vec3 through=vec3(texture2D(photo,uv+fringe).r,texture2D(photo,uv).g,texture2D(photo,uv-fringe).b);
 float spec=pow(max(dot(n,normalize(vec3(-.11,.18,1.))),0.),64.);
 gl_FragColor=vec4(through+vec3(.51,.91,1.)*(.067*spec+.29*bevel*spec+.044*bevel),1.);
 #include <colorspace_fragment>
}
`;function A(){const a=new y({alpha:!0});a.setPixelRatio(Math.min(devicePixelRatio,1.35));const s=a.domElement,m=new E,g=new w,n=new b;n.colorSpace=L,n.anisotropy=4;const c={photo:{value:n},pointer:{value:new S},time:{value:0}},v=new U(new C,new P({uniforms:c,vertexShader:x,fragmentShader:R}));v.frustumCulled=!1,m.add(v);let i=0,p=0;const u=e=>{c.time.value=e*.001,a.render(m,g),i=e<p?requestAnimationFrame(u):0};function r(){cancelAnimationFrame(i),i=0,s.parentElement?.style.removeProperty("transform"),s.remove()}function l(e){const o=e.currentTarget;if(s.parentElement!==o)return;p=performance.now()+680,i||(i=requestAnimationFrame(u));const t=o.getBoundingClientRect();c.pointer.value.set((e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height);const h=c.pointer.value;o.style.transform="perspective(1050px) rotateX("+(h.y-.5)*-8+"deg) rotateY("+(h.x-.5)*10+"deg)"}function d(e){const o=e.currentTarget,t=o.querySelector("img");!t.naturalWidth||e.pointerType!=="mouse"||(r(),n.image!==t&&n.dispose(),n.image=t,n.needsUpdate=!0,a.setSize(t.clientWidth,t.clientHeight,!1),o.append(s),l(e))}document.addEventListener("visibilitychange",r),document.addEventListener("click",r,!0);const f=document.querySelectorAll(".preview");return f.forEach(e=>{e.addEventListener("pointerenter",d),e.addEventListener("pointermove",l),e.addEventListener("pointerleave",r)}),()=>{document.removeEventListener("visibilitychange",r),document.removeEventListener("click",r,!0),f.forEach(e=>{e.removeEventListener("pointerenter",d),e.removeEventListener("pointermove",l),e.removeEventListener("pointerleave",r)}),r(),v.geometry.dispose(),v.material.dispose(),n.dispose(),a.dispose()}}export{A as refraction};
