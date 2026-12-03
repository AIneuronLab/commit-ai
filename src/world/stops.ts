/**
 * The places along the route after the headquarters, one every 24 units down the street:
 * 2 the projects showroom, 3 the field (AI at work), 4 the workshop (the four services, and the coder),
 * 5 the road with three milestones (the process), 6 the founder's office, 7 the rooftop on the Corniche,
 * with the Monument de la Renaissance on its hill and the sun setting.
 *
 * Each builder returns the place's group (for hover and click), the parts that move (kept out of the static merge)
 * and an update function called every frame with the time, the scroll position along the route and where the bot is.
 */
import * as THREE from 'three';
import { ART, PAL, ball, box, lerp, round, person, shadow, smooth, type Person } from './kit';

/** Centre of each stop along the street (x). Stop 1 is the headquarters at 0. */
export const STOP_X = [0, 24, 48, 72, 96, 120, 144];
/** Height of the rooftop terrace floor, where the walk ends. */
export const ROOF_Y = 3.76;
/** Where the rooftop's glass lift stands, relative to the building's centre. */
export const LIFT_X = -3.2, LIFT_Z = 3.15;

export type Ctx = { t: number; dt: number; s: number; bot: THREE.Vector3 };
/** One-word tags pinned on the objects of a stop: a point in the place's own space, or an object to follow. */
export type TagKey = 'booking' | 'diagnosis' | 'workflow' | 'drone' | 'automation' | 'web' | 'mobile' | 'api' | 'listen' | 'plan' | 'deliver' | 'founder';
export type Tag = { key: TagKey; at: [number, number, number] | THREE.Object3D; dy?: number };
export type Place = { group: THREE.Group; keep: THREE.Object3D[]; update?: (c: Ctx) => void; tags?: Tag[] };

const BRONZE = '#8C6B45', BRONZE_DARK = '#6E5235', WOOD = '#CFA77E', WOOD_DARK = '#B58C62', WARM_WALL = '#F5EEE2';

function place(world: THREE.Group, x: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);
  world.add(g);
  return g;
}

/** Draws a small pixel glyph (rows of '#' and '.') as boxes on a face looking towards +z. */
function glyph(parent: THREE.Object3D, rows: string[], cx: number, top: number, z: number, cell: number, color: string) {
  const w = rows[0].length;
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '#') box(parent, cell, cell, 0.04, cx + (c - (w - 1) / 2) * cell, top - (r + 1) * cell, z, color, false);
  }));
}

const DIGITS: Record<number, string[]> = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '###', '..#', '###'],
};

/** A cut-away room: floor, back and left walls at full height, low front and right walls, so you see inside. */
function room(g: THREE.Group, W: number, D: number, H: number, floor: string, wall: string, trim: string) {
  box(g, W, 0.2, D, 0, 0, 0, floor);
  box(g, W, H, 0.3, 0, 0.2, -D / 2 + 0.15, wall);
  box(g, 0.3, H, D, -W / 2 + 0.15, 0.2, 0, wall);
  box(g, W, 0.24, 0.34, 0, 0.2 + H, -D / 2 + 0.15, trim);
  box(g, 0.34, 0.24, D, -W / 2 + 0.15, 0.2 + H, 0, trim);
  box(g, 0.3, 0.6, D - 0.3, W / 2 - 0.15, 0.2, 0.15, wall);
  const side = (W - 2.2) / 2;
  box(g, side, 0.5, 0.3, -W / 2 + side / 2, 0.2, D / 2 - 0.15, wall);
  box(g, side, 0.5, 0.3, W / 2 - side / 2, 0.2, D / 2 - 0.15, wall);
}

/* ---------- 2 · the projects showroom ---------- */

export function buildShowroom(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  const W = 10, D = 5, H = 3.9;
  shadow(world, W + 2.4, D + 0.6, x + 1.3, 0.3, 0.12);
  box(g, W, 0.25, D + 0.2, 0, 0, 0, PAL.lineStrong);
  box(g, W, H, D, 0, 0.25, 0, PAL.white);
  box(g, W + 0.16, 0.14, D + 0.16, 0, 0.25 + H, 0, PAL.card);
  box(g, W + 0.16, 0.12, D + 0.16, 0, 2.05, 0, PAL.card);
  // ground floor: glass front, a door under a blue canopy
  const fz = D / 2;
  box(g, W - 0.6, 1.45, 0.06, 0, 0.4, fz + 0.03, PAL.mid, false);
  box(g, W - 0.6, 0.12, 0.07, 0, 1.45, fz + 0.035, PAL.light, false);
  box(g, 1.3, 1.6, 0.08, 0, 0.3, fz + 0.05, PAL.night, false);
  box(g, 1.1, 1.5, 0.09, 0, 0.3, fz + 0.06, PAL.light, false);
  box(g, 2.2, 0.12, 0.9, 0, 1.95, fz + 0.45, PAL.brand);
  [-1.4, 1.4].forEach((z) => { box(g, 0.06, 1.3, 1.8, W / 2 + 0.03, 0.45, z, PAL.mid, false); box(g, 0.06, 1.2, 1.8, W / 2 + 0.03, 2.45, z, PAL.mid, false); });

  // upper floor: three big screens, one per kind of project
  const sy = 2.3, sh = 1.55, pz = fz + 0.1;
  // a booking website
  box(g, 2.9, sh, 0.1, -3.3, sy, fz + 0.04, PAL.night);
  box(g, 2.66, 1.32, 0.03, -3.3, sy + 0.11, pz, PAL.white, false);
  box(g, 2.66, 0.22, 0.04, -3.3, sy + 1.21, pz, PAL.brand, false);
  [ART.ochre, ART.sky, ART.sage].forEach((c, i) => {
    box(g, 0.68, 0.46, 0.04, -4.15 + i * 0.85, sy + 0.66, pz, c, false);
    box(g, 0.6, 0.06, 0.04, -4.15 + i * 0.85, sy + 0.53, pz, PAL.lineStrong, false);
  });
  box(g, 0.9, 0.22, 0.045, -3.3, sy + 0.2, pz, PAL.brand, false);
  const bookOn = box(g, 0.9, 0.22, 0.05, -3.3, sy + 0.2, pz + 0.01, PAL.mint, false);
  keep.push(bookOn);
  // a phone app that recognises a leaf disease
  box(g, 1.2, sh, 0.1, 0, sy, fz + 0.04, PAL.night);
  box(g, 0.98, 1.32, 0.03, 0, sy + 0.11, pz, '#EAF6EE', false);
  box(g, 0.5, 0.5, 0.04, 0, sy + 0.68, pz, PAL.leaf, false);
  box(g, 0.12, 0.12, 0.045, 0.1, sy + 0.9, pz, '#C9A43A', false);
  box(g, 0.1, 0.1, 0.045, -0.12, sy + 0.78, pz, '#C9A43A', false);
  box(g, 0.7, 0.16, 0.04, 0, sy + 0.32, pz, PAL.mint, false);
  const scan = box(g, 0.86, 0.04, 0.06, 0, sy + 0.5, pz + 0.01, PAL.mint, false);
  keep.push(scan);
  // an automated workflow: three steps and a signal passing through them
  box(g, 2.9, sh, 0.1, 3.3, sy, fz + 0.04, PAL.night);
  box(g, 2.66, 1.32, 0.03, 3.3, sy + 0.11, pz, '#EEF3FB', false);
  box(g, 2.0, 0.05, 0.035, 3.3, sy + 0.78, pz, PAL.soft, false);
  [PAL.mint, PAL.brand, PAL.mid].forEach((c, i) => box(g, 0.46, 0.36, 0.045, 2.45 + i * 0.85, sy + 0.62, pz, c, false));
  [0, 1, 2].forEach((i) => box(g, 0.46, 0.06, 0.045, 2.45 + i * 0.85, sy + 0.42, pz, PAL.lineStrong, false));
  const pulse = box(g, 0.14, 0.14, 0.07, 2.45, sy + 0.73, pz + 0.01, PAL.white, false);
  keep.push(pulse);

  // the roof sign: a blue board with </> in white pixels
  box(g, 0.12, 0.6, 0.12, -1.2, 0.39 + H, fz - 0.5, PAL.night);
  box(g, 0.12, 0.6, 0.12, 1.2, 0.39 + H, fz - 0.5, PAL.night);
  box(g, 3.2, 1.0, 0.14, 0, 0.9 + H, fz - 0.5, PAL.brand);
  glyph(g, ['..#..#.#..', '.#...#..#.', '#...#....#', '.#..#...#.', '..#.#..#..'], 0, 1.75 + H, fz - 0.41, 0.14, PAL.white);

  // planters and two visitors looking up at the screens
  [[-4.3, 3.3], [4.3, 3.3]].forEach(([px, pz2]) => { box(g, 1.0, 0.35, 0.5, px, 0, pz2, PAL.lineStrong); box(g, 0.9, 0.35, 0.42, px, 0.35, pz2, PAL.leaf); });
  const v1 = person(g, -2.6, 0.06, 3.4, { shirt: ART.terracotta, pants: PAL.night, skin: ART.skin2, hat: PAL.night });
  const v2 = person(g, -1.9, 0.06, 3.5, { shirt: PAL.white, pants: PAL.brand, skin: ART.skin1, hat: ART.lemon });
  [v1, v2].forEach((v) => { v.p.rotation.y = Math.PI / 2; keep.push(v.p); });

  return {
    group: g, keep,
    tags: [{ key: 'booking', at: [-3.3, sy + sh + 0.2, fz] }, { key: 'diagnosis', at: [0, sy + sh + 0.2, fz] }, { key: 'workflow', at: [3.3, sy + sh + 0.2, fz] }],
    update: ({ t }) => {
      bookOn.visible = Math.floor(t * 1.4) % 2 === 0;
      scan.position.y = sy + 0.22 + ((t * 0.45) % 1) * 1.1;
      pulse.position.x = 2.45 + ((t * 0.55) % 1) * 1.7;
      v1.armR.rotation.z = Math.floor(t / 2.5) % 2 ? 2.2 + Math.sin(t * 3) * 0.15 : 0;
      v2.body.position.y = Math.floor(t * 1.5) % 2 ? 0.02 : 0;
    },
  };
}

/* ---------- 3 · the field: AI at work ---------- */

export function buildField(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  box(g, 12.4, 0.08, 6.6, 0, 0, -0.3, PAL.earth, false);
  for (let r = 0; r < 6; r++) {
    const z = -3.0 + r * 1.05;
    box(g, 11.4, 0.14, 0.55, 0, 0.08, z, '#9B7E5B', false);
    for (let i = 0; i < 13; i++) {
      const sick = (r * 13 + i * 7) % 11 === 0;
      ball(g, 0.25, -5.2 + i * 0.87, 0.2, z, sick ? '#D9C35E' : (i + r) % 2 ? PAL.leaf : PAL.leafDark, { sy: 0.8 + ((r + i) % 3) * 0.18 });
    }
  }
  // fence with a gate
  for (let fx = -6.1; fx <= 6.2; fx += 1.2) if (Math.abs(fx) > 0.7) box(g, 0.12, 0.75, 0.12, fx, 0, 3.0, PAL.trunk);
  box(g, 5.4, 0.08, 0.06, -3.4, 0.5, 3.0, PAL.trunk, false);
  box(g, 5.4, 0.08, 0.06, 3.4, 0.5, 3.0, PAL.trunk, false);
  // a shed and a water tank
  shadow(world, 3.2, 3.0, x + 7.7, -1.2, 0.12);
  box(g, 2.2, 1.8, 2.4, 7.4, 0, -1.0, ART.terracotta);
  box(g, 2.5, 0.14, 2.7, 7.4, 1.8, -1.0, PAL.lineStrong);
  box(g, 0.6, 1.1, 0.05, 7.4, 0, 0.23, PAL.soft, false);
  box(g, 0.05, 0.5, 0.6, 8.53, 0.8, -1.0, PAL.light, false);
  round(g, 0.48, 1.0, 7.2, 1.94, -1.5, PAL.lineStrong, { segs: 12 });
  round(g, 0.5, 0.08, 7.2, 2.94, -1.5, PAL.white, { segs: 12, outline: false });

  // the farmer checks the diagnosis on a phone
  const farmer = person(g, 5.6, 0.08, 1.9, { shirt: ART.sage, pants: PAL.soft, skin: ART.skin3, hat: ART.ochre });
  farmer.p.rotation.y = Math.PI * 0.85;
  farmer.armR.rotation.z = 1.5;
  box(farmer.armR, 0.08, 0.24, 0.16, 0.04, -0.66, 0, PAL.night);
  const phoneLit = box(farmer.armR, 0.09, 0.18, 0.12, 0.05, -0.64, 0, PAL.mint, false);
  keep.push(farmer.p);

  // a drone sweeping the rows, with the patch it is scanning
  const drone = new THREE.Group(); g.add(drone); keep.push(drone);
  box(drone, 0.5, 0.14, 0.5, 0, 0, 0, PAL.night);
  box(drone, 1.1, 0.06, 0.1, 0, 0.06, 0, PAL.soft, false);
  box(drone, 0.1, 0.06, 1.1, 0, 0.06, 0, PAL.soft, false);
  box(drone, 0.14, 0.08, 0.14, 0, -0.08, 0, PAL.mint, false);
  const rotors = [[0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]].map(([rx, rz]) => {
    const r = new THREE.Group(); r.position.set(rx, 0.14, rz); drone.add(r);
    box(r, 0.5, 0.02, 0.08, 0, 0, 0, PAL.lineStrong, false);
    return r;
  });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ color: PAL.mint, transparent: true, opacity: 0.35, depthWrite: false }));
  patch.rotation.x = -Math.PI / 2; g.add(patch); keep.push(patch);

  return {
    group: g, keep,
    tags: [{ key: 'drone', at: drone, dy: 0.5 }],
    update: ({ t, dt }) => {
      const u = (t * 0.07) % 1, row = Math.floor(u * 6), f = (u * 6) % 1;
      const dx = row % 2 ? lerp(5.0, -5.0, f) : lerp(-5.0, 5.0, f), dz = -3.0 + row * 1.05;
      drone.position.set(dx, 2.3 + Math.sin(t * 3) * 0.08, dz);
      patch.position.set(dx, 0.66, dz);
      rotors.forEach((r) => { r.rotation.y += dt * 30; });
      phoneLit.visible = Math.floor(t * 2) % 2 === 0;
    },
  };
}

/* ---------- 4 · the workshop: four services and the coder ---------- */

export function buildWorkshop(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  const W = 10, D = 6;
  shadow(world, W + 1.4, D + 0.4, x + 0.8, 0, 0.1);
  room(g, W, D, 3.2, PAL.card, PAL.white, PAL.brand);
  for (let i = -4; i <= 4; i++) box(g, 0.03, 0.205, D - 0.6, i * 1.1, 0, 0, PAL.line, false);
  [0.6, 3.4].forEach((wx) => box(g, 1.6, 0.8, 0.05, wx, 2.2, -D / 2 + 0.32, PAL.light, false));

  // automation: a conveyor with parcels and a turning gear above it
  box(g, 3.2, 0.55, 0.8, -3.0, 0.2, -2.2, PAL.soft);
  box(g, 3.2, 0.06, 0.7, -3.0, 0.75, -2.2, PAL.night, false);
  const parcels = [ART.ochre, ART.lemon, ART.sky].map((c) => { const b = box(g, 0.36, 0.32, 0.36, -4.3, 0.81, -2.2, c); keep.push(b); return b; });
  const gear = new THREE.Group(); gear.position.set(-3.0, 2.25, -D / 2 + 0.34); g.add(gear); keep.push(gear);
  [0, Math.PI / 4].forEach((a) => { const s = new THREE.Group(); s.rotation.z = a; gear.add(s); box(s, 1.0, 0.26, 0.1, 0, -0.13, 0, PAL.mid, false); box(s, 0.26, 1.0, 0.1, 0, -0.5, 0, PAL.mid, false); });
  box(gear, 0.6, 0.6, 0.12, 0, -0.3, 0, PAL.brand, false);
  box(gear, 0.22, 0.22, 0.14, 0, -0.11, 0, PAL.white, false);

  // web: a desk against the left wall with a big screen showing a site
  box(g, 0.9, 0.75, 2.0, -4.35, 0.2, 0.5, WOOD);
  box(g, 0.1, 1.0, 1.5, -4.4, 1.05, 0.5, PAL.night);
  box(g, 0.03, 0.84, 1.34, -4.335, 1.13, 0.5, PAL.white, false);
  box(g, 0.04, 0.16, 1.34, -4.33, 1.8, 0.5, PAL.brand, false);
  [[0.15, ART.sky], [0.85, ART.ochre]].forEach(([zz, c]) => box(g, 0.04, 0.36, 0.5, -4.33, 1.3, (zz as number) - 0.0, c as string, false));

  // mobile: a giant phone on a stand, a notification blinking
  box(g, 0.9, 0.8, 0.6, 1.6, 0.2, -2.3, PAL.lineStrong);
  box(g, 0.66, 1.2, 0.12, 1.6, 1.0, -2.3, PAL.night);
  box(g, 0.54, 1.02, 0.03, 1.6, 1.08, -2.225, PAL.white, false);
  [[-0.13, 1.75], [0.13, 1.75], [-0.13, 1.47], [0.13, 1.47], [-0.13, 1.19], [0.13, 1.19]].forEach(([dx, y], i) => box(g, 0.2, 0.2, 0.04, 1.6 + dx, y, -2.215, [PAL.brand, PAL.mint, ART.ochre, PAL.mid, ART.sage, ART.pink][i], false));
  const notif = box(g, 0.12, 0.12, 0.06, 1.85, 2.05, -2.2, ART.red, false); keep.push(notif);

  // API: a server rack with blinking lights
  box(g, 0.9, 2.1, 0.8, 3.7, 0.2, -2.3, PAL.night);
  const leds: THREE.Mesh[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const l = box(g, 0.1, 0.08, 0.04, 3.45 + c * 0.22, 0.6 + r * 0.32, -1.88, c === 0 ? PAL.mint : PAL.mid, false); leds.push(l); keep.push(l); }

  // the coder at a desk, facing the laptop, headphones on, coffee at hand
  box(g, 1.0, 0.75, 1.6, 1.0, 0.2, 0.7, PAL.white);
  box(g, 0.5, 0.04, 0.7, 0.9, 0.95, 0.7, PAL.lineStrong);
  box(g, 0.05, 0.46, 0.7, 1.15, 0.99, 0.7, PAL.lineStrong);
  box(g, 0.02, 0.1, 0.1, 1.18, 1.18, 0.7, PAL.mint, false);
  const mugDesk = box(g, 0.14, 0.16, 0.14, 0.75, 0.95, 1.3, ART.red); keep.push(mugDesk);
  box(g, 0.55, 0.45, 0.55, -0.1, 0.2, 0.7, PAL.brand);
  box(g, 0.1, 0.75, 0.55, -0.42, 0.65, 0.7, PAL.brand);
  const coder = person(g, -0.05, 0.15, 0.7, { shirt: PAL.soft, pants: PAL.night, skin: ART.skin2, hat: PAL.night });
  coder.legL.rotation.z = 1.45; coder.legR.rotation.z = 1.45;
  box(coder.body, 0.08, 0.06, 0.38, 0, 1.4, 0, PAL.mint, false);
  [-0.18, 0.18].forEach((cz) => box(coder.body, 0.14, 0.16, 0.06, 0, 1.0, cz, PAL.mint, false));
  const mugHand = box(coder.armL, 0.14, 0.16, 0.14, 0.06, -0.7, 0, ART.red);
  keep.push(coder.p);

  return {
    group: g, keep,
    tags: [{ key: 'automation', at: [-3.0, 1.35, -2.2] }, { key: 'web', at: [-4.4, 2.3, 0.5] }, { key: 'mobile', at: [1.6, 2.5, -2.3] }, { key: 'api', at: [3.7, 2.6, -2.3] }],
    update: ({ t, dt }) => {
      parcels.forEach((p, i) => { p.position.x = -4.3 + (((t * 0.5) + i / 3) % 1) * 2.6; });
      gear.rotation.z -= dt * 1.2;
      notif.visible = Math.floor(t * 2) % 2 === 0;
      if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) leds.forEach((l, i) => { l.visible = ((i * 7 + Math.floor(t * 5)) % 5) !== 0; });
      // typing, and a sip of coffee every few seconds
      const cyc = t % 7, sip = cyc > 5.2 ? Math.sin(((cyc - 5.2) / 1.8) * Math.PI) : 0;
      coder.armR.rotation.z = 1.25 + Math.sin(t * 22) * 0.07;
      coder.armL.rotation.z = sip > 0 ? lerp(1.25, 2.55, Math.min(1, sip * 1.6)) : 1.25 + Math.sin(t * 22 + 1.6) * 0.07;
      mugHand.visible = sip > 0; mugDesk.visible = sip <= 0;
    },
  };
}

/* ---------- 5 · the road with three milestones: the process ---------- */

export function buildMethod(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  const MX = [-6, 0, 6], flagCol = [PAL.mint, PAL.light, ART.lemon];
  const flags = MX.map((m, i) => {
    box(g, 0.8, 1.5, 0.55, m, 0, 3.7, PAL.lineStrong);
    box(g, 1.0, 0.95, 0.12, m, 1.5, 3.75, PAL.brand);
    glyph(g, DIGITS[i + 1], m, 2.32, 3.83, 0.13, PAL.white);
    box(g, 0.08, 2.7, 0.08, m + 0.75, 0, 3.7, PAL.night);
    const f = new THREE.Group(); f.position.set(m + 1.12, 0.4, 3.7); g.add(f); keep.push(f);
    box(f, 0.62, 0.42, 0.05, 0, 0, 0, flagCol[i]);
    return f;
  });

  // 1 · first conversation: two people at a café table, a speech bubble over them
  box(g, 0.9, 0.7, 0.9, -6, 0, 0.4, PAL.white);
  box(g, 0.08, 1.6, 0.08, -6, 0.7, 0.4, PAL.night, false);
  box(g, 1.8, 0.12, 1.8, -6, 2.3, 0.4, ART.red);
  [-7.0, -5.0].forEach((cx) => box(g, 0.5, 0.45, 0.5, cx, 0, 0.4, PAL.brand));
  const c1 = person(g, -6.9, 0, 0.4, { shirt: ART.ochre, pants: PAL.night, skin: ART.skin1 });
  const c2 = person(g, -5.1, 0, 0.4, { shirt: PAL.mid, pants: PAL.soft, skin: ART.skin3, hat: PAL.white });
  c2.p.rotation.y = Math.PI;
  [c1, c2].forEach((c) => { c.legL.rotation.z = 1.4; c.legR.rotation.z = 1.4; c.p.position.y = -0.05; keep.push(c.p); });
  const talk = new THREE.Group(); talk.position.set(-6, 2.9, 0.4); g.add(talk); keep.push(talk);
  box(talk, 0.9, 0.5, 0.1, 0, 0, 0, PAL.white);
  [-0.22, 0, 0.22].forEach((dx) => box(talk, 0.1, 0.1, 0.04, dx, 0.2, 0.06, PAL.night, false));
  // 2 · a written plan: a drawing board with a blueprint and a clock
  box(g, 0.1, 1.9, 0.1, -0.8, 0, 0.2, PAL.trunk); box(g, 0.1, 1.9, 0.1, 0.8, 0, 0.2, PAL.trunk);
  box(g, 2.0, 1.4, 0.1, 0, 0.8, 0.25, PAL.white);
  box(g, 1.8, 1.2, 0.04, 0, 0.9, 0.32, PAL.brand, false);
  [[0, 1.75, 1.4, 0.05], [-0.4, 1.4, 0.6, 0.05], [0.4, 1.2, 0.6, 0.05], [0, 1.0, 1.4, 0.05], [-0.65, 1.0, 0.05, 0.8], [0.65, 1.0, 0.05, 0.8]].forEach(([bx, by, bw, bh]) => box(g, bw, bh, 0.045, bx, by, 0.33, PAL.white, false));
  box(g, 0.1, 2.4, 0.1, 1.7, 0, 0.2, PAL.night);
  box(g, 0.8, 0.8, 0.12, 1.7, 2.3, 0.25, PAL.white);
  const hand = new THREE.Group(); hand.position.set(1.7, 2.7, 0.33); g.add(hand); keep.push(hand);
  box(hand, 0.06, 0.3, 0.03, 0, 0, 0, PAL.night, false);
  // 3 · delivery: a small building going up, a crane, a mint check flag when done
  box(g, 2.8, 1.3, 2.2, 6, 0, -0.4, ART.lemon);
  [[-1.2, 0.5], [1.2, 0.5]].forEach(([dx]) => box(g, 0.44, 0.5, 0.05, 6 + dx * 0.6, 0.5, 0.72, PAL.soft, false));
  const upper = new THREE.Group(); upper.position.set(6, 1.3, -0.4); g.add(upper); keep.push(upper);
  box(upper, 2.8, 1.1, 2.2, 0, 0, 0, ART.lemon);
  box(upper, 2.9, 0.12, 2.3, 0, 1.1, 0, PAL.white);
  [-0.7, 0.7].forEach((dx) => box(upper, 0.44, 0.5, 0.05, dx, 0.35, 1.12, PAL.soft, false));
  [[-1.55, 0.75], [1.55, 0.75]].forEach(([dx, dz]) => box(g, 0.08, 2.6, 0.08, 6 + dx, 0, -0.4 + dz, PAL.taxi));
  box(g, 0.35, 4.4, 0.35, 8.4, 0, -1.6, PAL.taxi);
  box(g, 3.6, 0.22, 0.24, 7.2, 4.4, -1.6, PAL.taxi);
  box(g, 0.5, 0.5, 0.5, 9.2, 4.0, -1.6, PAL.soft);
  const hook = new THREE.Group(); hook.position.set(5.8, 4.4, -1.6); g.add(hook); keep.push(hook);
  box(hook, 0.03, 1.0, 0.03, 0, -1.0, 0, PAL.night, false);
  box(hook, 0.3, 0.2, 0.3, 0, -1.2, 0, PAL.night);
  const done = new THREE.Group(); done.position.set(6.8, 2.52, 0.2); g.add(done); keep.push(done);
  box(done, 0.06, 0.9, 0.06, 0, 0, 0, PAL.night);
  box(done, 0.5, 0.34, 0.04, 0.28, 0.54, 0, PAL.mint);

  return {
    group: g, keep,
    tags: [{ key: 'listen', at: [MX[0], 3.0, 3.7] }, { key: 'plan', at: [MX[1], 3.0, 3.7] }, { key: 'deliver', at: [MX[2], 3.0, 3.7] }],
    update: ({ t, bot }) => {
      flags.forEach((f, i) => { f.position.y = lerp(0.4, 2.2, smooth(x + MX[i] - 1.0, x + MX[i] + 0.6, bot.x)); });
      talk.position.y = 2.9 + (Math.floor(t * 2) % 2) * 0.06;
      c1.armR.rotation.z = 1.6 + Math.sin(t * 6) * 0.3;
      c2.armL.rotation.z = 1.6 + Math.sin(t * 5 + 2) * 0.3;
      hand.rotation.z = -t * 1.5;
      hook.position.y = 4.4 + Math.sin(t * 1.4) * 0.25;
      const built = smooth(x + 2.5, x + 6.5, bot.x);
      upper.scale.y = Math.max(0.001, built); upper.visible = built > 0.01;
      done.visible = built > 0.98;
    },
  };
}

/** The founder as a chunky figure with the bot's proportions (front is +x). Same parts as a Person, so he can wave. */
function founder(parent: THREE.Group, x: number, y: number, z: number): Person {
  const SKIN = ART.skin2, SKIN_DARK = '#7E5136', SUIT = '#2F5FB8', SUIT_DARK = '#244C96', HAIR = '#16120F';
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p);
  shadow(p, 0.8, 0.7, 0.12, -0.06, 0.12);
  const body = new THREE.Group(); p.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
  legL.position.set(0, 0.4, -0.12); legR.position.set(0, 0.4, 0.12);
  [legL, legR].forEach((l) => { box(l, 0.17, 0.4, 0.17, 0, -0.4, 0, PAL.night); box(l, 0.26, 0.08, 0.19, 0.04, -0.4, 0, '#111827'); body.add(l); });
  // blazer, open on a white shirt with a mint tie
  box(body, 0.42, 0.54, 0.56, 0, 0.38, 0, SUIT);
  const fx = 0.215;
  box(body, 0.02, 0.5, 0.22, fx, 0.4, 0, PAL.white, false);
  box(body, 0.025, 0.36, 0.07, fx + 0.006, 0.48, 0, PAL.mint, false);
  box(body, 0.025, 0.07, 0.1, fx + 0.008, 0.83, 0, PAL.mint, false);
  [-0.12, 0.12].forEach((zz) => box(body, 0.022, 0.26, 0.05, fx + 0.004, 0.6, zz, SUIT_DARK, false)); // lapels
  box(body, 0.022, 0.05, 0.09, fx + 0.004, 0.7, -0.19, PAL.white, false); // pocket square
  box(body, 0.43, 0.05, 0.57, 0, 0.38, 0, SUIT_DARK, false); // hem
  // arms: blazer sleeves, white cuffs, hands
  armL.position.set(0, 0.88, -0.36); armR.position.set(0, 0.88, 0.36);
  [armL, armR].forEach((a) => { box(a, 0.15, 0.4, 0.15, 0, -0.4, 0, SUIT); box(a, 0.16, 0.05, 0.16, 0, -0.42, 0, PAL.white, false); box(a, 0.13, 0.12, 0.13, 0, -0.54, 0, SKIN); body.add(a); });
  box(armL, 0.165, 0.05, 0.165, 0, -0.35, 0, PAL.mint, false); // a watch
  // neck and the big head
  box(body, 0.16, 0.06, 0.16, 0, 0.92, 0, SKIN_DARK, false);
  const hy = 0.96;
  box(body, 0.46, 0.46, 0.48, 0, hy, 0, SKIN);
  const hx = 0.235;
  // hair: a short flat top with a straight hairline and short sides
  box(body, 0.5, 0.1, 0.52, -0.01, hy + 0.44, 0, HAIR);
  box(body, 0.03, 0.05, 0.44, hx - 0.005, hy + 0.39, 0, HAIR, false);
  [-0.245, 0.245].forEach((zz) => box(body, 0.34, 0.16, 0.03, -0.07, hy + 0.28, zz, HAIR, false));
  box(body, 0.03, 0.18, 0.48, -0.245, hy + 0.22, 0, HAIR, false);
  // ears, eyebrows, glasses (white frames so they read on the dark face), eyes, nose, smile, a short beard line
  [-0.255, 0.255].forEach((zz) => box(body, 0.1, 0.12, 0.03, 0, hy + 0.2, zz, SKIN_DARK, false));
  [-0.1, 0.1].forEach((zz) => {
    box(body, 0.02, 0.025, 0.11, hx, hy + 0.34, zz, HAIR, false);
    box(body, 0.02, 0.13, 0.15, hx + 0.002, hy + 0.2, zz, PAL.white, false);
    box(body, 0.022, 0.08, 0.09, hx + 0.006, hy + 0.225, zz, '#BFD3F2', false);
    box(body, 0.024, 0.05, 0.04, hx + 0.008, hy + 0.24, zz, PAL.night, false);
  });
  box(body, 0.024, 0.03, 0.06, hx + 0.004, hy + 0.27, 0, PAL.white, false); // bridge
  box(body, 0.04, 0.06, 0.06, hx + 0.01, hy + 0.14, 0, SKIN_DARK, false);  // nose
  box(body, 0.02, 0.03, 0.16, hx + 0.002, hy + 0.07, 0, '#3E261A', false); // smile
  box(body, 0.02, 0.05, 0.3, hx + 0.001, hy + 0.0, 0, '#3A2618', false);   // beard line
  p.scale.setScalar(1.3);
  return { p, body, legL, legR, armL, armR };
}

/* ---------- 6 · the founder's office ---------- */

export function buildOffice(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  const W = 9, D = 6;
  shadow(world, W + 1.4, D + 0.4, x + 0.8, 0, 0.1);
  room(g, W, D, 3.2, WOOD, WARM_WALL, PAL.brand);
  for (let i = -3; i <= 3; i++) box(g, W - 0.6, 0.205, 0.03, 0.15, 0, i * 0.8, WOOD_DARK, false);
  // bookcase
  box(g, 2.4, 2.3, 0.5, -2.5, 0.2, -2.45, PAL.trunk);
  const bookCols = [PAL.brand, ART.red, ART.lemon, PAL.mint, ART.sky, ART.ochre, PAL.night];
  for (let sh = 0; sh < 3; sh++) for (let b = 0; b < 7; b++) box(g, 0.22, 0.48 - (b % 3) * 0.06, 0.06, -3.45 + b * 0.31, 0.45 + sh * 0.7, -2.18, bookCols[(b + sh * 2) % 7], false);
  // world map with three pins: Dakar, Libreville, Kigali
  box(g, 2.3, 1.4, 0.06, 1.5, 1.3, -2.68, PAL.lineStrong);
  box(g, 2.1, 1.2, 0.03, 1.5, 1.4, -2.64, PAL.light, false);
  [[1.3, 1.75, 0.7, 0.5], [1.55, 1.55, 0.5, 0.5], [1.5, 1.6, 0.3, 0.5]].forEach(([mx, my, mw, mh]) => box(g, mw, mh, 0.035, mx, my - mh / 2 - 0.3, -2.62, PAL.sand, false));
  const pins = [[1.05, 1.68], [1.6, 1.38], [1.85, 1.42]].map(([px, py]) => { const p = box(g, 0.08, 0.08, 0.05, px, py, -2.6, ART.red, false); keep.push(p); return p; });
  // window, sofa, rug, plant, desk with a monitor (its back to us)
  box(g, 0.05, 1.0, 1.6, -4.18, 1.4, 0.8, PAL.light, false);
  box(g, 0.8, 0.5, 2.0, -3.75, 0.2, 1.3, PAL.brand);
  box(g, 0.25, 0.95, 2.0, -4.1, 0.2, 1.3, PAL.brand);
  box(g, 3.2, 0.03, 2.0, -0.4, 0.2, 1.1, PAL.light, false);
  box(g, 0.5, 0.5, 0.5, 3.8, 0.2, -2.3, ART.terracotta); box(g, 0.7, 0.9, 0.7, 3.8, 0.7, -2.3, PAL.leaf);
  box(g, 1.8, 0.75, 0.9, 1.4, 0.2, -1.1, PAL.trunk);
  box(g, 1.0, 0.65, 0.08, 1.4, 1.0, -1.25, PAL.night);
  box(g, 0.1, 0.1, 0.02, 1.4, 1.3, -1.2, PAL.mint, false);
  box(g, 0.6, 0.5, 0.6, 1.4, 0.2, -2.0, PAL.soft);
  // the founder, built like the bot (chunky, big head, same scale) so the two read as a pair: blue blazer over a
  // white shirt, mint tie, round glasses, short black hair; he stands at the front of the office, next to where the bot stops
  const f = founder(g, 2.9, 0.2, 2.05);
  f.p.rotation.y = -Math.PI / 4;
  keep.push(f.p);

  return {
    group: g, keep,
    tags: [{ key: 'founder', at: f.p, dy: 2.35 }],
    update: ({ t, s }) => {
      const greet = s > 4.9 && s < 5.75;
      f.armR.rotation.x = greet ? -(2.4 + Math.sin(t * 10) * 0.35) : 0;
      f.body.position.y = !greet && Math.floor(t / 2) % 2 ? 0.02 : 0;
      pins.forEach((p, i) => { p.visible = Math.floor(t * 1.5 + i * 0.5) % 3 !== 0; });
    },
  };
}

/* ---------- 7 · the rooftop on the Corniche, the monument, the sunset ---------- */

export function buildRooftop(world: THREE.Group, x: number): Place {
  const g = place(world, x), keep: THREE.Object3D[] = [];
  const W = 8, D = 5, H = ROOF_Y - 0.06;
  shadow(world, W + 2.2, D + 0.6, x + 1.2, 0.3, 0.12);
  box(g, W, 0.25, D + 0.2, 0, 0, 0, PAL.lineStrong);
  box(g, W, H - 0.31, D, 0, 0.25, 0, ART.sky);
  box(g, W + 0.16, 0.12, D + 0.16, 0, H - 0.06, 0, PAL.white);
  for (let f = 0; f < 2; f++) {
    const y = 0.55 + f * 1.6;
    [-2.8, -1.2, 1.2, 2.8].forEach((wx) => box(g, 0.9, 0.8, 0.06, wx, y, D / 2 + 0.03, PAL.mid, false));
    [-1.4, 0, 1.4].forEach((wz) => box(g, 0.06, 0.8, 0.9, W / 2 + 0.03, y, wz, PAL.mid, false));
  }
  box(g, 0.9, 1.3, 0.07, 0, 0.25, D / 2 + 0.04, PAL.soft, false);
  // the parapet, open where the stairs arrive
  box(g, W, 0.42, 0.12, 0, ROOF_Y, -D / 2 + 0.06, PAL.white);
  box(g, 0.12, 0.42, D, -W / 2 + 0.06, ROOF_Y, 0, PAL.white);
  box(g, 0.12, 0.42, D, W / 2 - 0.06, ROOF_Y, 0, PAL.white);
  box(g, 0.5, 0.42, 0.12, -W / 2 + 0.25, ROOF_Y, D / 2 - 0.06, PAL.white);
  box(g, 6.3, 0.42, 0.12, 0.85, ROOF_Y, D / 2 - 0.06, PAL.white);
  // a glass lift on the front, from the sidewalk up to the terrace: a frame, glass on the two sides we see, a cabin
  const lx = LIFT_X, lz = LIFT_Z, top = ROOF_Y + 0.9;
  [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]].forEach(([dx, dz]) => box(g, 0.1, top, 0.1, lx + dx, 0, lz + dz, PAL.night));
  box(g, 1.3, 0.16, 1.1, lx, top, lz, PAL.brand);
  box(g, 1.2, 0.12, 1.0, lx, 0, lz, PAL.lineStrong);
  const glass = new THREE.MeshBasicMaterial({ color: PAL.light, transparent: true, opacity: 0.3, depthWrite: false });
  const side = new THREE.Mesh(new THREE.PlaneGeometry(0.9, top), glass); side.rotation.y = Math.PI / 2; side.position.set(lx + 0.55, top / 2, lz); g.add(side);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.0, top), glass); front.position.set(lx, top / 2, lz + 0.45); g.add(front);
  box(g, 1.0, 0.08, 0.6, lx, ROOF_Y - 0.08, D / 2 + 0.15, PAL.white, false); // the step from the lift onto the terrace
  const cabin = new THREE.Group(); cabin.position.set(lx, 0.12, lz); g.add(cabin); keep.push(cabin);
  box(cabin, 0.96, 0.1, 0.84, 0, 0, 0, PAL.brand);
  box(cabin, 0.96, 0.08, 0.84, 0, 2.2, 0, PAL.brand);
  box(cabin, 0.06, 2.2, 0.06, 0.45, 0.1, 0.39, PAL.mid, false);
  // the terrace: table, chairs, parasol, plants, a telescope pointing at the sea
  box(g, 1.0, 0.7, 1.0, -1.2, ROOF_Y, -0.6, PAL.white);
  [[-2.1, -0.6], [-0.3, -0.6]].forEach(([cx, cz]) => box(g, 0.5, 0.45, 0.5, cx, ROOF_Y, cz, PAL.brand));
  box(g, 0.08, 1.6, 0.08, -1.2, ROOF_Y + 0.7, -0.6, PAL.night, false);
  box(g, 2.0, 0.14, 2.0, -1.2, ROOF_Y + 2.3, -0.6, ART.red);
  [[-3.4, -1.9], [3.4, -1.9], [-3.4, 1.8]].forEach(([px, pz]) => { box(g, 0.5, 0.4, 0.5, px, ROOF_Y, pz, ART.terracotta); box(g, 0.6, 0.6, 0.6, px, ROOF_Y + 0.4, pz, PAL.leaf); });
  box(g, 0.08, 0.7, 0.08, 2.0, ROOF_Y, -1.4, PAL.night, false);
  box(g, 0.7, 0.2, 0.2, 2.2, ROOF_Y + 0.75, -1.3, PAL.soft);
  // string lights over the terrace: off by day, warm at sunset
  [[-3.7, -2.2], [3.7, -2.2], [-3.7, 2.2]].forEach(([px, pz]) => box(g, 0.08, 1.7, 0.08, px, ROOF_Y, pz, PAL.night));
  const bulbs: THREE.Mesh[] = [];
  for (let i = 0; i <= 12; i++) bulbs.push(box(g, 0.12, 0.12, 0.12, -3.7 + i * (7.4 / 12), ROOF_Y + 1.55 - Math.sin((i / 12) * Math.PI) * 0.25, -2.2, PAL.taxi, false));
  for (let i = 1; i <= 7; i++) bulbs.push(box(g, 0.12, 0.12, 0.12, -3.7, ROOF_Y + 1.55 - Math.sin((i / 7) * Math.PI) * 0.25, -2.2 + i * (4.4 / 7), PAL.taxi, false));
  bulbs.forEach((b) => keep.push(b));

  return {
    group: g, keep,
    update: ({ t, s, bot }) => {
      // the cabin carries the bot up, and waits at the top once he is out
      const inLift = Math.abs(bot.x - (x + lx)) < 0.3 && bot.z < lz + 0.3;
      cabin.position.y = inLift ? bot.y - 0.12 : s > 6.5 ? ROOF_Y - 0.12 : 0.12;
      const on = s > 5.7;
      bulbs.forEach((b, i) => { b.visible = on && (Math.floor(t * 2 + i) % 7 !== 0); });
    },
  };
}

/** The Monument de la Renaissance on its hill, facing the sea; and the sun that sets behind it towards the end. */
export function buildMonument(world: THREE.Group, x: number, z: number) {
  const g = place(world, x); g.position.z = z;
  box(g, 13, 1.0, 9, 0, 0, 0, PAL.leaf);
  box(g, 9, 1.0, 6.5, 0, 1.0, 0, '#9CC58F');
  box(g, 5.5, 1.0, 4.2, 0, 2.0, 0, '#C9B48C');
  for (let i = 0; i < 9; i++) box(g, 1.4, 0.34 * (i + 1), 0.36, 0, 0, 4.4 - i * 0.36 - 0.18, PAL.white);
  box(g, 2.4, 0.8, 2.2, 0, 3.0, 0, PAL.lineStrong);
  const top = 3.8;
  // the man, holding the child up towards the sea
  [-0.22, 0.22].forEach((lx) => box(g, 0.36, 1.5, 0.4, lx, top, 0.2, BRONZE));
  box(g, 1.0, 1.6, 0.66, 0, top + 1.5, 0.2, BRONZE);
  box(g, 0.46, 0.52, 0.46, 0, top + 3.1, 0.2, BRONZE_DARK);
  box(g, 0.3, 1.5, 0.3, 0.55, top + 2.9, 0.35, BRONZE);
  box(g, 0.4, 0.9, 0.4, 0.6, top + 4.4, 0.45, BRONZE_DARK);
  box(g, 0.2, 0.2, 0.8, 0.6, top + 5.0, 0.95, BRONZE);
  box(g, 0.8, 0.26, 0.26, -0.6, top + 2.6, -0.1, BRONZE);
  // the woman, leaning back, an arm stretched behind her, her scarf flying
  const w = new THREE.Group(); w.position.set(-0.8, top, -0.4); w.rotation.x = -0.28; w.rotation.z = 0.12; g.add(w);
  [-0.16, 0.16].forEach((lx) => box(w, 0.3, 1.4, 0.34, lx, 0, 0, BRONZE_DARK));
  box(w, 0.8, 1.4, 0.55, 0, 1.4, 0, BRONZE_DARK);
  box(w, 0.4, 0.46, 0.4, 0, 2.8, 0, BRONZE);
  box(w, 0.26, 1.2, 0.26, -0.5, 1.4, -0.5, BRONZE_DARK);
  box(w, 0.5, 0.2, 1.1, 0.1, 2.5, -0.7, BRONZE);
}

/** A big pixel sun, facing the camera; the world places it (it sets behind the monument at the end). */
export function buildSun(world: THREE.Group, camDir: THREE.Vector3) {
  const sun = new THREE.Group(); world.add(sun);
  const c = '#FFB85C', hi = '#FFDB94';
  box(sun, 3.6, 2.0, 0.1, 0, -1.0, 0, c, false);
  box(sun, 2.8, 2.8, 0.1, 0, -1.4, 0, c, false);
  box(sun, 2.0, 3.6, 0.1, 0, -1.8, 0, c, false);
  box(sun, 1.6, 1.6, 0.12, -0.4, -0.5, 0.02, hi, false);
  sun.lookAt(camDir);
  return { sun };
}

export type { Person };
