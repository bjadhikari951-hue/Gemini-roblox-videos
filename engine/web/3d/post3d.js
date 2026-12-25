// post3d — composer for the toon look, plain three (no extra libraries):
//   main pass (HDR, MSAA, depth)  +  normal pass (world only, cards hidden)  ->  INK (depth jumps + creases, near-black lines on
//   3D geometry only, never across characters standing in front)  ->  LENS BLUR (depth of field from depth)  ->  Neutral tone map + sRGB.
import * as THREE from 'three';
const FSV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const PD = `float vz(sampler2D t, vec2 uv){ float d = texture2D(t, uv).x; return (cNear * cFar) / ((cFar - cNear) * d - cFar) * -1.0; }`;
const INK = `uniform sampler2D tN; uniform sampler2D tD; uniform sampler2D tMD; uniform vec2 texel; uniform float cNear, cFar, wNear, wFar, px; varying vec2 vUv;
${PD}
void main(){
  vec4 nc = texture2D(tN, vUv); if (nc.a < 0.5) { gl_FragColor = vec4(0.0); return; }
  float zc = vz(tD, vUv);
  float zm = min(min(vz(tMD, vUv), vz(tMD, vUv + vec2(texel.x, 0.0))), min(vz(tMD, vUv - vec2(texel.x, 0.0)), min(vz(tMD, vUv + vec2(0.0, texel.y)), vz(tMD, vUv - vec2(0.0, texel.y)))));
  if (zm < zc * 0.985 - 0.03) { gl_FragColor = vec4(0.0); return; }              // a character card is in front: no world ink here
  float t = clamp(log(zc / 4.0) / log(90.0 / 4.0), 0.0, 1.0); float w = mix(wNear, wFar, t) * px, hc = 0.5 * w * 0.8;
  vec3 n0 = nc.xyz * 2.0 - 1.0; float Wc = 1.0 / zc, eD = 0.0, eN = 0.0;
  for (int a = 0; a < 4; a++) { vec2 st = a == 0 ? vec2(1.0, 0.0) : a == 1 ? vec2(0.0, 1.0) : a == 2 ? vec2(1.0, 1.0) : vec2(1.0, -1.0); float sl = a < 2 ? 1.0 : 1.41421;
    for (int r = 1; r <= 4; r++) { vec2 o = st * texel * float(r); float d = (float(r) - 0.5) * sl; float cw = clamp(w + 0.5 - d, 0.0, 1.0), ch = clamp(hc + 0.5 - d, 0.0, 1.0);
      if (cw <= 0.0 && ch <= 0.0) break;
      float z1 = vz(tD, vUv - o), z2 = vz(tD, vUv + o); vec4 a1 = texture2D(tN, vUv - o), a2 = texture2D(tN, vUv + o);
      float near1 = a1.a < 0.5 ? 1.0 : step(zc * 1.04 + 0.05, z1), near2 = a2.a < 0.5 ? 1.0 : step(zc * 1.04 + 0.05, z2);   // we are the near side of a depth jump
      float s = abs((1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc);
      eD = max(eD, cw * max(max(near1, near2), smoothstep(0.06, 0.16, s) * 0.0));
      float kk = 1.0 - smoothstep(0.38, 0.6, dot(a1.xyz * 2.0 - 1.0, a2.xyz * 2.0 - 1.0));   // crease = the two SIDES disagree (1-px slivers never ink)
      eN = max(eN, ch * kk * step(0.5, a1.a) * step(0.5, a2.a) * step(abs(z1 - zc), zc * 0.08) * step(abs(z2 - zc), zc * 0.08) * 0.85); } }
  float ink = max(eD, eN) * (1.0 - smoothstep(120.0, 260.0, zc));
  gl_FragColor = vec4(ink, clamp((zc - 40.0) / 220.0, 0.0, 1.0), 0.0, 1.0); }`;
const COMP = `uniform sampler2D tC; uniform sampler2D tI; uniform vec3 inkCol; uniform vec3 fogCol; varying vec2 vUv;
uniform vec2 texel;
void main(){ vec4 c = texture2D(tC, vUv); vec2 i = texture2D(tI, vUv).rg * 0.4; vec2 h = texel * 0.75;
  i += 0.15 * (texture2D(tI, vUv + vec2(h.x, h.y)).rg + texture2D(tI, vUv + vec2(-h.x, h.y)).rg + texture2D(tI, vUv + vec2(h.x, -h.y)).rg + texture2D(tI, vUv - h).rg); i.r = smoothstep(0.05, 0.8, i.r); vec3 ink = mix(inkCol, fogCol, i.g * 0.35); gl_FragColor = vec4(mix(c.rgb, ink, i.r), 1.0); }`;
const DOF = `uniform sampler2D tC; uniform sampler2D tMD; uniform vec2 texel; uniform float cNear, cFar, focus, cInf; varying vec2 vUv;
${PD}
float coc(float z){ return clamp(cInf * abs(1.0 - focus / z), 0.0, cInf * 1.6); }
void main(){ float z0 = vz(tMD, vUv), r0 = coc(z0); vec3 acc = texture2D(tC, vUv).rgb; float wsum = 1.0;
  if (r0 < 0.6 && cInf < 0.5) { gl_FragColor = vec4(acc, 1.0); return; }
  for (int i = 1; i < 40; i++) { float fi = float(i); float rr = sqrt(fi / 40.0) * cInf * 1.6; float an = fi * 2.39996; vec2 o = vec2(cos(an), sin(an)) * rr * texel;
    float zs = vz(tMD, vUv + o), rs = coc(zs); float w = smoothstep(rr - 1.0, rr + 0.5, min(rs, zs < z0 ? rs : r0 * 1.0 + 0.0));
    acc += texture2D(tC, vUv + o).rgb * w; wsum += w; }
  gl_FragColor = vec4(acc / wsum, 1.0); }`;
const OUT = `uniform sampler2D tC; uniform float exposure; varying vec2 vUv;
vec3 neutral(vec3 color){ const float S = 0.76, D = 0.15; float x = min(color.r, min(color.g, color.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= off; float peak = max(color.r, max(color.g, color.b)); if (peak < S) return color; float d = 1.0 - S; float np = 1.0 - d * d / (peak + d - S); color *= np / peak; float g = 1.0 - 1.0 / (D * (peak - np) + 1.0); return mix(color, vec3(np), g); }
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){ vec3 c = texture2D(tC, vUv).rgb * exposure; gl_FragColor = vec4(srgb(clamp(neutral(c), 0.0, 1.0)), 1.0); }`;

export class Post {
  constructor(R, w, h) {
    this.R = R; this.w = w; this.h = h;
    const mk = (o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    this.main = mk({ samples: 4, depthTexture: new THREE.DepthTexture(w, h) });
    this.nrm = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(w, h), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.ink = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType }); this.a = mk(); this.b = mk();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad.frustumCulled = false;
    const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const tx = new THREE.Vector2(1 / w, 1 / h);
    this.mInk = sm(INK, { tN: { value: this.nrm.texture }, tD: { value: this.nrm.depthTexture }, tMD: { value: this.main.depthTexture }, texel: { value: tx }, cNear: { value: 0.1 }, cFar: { value: 400 }, wNear: { value: 3.3 }, wFar: { value: 2.0 }, px: { value: h / 1080 } });
    this.mComp = sm(COMP, { tC: { value: this.main.texture }, tI: { value: this.ink.texture }, texel: { value: tx }, inkCol: { value: new THREE.Color('#1a1418') }, fogCol: { value: new THREE.Color('#b8d0ec') } });
    this.mDof = sm(DOF, { tC: { value: this.a.texture }, tMD: { value: this.main.depthTexture }, texel: { value: tx }, cNear: { value: 0.1 }, cFar: { value: 400 }, focus: { value: 5 }, cInf: { value: 0 } });
    this.mOut = sm(OUT, { tC: { value: this.b.texture }, exposure: { value: 1 } });
    this.nMat = new THREE.MeshNormalMaterial();
  }
  pass(m, target) { this.quad.material = m; this.R.setRenderTarget(target); this.R.render(this.qs, this.qc); }
  /** o: { cards: [mesh], sky, ink: 1, dof: { focus (m), px }, fog: '#hex', exposure } */
  render(scene, cam, o = {}) {
    const R = this.R; const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping;
    for (const m of [this.mInk, this.mDof]) { m.uniforms.cNear.value = cam.near; m.uniforms.cFar.value = cam.far; }
    R.setRenderTarget(this.main); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, cam);
    let src = this.main.texture;
    if (o.ink !== 0) { // normal pass: world only
      const bg = scene.background, fog = scene.fog, hid = []; scene.background = null; scene.fog = null; for (const c of (o.hide || [])) if (c.visible) { c.visible = false; hid.push(c); }
      scene.overrideMaterial = this.nMat; R.setRenderTarget(this.nrm); R.setClearColor(0x000000, 0); R.clear(); R.render(scene, cam); scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; for (const c of hid) c.visible = true;
      this.pass(this.mInk, this.ink); if (o.fog) this.mComp.uniforms.fogCol.value.set(o.fog); this.pass(this.mComp, this.a); src = this.a.texture;
    } else { this.mComp.uniforms.tI.value = this.ink.texture; R.setRenderTarget(this.ink); R.setClearColor(0, 0); R.clear(); this.pass(this.mComp, this.a); src = this.a.texture; }
    const d = o.dof || { px: 0 }; this.mDof.uniforms.tC.value = src; this.mDof.uniforms.focus.value = d.focus || 5; this.mDof.uniforms.cInf.value = (d.px || 0) * this.h / 1080; this.pass(this.mDof, this.b);
    this.mOut.uniforms.exposure.value = o.exposure ?? 1; this.pass(this.mOut, null); R.toneMapping = tm; R.setClearColor(0x000000, 0);
  }
}
