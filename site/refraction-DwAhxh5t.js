import{W as h,f as w}from"./fullscreen-D9BUSQ0y.js";import{S,C as y,T as E,a as x,V as L,M as C,P as T,b as U}from"./three.core-D0-mRLAr.js";const W=`varying vec2 vUv;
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
`;function F(){const o=new h({alpha:!0}),c=o.domElement,m=new S,g=new y,n=new E;n.colorSpace=x;const a={photo:{value:n},pointer:{value:new L},time:{value:0}},i=new C(new T,new U({uniforms:a,vertexShader:w,fragmentShader:W}));i.frustumCulled=!1,m.add(i);let p=0;const v=e=>{a.time.value=e*.001,o.render(m,g),p=requestAnimationFrame(v)};function s(){cancelAnimationFrame(p),c.parentElement?.style.removeProperty("transform"),c.remove()}function l(e){const r=e.currentTarget,t=r.getBoundingClientRect();a.pointer.value.set((e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height);const u=a.pointer.value;r.style.transform="perspective(1050px) rotateX("+(u.y-.5)*-8+"deg) rotateY("+(u.x-.5)*10+"deg)"}function d(e){const r=e.currentTarget,t=r.querySelector("img");!t.naturalWidth||e.pointerType!=="mouse"||(s(),n.image!==t&&n.dispose(),n.image=t,n.needsUpdate=!0,o.setSize(t.clientWidth,t.clientHeight,!1),r.append(c),l(e),v(performance.now()))}const f=document.querySelectorAll(".preview");return f.forEach(e=>{e.addEventListener("pointerenter",d),e.addEventListener("pointermove",l),e.addEventListener("pointerleave",s)}),()=>{f.forEach(e=>{e.removeEventListener("pointerenter",d),e.removeEventListener("pointermove",l),e.removeEventListener("pointerleave",s)}),s(),i.geometry.dispose(),i.material.dispose(),n.dispose(),o.dispose()}}export{F as refraction};
