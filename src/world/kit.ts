/**
 * The building kit for the world: the palette, shaded boxes with a one-pixel outline, soft shadows, small people,
 * and the merge that turns everything that never moves into a few meshes. Every place in the world is made from these.
 */
import * as THREE from 'three';
import { mergeBufferGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PAL = {
  white: '#FFFFFF', mist: '#F4F7FC', card: '#E9EFF8', line: '#DFE6F1', lineStrong: '#C9D4E5',
  night: '#0B1F3F', soft: '#2E3D57', grey: '#4A5568',
  brand: '#1D63D8', mid: '#4A8AF0', light: '#8DB9FF', mint: '#34D399',
  // soft natural colours, for the art only
  sand: '#EADFC6', sandDark: '#D8C7A2', earth: '#B89F7A', trunk: '#9C8878', trunkDark: '#7E6C5F',
  leaf: '#86B97F', leafDark: '#5F9A64', taxi: '#F3CB5A',
};
export const OUTLINE = '#10264A';
/** More colour for the art only: the Atlantic around Dakar, the pastel houses, bougainvillea, the painted pirogues. */
export const ART = {
  sea: '#78AEF0', shallow: '#A9DDEE', wetSand: '#DCCDA8',
  ochre: '#E9B965', terracotta: '#DA8665', pink: '#F0ADA6', lemon: '#F4DC90', sage: '#A3D3B1', sky: '#BFD9FA',
  bougain: '#E0629C', red: '#E25B4D', green: '#3FA06A',
  skin1: '#7A4E33', skin2: '#9A6544', skin3: '#5E3B28', purple: '#8E6CC9',
};
/** A repeatable pseudo-random sequence, so the scenery is the same on every visit. */
export const seq = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- building blocks ---------- */

const tone = (hex: string, k: number) => new THREE.Color(hex).lerp(new THREE.Color(PAL.night), k);
const geoCache = new Map<string, THREE.BufferGeometry>();

/** A box with fixed tones per face: +y top (as is), +z left face (-10%), +x right face (-24%), others darker. */
function shadedGeo(w: number, h: number, d: number, color: string) {
  const key = `${w}|${h}|${d}|${color}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.BoxGeometry(w, h, d);
  // BoxGeometry faces, 4 vertices each: +x, -x, +y, -y, +z, -z
  const faces = [tone(color, 0.24), tone(color, 0.3), new THREE.Color(color), tone(color, 0.4), tone(color, 0.1), tone(color, 0.3)];
  const arr = new Float32Array(24 * 3);
  faces.forEach((c, f) => { for (let v = 0; v < 4; v++) c.toArray(arr, (f * 4 + v) * 3); });
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  geoCache.set(key, g);
  return g;
}

/**
 * Tones any shape by which way each face looks, the same rule as the boxes (top as is, the left face a little
 * darker, the right face darker still), stepped into a few bands so curves keep the flat pixel shading.
 */
function shadeByFace(src: THREE.BufferGeometry, color: string) {
  const g = src.index ? src.toNonIndexed() : src;
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const n = g.getAttribute('normal') as THREE.BufferAttribute, arr = new Float32Array(n.count * 3), c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), up = Math.max(0, ny);
    const k = (0.17 + 0.07 * nx - 0.07 * nz) * (1 - up) + Math.max(0, -ny) * 0.4;
    c.copy(tone(color, Math.round(k / 0.05) * 0.05)).toArray(arr, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

/** Round shapes, cached by size: a faceted cylinder (or cone), a low-poly ball, a slab with rounded corners. */
function cached(key: string, make: () => THREE.BufferGeometry) {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = make();
  geoCache.set(key, g);
  return g;
}
const cylGeo = (r: number, top: number, h: number, segs: number) => cached(`c|${r}|${top}|${h}|${segs}`, () => new THREE.CylinderGeometry(top, r, h, segs));
const ballGeo = (r: number, detail: number) => cached(`b|${r}|${detail}`, () => new THREE.IcosahedronGeometry(r, detail));
const slabGeo = (w: number, h: number, d: number, rad: number) => cached(`s|${w}|${h}|${d}|${rad}`, () => {
  const x = w / 2, z = d / 2, s = new THREE.Shape();
  s.moveTo(-x + rad, -z); s.lineTo(x - rad, -z); s.quadraticCurveTo(x, -z, x, -z + rad); s.lineTo(x, z - rad); s.quadraticCurveTo(x, z, x - rad, z);
  s.lineTo(-x + rad, z); s.quadraticCurveTo(-x, z, -x, z - rad); s.lineTo(-x, -z + rad); s.quadraticCurveTo(-x, -z, -x + rad, -z);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); g.clearGroups();
  return g;
});

export const MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
export const MAT_OUTLINE = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
export let OUT = 0.05; // outline thickness in world units, about one screen pixel (set on resize)
/** Every outline still drawn on its own; `geo` is set for round shapes, whose outline is the same shape scaled up. */
export const outlined: { hull: THREE.Mesh; w: number; h: number; d: number; geo?: THREE.BufferGeometry }[] = [];
const hullScale = (o: { w: number; h: number; d: number; geo?: THREE.BufferGeometry }, out: number) =>
  o.geo ? new THREE.Vector3((o.w + 2 * out) / o.w, (o.h + 2 * out) / o.h, (o.d + 2 * out) / o.d) : new THREE.Vector3(o.w + 2 * out, o.h + 2 * out, o.d + 2 * out);

/** Adds a shaded box standing on y (its bottom), centred on x/z. Returns the mesh. */
export function box(parent: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, color: string, outline = true) {
  const m = new THREE.Mesh(shadedGeo(w, h, d, color), MAT);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  if (outline) {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), MAT_OUTLINE);
    hull.scale.set(w + 2 * OUT, h + 2 * OUT, d + 2 * OUT);
    m.add(hull);
    outlined.push({ hull, w, h, d });
  }
  return m;
}

function shaped(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, w: number, h: number, d: number, x: number, y: number, z: number, outline: boolean) {
  const m = new THREE.Mesh(cached(`${geo.uuid}|${color}`, () => shadeByFace(geo.clone(), color)), MAT);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  if (outline) {
    const hull = new THREE.Mesh(geo, MAT_OUTLINE);
    const o = { hull, w, h, d, geo };
    hull.scale.copy(hullScale(o, OUT));
    m.add(hull);
    outlined.push(o);
  }
  return m;
}

/** A faceted cylinder standing on y; `top` sets the top radius (0 makes a cone, a parasol or a roof). */
export function round(parent: THREE.Object3D, r: number, h: number, x: number, y: number, z: number, color: string, o: { top?: number; segs?: number; outline?: boolean } = {}) {
  return shaped(parent, cylGeo(r, o.top ?? r, h, o.segs ?? 12), color, 2 * r, h, 2 * r, x, y, z, o.outline ?? true);
}

/** A low-poly ball resting on y, squashed by `sy` (a bush, a tree crown, a tuft). */
export function ball(parent: THREE.Object3D, r: number, x: number, y: number, z: number, color: string, o: { sy?: number; detail?: number; outline?: boolean } = {}) {
  const sy = o.sy ?? 1;
  const m = shaped(parent, ballGeo(r, o.detail ?? 1), color, 2 * r, 2 * r, 2 * r, x, y, z, o.outline ?? true);
  m.scale.y = sy; m.position.y = y + r * sy;
  return m;
}

/** A slab with rounded corners standing on y (the island, the beach, a plaza). */
export function slab(parent: THREE.Object3D, w: number, h: number, d: number, rad: number, x: number, y: number, z: number, color: string, outline = false) {
  return shaped(parent, slabGeo(w, h, d, rad), color, w, h, d, x, y, z, outline);
}

/** A soft shadow on the ground. */
export function shadow(parent: THREE.Object3D, w: number, d: number, x: number, z: number, opacity = 0.13, y = 0.012) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: PAL.night, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** Sets the outline thickness (about one rendered pixel) and resizes every moving outline. */
export function setOut(v: number) {
  OUT = v;
  outlined.forEach((o) => o.hull.scale.copy(hullScale(o, OUT)));
}

/**
 * Everything that never moves is merged into one mesh per material, and all their outlines into one more, so a
 * frame costs a handful of draw calls instead of several hundred (that is what kept scrolling smooth).
 * Returns a function that rebuilds the merged outline at a new thickness (it changes with the screen size).
 */
/** Keeps only the named attributes and drops the index, so boxes and round shapes merge together. */
function flat(g: THREE.BufferGeometry, keep: string[]) {
  const n = g.index ? g.toNonIndexed() : g;
  Object.keys(n.attributes).forEach((a) => { if (!keep.includes(a)) n.deleteAttribute(a); });
  n.clearGroups();
  return n;
}

export function bakeStatic(root: THREE.Group, keep: THREE.Object3D[]) {
  root.updateMatrixWorld(true);
  const moving = new Set<THREE.Object3D>();
  keep.forEach((k) => k.traverse((o) => moving.add(o)));
  const groups = new Map<THREE.Material, THREE.Mesh[]>();
  const hulls: { m: THREE.Matrix4; w: number; h: number; d: number; geo?: THREE.BufferGeometry }[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || moving.has(o)) return;
    if (o.material === MAT_OUTLINE) return;
    const list = groups.get(o.material) ?? [];
    list.push(o);
    groups.set(o.material, list);
  });
  for (let i = outlined.length - 1; i >= 0; i--) {
    const o = outlined[i];
    if (moving.has(o.hull)) continue;
    hulls.push({ m: o.hull.parent!.matrixWorld.clone(), w: o.w, h: o.h, d: o.d, geo: o.geo });
    outlined.splice(i, 1);
  }
  groups.forEach((meshes, mat) => {
    if (!meshes.length) return;
    const geos = meshes.map((m) => {
      return flat(m.geometry.clone().applyMatrix4(m.matrixWorld), ['position', 'color']);
    });
    const merged = mergeBufferGeometries(geos);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    meshes.forEach((m) => { m.children.slice().forEach((c) => { if ((c as THREE.Mesh).material === MAT_OUTLINE) m.remove(c); }); m.removeFromParent(); });
    root.add(new THREE.Mesh(merged, mat));
  });
  // any outline whose box was merged is now orphaned on a removed mesh; the merged outline replaces them all
  const hullMesh = new THREE.Mesh(new THREE.BufferGeometry(), MAT_OUTLINE);
  root.add(hullMesh);
  return (out: number) => {
    const geos = hulls.map((o) => {
      const v = hullScale(o, out);
      const g = (o.geo ? o.geo.clone() : new THREE.BoxGeometry(1, 1, 1)).scale(v.x, v.y, v.z).applyMatrix4(o.m);
      return flat(g, ['position']);
    });
    const merged = mergeBufferGeometries(geos);
    geos.forEach((g) => g.dispose());
    hullMesh.geometry.dispose();
    if (merged) hullMesh.geometry = merged;
  };
}

export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Person = { p: THREE.Group; body: THREE.Group; legL: THREE.Group; legR: THREE.Group; armL: THREE.Group; armR: THREE.Group };

/** A small person in the same block style as the bot; front is +x. */
export function person(world: THREE.Group, x: number, y: number, z: number, c: { shirt: string; pants: string; skin: string; hat?: string; basket?: boolean }): Person {
  const p = new THREE.Group(); p.position.set(x, y, z); world.add(p);
  shadow(p, 0.7, 0.55, 0.12, -0.08, 0.13);
  const body = new THREE.Group(); p.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
  legL.position.set(0, 0.5, -0.1); legR.position.set(0, 0.5, 0.1);
  [legL, legR].forEach((l) => { box(l, 0.13, 0.5, 0.13, 0, -0.5, 0, c.pants); body.add(l); });
  box(body, 0.3, 0.56, 0.42, 0, 0.5, 0, c.shirt);
  armL.position.set(0, 1.0, -0.27); armR.position.set(0, 1.0, 0.27);
  [armL, armR].forEach((a) => { box(a, 0.11, 0.42, 0.11, 0, -0.42, 0, c.shirt); box(a, 0.1, 0.1, 0.1, 0, -0.52, 0, c.skin, false); body.add(a); });
  box(body, 0.3, 0.3, 0.3, 0, 1.06, 0, c.skin);
  box(body, 0.32, 0.1, 0.32, 0, 1.36, 0, c.hat ?? PAL.night);
  if (c.basket) { box(body, 0.5, 0.16, 0.5, 0, 1.46, 0, ART.ochre); box(body, 0.3, 0.12, 0.3, 0.05, 1.62, 0.05, ART.red, false); }
  return { p, body, legL, legR, armL, armR };
}

export const stepPose = (P: Person, ph: number, amount = 0.6) => {
  const s = Math.sin(ph) * amount;
  P.legL.rotation.z = s; P.legR.rotation.z = -s; P.armL.rotation.z = -s * 0.8; P.armR.rotation.z = s * 0.8;
  P.body.position.y = Math.abs(Math.sin(ph)) * 0.04;
};

