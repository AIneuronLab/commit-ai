/**
 * The Commit AI world, stop 1: an isometric diorama of the company's headquarters on a Dakar street, drawn with
 * three.js and shown as pixel art (rendered at a fraction of the screen resolution, then enlarged without smoothing).
 *
 * Look: every object is built from boxes whose three visible faces get fixed tones (top light, left a bit darker,
 * right darker), with a one-pixel night-blue outline, so the angle and the light are the same everywhere.
 * Colours: the 2026 palette for the buildings and the mascot; a few soft natural colours (sand, leaves, trunk, taxi)
 * only inside the art.
 *
 * The scroll drives one number, `progress` (0..1): the door opens, the Commit bot steps out, turns and walks along
 * the street towards the next stop; the camera follows. Scrolling back up turns him around and he walks back.
 * When the scroll stops he idles.
 */
import * as THREE from 'three';
import { LIFT_X, LIFT_Z, ROOF_Y, STOP_X, buildField, buildMethod, buildMonument, buildOffice, buildRooftop, buildShowroom, buildSun, buildWorkshop, type Place, type TagKey } from './stops';
import { ART, MAT, PAL, bakeStatic, ball, box, round, slab, lerp, outlined, person, seq, setOut, shadow, smooth, stepPose, type Person } from './kit';
import { CORE_BOX, LOGO_LIGHT } from '../brand/logoData';

/* ---------- the diorama ---------- */

/** Land bounds (the route runs along x). */
const LAND = { x0: -34, x1: 172, z0: -16, z1: 11 };
/** Free strips of street between the stops, where the town fills in (centre x of each gap). */
const GAPS = [11.5, 34.5, 61.5, 83, 109.5, 131.5];

/**
 * The ground: the land, then a sandy beach stepping down into shallow water and the Atlantic all around it, so the
 * world never ends on a cut edge. The street and the Corniche wall run along the front, the beach lies beyond them.
 */
function buildGround(world: THREE.Group) {
  const { x0, x1, z0, z1 } = LAND, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = x1 - x0, D = z1 - z0;
  // the sea, a shallow ring, wet sand, the beach (each a little lower than the last), then the land
  box(world, 420, 0.1, 420, cx, -0.8, cz, ART.sea, false);
  slab(world, L + 11, 0.1, D + 15, 7, cx, -0.75, cz + 2, ART.shallow);
  slab(world, L + 7, 0.3, D + 11, 5.5, cx, -0.8, cz + 2, ART.wetSand);
  slab(world, L + 4, 0.55, D + 8, 4, cx, -0.8, cz + 2, PAL.sand, true);
  slab(world, L, 1.4, D, 2.5, cx, -1.4, cz, PAL.sand, true);
  // foam along the water's edge
  for (let x = x0 + 2; x < x1 - 2; x += 1.6) {
    box(world, 0.9, 0.02, 0.12, x, -0.66, z1 + 9.6 + ((x * 7) % 3) * 0.12, PAL.white, false);
    box(world, 0.9, 0.02, 0.12, x + 0.8, -0.66, z0 - 5.6 - ((x * 5) % 3) * 0.12, PAL.white, false);
  }
  for (let z = z0 - 1; z < z1 + 5; z += 1.6) {
    box(world, 0.12, 0.02, 0.9, x0 - 5.6, -0.66, z, PAL.white, false);
    box(world, 0.12, 0.02, 0.9, x1 + 5.6, -0.66, z + 0.8, PAL.white, false);
  }
  // little white waves out on the sea
  const r = seq(11);
  for (let i = 0; i < 260; i++) {
    const x = cx - 70 + r() * 140, z = cz - 50 + r() * 100;
    if (x > x0 - 7 && x < x1 + 7 && z > z0 - 8 && z < z1 + 11) continue;
    box(world, 0.6 + r() * 0.8, 0.02, 0.12, x, -0.7, z, PAL.white, false);
  }
  // pavement in front of the HQ, sidewalk, road, far sidewalk, the Corniche wall
  slab(world, 9, 0.06, 3.2, 1.2, 0, 0, 3.8, PAL.card);
  const S = L - 5; // the street stops short of the island's rounded corners
  box(world, S, 0.08, 1.8, cx, 0, 5.3, PAL.line, false);
  for (let x = x0 + 3; x < x1 - 2.5; x += 1) box(world, 0.04, 0.085, 1.8, x, 0, 5.3, PAL.lineStrong, false); // paving joints
  box(world, S, 0.05, 3.6, cx, 0, 8.0, PAL.soft, false);
  for (let x = x0 + 3.5; x < x1 - 3; x += 2.4) box(world, 1.2, 0.055, 0.14, x, 0, 8.0, PAL.white, false);
  box(world, S, 0.08, 1.1, cx, 0, 10.35, PAL.line, false);
  box(world, S, 0.32, 0.2, cx, 0, 10.95, PAL.white);
  for (let x = x0 + 4; x < x1 - 2.5; x += 4) box(world, 0.24, 0.42, 0.24, x, 0, 10.95, PAL.brand);
  // sand patches with darker grains
  [[-7, -3], [-3, -5.5], [6, -4], [14, -2], [22, -5], [26, 1], [-18, -4], [34, -3]].forEach(([x, z], i) => round(world, 0.3 + (i % 3) * 0.15, 0.03, x, 0, z, PAL.sandDark, { segs: 10, outline: false }));

  // texture: grains of darker and lighter sand all over the land, so it never reads as one flat colour
  const g = seq(23);
  const nearStop = (x: number, z: number) => z > -8.5 && STOP_X.some((sx) => Math.abs(x - sx) < 9.5);
  for (let i = 0; i < 1400; i++) {
    const x = x0 + 0.5 + g() * (L - 1), z = z0 + 0.5 + g() * (4.2 - z0);
    if (nearStop(x, z) || (Math.abs(x) < 6 && z > 2)) continue;
    const big = g() < 0.25;
    box(world, big ? 0.32 : 0.16, 0.025, big ? 0.24 : 0.16, x, 0, z, g() < 0.65 ? PAL.sandDark : ART.wetSand, false);
  }
  // tufts of grass with a few flowers, in the open sand between and behind the stops
  const flowers = [ART.bougain, ART.lemon, PAL.white, ART.red];
  for (let i = 0; i < 230; i++) {
    const x = x0 + 1 + g() * (L - 2), z = -9 + g() * 12.6;
    if (nearStop(x, z) || (Math.abs(x) < 7 && z > -6)) continue;
    ball(world, 0.2, x, -0.04, z, PAL.leaf, { sy: 0.6, detail: 0, outline: false });
    ball(world, 0.11, x + 0.06, 0.02, z - 0.04, PAL.leafDark, { sy: 1.3, detail: 0, outline: false });
    if (g() < 0.45) ball(world, 0.06, x - 0.1, 0.14, z + 0.08, flowers[Math.floor(g() * flowers.length)], { detail: 0, outline: false });
  }

  // the sidewalk: every other slab a touch lighter, and a darker kerb along the road
  for (let x = x0 + 3.5; x < x1 - 3; x += 2) box(world, 0.96, 0.084, 1.7, x, 0, 5.3, PAL.card, false);
  box(world, S, 0.12, 0.16, cx, 0, 6.12, PAL.lineStrong, false);
  box(world, S, 0.12, 0.16, cx, 0, 9.88, PAL.lineStrong, false);
  // road markings: solid edge lines and a zebra crossing by each stop
  box(world, S, 0.054, 0.08, cx, 0, 6.45, PAL.white, false);
  box(world, S, 0.054, 0.08, cx, 0, 9.55, PAL.white, false);
  STOP_X.forEach((sx) => { if (sx === 96) return; for (let k = 0; k < 6; k++) box(world, 0.34, 0.056, 2.9, sx + 4 + k * 0.62, 0, 8.0, PAL.white, false); });
}

/** A low Dakar house: pastel walls, a white roof edge, windows and a door, sometimes a water tank and bougainvillea. */
function house(world: THREE.Group, x: number, z: number, w: number, d: number, h: number, color: string, r: () => number) {
  shadow(world, w + 1.2, d + 0.4, x + 0.6, z - 0.2, 0.1);
  box(world, w, h, d, x, 0, z, color);
  box(world, w + 0.12, 0.16, d + 0.12, x, h, z, PAL.white);
  const rows = h > 2.4 ? 2 : 1, nw = Math.max(1, Math.floor(w / 1.3)), nd = Math.max(1, Math.floor(d / 1.4));
  for (let row = 0; row < rows; row++) {
    const y = 0.45 + row * 1.25 + (rows === 1 ? 0.25 : 0);
    for (let i = 0; i < nw; i++) if (!(row === 0 && i === nw - 1)) box(world, 0.42, 0.5, 0.05, x - w / 2 + (i + 0.5) * (w / nw), y, z + d / 2 + 0.03, PAL.soft, false);
    for (let i = 0; i < nd; i++) box(world, 0.05, 0.5, 0.42, x + w / 2 + 0.03, y, z - d / 2 + (i + 0.5) * (d / nd), PAL.soft, false);
  }
  box(world, 0.5, 0.95, 0.05, x + w / 2 - 0.55, 0, z + d / 2 + 0.03, ART.terracotta, false);
  if (r() < 0.5) { round(world, 0.32, 0.5, x - w / 4, h + 0.16, z - d / 4, PAL.lineStrong, { segs: 10 }); round(world, 0.34, 0.06, x - w / 4, h + 0.66, z - d / 4, PAL.white, { segs: 10, outline: false }); }
  if (r() < 0.55) { ball(world, 0.48, x - w / 2 + 0.6, h - 0.85, z + d / 2 + 0.05, ART.bougain, { sy: 0.8 }); ball(world, 0.3, x - w / 2 + 0.95, h - 1.25, z + d / 2 + 0.1, ART.pink, { outline: false }); }
}

/** A palm tree: a slightly leaning trunk and a cross of fronds. */
function palm(world: THREE.Group, x: number, z: number, h = 3.2) {
  shadow(world, 1.8, 1.2, x + 0.7, z - 0.2, 0.1);
  for (let i = 0; i < 4; i++) round(world, 0.13 - i * 0.012, h / 4, x + i * 0.07, (i * h) / 4, z, i % 2 ? PAL.trunkDark : PAL.trunk, { top: 0.12 - i * 0.012, segs: 8 });
  const tx = x + 0.28, ty = h;
  box(world, 2.0, 0.12, 0.42, tx, ty, z, PAL.leaf); box(world, 0.42, 0.12, 2.0, tx, ty, z, PAL.leaf);
  [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].forEach(([dx, dz]) => ball(world, 0.2, tx + dx, ty - 0.3, z + dz, PAL.leafDark, { sy: 0.7, detail: 0, outline: false }));
  ball(world, 0.34, tx, ty - 0.02, z, PAL.leafDark, { sy: 0.75 });
  [[-0.18, 0.12], [0.1, 0.2], [0.05, -0.18]].forEach(([dx, dz]) => ball(world, 0.09, tx + dx, ty - 0.2, z + dz, PAL.trunkDark, { detail: 0, outline: false }));
}

/** A neem tree: a short trunk under a big round crown. */
function neem(world: THREE.Group, x: number, z: number, s = 1) {
  shadow(world, 2.6 * s, 1.8 * s, x + 0.9, z - 0.3, 0.12);
  round(world, 0.16 * s, 1.3 * s, x, 0, z, PAL.trunk, { top: 0.12 * s, segs: 8 });
  ball(world, 1.0 * s, x, 1.0 * s, z, PAL.leafDark, { sy: 0.8 });
  ball(world, 0.72 * s, x + 0.35 * s, 1.55 * s, z + 0.25 * s, PAL.leaf, { sy: 0.8 });
  ball(world, 0.45 * s, x - 0.45 * s, 1.35 * s, z + 0.5 * s, PAL.leaf, { outline: false });
}

/** A painted Senegalese pirogue: long hull, coloured bands, raised bow and stern. */
function pirogue(parent: THREE.Object3D, x: number, y: number, z: number, c: [string, string, string]) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(g, 3.0, 0.42, 0.8, 0, 0, 0, c[0]);
  box(g, 3.02, 0.1, 0.82, 0, 0.28, 0, c[1], false);
  box(g, 3.02, 0.06, 0.82, 0, 0.14, 0, c[2], false);
  [1.65, -1.65].forEach((ex) => { box(g, 0.5, 0.36, 0.56, ex, 0.16, 0, c[0]); box(g, 0.32, 0.22, 0.32, ex * 1.2, 0.46, 0, c[1]); });
  box(g, 0.08, 0.04, 0.6, 0.4, 0.42, 0, PAL.trunk, false);
  return g;
}

/** The neighbourhood around the route: pastel houses and palms behind, pirogues on the beach. */
function buildTown(world: THREE.Group) {
  const r = seq(5);
  const colours = [ART.ochre, ART.pink, ART.lemon, ART.sage, ART.sky, ART.terracotta];
  // two rows of houses behind the street, leaving room around the HQ and the baobab
  for (const [zRow, from] of [[-10.5, -32], [-14, -30]] as const) {
    let x = from;
    while (x < 150) {
      const w = 2.4 + r() * 1.8, gap = 0.9 + r() * 1.4;
      if (zRow < -12 || x + w / 2 < -9.5 || x - w / 2 > 6) house(world, x + w / 2, zRow, w, 2.6 + r() * 0.8, 1.6 + r() * 1.6, colours[Math.floor(r() * colours.length)], r);
      x += w + gap;
    }
  }
  // houses on the near side, left of the baobab and further along
  house(world, -16, -1.5, 3.2, 3.0, 2.6, ART.ochre, r);
  house(world, -21, -2.5, 2.8, 3.2, 1.8, ART.sage, r);
  house(world, -27, -1.8, 3.6, 3.0, 3.0, ART.pink, r);
  // between the stops: a house, palms and a bush in each free strip
  GAPS.forEach((gx, i) => {
    house(world, gx - 1.2, -1.8 - (i % 2) * 0.6, 3.0 + (i % 3) * 0.4, 3.0, 1.9 + ((i * 5) % 3) * 0.6, colours[(i * 2 + 1) % colours.length], r);
    palm(world, gx + 2.6, 2.4, 3.0 + (i % 2) * 0.4);
    palm(world, gx - 3.6, 2.2 - (i % 2) * 0.5, 2.8);
  });
  // round neem trees, giving shade behind the houses of each free strip
  [-9, ...GAPS].forEach((gx, i) => neem(world, gx + 2.2, -5.6 - (i % 2) * 0.6, 0.95 + (i % 3) * 0.12));
  // palms
  [[-12.5, 1.5], [-19, 2.4], [-24.5, 1.8], [-30, 2.6], [12.5, -4], [-11, -7], [5.5, -7.2], [40, -6.5], [66, -6.8], [90, -6.5], [114, -6.9]].forEach(([x, z], i) => palm(world, x, z, 2.8 + (i % 3) * 0.4));
  // bougainvillea and bushes along the sidewalk
  [[-14, 3.0], [-22, 3.2], [-28, 2.8], ...GAPS.map((gx) => [gx + 0.6, 3.1])].forEach(([x, z], i) => { ball(world, 0.55, x, 0, z, i % 2 ? ART.bougain : PAL.leaf, { sy: 0.7 }); ball(world, 0.34, x + 0.3, 0.3, z + 0.1, i % 2 ? ART.pink : PAL.leafDark, { sy: 0.85 }); });
  // pirogues pulled up on the beach, beyond the Corniche wall
  pirogue(world, -12, -0.25, 13.2, [PAL.white, ART.red, ART.green]);
  pirogue(world, -3, -0.25, 13.6, [ART.lemon, PAL.brand, ART.red]);
  pirogue(world, 7, -0.25, 13.0, [ART.green, ART.lemon, ART.red]);
  pirogue(world, 18, -0.25, 13.5, [PAL.brand, PAL.white, ART.lemon]);
  pirogue(world, 29, -0.25, 13.1, [ART.red, ART.lemon, ART.green]);
  pirogue(world, 41, -0.25, 13.4, [ART.lemon, ART.green, ART.red]);
  pirogue(world, 58, -0.25, 13.0, [PAL.white, PAL.brand, ART.lemon]);
  pirogue(world, 77, -0.25, 13.5, [ART.green, ART.red, ART.lemon]);
  pirogue(world, 101, -0.25, 13.2, [ART.red, PAL.white, PAL.brand]);
  pirogue(world, 118, -0.25, 13.6, [PAL.brand, ART.lemon, ART.red]);
  pirogue(world, 152, -0.25, 13.1, [ART.lemon, ART.red, ART.green]);
  // beach parasols
  [[1.5, 14.2, ART.red], [12, 14.4, PAL.mint], [24, 14.1, ART.lemon], [-8, 14.3, PAL.brand], [36, 14.3, ART.red], [50, 14.0, PAL.brand], [66, 14.4, ART.lemon], [89, 14.1, PAL.mint], [108, 14.3, ART.red], [128, 14.2, ART.lemon], [140, 14.4, PAL.brand], [160, 14.0, ART.red]].forEach(([x, z, c]) => {
    box(world, 0.08, 1.3, 0.08, x as number, -0.25, z as number, PAL.night, false);
    round(world, 0.85, 0.36, x as number, 0.95, z as number, c as string, { top: 0.06, segs: 10 });
    ball(world, 0.07, x as number, 1.28, z as number, PAL.white, { detail: 0, outline: false });
  });
}

/** The Commit AI headquarters: a white modern block with blue glass, a glass entrance, a rooftop terrace and the logo. */
function buildHQ(world: THREE.Group) {
  const hq = new THREE.Group();
  hq.name = 'hq';
  world.add(hq);
  const W = 7, D = 5, F = 1.7, N = 3, H = F * N; // width (x), depth (z), floor height, floors
  shadow(world, W + 2.5, D + 0.6, 1.4, 0.3, 0.12);
  box(hq, W, 0.25, D + 0.2, 0, 0, 0, PAL.lineStrong); // plinth
  box(hq, W, H, D, 0, 0.25, 0, PAL.white);
  // floor slabs that stick out a little, in light grey-blue
  for (let f = 1; f <= N; f++) box(hq, W + 0.16, 0.12, D + 0.16, 0, 0.25 + f * F - 0.06, 0, PAL.card);

  // glass bands on the two visible faces, split by white columns
  const glass = (fx: number, fy: number, len: number, onX: boolean) => {
    const g = onX ? box(hq, 0.06, F * 0.52, len, W / 2 + 0.03, fy, fx, PAL.mid, false) : box(hq, len, F * 0.52, 0.06, fx, fy, D / 2 + 0.03, PAL.mid, false);
    // a light reflection stripe
    if (onX) box(hq, 0.07, F * 0.1, len, W / 2 + 0.035, fy + F * 0.36, fx, PAL.light, false);
    else box(hq, len, F * 0.1, 0.07, fx, fy + F * 0.36, D / 2 + 0.035, PAL.light, false);
    return g;
  };
  for (let f = 0; f < N; f++) {
    const y = 0.25 + f * F + F * 0.25;
    // front (+z): the ground floor keeps the middle for the entrance
    [-2.6, -1.3, 1.3, 2.6].forEach((x) => glass(x, y, 1.05, false));
    if (f > 0) glass(0, y, 1.05, false);
    // side (+x)
    [-1.6, 0, 1.6].forEach((z) => glass(z, y, 1.25, true));
  }

  // glass entrance hall in front of the door, with sliding doors (opened by the scroll)
  const hall = new THREE.Group();
  hq.add(hall);
  box(hall, 2.0, 0.1, 1.1, 0, 0.25, D / 2 + 0.55, PAL.card, false);
  box(hall, 2.2, 0.14, 1.3, 0, 0.25 + 2.45, D / 2 + 0.6, PAL.brand);
  const glassMat = new THREE.MeshBasicMaterial({ color: PAL.light, transparent: true, opacity: 0.35, depthWrite: false });
  const pane = (w: number, h: number, x: number, z: number, rotY = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    m.position.set(x, 0.35 + h / 2, z); m.rotation.y = rotY; hall.add(m); return m;
  };
  pane(1.1, 2.3, -1.0, D / 2 + 0.55, Math.PI / 2);
  pane(1.1, 2.3, 1.0, D / 2 + 0.55, Math.PI / 2);
  const doorL = pane(0.98, 2.3, -0.49, D / 2 + 1.1);
  const doorR = pane(0.98, 2.3, 0.49, D / 2 + 1.1);
  [-1.0, 1.0].forEach((x) => box(hall, 0.08, 2.45, 0.08, x, 0.25, D / 2 + 1.1, PAL.night, false));
  box(hall, 2.0, 0.22, 0.5, 0, 0, D / 2 + 1.45, PAL.lineStrong); // step

  // the logo on the front, top floor: the C of squares, large (letters would be unreadable at this pixel size)
  const panel = new THREE.Group();
  panel.position.set(-1.9, 0.25 + 2 * F + 0.12, D / 2 + 0.07);
  hq.add(panel);
  box(panel, 1.9, 1.46, 0.08, 0, 0, 0, PAL.white, true);
  const k = 1.3 / 180;
  const cols = ['#1D63D8', '#4A8AF0', '#8DB9FF'];
  LOGO_LIGHT.blocks.forEach(([x, y, s, , , , band]) => box(panel, s * k, s * k, 0.06, (x + s / 2 - 100) * k, 0.73 - (y + s / 2 - 100) * k - s * k / 2, 0.06, cols[band], false));
  box(panel, CORE_BOX[2] * k, CORE_BOX[2] * k, 0.08, (CORE_BOX[0] + CORE_BOX[2] / 2 - 100) * k, 0.73 - (CORE_BOX[1] + CORE_BOX[2] / 2 - 100) * k - CORE_BOX[2] * k / 2, 0.07, PAL.mid, false);

  // rooftop terrace: parapet, parasol, two chairs, plants
  const top = 0.25 + H;
  box(hq, W, 0.38, 0.14, 0, top, -D / 2 + 0.07, PAL.white);
  box(hq, W, 0.38, 0.14, 0, top, D / 2 - 0.07, PAL.white);
  box(hq, 0.14, 0.38, D, -W / 2 + 0.07, top, 0, PAL.white);
  box(hq, 0.14, 0.38, D, W / 2 - 0.07, top, 0, PAL.white);
  box(hq, W - 0.3, 0.04, D - 0.3, 0, top, 0, PAL.line, false);
  box(hq, 0.08, 1.5, 0.08, 1.8, top, -0.4, PAL.night);
  box(hq, 1.9, 0.14, 1.9, 1.8, top + 1.5, -0.4, PAL.mint);
  box(hq, 1.3, 0.12, 1.3, 1.8, top + 1.62, -0.4, PAL.white);
  [[1.1, 0.5], [2.5, 0.5]].forEach(([x, z]) => { box(hq, 0.5, 0.25, 0.5, x, top, z, PAL.brand); box(hq, 0.5, 0.35, 0.1, x, top + 0.25, z - 0.2, PAL.brand); });
  [[-2.8, -1.8], [-2.8, 1.6], [-1.6, -1.8]].forEach(([x, z]) => { box(hq, 0.45, 0.35, 0.45, x, top, z, PAL.lineStrong); box(hq, 0.55, 0.45, 0.55, x, top + 0.35, z, PAL.leaf); });
  // roof units
  box(hq, 1.2, 0.5, 0.8, -1.2, top, -1.4, PAL.card);

  // planters along the front
  [[-3.0, 3.2], [3.0, 3.2]].forEach(([x, z]) => { box(hq, 1.2, 0.35, 0.5, x, 0, z, PAL.lineStrong); box(hq, 1.1, 0.35, 0.42, x, 0.35, z, PAL.leaf); box(hq, 0.4, 0.2, 0.3, x - 0.3, 0.7, z, PAL.leafDark, false); });

  return { hq, doorL, doorR };
}

/** A baobab: fat trunk, short thick branches, small leaf clusters. */
function buildBaobab(world: THREE.Group, x: number, z: number) {
  const t = new THREE.Group();
  t.position.set(x, 0, z);
  world.add(t);
  shadow(world, 3.2, 2.4, x + 0.9, z - 0.3, 0.12);
  round(t, 0.85, 1.0, 0, 0, 0, PAL.trunk, { top: 0.72, segs: 12 });
  round(t, 0.72, 1.4, 0, 1.0, 0, PAL.trunk, { top: 0.62, segs: 12 });
  round(t, 0.62, 0.9, 0, 2.4, 0, PAL.trunk, { top: 0.5, segs: 12 });
  box(t, 0.2, 2.2, 0.08, 0.3, 0.2, 0.72, PAL.trunkDark, false);
  const branch = (bx: number, by: number, bz: number, w: number, h: number, d: number) => box(t, w, h, d, bx, by, bz, PAL.trunk);
  branch(-0.7, 3.1, 0, 0.9, 0.35, 0.35); branch(-1.1, 3.3, 0, 0.35, 0.7, 0.35);
  branch(0.7, 3.1, 0.1, 1.0, 0.35, 0.35); branch(1.15, 3.3, 0.1, 0.35, 0.9, 0.35);
  branch(0, 3.3, -0.6, 0.35, 0.8, 0.9); branch(0.1, 3.3, 0.6, 0.35, 0.6, 0.6);
  [[-1.1, 4.0, 0, 1.1], [1.2, 4.2, 0.1, 1.2], [0, 4.1, -0.8, 1.0], [0.1, 3.9, 0.8, 0.9], [0, 4.4, 0, 1.2]].forEach(([lx, ly, lz, s]) => {
    ball(t, s * 0.6, lx, ly - 0.1, lz, PAL.leaf, { sy: 0.65 });
    ball(t, s * 0.34, lx + 0.15, ly + s * 0.45, lz + 0.1, PAL.leafDark, { sy: 0.8, outline: false });
  });
}

/** Street furniture: lamps, a bench, bushes, and the sign to the next stop. */
function buildStreet(world: THREE.Group) {
  const signs = STOP_X.slice(1).map((sx) => sx - 9.5);
  for (let x = -27; x < 168; x += 7) {
    if (signs.some((sx) => Math.abs(sx - x) < 2) || Math.abs(x - 96) < 8) continue; // room for the signs and the milestones
    round(world, 0.09, 2.8, x, 0, 4.55, PAL.night, { top: 0.06, segs: 8 });
    box(world, 0.7, 0.1, 0.12, x + 0.28, 2.8, 4.55, PAL.night);
    round(world, 0.22, 0.14, x + 0.58, 2.72, 4.55, PAL.night, { top: 0.1, segs: 10 });
    ball(world, 0.15, x + 0.58, 2.58, 4.55, PAL.light, { sy: 0.8, detail: 1, outline: false });
  }
  // bench
  box(world, 1.4, 0.1, 0.45, 9.5, 0.4, 4.6, PAL.brand); box(world, 1.4, 0.4, 0.1, 9.5, 0.5, 4.38, PAL.brand);
  [8.95, 10.05].forEach((x) => box(world, 0.1, 0.4, 0.4, x, 0, 4.6, PAL.night));
  // bushes
  [[-8, 2.5], [5.5, 2.8], [17.5, 2.6]].forEach(([x, z], i) => { ball(world, 0.5 + (i % 2) * 0.15, x, 0, z, PAL.leaf, { sy: 0.75 }); ball(world, 0.3, x + 0.25, 0.35, z + 0.1, PAL.leafDark); });
  // before each stop, a sign: a blue board with a white pixel arrow pointing down the street
  signs.forEach((sx) => {
    box(world, 0.14, 2.0, 0.14, sx, 0, 4.4, PAL.night);
    box(world, 1.6, 0.7, 0.1, sx + 0.6, 1.45, 4.4, PAL.brand);
    box(world, 0.8, 0.14, 0.04, sx + 0.45, 1.73, 4.47, PAL.white, false);
    box(world, 0.14, 0.42, 0.04, sx + 0.82, 1.59, 4.47, PAL.white, false);
    box(world, 0.14, 0.26, 0.04, sx + 0.96, 1.67, 4.47, PAL.white, false);
  });
}

/* ---------- the people of the street ---------- */

/**
 * The people across the street and on the beach, each with one simple loop: strolling up and down the Corniche, a
 * jogger, a fisherman waving from his pirogue, two friends chatting, kids passing a ball, a café Touba seller, a
 * woman carrying a basket. Returns the function that moves them, called every frame.
 */
function buildCrowd(world: THREE.Group) {
  const loops: ((t: number, dt: number) => void)[] = [];
  // someone who walks back and forth between x0 and x1
  const stroll = (P: Person, x0: number, x1: number, speed: number, stride: number) => {
    let dir = 1;
    loops.push((t, dt) => {
      let x = P.p.position.x + dir * speed * dt;
      if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
      P.p.position.x = x;
      P.p.rotation.y = dir > 0 ? 0 : Math.PI;
      stepPose(P, x * stride, speed > 1.5 ? 0.85 : 0.6);
    });
  };
  // far sidewalk, along the Corniche
  stroll(person(world, -4, 0.08, 10.3, { shirt: ART.purple, pants: PAL.night, skin: ART.skin1, hat: PAL.white }), -14, 8, 0.7, 5);
  stroll(person(world, 14, 0.08, 10.4, { shirt: ART.green, pants: ART.green, skin: ART.skin2, hat: ART.lemon }), 10, 30, 0.6, 5);
  stroll(person(world, -20, 0.08, 10.35, { shirt: PAL.white, pants: PAL.brand, skin: ART.skin3 }), -28, 36, 2.1, 3.2); // jogger
  // behind the street: a woman with a basket on her head
  stroll(person(world, -16, 0, -6.6, { shirt: ART.bougain, pants: ART.bougain, skin: ART.skin1, hat: ART.lemon, basket: true }), -26, -9, 0.5, 5);
  stroll(person(world, 10, 0, -6.8, { shirt: ART.sky, pants: PAL.soft, skin: ART.skin2 }), 8, 24, 0.55, 5);
  stroll(person(world, 50, 0.08, 10.3, { shirt: ART.red, pants: PAL.night, skin: ART.skin3, hat: PAL.white }), 38, 70, 0.65, 5);
  stroll(person(world, 80, 0.08, 10.4, { shirt: ART.lemon, pants: ART.lemon, skin: ART.skin1, hat: ART.green, basket: true }), 66, 100, 0.5, 5);
  stroll(person(world, 112, 0.08, 10.3, { shirt: PAL.mint, pants: PAL.soft, skin: ART.skin2 }), 100, 136, 0.7, 5);
  stroll(person(world, 140, 0.08, 10.35, { shirt: ART.sky, pants: PAL.white, skin: ART.skin3, hat: ART.red }), 128, 160, 1.9, 3.2); // a second jogger

  // a café Touba seller with his cart, stirring
  const cart = new THREE.Group(); cart.position.set(3.2, 0.08, 10.3); world.add(cart);
  box(cart, 1.0, 0.55, 0.6, 0, 0.25, 0, ART.red); box(cart, 1.04, 0.1, 0.64, 0, 0.8, 0, PAL.white);
  box(cart, 0.3, 0.35, 0.3, 0.2, 0.9, 0, PAL.lineStrong);
  [[-0.35, 0.33], [0.35, 0.33]].forEach(([wx, wz]) => box(cart, 0.3, 0.3, 0.08, wx, 0, wz, PAL.night));
  const seller = person(world, 2.3, 0.08, 10.3, { shirt: ART.lemon, pants: PAL.soft, skin: ART.skin3, hat: ART.red });
  loops.push((t) => {
    seller.armR.rotation.z = 0.9 + Math.sin(t * 5) * 0.35;
    seller.body.position.y = Math.floor(t * 2) % 2 ? 0.02 : 0;
  });

  // a fisherman by his pirogue, waving now and then
  const fisher = person(world, 8.9, -0.25, 13.8, { shirt: ART.sky, pants: PAL.soft, skin: ART.skin2, hat: ART.ochre });
  fisher.p.rotation.y = -Math.PI / 4;
  loops.push((t) => {
    const k = t % 5;
    fisher.armR.rotation.x = k < 1.6 ? -(2.4 + Math.sin(t * 12) * 0.35) : 0;
  });

  // two friends chatting on the beach, taking turns
  const a = person(world, -6.3, -0.25, 14.6, { shirt: ART.green, pants: ART.green, skin: ART.skin1, hat: PAL.white });
  const b = person(world, -5.2, -0.25, 14.6, { shirt: ART.ochre, pants: PAL.night, skin: ART.skin3 });
  b.p.rotation.y = Math.PI;
  loops.push((t) => {
    const turn = Math.floor(t / 1.8) % 2;
    [a, b].forEach((P, i) => {
      const talking = turn === i;
      P.armR.rotation.z = talking ? 0.5 + Math.sin(t * 7) * 0.4 : 0;
      P.body.position.y = talking && Math.floor(t * 4) % 2 ? 0.03 : 0;
    });
  });

  // two kids passing a ball on the sand
  const k1 = person(world, 13.2, -0.25, 15.3, { shirt: ART.red, pants: PAL.white, skin: ART.skin2 });
  const k2 = person(world, 16.4, -0.25, 15.3, { shirt: PAL.mint, pants: PAL.white, skin: ART.skin1 });
  [k1, k2].forEach((k) => k.p.scale.setScalar(0.75));
  k2.p.rotation.y = Math.PI;
  const fb = ball(world, 0.12, 13.5, -0.25, 15.3, PAL.white);
  loops.push((t) => {
    const u = (t % 2.4) / 1.2, there = u < 1, f = there ? u : u - 1;
    fb.position.x = there ? lerp(13.5, 16.1, f) : lerp(16.1, 13.5, f);
    fb.position.y = -0.25 + 0.12 + Math.sin(f * Math.PI) * 0.9;
    const kick = (P: Person, on: boolean) => { P.legR.rotation.z = on ? -0.9 : 0; };
    kick(k1, there && f < 0.12); kick(k2, !there && f < 0.12);
  });

  // traffic: cars driving both ways along the road, coming round again at the end
  const vehicle = (x: number, z: number, dir: 1 | -1, body: string, top: string, bus = false) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = dir > 0 ? 0 : Math.PI; world.add(c);
    shadow(c, bus ? 3.6 : 2.8, 1.5, 0.2, -0.15, 0.14, 0.03);
    const len = bus ? 3.3 : 2.6;
    box(c, len, 0.55, 1.25, 0, 0.22, 0, body);
    box(c, bus ? len : 1.5, bus ? 0.55 : 0.46, 1.17, bus ? 0 : -0.15, 0.77, 0, top);
    box(c, bus ? len - 0.6 : 1.52, 0.26, 1.19, bus ? -0.2 : -0.15, bus ? 0.88 : 0.83, 0, PAL.light, false);
    box(c, 0.06, 0.16, 0.3, len / 2 + 0.01, 0.42, 0.4, PAL.white, false); box(c, 0.06, 0.16, 0.3, len / 2 + 0.01, 0.42, -0.4, PAL.white, false);
    box(c, 0.06, 0.14, 0.26, -len / 2 - 0.01, 0.42, 0.42, ART.red, false); box(c, 0.06, 0.14, 0.26, -len / 2 - 0.01, 0.42, -0.42, ART.red, false);
    if (bus) { box(c, len + 0.02, 0.08, 1.27, 0, 0.6, 0, ART.red, false); box(c, 2.4, 0.16, 1.0, -0.1, 1.32, 0, PAL.white); }
    [[-len / 2 + 0.6, 0.63], [len / 2 - 0.6, 0.63], [-len / 2 + 0.6, -0.63], [len / 2 - 0.6, -0.63]].forEach(([wx, wz]) => {
      const w = round(c, 0.22, 0.16, wx, 0, wz, PAL.night, { segs: 10 }); w.rotation.x = Math.PI / 2; w.position.y = 0.22;
      const hub = round(c, 0.1, 0.17, wx, 0, wz, PAL.lineStrong, { segs: 8, outline: false }); hub.rotation.x = Math.PI / 2; hub.position.y = 0.22;
    });
    const A = -32, B = 172, speed = bus ? 2.6 : 3.4 + (x % 3) * 0.3;
    loops.push((_t, dt) => {
      let nx = c.position.x + dir * speed * dt;
      if (nx > B) nx = A; else if (nx < A) nx = B;
      c.position.x = nx;
      c.position.y = Math.floor(nx * 2) % 2 ? 0.015 : 0; // a little bounce on the road
    });
  };
  vehicle(4, 7.1, 1, PAL.taxi, PAL.taxi);
  vehicle(52, 7.1, 1, ART.red, PAL.white);
  vehicle(104, 7.1, 1, PAL.taxi, PAL.brand, true);
  vehicle(150, 7.1, 1, PAL.white, PAL.white);
  vehicle(30, 8.9, -1, PAL.brand, PAL.brand);
  vehicle(78, 8.9, -1, PAL.taxi, PAL.taxi);
  vehicle(128, 8.9, -1, ART.green, ART.lemon, true);
  vehicle(-14, 8.9, -1, ART.sage, PAL.white);

  // seagulls circling over the street and the beach
  for (let i = 0; i < 9; i++) {
    const gull = new THREE.Group(); world.add(gull);
    box(gull, 0.36, 0.12, 0.14, 0, 0, 0, PAL.white);
    box(gull, 0.1, 0.06, 0.08, 0.22, 0.02, 0, ART.ochre, false);
    const wl = new THREE.Group(), wr = new THREE.Group(); gull.add(wl, wr);
    box(wl, 0.18, 0.04, 0.42, 0, 0.06, -0.21, PAL.white); box(wr, 0.18, 0.04, 0.42, 0, 0.06, 0.21, PAL.white);
    box(wl, 0.12, 0.04, 0.1, 0, 0.06, -0.4, PAL.night, false); box(wr, 0.12, 0.04, 0.1, 0, 0.06, 0.4, PAL.night, false);
    const cxg = -16 + i * 21, czg = 4 + (i % 3) * 3.5, rad = 3 + (i % 2) * 1.5, y = 5.6 + (i % 3) * 0.8, sp = 0.35 + (i % 4) * 0.06, ph0 = i * 1.7;
    loops.push((t) => {
      const a = t * sp + ph0;
      gull.position.set(cxg + Math.cos(a) * rad, y + Math.sin(t * 0.7 + i) * 0.3, czg + Math.sin(a) * rad);
      gull.rotation.y = -a - Math.PI / 2;
      const flap = Math.floor(t * 5 + i) % 3 === 0 ? 0.5 : -0.15;
      wl.rotation.x = flap; wr.rotation.x = -flap;
    });
  }

  return (t: number, dt: number) => loops.forEach((l) => l(t, dt));
}

/* ---------- the Commit bot ---------- */

function buildBot(world: THREE.Group) {
  const bot = new THREE.Group();
  world.add(bot);
  const body = new THREE.Group(); bot.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), head = new THREE.Group();
  // local front is +x
  legL.position.set(0, 0.36, -0.14); legR.position.set(0, 0.36, 0.14);
  [legL, legR].forEach((l) => { box(l, 0.16, 0.36, 0.16, 0, -0.36, 0, PAL.soft); box(l, 0.24, 0.08, 0.18, 0.04, -0.36, 0, PAL.night); body.add(l); });
  box(body, 0.5, 0.5, 0.56, 0, 0.36, 0, PAL.brand);
  box(body, 0.06, 0.2, 0.2, 0.26, 0.5, 0, PAL.white, false); // the white core on the chest
  box(body, 0.03, 0.08, 0.08, 0.29, 0.56, -0.05, PAL.light, false);
  armL.position.set(0, 0.8, -0.34); armR.position.set(0, 0.8, 0.34);
  [armL, armR].forEach((a) => { box(a, 0.14, 0.4, 0.14, 0, -0.4, 0, PAL.mid); box(a, 0.16, 0.12, 0.16, 0, -0.5, 0, PAL.night); body.add(a); });
  head.position.set(0, 0.86, 0);
  box(head, 0.56, 0.44, 0.6, 0, 0, 0, PAL.mid);
  box(head, 0.04, 0.28, 0.44, 0.29, 0.08, 0, PAL.night, false); // face screen
  const eyeL = box(head, 0.03, 0.1, 0.08, 0.31, 0.2, -0.1, PAL.white, false);
  const eyeR = box(head, 0.03, 0.1, 0.08, 0.31, 0.2, 0.1, PAL.white, false);
  box(head, 0.03, 0.03, 0.16, 0.31, 0.12, 0, PAL.light, false); // smile
  box(head, 0.05, 0.3, 0.05, -0.05, 0.44, 0, PAL.night);
  const tip = box(head, 0.12, 0.12, 0.12, -0.05, 0.74, 0, PAL.mint);
  body.add(head);
  // the player marker: a small mint arrow floating above the head, so he is easy to spot
  const marker = new THREE.Group(); marker.position.set(0, 2.0, 0); bot.add(marker);
  box(marker, 0.36, 0.1, 0.36, 0, 0.2, 0, PAL.mint); box(marker, 0.22, 0.1, 0.22, 0, 0.1, 0, PAL.mint); box(marker, 0.1, 0.1, 0.1, 0, 0, 0, PAL.mint);
  bot.scale.setScalar(1.3);
  const sh = shadow(world, 1.2, 1.2, 0, 0, 0.18, 0.1);
  return { marker, bot, body, legL, legR, armL, armR, head, eyes: [eyeL, eyeR], tip, shadow: sh };
}

/* ---------- the route ---------- */

/**
 * The bot's walk, as a line through the world: out of the hall, along the sidewalk past every stop, up the outside
 * stairs of the rooftop building and onto the terrace.
 */
const S6 = STOP_X[6];
const PATH: [number, number, number][] = [
  [0, 0.35, 3.05], [0, 0.35, 3.9], [0, 0.1, 4.5], [0, 0.1, 5.3],
  [S6 + LIFT_X - 2.5, 0.1, 5.3], [S6 + LIFT_X, 0.1, 5.3], [S6 + LIFT_X, 0.25, LIFT_Z], [S6 + LIFT_X, ROOF_Y, LIFT_Z], [S6 + LIFT_X, ROOF_Y, 1.7], [S6 - 1.6, ROOF_Y, 0.5],
];
const CUM = PATH.reduce<number[]>((acc, p, i) => { acc.push(i ? acc[i - 1] + Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1], p[2] - PATH[i - 1][2]) : 0); return acc; }, []);
const END = CUM[CUM.length - 1];
const A0 = CUM[3]; // out on the sidewalk
/** Where he stands at each stop, as a distance along the walk (the process stop starts before its first milestone). */
const ARRIVE = [A0, A0 + STOP_X[1] + 1, A0 + STOP_X[2] + 1, A0 + STOP_X[3] + 1, A0 + STOP_X[4] - 8.5, A0 + STOP_X[5] + 1, CUM[4]];
const HALL_OUT = CUM[1];

function along(d: number) {
  d = Math.min(END, Math.max(0, d));
  let i = 1;
  while (i < CUM.length - 1 && CUM[i] < d) i++;
  const a = PATH[i - 1], b = PATH[i], f = (d - CUM[i - 1]) / Math.max(1e-6, CUM[i] - CUM[i - 1]);
  return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), z: lerp(a[2], b[2], f), rotY: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) };
}

/**
 * Where the bot is for a scroll position `s` along the route (0..7: stop number + how far through its text).
 * At most stops he stands while you read, then walks on; he walks through the process stop past the milestones;
 * at the last stop he climbs to the rooftop.
 */
function pose(s: number) {
  s = Math.min(7, Math.max(0, Number.isFinite(s) ? s : 0)); // never before the start: ARRIVE[-1] would be NaN
  const k = Math.min(6, Math.floor(s)), u = Math.min(1, s - k);
  let d: number, door = 0;
  if (k === 0) {
    // he waits outside on the HQ step (inside the door, the canopy and glass hid all but his antenna light)
    d = u < 0.55 ? A0 : lerp(A0, ARRIVE[1], smooth(0.55, 1, u));
  } else if (k === 4) {
    // past milestone 1, 2 and 3 as their steps scroll by, then on to the office
    const past = A0 + STOP_X[4] + 9;
    d = u < 0.9 ? lerp(ARRIVE[4], past, u / 0.9) : lerp(past, ARRIVE[5], smooth(0.9, 1, u));
  }
  else if (k === 6) d = lerp(ARRIVE[6], END, smooth(0.05, 0.6, u));
  else d = u < 0.55 ? ARRIVE[k] : lerp(ARRIVE[k], ARRIVE[k + 1], smooth(0.55, 1, u));
  return { ...along(d), door, dist: d };
}

/* ---------- the renderer ---------- */

/** What the pointer is over: the bot, or one of the seven places (0..6). */
export type Pick = 'bot' | number | null;

export type World = {
  /** s: position along the route, 0..7 (stop number + progress through its text) */
  setProgress: (s: number) => void;
  resize: (w: number, h: number, mobile: boolean) => void;
  pick: (clientX: number, clientY: number) => Pick;
  start: () => void;
  stop: () => void;
  /** draw calls of the last frame (for checking) */
  info: () => { calls: number; triangles: number };
  /** the bot waves (clicked) */
  wave: () => void;
  /** where the bot's head is, in pixels from the canvas's top-left corner */
  botScreen: () => { x: number; y: number };
  /** Where each word label sits on screen this frame (CSS pixels), in the order of `LABEL_KEYS`. */
  labels: () => { key: LabelKey; x: number; y: number; on: boolean }[];
  /** Where a label's anchor is on screen (CSS pixels), e.g. above the founder's head for his speech bubble. */
  anchorScreen: (key: LabelKey) => { x: number; y: number } | null;
  renderOnce: () => void;
  dispose: () => void;
};

/** The word labels pinned on the world: the seven stops, then landmarks (repeated along the walk). */
export type LabelKey = 'hq' | 'projects' | 'field' | 'workshop' | 'process' | 'office' | 'roof' | 'corniche' | 'ocean' | 'monument' | 'baobab' | TagKey;
const STOP_KEYS: LabelKey[] = ['hq', 'projects', 'field', 'workshop', 'process', 'office', 'roof'];

/** How the camera moves over at the end: the bot on the roof on the left, the monument and the sunset on the right. */
const END_VIEW = { x: 5.8, y: 2.0, z: -5.85 };

const DAY = new THREE.Color('#FFFFFF'), GOLD = new THREE.Color('#FFEED6'), DUSK = new THREE.Color('#FFC9A6');

export function createWorld(canvas: HTMLCanvasElement, opts: { pixel: number; still: boolean; onStep?: () => void }): World {
  outlined.length = 0; // a fresh list for this world
  MAT.color.copy(DAY);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world);
  const dir = new THREE.Vector3(1, 0.8165, 1).normalize(); // 2:1 pixel-art angle

  buildGround(world);
  const { hq, doorL, doorR } = buildHQ(world);
  buildBaobab(world, -6.8, 1.0);
  buildStreet(world);
  buildTown(world);
  const places: Place[] = [
    { group: hq, keep: [doorL, doorR] },
    buildShowroom(world, STOP_X[1]),
    buildField(world, STOP_X[2]),
    buildWorkshop(world, STOP_X[3]),
    buildMethod(world, STOP_X[4]),
    buildOffice(world, STOP_X[5]),
    buildRooftop(world, STOP_X[6]),
  ];
  buildMonument(world, STOP_X[6] + 6.3, -5.3);
  const sun = buildSun(world, dir);
  // the sun sets behind the monument: placed by where it shows on screen in the last view
  const last = pose(7);
  const endTarget = new THREE.Vector3(last.x - 0.6 + END_VIEW.x, 1.2 + (last.y - 0.1) * 0.5 + END_VIEW.y, 1.85 + END_VIEW.z);
  // each place's outline box, kept for hover and click once its parts are merged
  world.updateMatrixWorld(true);
  const boxes = places.map((p) => new THREE.Box3().setFromObject(p.group));
  // label anchors: above each stop's building, and the landmarks
  const anchors: { key: LabelKey; p: THREE.Vector3; obj?: THREE.Object3D; dy?: number }[] = boxes.map((b, i) => {
    const c = b.getCenter(new THREE.Vector3());
    // the rooftop's label goes over its right half, so it stays clear of the bot standing on the terrace
    return { key: STOP_KEYS[i], p: new THREE.Vector3(c.x + (i === 6 ? 2.6 : 0), b.max.y + 0.5, c.z) };
  });
  for (let x = -12; x < 160; x += 36) anchors.push({ key: 'corniche', p: new THREE.Vector3(x + 18, 0.9, 10.95) }, { key: 'ocean', p: new THREE.Vector3(x, -0.3, 17) });
  // each stop's one-word tags on its objects (the drone and the founder are followed as they move)
  places.forEach((pl) => pl.tags?.forEach((t) => {
    if (Array.isArray(t.at)) anchors.push({ key: t.key, p: new THREE.Vector3(...t.at).applyMatrix4(pl.group.matrixWorld) });
    else anchors.push({ key: t.key, p: new THREE.Vector3(), obj: t.at, dy: t.dy ?? 0 });
  }));
  anchors.push({ key: 'monument', p: new THREE.Vector3(STOP_X[6] + 6.3, 9.5, -5.3) }, { key: 'baobab', p: new THREE.Vector3(-6.8, 5.6, 1.0) });
  const lp = new THREE.Vector3();
  const setOutline = bakeStatic(world, [...places.flatMap((p) => p.keep), sun.sun]);
  const B = buildBot(world);

  // pirogues fishing out at sea, bobbing
  const boats = ([[-6, 20, [ART.green, ART.lemon, ART.red]], [10, 22, [PAL.white, PAL.brand, ART.red]], [24, 19.5, [ART.lemon, ART.red, ART.green]], [-20, 21, [ART.red, PAL.white, PAL.brand]],
    [46, 21, [PAL.brand, ART.lemon, ART.red]], [74, 19.8, [ART.red, ART.green, ART.lemon]], [104, 21.5, [ART.green, PAL.white, ART.red]], [136, 20, [ART.lemon, PAL.brand, ART.green]], [160, 22, [PAL.white, ART.red, ART.green]]] as const)
    .map(([x, z, c]) => pirogue(world, x, -0.82, z, [...c] as [string, string, string]));

  const crowd = buildCrowd(world);

  // clouds drifting over
  const clouds: THREE.Group[] = [];
  [[-6, 9, -12], [8, 11, -14], [20, 9.5, -13], [32, 12, -15], [56, 10, -13], [80, 11.5, -15], [104, 9.5, -12], [130, 11, -14], [150, 10, -16]].forEach(([x, y, z], i) => {
    const c = new THREE.Group(); c.position.set(x, y, z); world.add(c);
    box(c, 3 + i % 2, 0.7, 1.6, 0, 0, 0, PAL.white, false);
    box(c, 1.8, 0.6, 1.2, 0.4, 0.6, 0, PAL.white, false);
    clouds.push(c);
  });

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  let fh = 13, W = 1, H = 1;
  const target = new THREE.Vector3(0, 2.4, 3);

  // camera axes on screen, to snap the camera to whole rendered pixels (no shimmer while it moves)
  camera.position.copy(dir); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const camU = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const snap = (v: THREE.Vector3) => {
    const unit = fh / (H / opts.pixel);
    const a = v.dot(camR), b = v.dot(camU);
    v.addScaledVector(camR, Math.round(a / unit) * unit - a).addScaledVector(camU, Math.round(b / unit) * unit - b);
  };
  let waveT = 0;
  const headPos = new THREE.Vector3();
  const botPos = new THREE.Vector3();

  let goal = 0, shown = 0, lastDist = 0, lastStep = 0, raf = 0, running = false, lastT = 0, idle = 0;
  // which way he faces: along the route when scrolling down, turned around when scrolling back up
  let facing = -Math.PI / 2, back = false, walked = 0;

  const frame = (now: number) => {
    // a frame's timestamp can come out a hair before the last one (browsers round timers, Brave more coarsely):
    // a negative step pushed `shown` below 0, and one bad frame left the bot's body hidden for good
    const dt = Math.max(0, Math.min(0.1, (now - lastT) / 1000 || 0.016));
    lastT = now;
    shown += (goal - shown) * Math.min(1, dt * 13);
    if (Math.abs(goal - shown) < 0.0005 || !Number.isFinite(shown)) shown = goal;
    shown = Math.min(7, Math.max(0, shown));
    const P = pose(shown);
    const moved = Math.abs(P.dist - lastDist);
    idle = moved > 0.002 ? 0 : idle + dt;
    const t = now / 1000;

    // doors slide open
    doorL.position.x = -0.49 - P.door * 0.9;
    doorR.position.x = 0.49 + P.door * 0.9;

    // bot: position, facing, walk cycle
    B.bot.position.set(P.x, P.y, P.z);
    botPos.copy(B.bot.position);
    if (moved > 0.002) back = P.dist < lastDist;
    waveT = Math.max(0, waveT - dt);
    // waving, or standing still for a moment: he turns to face the visitor
    const want = waveT > 0 || (idle > 0.7 && P.dist > HALL_OUT + 1) ? -Math.PI / 4 : P.rotY + (back ? Math.PI : 0);
    const dA = ((want - facing + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; // shortest turn
    facing += dA * Math.min(1, dt * (idle > 0.7 ? 6 : 12));
    B.bot.rotation.y = facing;
    walked += moved;
    if (!Number.isFinite(walked)) walked = 0;
    const ph = walked * 5.2; // the legs always step forward, whichever way he walks
    const swing = Math.sin(ph) * 0.6 * Math.min(1, moved * 40 + (idle > 0.15 ? 0 : 0.6));
    B.legL.rotation.z = swing; B.legR.rotation.z = -swing;
    B.armL.rotation.z = -swing * 0.8; B.armR.rotation.z = swing * 0.8;
    const up = Math.min(1, waveT * 4, (1.6 - waveT) * 6);
    B.armR.rotation.x = waveT > 0 ? -up * (2.5 + Math.sin(t * 14) * 0.35) : 0;
    B.body.position.y = Math.abs(Math.sin(ph)) * 0.06 * (idle > 0.15 ? 0 : 1);
    // idle: looks around, blinks
    B.head.rotation.y = idle > 1.2 ? Math.sin(t * 1.3) * 0.5 * Math.min(1, idle - 1.2) : B.head.rotation.y * 0.85;
    const blink = (t % 3.4) < 0.12;
    B.eyes.forEach((e) => { e.scale.y = blink ? 0.2 : 1; });
    B.tip.visible = Math.floor(t * 2) % 2 === 0 || idle < 0.4;
    B.shadow.position.set(P.x + 0.2, P.y, P.z - 0.15);
    B.marker.position.y = 2.0 + (Math.floor(t * 3) % 2) * 0.08;
    B.marker.visible = P.dist >= HALL_OUT; // hidden while he is inside the hall
    B.marker.rotation.y = -facing + Math.PI / 4;

    if (opts.onStep && Math.floor(P.dist * 1.65) !== lastStep && moved > 0) { lastStep = Math.floor(P.dist * 1.65); opts.onStep(); }
    lastDist = P.dist;

    // camera follows the bot; at the very end it moves over to show the monument and the sunset
    const end = smooth(6.15, 6.9, shown);
    target.set(
      lerp(1.0, P.x - 0.6, smooth(0.25, 0.6, shown)) + end * END_VIEW.x,
      1.2 + Math.max(0, P.y - 0.1) * 0.5 + end * END_VIEW.y,
      lerp(2.4, 1.85, smooth(0.25, 0.6, shown)) + end * END_VIEW.z,
    );
    snap(target);
    camera.position.copy(target).addScaledVector(dir, 60);
    camera.lookAt(target);

    // the day goes by: morning light, golden afternoon, sunset on the rooftop
    if (shown < 4) MAT.color.copy(DAY);
    else if (shown < 5.5) MAT.color.copy(DAY).lerp(GOLD, (shown - 4) / 1.5);
    else MAT.color.copy(GOLD).lerp(DUSK, Math.min(1, (shown - 5.5) / 1.3));
    sun.sun.visible = shown > 4.6;
    if (sun.sun.visible) sun.sun.position.copy(endTarget).addScaledVector(camR, 4.6).addScaledVector(camU, lerp(9, 4.4, smooth(4.6, 7, shown))).addScaledVector(dir, -8);

    const ctx = { t, dt, s: shown, bot: botPos };
    places.forEach((p) => p.update?.(ctx));
    crowd(t, dt);
    boats.forEach((b, i) => { b.position.y = -0.82 + (Math.floor((t * 1.4 + i) % 2) * 0.06); b.position.x += dt * 0.15 * (i % 2 ? 1 : -1); });
    clouds.forEach((c, i) => { c.position.x += dt * (0.2 + (i % 4) * 0.05); if (c.position.x > 180) c.position.x = -14; });

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };

  const info = () => renderer.info.render;
  let stillAt = -1;
  const api: World = {
    setProgress: (p) => {
      goal = Math.min(7, Math.max(0, p));
      if (opts.still) {
        // reduced motion: one still frame per stop, the bot standing at it
        const at = Math.min(6, Math.floor(goal)) + 0.3;
        if (at !== stillAt) { stillAt = at; shown = goal = at; lastDist = pose(at).dist; api.renderOnce(); }
        else goal = shown;
      }
    },
    resize: (w, h, mobile) => {
      W = w; H = h;
      const px = opts.pixel;
      renderer.setPixelRatio(1 / px);
      renderer.setSize(w, h, false);
      fh = mobile ? 12.5 : 15.5;
      // desktop: the world sits in the right part of the screen, clear of the ~500px text cards on the left;
      // the narrower the window, the further right it goes so the bot never ends up under a card
      const shift = mobile ? 0 : Math.min(0.34, Math.max(0.2, 300 / w));
      const fw = fh * (w / h);
      camera.left = -fw * (0.5 + shift); camera.right = fw * (0.5 - shift);
      camera.top = fh / 2; camera.bottom = -fh / 2;
      camera.updateProjectionMatrix();
      // outline: about one rendered pixel
      const out = (fh / (h / px)) * 0.9;
      setOut(out);
      setOutline(out);
      if (!running) api.renderOnce();
    },
    pick: (cx, cy) => {
      const r = canvas.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
      if (ray.intersectObject(B.bot, true)[0]) return 'bot';
      // the nearest place the ray goes through
      let best: number | null = null, bestD = Infinity;
      const hit = new THREE.Vector3();
      boxes.forEach((b, i) => { if (ray.ray.intersectBox(b, hit)) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = i; } } });
      return best;
    },
    start: () => { if (running || opts.still) return; running = true; lastT = performance.now(); raf = requestAnimationFrame(frame); },
    stop: () => { running = false; cancelAnimationFrame(raf); },
    info,
    wave: () => { waveT = 1.6; if (!running) api.renderOnce(); },
    botScreen: () => {
      B.head.getWorldPosition(headPos); headPos.y += 0.9;
      headPos.project(camera);
      return { x: (headPos.x + 1) / 2 * W, y: (1 - headPos.y) / 2 * H };
    },
    anchorScreen: (key) => {
      const a = anchors.find((x) => x.key === key);
      if (!a) return null;
      if (a.obj) { a.obj.getWorldPosition(lp); lp.y += a.dy ?? 0; } else lp.copy(a.p);
      lp.project(camera);
      return { x: (lp.x + 1) / 2 * W, y: (1 - lp.y) / 2 * H };
    },
    labels: () => anchors.map(({ key, p, obj, dy }) => {
      if (obj) { obj.getWorldPosition(lp); lp.y += dy ?? 0; } else lp.copy(p);
      lp.project(camera);
      const x = (lp.x + 1) / 2 * W, y = (1 - lp.y) / 2 * H;
      return { key, x, y, on: x > -80 && x < W + 80 && y > -20 && y < H + 20 };
    }),
    renderOnce: () => { lastT = performance.now(); const r = running; running = false; frame(lastT); running = r; },
    dispose: () => { api.stop(); renderer.dispose(); },
  };
  return api;
}
