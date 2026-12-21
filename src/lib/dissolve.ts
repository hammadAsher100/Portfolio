import { Mesh, type Group, type Material } from 'three'
import source from '../shaders/dissolve.glsl?raw'
import { smooth, journey } from './journey'
import { choreography as c } from '../config/poses'

export function dissolveMaterial(root: Group, unrigged: boolean) {
  const dissolve = { value: 0 },
    seconds = { value: 0 }
  const patched = new Set<Material>()
  function patch(material: Material) {
    if (patched.has(material)) return
    patched.add(material)
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { dissolve, seconds })
      shader.vertexShader =
        'varying vec3 samplePosition; uniform float seconds;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 samplePosition=position;
 #ifdef USE_SKINNING
 float hood=smoothstep(.79,.94,position.y)*(1.-smoothstep(.01,.09,position.z));
 float hem=(1.-smoothstep(.0,.046,abs(position.y-.27)))*smoothstep(.04,.095,abs(position.z));
 transformed+=normal*(hood*.0025+hem*.004)*sin(seconds*2.4+position.x*47.+position.y*19.);
 #endif
 ${unrigged ? 'transformed.x+=sin(position.y*4.+seconds*1.7)*.012;' : ''}`,
        )
      shader.fragmentShader =
        source +
        '\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          '#include <opaque_fragment>\ndissolveEdge(gl_FragColor);',
        )
    }
    material.customProgramCacheKey = () => (unrigged ? 'flow' : 'dissolve')
    material.needsUpdate = true
  }
  root.traverse((o) => {
    if (o instanceof Mesh) {
      if (Array.isArray(o.material)) o.material.forEach(patch)
      else patch(o.material)
    }
  })
  return (t: number) => {
    seconds.value = t
    dissolve.value = smooth((journey.depth - c.vanish[0]) / (c.vanish[1] - c.vanish[0]))
  }
}
