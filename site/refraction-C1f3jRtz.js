import{W as g,f as y}from"./fullscreen-D6LhXIkE.js";import{S as x,C as w,T as S,a as b,V as E,M as L,P as U,b as C}from"./three.core-DBJlxgSf.js";const P=`varying vec2 vUv;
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
`;function D(){const r=new g({alpha:!0});r.setPixelRatio(Math.min(devicePixelRatio,2));const c=r.domElement,l=new x,h=new w,n=new S;n.colorSpace=b,n.anisotropy=4;const a={photo:{value:n},pointer:{value:new E},time:{value:0}},i=new L(new U,new C({uniforms:a,vertexShader:y,fragmentShader:P}));i.frustumCulled=!1,l.add(i);let m=0;const p=e=>{a.time.value=e*.001,r.render(l,h),m=requestAnimationFrame(p)};function s(){cancelAnimationFrame(m),c.parentElement?.style.removeProperty("transform"),c.remove()}function v(e){const o=e.currentTarget,t=o.getBoundingClientRect();a.pointer.value.set((e.clientX-t.left)/t.width,1-(e.clientY-t.top)/t.height);const f=a.pointer.value;o.style.transform="perspective(1050px) rotateX("+(f.y-.5)*-8+"deg) rotateY("+(f.x-.5)*10+"deg)"}function u(e){const o=e.currentTarget,t=o.querySelector("img");!t.naturalWidth||e.pointerType!=="mouse"||(s(),n.image!==t&&n.dispose(),n.image=t,n.needsUpdate=!0,r.setSize(t.clientWidth,t.clientHeight,!1),o.append(c),v(e),p(performance.now()))}const d=document.querySelectorAll(".preview");return d.forEach(e=>{e.addEventListener("pointerenter",u),e.addEventListener("pointermove",v),e.addEventListener("pointerleave",s)}),()=>{d.forEach(e=>{e.removeEventListener("pointerenter",u),e.removeEventListener("pointermove",v),e.removeEventListener("pointerleave",s)}),s(),i.geometry.dispose(),i.material.dispose(),n.dispose(),r.dispose()}}export{D as refraction};
