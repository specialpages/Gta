// What is worth drawing: small things far away are left out, sorted by how big they look.
import { THREE, scene, water, camera, renderer, refrRT } from 'core.js';
const list = []; let n0 = 0; const V = new THREE.Vector3();
// an object can be hidden by the town's own logic or by distance; the two never overwrite each other
let hide = false; function gate(o) { if ('_want' in o) return; let v = o.visible; Object.defineProperty(o, 'visible', { get: () => v && !o._far && !(hide && o._occ?.occ), set: q => { v = q; }, configurable: true }); Object.defineProperty(o, '_want', { get: () => v }); o._far = false; }
const bx = new THREE.Box3(), b1 = new THREE.Box3();
function box(m) { let b; if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); b = m.boundingBox; } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b = m.geometry.boundingBox; } return b1.copy(b).applyMatrix4(m.matrixWorld); }
// a mesh that runs through the whole town becomes one piece per block, all sharing the same points
function tile(m, C) {
  const g = m.geometry, p = g.attributes.position, ix = g.index?.array; if (!ix) return [m]; const cells = {};
  for (let i = 0; i < ix.length; i += 3) { const a = ix[i], k = Math.floor(p.getX(a) / C) + ',' + Math.floor(p.getZ(a) / C); (cells[k] ||= []).push(a, ix[i + 1], ix[i + 2]); }
  const out = []; for (const k in cells) { const q = new THREE.BufferGeometry(), I = cells[k]; for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(new THREE.BufferAttribute(ix instanceof Uint16Array ? new Uint16Array(I) : new Uint32Array(I), 1)); const B = new THREE.Box3(); for (const a of I) B.expandByPoint(V.fromBufferAttribute(p, a)); q.boundingBox = B; q.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); const o = new THREE.Mesh(q, m.material); o.name = m.name; o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.customDepthMaterial = m.customDepthMaterial; o.renderOrder = m.renderOrder; o.matrixAutoUpdate = false; o.updateMatrixWorld(true); m.parent.add(o); out.push(o); } m.parent.remove(m); return out;
}
export function initCull(skip) {
  const sk = new Set(skip), add = (o, s, far) => { gate(o); const q = { o, px: o.position.x, pz: o.position.z, x: s.center.x - o.position.x, z: s.center.z - o.position.z, r: s.radius, far, sh: true }; if (s.radius < 3.2) { q.ms = []; o.traverse(m => { if (m.isMesh && m.castShadow) q.ms.push(m); }); } list.push(q); };
  for (const o of [...scene.children]) {
    if (o.isLight || sk.has(o) || o === water || o.isPoints || o.type === 'Object3D') continue; let bad = false; bx.makeEmpty(); o.updateMatrixWorld(true); const ms = [];
    o.traverse(m => { if (m.isPoints) bad = true; if (!m.isMesh) return; if (!m.frustumCulled) bad = true; const b = box(m); if (isFinite(b.min.x) && isFinite(b.max.x)) { bx.union(b); ms.push(m); } });
    if (bad || bx.isEmpty()) continue; const s = bx.getBoundingSphere(new THREE.Sphere()), far = o.userData.far; if (o.isInstancedMesh && !far) { if (o.count) o.matrixAutoUpdate = false; strew(o); continue; }
    add(o, s, far);
    // fixed things made of many parts: each part on its own
    if (s.radius > 14 && !o.isMesh && ms.length > 1 && o.position.lengthSq() === 0) for (const m of ms) { if (m.isInstancedMesh) continue; const q = box(m).getBoundingSphere(new THREE.Sphere()), n = m.geometry.index?.count || 0; if (s.radius > 200 && q.radius > 150 && n > 24000 && m.matrixWorld.equals(I4)) for (const t of tile(m, 190)) add(t, t.geometry.boundingSphere, 330); else add(m, q); }
  }
  n0 = list.length;
}
const I4 = new THREE.Matrix4();
// high: seen from the air, so the limit is only how small a thing looks. wide: open water or a hilltop
export function cull(p, high, wide) { near(p, high, wide); for (let i = 0; i < n0; i++) { const q = list[i], o = q.o; if (o._occ && (o.position.x !== q.px || o.position.z !== q.pz)) o._occ = null; const d = Math.hypot(o.position.x + q.x - p.x, o.position.z + q.z - p.z) - q.r, k = high ? Math.max(q.far || 0, Math.min(q.r * 75, 2600), 90) : (q.far || 64 + q.r * 30) * (wide ? 1.8 : 1) * occ.k, D = high ? Math.hypot(d, p.y * .8) : d; o._far = D > (o._far ? k * .96 : k); if (q.ms && q.ms.length && q.sh !== d < 36) { q.sh = !q.sh; for (const m of q.ms) m.castShadow = q.sh; } q.thin = q.far && q.far < 300 || q.r < 3.5 && d > 26 || q.r < 1.6 || d > 170 && q.r < 45; } }
// little things that nobody can make out in rippling water
export function thin(out) { for (let i = 0; i < n0; i++) if (list[i].thin && list[i].o.visible) out.push(list[i].o); return out; }
// moving things get a new place every frame, hidden ones now and then, fixed ones never
export function place(fr) { const c = scene.children; for (let i = 0; i < c.length; i++) { const o = c[i]; if (!o.matrixAutoUpdate && !o.children.length) { if (!o._set) { o.updateMatrixWorld(true); o._set = true; } continue; } if (o.visible || (i + fr) % 20 === 0) o.updateMatrixWorld(); } }
export const stat = () => [n0, list.filter(q => !q.o._far).length];
// phones: once a fixed shape is in the graphics memory, let go of the copy in ordinary memory
export function letGoCopies(groups) { const seen = new Set(), f = function () { this.array = null; }, on = a => { if (a && !seen.has(a) && !a.isInstancedBufferAttribute) { seen.add(a); a.onUpload(f); } }, mesh = m => { if (!m.isMesh || m.isInstancedMesh) return; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); on(g.index); for (const k in g.attributes) on(g.attributes[k]); }; for (const g of groups) g.traverse(mesh); for (const q of list) if (q.r > 14 && q.o.position.lengthSq() === 0) q.o.traverse(mesh); return seen.size; }
// ---------- props repeated all over town (lamps, posts, jars, bulbs): only the ones near enough to make out are drawn ----------
const strewn = [], sp = new THREE.Sphere(), sv = new THREE.Vector3(), sm = new THREE.Matrix4();
function strew(I) {
  const g = I.geometry, n = I.count; if (I.userData.live || n < 5 || !I.frustumCulled || I.name === 'plainhouses' || I.instanceMatrix.usage !== THREE.StaticDrawUsage) return; for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) return; if (!I.matrixWorld.equals(I4)) return; if (!I.boundingSphere) I.computeBoundingSphere(); if (I.boundingSphere.radius < 60) return; if (!g.boundingSphere) g.computeBoundingSphere();
  const P = new Float32Array(n * 4); for (let i = 0; i < n; i++) { sp.copy(g.boundingSphere).applyMatrix4(sm.fromArray(I.instanceMatrix.array, i * 16)); P.set([sp.center.x, sp.center.y, sp.center.z, sp.radius], i * 4); } gate(I); strewn.push({ I, n, P, M: I.instanceMatrix.array.slice(0, n * 16), C: I.instanceColor ? I.instanceColor.array.slice(0, n * 3) : null, on: new Uint8Array(n).fill(1), v: I.instanceMatrix.version });
}
let nx = 1e9, nz = 0, nh = 0; function near(p, high, wide) {
  const h = high ? 2 : wide ? 1 : 0; if (h === nh && Math.hypot(p.x - nx, p.z - nz) < (high ? 25 : 5)) return; nx = p.x; nz = p.z; nh = h;
  for (let s = strewn.length - 1; s >= 0; s--) {
    const q = strewn[s], { I, P, on } = q; if (I.instanceMatrix.version !== q.v) { I._far = false; strewn.splice(s, 1); continue; } let ch = false, k = 0; for (let i = 0; i < q.n; i++) { const r = P[i * 4 + 3], L = high ? Math.min(Math.max(r * 75, 90), 2600) : (70 + r * 30) * (wide ? 1.8 : 1) * occ.k, d = Math.hypot(P[i * 4] - p.x, P[i * 4 + 2] - p.z, high ? p.y * .8 : 0) - r, v = d < (on[i] ? L * 1.05 : L) ? 1 : 0; if (v !== on[i]) { on[i] = v; ch = true; } k += v; }
    if (!ch) continue; I._far = !k; I.count = k; if (!k) continue; const A = I.instanceMatrix, c = I.instanceColor; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, R = 0; for (let i = 0, j = 0; i < q.n; i++) { if (!on[i]) continue; for (let a = 0; a < 16; a++) A.array[j * 16 + a] = q.M[i * 16 + a]; if (c) for (let a = 0; a < 3; a++) c.array[j * 3 + a] = q.C[i * 3 + a]; j++; const X = P[i * 4], Y = P[i * 4 + 1], Z = P[i * 4 + 2]; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); R = Math.max(R, P[i * 4 + 3]); }
    I.boundingSphere.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); I.boundingSphere.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + R; A.clearUpdateRanges(); A.addUpdateRange(0, k * 16); A.needsUpdate = true; if (c) { c.clearUpdateRanges(); c.addUpdateRange(0, k * 3); c.needsUpdate = true; } q.v = A.version;
  }
}
// ---------- what stands behind something else. A box round each block is held against the picture just drawn; the graphics card
// says whether any of it shows. If none of it does, the block is left out until its box shows again. Shadows and reflections keep it.
export const occ = { off: false, k: 1, cells: [], hidden: 0, strewn }; const BG = new THREE.BoxGeometry(1, 1, 1), BM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, fog: false, toneMapped: false }), OG = new THREE.Group(), bb = new THREE.Box3(), cam0 = new THREE.Vector3(1e9, 0, 0); let ofr = 0;
const count = o => { let t = 0; o.traverse(m => { if (m.isMesh && m.geometry) t += 120 + (m.geometry.index?.count || m.geometry.attributes.position?.count || 0) / 3 * (m.isInstancedMesh ? m.count : 1); }); return t; };
export function initOcc(groups) {
  const gl = renderer.getContext(); if (!gl.createQuery) return; const small = {}, put = (os, b, t) => { const c = { os, b: b.clone(), occ: false, zero: 0, at: -99, asked: -99, pend: false, q: null, i: occ.cells.length }; b.expandByScalar(1); const m = c.m = new THREE.Mesh(BG, BM); b.getCenter(m.position); b.getSize(m.scale); m.updateMatrix(); m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 1e6 + 1; m.layers.set(7); m.onBeforeRender = () => { c.q ||= gl.createQuery(); if (c.q) gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, c.q); }; m.onAfterRender = () => { if (!c.q) return; gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); c.pend = true; c.asked = ofr; }; OG.add(m); occ.cells.push(c); for (const o of os) o._occ = c; };
  const one = (o, b) => { const r = b.getSize(sv).length() / 2; if (!isFinite(r) || r > 170) return; gate(o); const t = count(o); if (r > 11) { if (t > 500) put([o], b, t); return; } const c = b.getCenter(sv), k = Math.floor(c.x / 18) + ',' + Math.floor(c.z / 18), s = small[k] ||= { os: [], b: new THREE.Box3(), t: 0 }; s.os.push(o); s.b.union(b); s.t += t; };
  for (const g of groups) one(g, bb.setFromObject(g)); const seen = new Set(groups); for (const q of list) if (!seen.has(q.o) && !q.o.parent?._occ) { seen.add(q.o); one(q.o, box3(q.o)); } for (const k in small) if (small[k].t > 700) put(small[k].os, small[k].b, small[k].t);
  camera.layers.enable(7); scene.add(OG); renderer.domElement.addEventListener('webglcontextrestored', () => { for (const c of occ.cells) { c.q = null; c.pend = false; c.occ = false; } });
  const sr = renderer.shadowMap.render; renderer.shadowMap.render = function (...a) { const h = hide; hide = false; sr.apply(this, a); hide = h; };
  scene.onBeforeRender = (r, s, cam, rt) => {
    if (cam !== camera || rt === refrRT) return; if (occ.off || cam.position.y > 60) { for (const c of occ.cells) c.occ = c.m.visible = false; return; } ofr++; const jump = cam0.distanceToSquared(camera.position) > 36; cam0.copy(camera.position); occ.hidden = 0;
    for (const c of occ.cells) { if (c.pend && gl.getQueryParameter(c.q, gl.QUERY_RESULT_AVAILABLE)) { c.pend = false; c.at = ofr; c.zero = gl.getQueryParameter(c.q, gl.QUERY_RESULT) ? 0 : c.zero + 1; } const d = c.b.distanceToPoint(camera.position); if (jump || d < 9) c.zero = 0; c.occ = c.zero > 1 && ofr - c.at < 14; if (c.occ) occ.hidden++; let v = d > 9 && !c.pend && ofr - c.asked >= (c.occ || c.zero ? 2 : 6 + c.i % 4); if (v) { v = false; for (const o of c.os) if (o._want && !o._far) { v = true; break; } } c.m.visible = v; }
    hide = true;
  };
  scene.onAfterRender = () => { hide = false; };
}
const box3 = o => { const b = new THREE.Box3(); o.traverse(m => { if (m.isMesh) b.union(box(m)); }); return b; };