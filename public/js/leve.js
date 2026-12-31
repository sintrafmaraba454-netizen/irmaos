/* Motor de luz simples para aparelho fraco: a luz é calculada nos cantos dos triângulos e a cor final usa uma fórmula curta.
   Troca os programas do three.js antes de qualquer material ser usado, então todos os modelos passam a usar este. */
import * as THREE from './three.min.js';
export function motorLeve() {
  const L = THREE.ShaderLib, C = THREE.ShaderChunk, luzV = `
struct LDir { vec3 direction; vec3 color; }; struct LHem { vec3 direction; vec3 skyColor; vec3 groundColor; }; struct LPon { vec3 position; vec3 color; float distance; float decay; };
#if NUM_DIR_LIGHTS > 0
uniform LDir directionalLights[ NUM_DIR_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
uniform LHem hemisphereLights[ NUM_HEMI_LIGHTS ];
#endif
#if NUM_POINT_LIGHTS > 0
uniform LPon pointLights[ NUM_POINT_LIGHTS ];
#endif
varying vec3 vLuz;
vec3 luzDe(vec3 n, vec3 p) { vec3 l = vec3(0.);
#if NUM_HEMI_LIGHTS > 0
l += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 * dot(n, hemisphereLights[0].direction) + .5);
#endif
#if NUM_DIR_LIGHTS > 0
l += max(dot(n, directionalLights[0].direction), 0.) * directionalLights[0].color;
#endif
#if NUM_POINT_LIGHTS > 0
{ vec3 d = pointLights[0].position - p; float q = length(d); l += pointLights[0].color * max(dot(n, d / q) * .7 + .3, 0.) * pow(max(1. - q / max(pointLights[0].distance, .1), 0.), 2.) * .6; }
#endif
return l * .31831; }
`;
  const V = L.lambert.vertexShader.replace('void main() {', luzV + 'void main() {').replace('#include <shadowmap_pars_vertex>', '').replace('#include <shadowmap_vertex>', '').replace('#include <envmap_vertex>', '').replace('#include <worldpos_vertex>', '').replace('#include <fog_vertex>', '#include <fog_vertex>\nvLuz = luzDe(normalize(transformedNormal), mvPosition.xyz);');
  const F = `uniform vec3 diffuse; uniform vec3 emissive; uniform float opacity; varying vec3 vViewPosition; varying vec3 vLuz;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphatest_pars_fragment>
#include <fog_pars_fragment>
void main() { vec4 diffuseColor = vec4(diffuse, opacity);
#include <clipping_planes_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphatest_fragment>
gl_FragColor = vec4(diffuseColor.rgb * vLuz + emissive, diffuseColor.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
  for (const k of ['lambert', 'phong', 'physical', 'standard']) if (L[k]) { L[k].vertexShader = V; L[k].fragmentShader = F; }
  C.tonemapping_fragment = `#if defined( TONE_MAPPING )
{ vec3 q = gl_FragColor.rgb; q = max(mix(vec3(dot(q, vec3(.2126, .7152, .0722))), q, 1.043), 0.); gl_FragColor.rgb = min(q * (2.373 * q + 1.142) / (q * (2.32 * q + 1.88) + .128), 1.); }
#endif`;
  C.colorspace_fragment = '#if !defined( TONE_MAPPING )\n' + C.colorspace_fragment + '\n#endif';
}
