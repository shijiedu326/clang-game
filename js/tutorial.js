// 第一关新手引导：一步一步提示，做到了才进下一步；引导期间不刷怪、不空投
// 只在第一次开普通模式的第 1 关时出现（存档 save.tut），设置里可以重看；按 T 随时跳过
import { P, keys } from './player.js';
import { save, saveProgress } from './save.js';

const C = { moved: 0, shots: 0, jumps: 0, reloads: 0, kills: 0, t: 0 };
export const TUT = { on: false, hold: false, C };
const STEPS = [
  { key: 'W A S D', text: '用 <b>W A S D</b> 走几步', need: 4, val: () => C.moved, unit: '米' },
  { key: '🖱', text: '动鼠标瞄准，<b>左键</b>开火', need: 3, val: () => C.shots, unit: '枪' },
  { key: '空格', text: '按 <b>空格</b> 跳一下（能跳上箱子）', need: 1, val: () => C.jumps },
  { key: 'R', text: '按 <b>R</b> 换弹（打空了也会自动换）', need: 1, val: () => C.reloads },
  { key: '◎', text: '敌人来了！看左上角<b>雷达</b>的红点找它，瞄准<b>独眼</b>打，爆头伤害高；打它的<b>钳子</b>能把钳子打掉', need: 1, val: () => C.kills, unit: '个', spawn: true },
  { key: '⚙', text: '打倒的敌人会掉<b>零件</b>（右上角 ⚙），过关和这局结束时存进<b>车库</b>，能换开局武器和天赋', need: 5, val: () => C.t, auto: true },
  { key: '★', text: '每过<b>两关</b>可以挑一张强化卡：新枪、技能、套装都在卡里。祝你好运！', need: 5, val: () => C.t, auto: true },
];
let sig = '', i = 0, okT = 0, el = null, hooks = {}, last = null, wasGround = true, tDown = false;

export function initTut(h) { hooks = h; }
export function tutWanted(mode, lv) { return !save.tut && mode !== 'daily' && lv === 1 && !window.__bot; }
export function startTut() {
  Object.assign(C, { moved: 0, shots: 0, jumps: 0, reloads: 0, kills: 0, t: 0 });
  STEPS.forEach(s => s.spawned = false); sig = '';
  i = 0; okT = 0; TUT.on = true; TUT.hold = true; last = P.pos.clone(); wasGround = true;
  if (!el) { el = document.createElement('div'); el.id = 'tu4'; document.getElementById('hud').appendChild(el); }
  el.style.display = ''; draw();
}
export function stopTut(done = true) {
  if (!TUT.on) return;
  TUT.on = false; TUT.hold = false; if (el) el.style.display = 'none';
  if (done) { save.tut = 1; saveProgress(); }
  hooks.done && hooks.done();
}
// 事件：开枪 / 换弹 / 击杀
export function tutEvent(k) { if (!TUT.on) return; if (k === 'shot') C.shots++; else if (k === 'reload') C.reloads++; else if (k === 'kill') C.kills++; }

function draw() {
  const s = STEPS[i], v = Math.min(s.need, s.val()), pc = okT > 0 ? 100 : (v / s.need) * 100;
  const cnt = s.auto ? '' : s.need > 1 ? `<em>${s.unit === '米' ? v.toFixed(1) : Math.floor(v)} / ${s.need} ${s.unit || ''}</em>` : '';
  const k = i + '|' + (okT > 0) + '|' + Math.round(pc) + cnt; if (k === sig) return; sig = k;
  el.className = okT > 0 ? 'ok' : '';
  el.innerHTML = `<div class="tu4-top"><span>新手引导 ${i + 1}/${STEPS.length}</span><small>T 跳过</small></div>
    <div class="tu4-row"><kbd>${okT > 0 ? '✓' : s.key}</kbd><p>${s.text}</p></div>${cnt}<i class="tu4-bar"><b style="width:${pc}%"></b></i>`;
}
export function updateTut(dt) {
  if (!TUT.on) return;
  if (keys.KeyT && !tDown) { tDown = true; hooks.skip && hooks.skip(); stopTut(true); return; } tDown = !!keys.KeyT;
  const dx = P.pos.x - last.x, dz = P.pos.z - last.z, d = Math.hypot(dx, dz); if (d < 2) C.moved += d; last.copy(P.pos);
  if (wasGround && !P.onGround && P.vel.y > 2) C.jumps++; wasGround = P.onGround;
  const s = STEPS[i];
  if (okT > 0) { okT -= dt; if (okT <= 0) next(); else draw(); return; }
  C.t += dt;
  if (s.spawn && !s.spawned) { s.spawned = true; hooks.spawn && hooks.spawn(); }
  if (s.val() >= s.need) { okT = s.auto ? 0.01 : 0.7; hooks.ok && hooks.ok(); }
  draw();
}
function next() {
  i++; C.t = 0;
  if (i >= STEPS.length) { STEPS.forEach(s => s.spawned = false); stopTut(true); return; }
}
