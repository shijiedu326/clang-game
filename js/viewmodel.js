import * as THREE from 'three';
import { box, cyl, toon, PAL } from './art.js';

// 第一人称枪模：独立场景，叠在世界之上（描边后处理同样作用于它）
export const vmScene = new THREE.Scene();
export const vmCam = new THREE.PerspectiveCamera(54, 1, 0.05, 300);
vmScene.add(new THREE.HemisphereLight(0xfff3d6, 0x8a6a48, 2.0));
const dl = new THREE.DirectionalLight(0xffffff, 2.4); dl.position.set(-1, 2, 1.5); vmScene.add(dl);

const GLOVE = 0x3b2f2a, SLEEVE = 0xc8642c, SKIN = 0xe9a877, GUNMETAL = 0x4a5258, OLIVE = 0x6b7a3e, WOOD = 0xa0603a;
function add(g, m, x, y, z, rx = 0, ry = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; }

// 手：手套 + 手腕 + 袖口
function hand(g, x, y, z, rx = 0, ry = 0, rz = 0, mirror = 1) {
  const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.set(rx, ry, rz); g.add(h);
  add(h, box(0.085, 0.095, 0.11, GLOVE, 0, 'plain'), 0, 0, 0);
  add(h, box(0.03, 0.03, 0.08, GLOVE, 0, 'plain'), -0.05 * mirror, 0.035, -0.03, 0, 0.2 * mirror);
  for (let i = 0; i < 3; i++) add(h, box(0.022, 0.02, 0.03, GLOVE, 0, 'plain'), 0.045 * mirror, 0.02 - i * 0.026, -0.04);
  add(h, box(0.07, 0.07, 0.06, SKIN, 0, 'plain'), 0, -0.01, 0.075);
  const sl = cyl(0.058, 0.064, 0.3, SLEEVE, 0, 10, 'metal'); sl.rotation.x = Math.PI / 2; sl.position.set(0, -0.01, 0.24); h.add(sl);
  add(h, cyl(0.066, 0.066, 0.05, 0x7a3a1a, 0, 10, 'metal'), 0, -0.01, 0.11, Math.PI / 2);
  return h;
}

function pistol(mirror = 1, color = GUNMETAL, accent = WOOD) {
  const g = new THREE.Group();
  const slide = new THREE.Group(); g.add(slide); g.userData.slide = slide;
  add(slide, box(0.07, 0.075, 0.34, color, 0, 'metal'), 0, 0.045, -0.15);
  for (let i = 0; i < 5; i++) add(slide, box(0.074, 0.05, 0.008, 0x22272b, 0, 'plain'), 0, 0.045, -0.02 - i * 0.018);
  add(slide, box(0.016, 0.02, 0.02, 0x222222, 0, 'plain'), 0, 0.09, -0.3);
  add(slide, box(0.04, 0.02, 0.02, 0x222222, 0, 'plain'), 0, 0.09, -0.01);
  add(slide, box(0.074, 0.012, 0.2, 0x8a959c, 0, 'metal'), 0, 0.085, -0.17);
  add(g, box(0.064, 0.05, 0.3, 0x2a2e33, 0, 'metal'), 0, -0.005, -0.15);
  add(g, cyl(0.016, 0.016, 0.04, 0x111111, 0, 8, 'plain'), 0, 0.045, -0.335, Math.PI / 2);
  add(g, box(0.02, 0.012, 0.09, 0x2a2e33, 0, 'plain'), 0, -0.07, -0.13);
  add(g, box(0.02, 0.06, 0.012, 0x2a2e33, 0, 'plain'), 0, -0.045, -0.175);
  add(g, box(0.012, 0.035, 0.012, 0x111111, 0, 'plain'), 0, -0.04, -0.12, 0.3);
  add(g, box(0.066, 0.17, 0.085, accent, 0, 'wood'), 0, -0.1, -0.03, 0.28);
  add(g, box(0.07, 0.02, 0.09, 0x222222, 0, 'plain'), 0, -0.185, 0.0, 0.28);
  { const mag = new THREE.Group(); mag.position.set(0, -0.1, -0.03); mag.rotation.x = 0.28; g.add(mag); g.userData.mag = mag; mag.userData.hide = true; mag.visible = false;
    add(mag, box(0.05, 0.16, 0.062, 0x2a2e33, 0, 'metal'), 0, -0.01, 0); add(mag, box(0.064, 0.022, 0.078, 0x111111, 0, 'plain'), 0, -0.095, 0);
    add(mag, box(0.03, 0.016, 0.04, 0xd8a54a, 0, 'plain'), 0, 0.075, -0.005); }
  add(g, box(0.03, 0.03, 0.03, 0x222222, 0, 'plain'), 0, 0.06, 0.03, 0.4);
  hand(g, 0, -0.1, -0.015, 0.28, 0, 0, mirror);
  const mz = new THREE.Object3D(); mz.position.set(0, 0.045, -0.37); g.add(mz); g.userData.muzzle = mz;
  return g;
}
function smg() {
  const g = new THREE.Group();
  add(g, box(0.085, 0.11, 0.44, OLIVE, 0, 'rusty'), 0, 0, -0.2);
  add(g, box(0.07, 0.03, 0.36, 0x2a2e33, 0, 'metal'), 0, 0.07, -0.2);
  for (let i = 0; i < 6; i++) add(g, box(0.075, 0.012, 0.025, 0x1a1a1a, 0, 'plain'), 0, 0.088, -0.06 - i * 0.05);
  const sh = add(g, cyl(0.036, 0.036, 0.22, 0x3a4046, 0, 10, 'metal'), 0, 0.01, -0.52, Math.PI / 2);
  for (let i = 0; i < 4; i++) add(g, box(0.074, 0.016, 0.02, 0x111111, 0, 'plain'), 0, 0.02, -0.45 - i * 0.045);
  add(g, cyl(0.016, 0.016, 0.08, 0x111111, 0, 8, 'plain'), 0, 0.01, -0.66, Math.PI / 2);
  add(g, box(0.012, 0.05, 0.012, 0x111111, 0, 'plain'), 0, 0.075, -0.58);
  add(g, box(0.05, 0.03, 0.05, 0x111111, 0, 'plain'), 0, 0.09, -0.02);
  { const mag = new THREE.Group(); g.add(mag); g.userData.mag = mag; mag.userData.dir = [0, -1, -0.35];
    add(mag, box(0.05, 0.16, 0.07, 0x2a2e33, 0, 'metal'), 0, -0.13, -0.27, -0.2);
    add(mag, box(0.05, 0.12, 0.07, 0x2a2e33, 0, 'metal'), 0, -0.25, -0.31, -0.45); }
  add(g, box(0.06, 0.15, 0.075, WOOD, 0, 'wood'), 0, -0.12, -0.04, 0.3);
  add(g, box(0.075, 0.1, 0.26, WOOD, 0, 'wood'), 0, -0.02, 0.14, -0.08);
  add(g, box(0.08, 0.14, 0.04, 0x2a2a2a, 0, 'plain'), 0, -0.04, 0.27, -0.08);
  add(g, box(0.06, 0.1, 0.12, WOOD, 0, 'wood'), 0, -0.09, -0.4);
  add(g, box(0.03, 0.04, 0.05, 0xff4a2a, 0, 'plain'), 0.045, 0.02, -0.12);
  hand(g, 0, -0.12, -0.025, 0.3, 0, 0, 1);
  hand(g, -0.02, -0.14, -0.42, 0.1, 0.25, 0.6, -1);
  const mz = new THREE.Object3D(); mz.position.set(0, 0.01, -0.72); g.add(mz); g.userData.muzzle = mz;
  return g;
}
function shotgun() {
  const g = new THREE.Group();
  add(g, box(0.08, 0.12, 0.3, 0x2a2e33, 0, 'metal'), 0, 0, -0.12);
  add(g, box(0.082, 0.04, 0.18, 0x6d7a82, 0, 'metal'), 0, 0.02, -0.12);
  add(g, cyl(0.026, 0.026, 0.6, 0x3a4046, 0, 10, 'metal'), 0, 0.03, -0.56, Math.PI / 2);
  add(g, cyl(0.022, 0.022, 0.5, 0x2a2e33, 0, 10, 'metal'), 0, -0.025, -0.5, Math.PI / 2);
  add(g, box(0.014, 0.025, 0.014, 0xff4a2a, 0, 'plain'), 0, 0.065, -0.84);
  const pump = new THREE.Group(); pump.position.set(0, -0.025, -0.5); g.add(pump); g.userData.pump = pump;
  add(pump, box(0.075, 0.075, 0.22, WOOD, 0, 'wood'), 0, 0, 0);
  for (let i = 0; i < 4; i++) add(pump, box(0.078, 0.078, 0.012, 0x6a3a20, 0, 'plain'), 0, 0, -0.08 + i * 0.05);
  hand(pump, -0.01, -0.06, 0.02, 0.1, 0.2, 0.55, -1);
  add(g, box(0.065, 0.15, 0.075, WOOD, 0, 'wood'), 0, -0.12, 0.03, 0.35);
  add(g, box(0.08, 0.12, 0.3, WOOD, 0, 'wood'), 0, -0.06, 0.2, -0.12);
  add(g, box(0.085, 0.15, 0.04, 0x2a2a2a, 0, 'plain'), 0, -0.08, 0.36, -0.12);
  add(g, box(0.06, 0.03, 0.03, PAL.yellow, 0, 'plain'), 0, -0.07, 0.02);
  hand(g, 0, -0.12, 0.03, 0.35, 0, 0, 1);
  { const sh = new THREE.Group(); sh.position.set(0, -0.07, -0.16); g.add(sh); g.userData.shell = sh; sh.visible = false;
    add(sh, cyl(0.022, 0.022, 0.09, 0xd8432a, 0, 10, 'plain'), 0, 0, 0, Math.PI / 2); add(sh, cyl(0.024, 0.024, 0.025, 0xd8a54a, 0, 10, 'metal'), 0, 0, 0.055, Math.PI / 2); }
  const mz = new THREE.Object3D(); mz.position.set(0, 0.03, -0.88); g.add(mz); g.userData.muzzle = mz;
  return g;
}

// 穿透钉枪：黄色工地气动钉枪，侧面挂钉子卷盘
function nailgun() {
  const g = new THREE.Group(), YEL = 0xf0b81c;
  add(g, box(0.1, 0.13, 0.36, YEL, 0, 'rusty'), 0, 0.01, -0.16);
  add(g, box(0.104, 0.03, 0.3, 0x2a2e33, 0, 'metal'), 0, 0.085, -0.17);
  add(g, box(0.07, 0.07, 0.16, 0x3a4046, 0, 'metal'), 0, 0.0, -0.42);
  add(g, box(0.05, 0.1, 0.05, 0x2a2e33, 0, 'metal'), 0, -0.03, -0.52);
  add(g, box(0.09, 0.02, 0.06, 0x111111, 0, 'plain'), 0, -0.085, -0.53);
  for (let i = 0; i < 3; i++) add(g, box(0.106, 0.012, 0.02, 0x1a1a1a, 0, 'plain'), 0, 0.04 - i * 0.03, -0.31);
  const drum = add(g, cyl(0.085, 0.085, 0.05, 0x8a959c, 0, 14, 'metal'), -0.08, -0.06, -0.22, 0, 0, Math.PI / 2); g.userData.drum = drum;
  add(g, cyl(0.03, 0.03, 0.055, 0xd8432a, 0, 8, 'plain'), -0.08, -0.06, -0.22, 0, 0, Math.PI / 2);
  add(g, box(0.02, 0.1, 0.02, 0xc0c8cc, 0, 'metal'), -0.06, -0.02, -0.36, 0, 0, 0.3);
  add(g, box(0.07, 0.17, 0.08, 0x2a2a2a, 0, 'plain'), 0, -0.12, -0.03, 0.28);
  add(g, box(0.05, 0.05, 0.12, 0x2a2a2a, 0, 'plain'), 0, -0.02, 0.1);
  add(g, cyl(0.012, 0.012, 0.2, 0x111111, 0, 6, 'plain'), 0, -0.05, 0.22, Math.PI / 2 - 0.4);
  add(g, box(0.03, 0.03, 0.03, 0xd8432a, 0, 'plain'), 0.052, 0.04, -0.06);
  hand(g, 0, -0.12, -0.02, 0.28, 0, 0, 1);
  hand(g, -0.03, -0.1, -0.4, 0.1, 0.25, 0.55, -1);
  const mz = new THREE.Object3D(); mz.position.set(0, -0.03, -0.57); g.add(mz); g.userData.muzzle = mz;
  return g;
}
// 火箭筒：扛在肩上的绿管子，管口露出红色弹头（打出去就空了）
function launcher() {
  const g = new THREE.Group();
  add(g, cyl(0.1, 0.1, 1.05, OLIVE, 0, 14, 'rusty'), 0, 0.03, -0.3, Math.PI / 2);
  add(g, cyl(0.125, 0.11, 0.14, 0x3a4046, 0, 14, 'metal'), 0, 0.03, -0.84, Math.PI / 2);
  add(g, cyl(0.12, 0.13, 0.12, 0x3a4046, 0, 14, 'metal'), 0, 0.03, 0.26, Math.PI / 2);
  add(g, cyl(0.104, 0.104, 0.06, PAL.yellow, 0, 14, 'plain'), 0, 0.03, -0.62, Math.PI / 2);
  add(g, cyl(0.104, 0.104, 0.03, 0x111111, 0, 14, 'plain'), 0, 0.03, -0.58, Math.PI / 2);
  const nose = add(g, cyl(0.0, 0.08, 0.2, 0xd8432a, 0, 10, 'plain'), 0, 0.03, -0.96, -Math.PI / 2); g.userData.nose = nose;
  add(g, box(0.05, 0.08, 0.12, 0x2a2e33, 0, 'metal'), 0.0, 0.16, -0.36);
  add(g, box(0.07, 0.05, 0.05, 0x111111, 0, 'plain'), 0.0, 0.2, -0.36);
  add(g, cyl(0.02, 0.02, 0.012, 0xff4a2a, 0, 8, 'plain'), 0.0, 0.2, -0.33, Math.PI / 2);
  add(g, box(0.05, 0.16, 0.07, 0x2a2a2a, 0, 'plain'), 0, -0.13, -0.18, 0.2);
  add(g, box(0.05, 0.14, 0.06, 0x2a2a2a, 0, 'plain'), 0, -0.12, -0.5, -0.1);
  add(g, box(0.03, 0.05, 0.1, 0x111111, 0, 'plain'), 0, -0.08, -0.12);
  hand(g, 0, -0.15, -0.16, 0.2, 0, 0, 1);
  hand(g, -0.02, -0.15, -0.5, 0.0, 0.2, 0.4, -1);
  const mz = new THREE.Object3D(); mz.position.set(0, 0.03, -0.92); g.add(mz); g.userData.muzzle = mz;
  g.scale.setScalar(0.72);
  return g;
}
// 蓄力电弧枪：铜线圈缠着枪管，后面一个玻璃电池，蓄力越满越亮
const glowMat = new THREE.MeshBasicMaterial({ color: 0x2a6a80 });
function arcgun() {
  const g = new THREE.Group(), COPPER = 0xc8743a;
  add(g, box(0.09, 0.11, 0.3, 0x3a4046, 0, 'metal'), 0, 0, -0.1);
  add(g, box(0.092, 0.03, 0.26, 0x6d7a82, 0, 'metal'), 0, 0.06, -0.1);
  add(g, cyl(0.03, 0.03, 0.42, 0x2a2e33, 0, 10, 'metal'), 0, 0.01, -0.45, Math.PI / 2);
  for (let i = 0; i < 5; i++) add(g, cyl(0.044, 0.044, 0.03, COPPER, 0, 12, 'metal'), 0, 0.01, -0.3 - i * 0.065, Math.PI / 2);
  for (const sx of [-1, 1]) add(g, box(0.016, 0.016, 0.14, 0xc0c8cc, 0, 'metal'), sx * 0.04, 0.01, -0.7, 0, sx * 0.15);
  const cell = add(g, cyl(0.045, 0.045, 0.16, 0x000000, 0, 10, 'plain'), 0, 0.1, 0.04, Math.PI / 2);
  cell.material = glowMat; g.userData.cell = cell;
  add(g, cyl(0.052, 0.052, 0.02, 0x2a2e33, 0, 10, 'metal'), 0, 0.1, -0.05, Math.PI / 2);
  add(g, cyl(0.052, 0.052, 0.02, 0x2a2e33, 0, 10, 'metal'), 0, 0.1, 0.13, Math.PI / 2);
  add(g, box(0.065, 0.16, 0.08, 0x2a2a2a, 0, 'plain'), 0, -0.12, 0.0, 0.3);
  add(g, box(0.07, 0.09, 0.2, WOOD, 0, 'wood'), 0, -0.03, 0.2, -0.08);
  add(g, box(0.03, 0.03, 0.03, 0x5fd8ff, 0, 'plain'), 0.05, 0.03, -0.15);
  hand(g, 0, -0.12, 0.0, 0.3, 0, 0, 1);
  hand(g, -0.02, -0.09, -0.38, 0.1, 0.25, 0.55, -1);
  const mz = new THREE.Object3D(); mz.position.set(0, 0.01, -0.78); g.add(mz); g.userData.muzzle = mz;
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xbff4ff })); spark.position.set(0, 0.01, -0.76); spark.visible = false; g.add(spark); g.userData.spark = spark;
  g.scale.setScalar(0.85);
  return g;
}

// 枪口火光：八角星，带描边
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 0.035 : 0.12, a = i / 16 * Math.PI * 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } return s; })();
const flashGeo = new THREE.ShapeGeometry(starShape);
const flashMat = new THREE.MeshBasicMaterial({ color: 0xfff1a0, side: THREE.DoubleSide });
const flashMat2 = new THREE.MeshBasicMaterial({ color: 0xffa21f, side: THREE.DoubleSide });

// 放置：枪身朝向略往左内收，对准准星
const LAYOUT = {
  pistol: { make: () => [pistol()], pos: [[0.3, -0.31, -0.62]], ry: 0.5, rz: -0.12, rx: 0.12 },
  smg: { make: () => [smg()], pos: [[0.26, -0.25, -0.5]], ry: 0.3, rz: -0.08, rx: 0.05 },
  shotgun: { make: () => [shotgun()], pos: [[0.25, -0.26, -0.48]], ry: 0.28, rz: -0.08, rx: 0.06 },
  dual: { make: () => [pistol(1), pistol(-1, 0x8a8f94, 0x3a3a3a)], pos: [[0.33, -0.31, -0.62], [-0.33, -0.31, -0.62]], ry: 0.5, rz: -0.12, rx: 0.12 },
  nail: { make: () => [nailgun()], pos: [[0.27, -0.27, -0.52]], ry: 0.32, rz: -0.08, rx: 0.05 },
  rocket: { make: () => [launcher()], pos: [[0.36, -0.3, -0.56]], ry: 0.26, rz: -0.06, rx: 0.05 },
  arc: { make: () => [arcgun()], pos: [[0.27, -0.28, -0.54]], ry: 0.3, rz: -0.08, rx: 0.06 },
};
// weapons.js 每帧写：loaded=弹匣里还有没有（火箭弹头显隐），charge=电弧蓄力 0..1
export const vmState = { loaded: true, charge: 0 };
let root = null, guns = [], kind = 'pistol', flashT = 0, flashes = [], fireSide = 0;
const st = { recoil: [0, 0], raise: 0, swayX: 0, swayY: 0, pump: 0, bob: 0 };

export function buildVM(k) {
  kind = k; if (root) vmScene.remove(root);
  root = new THREE.Group(); vmScene.add(root);
  const L = LAYOUT[k]; guns = L.make();
  guns.forEach((g, i) => {
    const [x, y, z] = L.pos[i]; g.position.set(x, y, z); g.rotation.y = (i ? -1 : 1) * L.ry; g.rotation.z = (i ? -1 : 1) * L.rz; g.userData.rx = L.rx || 0; g.userData.base = g.position.clone();
    root.add(g);
    const f1 = new THREE.Mesh(flashGeo, flashMat), f2 = new THREE.Mesh(flashGeo, flashMat2);
    f2.scale.setScalar(1.6); f2.position.z = 0.005; f1.visible = f2.visible = false;
    g.userData.muzzle.add(f2); g.userData.muzzle.add(f1); g.userData.flash = [f1, f2];
  });
  st.raise = 1; st.recoil = [0, 0];
}
// 开火：dual 左右交替
export function fireVM(strength = 1) {
  const i = guns.length > 1 ? (fireSide ^= 1) : 0; const g = guns[i];
  st.recoil[i] = Math.min(1.4, st.recoil[i] + strength);
  for (const f of g.userData.flash) { f.visible = true; f.rotation.z = Math.random() * 3; f.scale.setScalar((f === g.userData.flash[1] ? 1.5 : 1) * (0.6 + Math.random() * 0.4) * (kind === 'shotgun' || kind === 'rocket' ? 1.4 : kind === 'arc' ? 0.6 : 1)); f.material === flashMat2 && (f.visible = kind !== 'arc'); }
  g.userData.flashT = 0.045;
  if (kind === 'shotgun') st.pump = 1;
  return g;
}
// 世界坐标下的枪口位置（给弹道线起点用）——近似：屏幕右下
export function muzzleSide() { return guns.length > 1 ? (fireSide ? -1 : 1) : 1; }

const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const seg = (x, a, b) => sm((x - a) / (b - a));
// 换弹分镜（rl = 0..1 进度）：0~0.18 侧过枪身 → 0.18~0.42 旧弹匣掉出去 → 0.48~0.76 新弹匣塞进去
// → 0.74~0.86 塞到位一顿 → 0.84~1 拉栓 / 拉泵，枪身回正
function reloadPose(rl) {
  if (rl < 0) return { on: false, tilt: 0, out: 0, inn: 0, jolt: 0, snap: 0, rl };
  return {
    on: true, rl, tilt: seg(rl, 0, 0.18) * (1 - seg(rl, 0.84, 1)), out: rl < 0.18 ? 0 : (rl - 0.18) / 0.24, inn: seg(rl, 0.48, 0.76),
    jolt: rl > 0.74 && rl < 0.86 ? Math.sin((rl - 0.74) / 0.12 * Math.PI) : 0, snap: rl > 0.84 ? Math.sin((rl - 0.84) / 0.16 * Math.PI) : 0,
  };
}
const home = o => o.userData.home || (o.userData.home = o.position.clone());
// 弹匣 / 卷盘 / 电池：离开原位的距离（0 = 在枪上），gone = 已经掉没了、新的还没上来
function outK(R) { if (!R.on || R.out <= 0) return { k: 0, gone: false, drop: false }; if (R.out > 0 && R.out <= 1) return { k: R.out * R.out, gone: false, drop: true }; if (R.inn <= 0 && R.out > 1) return { k: 1, gone: true, drop: false }; return { k: 1 - R.inn, gone: false, drop: false }; }
export function updateVM(dt, s) {
  if (!root) return;
  st.bob += dt * (s.moving ? 10 : 1.8);
  st.raise = Math.max(0, st.raise - dt * 4);
  st.swayX += (s.lookDX * 0.012 - st.swayX) * Math.min(1, dt * 10); st.swayY += (s.lookDY * 0.012 - st.swayY) * Math.min(1, dt * 10);
  st.pump = Math.max(0, st.pump - dt * 2.4);
  const amp = s.moving ? 1 : 0.25;
  const R = reloadPose(s.reload), side = kind === 'dual' ? 0 : 1, rk = kind === 'rocket' ? 0.5 : 1, O = outK(R);
  root.position.set(Math.sin(st.bob) * 0.014 * amp - st.swayX - R.tilt * 0.04 * side, -Math.abs(Math.cos(st.bob)) * 0.012 * amp - st.raise * 0.35 + R.tilt * 0.07 + R.jolt * 0.02 + st.swayY + (s.air ? 0.02 : 0), 0);
  root.rotation.set(st.raise * 0.6 - R.jolt * 0.05, 0, st.swayX * 2);
  guns.forEach((g, i) => {
    const r = st.recoil[i]; st.recoil[i] *= Math.exp(-14 * dt);
    g.position.copy(g.userData.base); g.position.z += r * 0.07; g.position.y += r * 0.015;
    // 换弹时枪绕自己的握把翻过来：枪口往上、往里收，露出弹匣口；塞到位那一下往上一顿
    const u = g.userData, mi = i ? -1 : 1; if (u.ry0 === undefined) { u.ry0 = g.rotation.y; u.rz0 = g.rotation.z; }
    g.rotation.x = u.rx + r * 0.32 + R.tilt * 0.16 * rk + R.jolt * 0.16 - R.snap * 0.06;
    g.rotation.y = u.ry0 + R.tilt * 0.1 * mi * side;
    g.rotation.z = u.rz0 - R.tilt * 0.7 * mi * side * rk - (side ? 0 : R.tilt * 0.25 * mi);
    g.position.x -= R.tilt * 0.03 * mi;
    if (g.userData.slide) g.userData.slide.position.z = Math.max(Math.min(r, 1), R.snap) * 0.05;
    if (g.userData.pump) { const p = st.pump > 0.5 ? (1 - st.pump) * 2 : st.pump * 2; g.userData.pump.position.z = -0.5 + Math.max(p, R.snap) * 0.12; }
    if (g.userData.nose) {
      // 火箭：新弹头从管口塞进去
      const n = g.userData.nose, h = home(n), ins = R.on && R.inn > 0;
      n.visible = (vmState.loaded && st.recoil[i] < 0.6) || ins; n.position.z = h.z - (ins ? (1 - R.inn) * 0.4 : 0);
    }
    if (g.userData.drum) {
      // 钉枪：卷盘往外拔，换一盘再插回去
      const d = g.userData.drum, h = home(d); d.position.x = h.x - O.k * 0.16; d.position.y = h.y - O.k * 0.05;
      d.rotation.x += r * dt * 30 + (R.on && !O.gone ? dt * 6 : 0); d.visible = !O.gone;
    }
    if (g.userData.mag) {
      // 弹匣：顺着握把掉出去（边掉边翻），新的从下面推上来
      const m = g.userData.mag, h = home(m), d = m.userData.dir || [0, -0.96, -0.28], k = O.drop ? O.k * 0.55 : O.k * 0.3;
      m.position.set(h.x + d[0] * k, h.y + d[1] * k, h.z + d[2] * k); m.rotation.z = O.drop ? O.k * 0.9 : 0;
      m.visible = R.on ? !O.gone : !m.userData.hide;
    }
    if (g.userData.cell) {
      // 电弧枪：电池弹起来换一节
      const c = g.userData.cell, h = home(c); c.position.y = h.y + Math.min(1, O.k) * 0.13; c.visible = !O.gone;
    }
    if (g.userData.shell) {
      // 霰弹枪：从下面一发一发往里塞
      const sh = g.userData.shell, h = home(sh), f = R.on ? (R.rl - 0.2) / 0.6 * 3 : -1, fr = f - Math.floor(f);
      sh.visible = f >= 0 && f < 3 && fr < 0.8; sh.position.y = h.y - 0.13 * (1 - sm(fr / 0.8));
      if (sh.visible && fr > 0.7 && !sh.userData.in) { sh.userData.in = 1; root.position.y += 0.012; } else if (fr < 0.7) sh.userData.in = 0;
    }
    if (g.userData.spark) {
      const c = vmState.charge; glowMat.color.setRGB(0.16 + c * 0.6, 0.42 + c * 0.55, 0.5 + c * 0.5);
      g.userData.spark.visible = c > 0.05; g.userData.spark.scale.setScalar(0.4 + c * 1.4 + Math.random() * 0.3 * c);
      if (c > 0) { g.position.x += (Math.random() - .5) * 0.006 * c; g.position.y += (Math.random() - .5) * 0.006 * c; }
    }
    if (g.userData.flashT > 0) { g.userData.flashT -= dt; if (g.userData.flashT <= 0) g.userData.flash.forEach(f => f.visible = false); }
  });
}
