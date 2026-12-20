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
`;function A(){const r=new h({alpha:!0}),l=r.domElement,m=new w,f=new S,n=new E;n.colorSpace=L;const s={photo:{value:n},pointer:{value:new y},time:{value:0}},o=new C(new x,new T({uniforms:s,vertexShader:g,fragmentShader:U}));o.frustumCulled=!1,m.add(o);let p=0;const v=e=>{s.time.value=e*.001,r.render(m,f),p=requestAnimationFrame(v)};function a(){cancelAnimationFrame(p),l.remove()}function c(e){const t=e.currentTarget.getBoundingClientRect();s.pointer.value.set((e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height)}function d(e){const t=e.currentTarget,i=t.querySelector("img");!i.naturalWidth||e.pointerType!=="mouse"||(a(),n.image=i,n.needsUpdate=!0,r.setSize(i.clientWidth,i.clientHeight,!1),t.append(l),c(e),v(performance.now()))}const u=document.querySelectorAll(".preview");return u.forEach(e=>{e.addEventListener("pointerenter",d),e.addEventListener("pointermove",c),e.addEventListener("pointerleave",a)}),()=>{u.forEach(e=>{e.removeEventListener("pointerenter",d),e.removeEventListener("pointermove",c),e.removeEventListener("pointerleave",a)}),a(),o.geometry.dispose(),o.material.dispose(),n.dispose(),r.dispose()}}export{A as refraction};
