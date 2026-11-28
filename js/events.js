// 关卡中途随机事件：第 3 关起，非 Boss 关，每关最多一个，约一半的关会出
// 金色机器人（会逃跑，抓住给大奖）/ 点名（限时爆头）/ 速杀（限时击杀）/ 铁皮（限时不挨打）
import * as THREE from 'three';
import { P } from './player.js';
import { spawn, removeEnemy } from './enemies.js';
import { findSpot } from './world.js';
import { smoke, burst, popText } from './fx.js';
import { comic } from './hud.js';
import { refillAll } from './weapons.js';
import { sfx } from './audio.js';
import { qEvent } from './quests.js';

export const EV = { kind: null, on: false, done: false, at: 0, t: 0, T: 0, n: 0, need: 0, e: null, showT: 0, res: '' };
const KINDS = {
  gold: { name: '金色机器人', T: 15, text: () => '它见人就跑，15 秒内打倒它！', prize: '零件 +12 · 分数 +1500 · 弹药补满' },
  heads: { name: '点名挑战', T: 20, text: n => `20 秒内爆头击杀 ${n} 个`, prize: '零件 +8 · 分数 +600 · 生命 +20' },
  kills: { name: '速杀挑战', T: 15, text: n => `15 秒内击杀 ${n} 个`, prize: '零件 +8 · 分数 +600 · 生命 +20' },
  nohit: { name: '铁皮挑战', T: 20, text: () => '20 秒内一下都别挨打', prize: '护甲补满 · 零件 +6' },
};
const GOLD = new THREE.Color(0xffc21a);
let el = null, sig = '';

export function evReset() { Object.assign(EV, { kind: null, on: false, done: false, e: null, showT: 0, res: '' }); draw(); }
// 每关开头决定这关有没有事件（window.__ev 可以强制指定，自测用）
export function evLevel(S, plan, tut) {
  evReset();
  const f = window.__ev;
  if (f && KINDS[f]) EV.kind = f;
  else if (S.level >= 3 && !plan.boss && !tut && Math.random() < 0.5) { const ks = Object.keys(KINDS); EV.kind = ks[(Math.random() * ks.length) | 0]; }
  EV.at = f ? 0.01 : 0.25 + Math.random() * 0.35;
}
function goldify(e) {
  e.rig.g.traverse(o => {
    if (!o.isMesh || o.material.isMeshBasicMaterial) return;
    const m = o.material.clone(); if (m.color) m.color.lerp(GOLD, 0.8); if (m.emissive) m.emissive.setHex(0x664000);
    o.material = m;
  });
}
function begin(S) {
  const rem = S.total - S.killed;
  if (EV.kind === 'kills' && rem < 5) EV.kind = 'nohit';
  const K = KINDS[EV.kind];
  EV.on = true; EV.T = EV.t = K.T; EV.n = 0;
  EV.need = EV.kind === 'heads' ? 4 : EV.kind === 'kills' ? Math.min(6, rem - 1) : 1;
  if (EV.kind === 'gold') {
    const p = findSpot(P.pos.x, P.pos.z, 14, 26) || findSpot(P.pos.x, P.pos.z, 8, 40) || { x: 0, z: -14 };
    const e = spawn('grunt', p.x, p.z, (S.plan.hpMul || 1) * 2.5);
    e.gold = true; e.spd = 1.45; e.big = 1.1; e.scoreMul = 3; goldify(e); EV.e = e; S.total++;
    comic('金色机器人!', '#d9a400');
  } else comic(K.name + '!', '#3a7ca5');
  sfx.hatch();
}
function win(S) {
  EV.on = false; EV.done = true; EV.res = 'win'; EV.showT = 2.4;
  const k = EV.kind, pm = S.partsMul || 1, noheal = S.daily && S.daily.rules.includes('noheal');
  if (k === 'gold') { S.parts += 12 * pm; S.score += 1500; refillAll(); qEvent('gold'); }
  else if (k === 'nohit') { P.armor = P.maxArmor; S.parts += 6 * pm; }
  else { S.parts += 8 * pm; S.score += 600; if (!noheal) P.hp = Math.min(P.maxHp, P.hp + 20); }
  qEvent('event'); comic('挑战成功!', '#2f8a2f'); sfx.pick();
  burst(new THREE.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z), 0xffd34a, 18, 6, 0.1);
}
function fail(S, why) {
  EV.on = false; EV.done = true; EV.res = 'fail'; EV.showT = 2.4;
  if (EV.kind === 'gold' && EV.e && !EV.e.dead) { removeEnemy(EV.e); S.total--; }
  comic(why || '挑战失败', '#777');
}
export function evUpdate(dt, S) {
  if (EV.showT > 0 && (EV.showT -= dt) <= 0) { EV.kind = null; }
  if (EV.kind && !EV.on && !EV.done && !S.between && S.total > 0 && S.killed / S.total >= EV.at && S.killed < S.total) begin(S);
  if (EV.on) {
    EV.t -= dt;
    if (EV.kind === 'gold' && EV.e && !EV.e.dead && (EV.glint = (EV.glint || 0) - dt) <= 0) { EV.glint = 0.12; smoke(new THREE.Vector3(EV.e.pos.x, EV.e.pos.y + 0.4, EV.e.pos.z), 1, 0.35, 0xffd34a, 0.8); }
    if (EV.t <= 0) { if (EV.kind === 'nohit') win(S); else fail(S, EV.kind === 'gold' ? '它跑掉了…' : '时间到!'); }
  }
  draw();
}
export function evKill(e, S) {
  if (!EV.on || e.noScore) return;
  if (EV.kind === 'gold') { if (e === EV.e) { popText('抓到了!', new THREE.Vector3(e.pos.x, e.pos.y + 2.2, e.pos.z), 'elite'); win(S); } return; }
  if (EV.kind === 'heads' && e.lastHead) EV.n++;
  else if (EV.kind === 'kills') EV.n++;
  if ((EV.kind === 'heads' || EV.kind === 'kills') && EV.n >= EV.need) win(S);
}
export function evHurt(S) { if (EV.on && EV.kind === 'nohit') fail(S, '挨打了!'); }
// 关卡清空：铁皮算成功，点名/速杀没完成算失败
export function evClear(S) { if (!EV.on) return; if (EV.kind === 'nohit') win(S); else fail(S); }

function draw() {
  if (!el) { el = document.getElementById('ev5'); if (!el) { el = document.createElement('div'); el.id = 'ev5'; const h = document.getElementById('hud'); if (!h) return; h.appendChild(el); } }
  const show = EV.kind && (EV.on || EV.showT > 0);
  if (!show) { if (sig !== '') { sig = ''; el.className = ''; } return; }
  const K = KINDS[EV.kind], pc = EV.on ? Math.max(0, EV.t / EV.T) * 100 : 0;
  const cnt = EV.kind === 'heads' || EV.kind === 'kills' ? ` <em>${EV.n}/${EV.need}</em>` : '';
  const k = [EV.kind, EV.on, EV.res, EV.n, Math.round(pc)].join('|'); if (k === sig) return; sig = k;
  el.className = 'on ' + EV.kind + (EV.res ? ' ' + EV.res : '');
  el.innerHTML = EV.on
    ? `<div class="ev5-h"><b>${K.name}</b><span>${Math.ceil(EV.t)}s</span></div><p>${K.text(EV.need)}${cnt}</p><i class="ev5-bar"><s style="width:${pc}%"></s></i><small>${K.prize}</small>`
    : `<div class="ev5-h"><b>${K.name}</b></div><p class="ev5-r">${EV.res === 'win' ? '✓ 成功 · ' + K.prize : '✕ 失败'}</p>`;
}
