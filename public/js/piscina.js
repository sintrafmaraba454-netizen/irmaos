/* Água da piscina: ondas finas que refletem o céu e o sol, e a luz dançando no azulejo do fundo. */
import * as THREE from './three.min.js';
import { MAT, tempo } from './modelos.js';
import { U } from './agua.js';
export function aguaPiscina() {
  if (tempo.leve) return;
  MAT.agp = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: tempo, hor: U.hor, sd: U.sd, dia: U.dia, luz: U.luz, neb: U.neb, nf: U.nf }, vertexShader: `varying vec3 vP; void main() { vec4 w = vec4(position, 1.);
#ifdef USE_INSTANCING
w = instanceMatrix * w;
#endif
w = modelMatrix * w; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vP; uniform float uT, dia; uniform vec3 hor, sd, luz, neb; uniform vec2 nf;
vec2 onda(vec2 p) { vec2 g = vec2(0.); p += .22 * vec2(sin(p.y * 1.7 + uT * .6), cos(p.x * 1.9 - uT * .5)); float a = .05, f = 2.1; vec2 d = vec2(.8, .6); for (int i = 0; i < 6; i++) { g += d * cos(dot(d, p) * f + uT * (.9 + f * .32)) * a; d = mat2(-.36, .93, -.93, -.36) * d; f *= 1.55; a *= .86; } return g; }
void main() { vec3 V = normalize(cameraPosition - vP); float em = cameraPosition.y < vP.y ? -1. : 1.; vec2 g = onda(vP.xz); vec3 N = normalize(vec3(-g.x, 1., -g.y)) * em; float F = .025 + .975 * pow(1. - clamp(dot(N, V), 0., 1.), 5.); vec3 R = reflect(-V, N); R.y = abs(R.y);
vec3 ceu = mix(hor * 1.05, vec3(.2, .45, .8) * luz, smoothstep(.02, .7, R.y)); float s = max(dot(R, normalize(sd)), 0.), br = (pow(s, 420.) * 9. + pow(s, 60.) * .35) * (.15 + dia); float cr = smoothstep(.10, .2, length(g)) * .1;
vec3 c = mix(vec3(.05, .42, .55) * luz, ceu, clamp(F * 1.15, 0., 1.)) + br + cr * luz; float a = clamp(.16 + F * .95 + br + cr, 0., .97); if (em < 0.) { a = .55; c = mix(c, vec3(.5, .85, .95) * luz, .6); } c = mix(c, neb, smoothstep(nf.x, nf.y, length(cameraPosition - vP))); gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const m = MAT.azu; m.emissive.setHex(0x06222c); m.onBeforeCompile = s => { s.uniforms.uT = tempo; s.uniforms.luzP = U.luz; s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vWp = (instanceMatrix * vec4(transformed, 1.)).xyz;
#else
vWp = (modelMatrix * vec4(transformed, 1.)).xyz;
#endif`); s.fragmentShader = `varying vec3 vWp; uniform float uT; uniform vec3 luzP; float caus(vec2 q) { vec2 p = mod(q * 2.1, 6.2832) - 250., i = p; float c = 1., t = uT * .55 + 23.; for (int n = 0; n < 4; n++) { float k = t * (1. - 3.5 / float(n + 1)); i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + k) / .005), p.y / (cos(i.y + k) / .005))); } c = 1.17 - pow(c / 4., 1.4); return pow(abs(c), 8.); }
` + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat pf = clamp((.84 - vWp.y) / 2.1, 0., 1.), ca = caus(vWp.xz + vec2(vWp.y * .35)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.42, .86, .98), .25 + pf * .55) * (.92 + min(ca, 1.6) * .75);'); }; m.customProgramCacheKey = () => 'azulejo'; m.needsUpdate = true;
}
