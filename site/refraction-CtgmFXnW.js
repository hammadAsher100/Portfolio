import{W as h,f as g}from"./fullscreen-DD26evCl.js";import{S as w,C as S,T as E,a as L,V as y,M as C,P as x,b as T}from"./three.core-D2IyUXzV.js";const U=`varying vec2 vUv;
uniform sampler2D photo;
uniform vec2 pointer;
uniform float time;
void main(){
 vec2 offset=vUv-pointer;
 float d=length(offset);
 float ripple=sin(d*31.-time*4.)*(1.-smoothstep(.05,.6,d))*.082;
 gl_FragColor=texture2D(photo,vUv+offset*ripple);
 #include <colorspace_fragment>
}\r
`;function A(){const o=new h({alpha:!0}),m=o.domElement,l=new w,u=new S,t=new E;t.colorSpace=L;const s={photo:{value:t},pointer:{value:new y},time:{value:0}},a=new C(new x,new T({uniforms:s,vertexShader:g,fragmentShader:U}));a.frustumCulled=!1,l.add(a);let p=0;const d=e=>{s.time.value=e*.001,o.render(l,u),p=requestAnimationFrame(d)};function i(){cancelAnimationFrame(p),m.remove()}function c(e){const n=e.currentTarget.getBoundingClientRect();s.pointer.value.set((e.clientX-n.left)/n.width,1-(e.clientY-n.top)/n.height)}function v(e){const n=e.currentTarget,r=n.querySelector("img");!r.naturalWidth||e.pointerType!=="mouse"||(i(),t.image!==r&&t.dispose(),t.image=r,t.needsUpdate=!0,o.setSize(r.clientWidth,r.clientHeight,!1),n.append(m),c(e),d(performance.now()))}const f=document.querySelectorAll(".preview");return f.forEach(e=>{e.addEventListener("pointerenter",v),e.addEventListener("pointermove",c),e.addEventListener("pointerleave",i)}),()=>{f.forEach(e=>{e.removeEventListener("pointerenter",v),e.removeEventListener("pointermove",c),e.removeEventListener("pointerleave",i)}),i(),a.geometry.dispose(),a.material.dispose(),t.dispose(),o.dispose()}}export{A as refraction};
