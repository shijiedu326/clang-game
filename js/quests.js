// 每日悬赏（每天 3 条，按日期出，完成给零件）+ 成就墙（累计目标，解锁给零件）
// 游戏里各处调用 qEvent(种类, 数量)；数据存 save.q = { day, list, ach, tot }
import { save, saveProgress } from './save.js';
import { seeded, rand } from './rng.js';
import { dayKey, TALENTS } from './meta.js';
import { TYPES } from './enemies.js';

export const qHooks = { toast: null };
const Q = () => save.q || (save.q = { day: 0, list: [], ach: {}, tot: {} });
const MAXK = { combo: 1, top: 1, hardTop: 1 }; // 这几种记最大值，不累加

export const B_TPL = [
  { id: 'kills', name: '拆机日', desc: n => `击杀 ${n} 个机器人`, need: [50, 80], r: 40, ev: 'kill' },
  { id: 'heads', name: '点名', desc: n => `爆头击杀 ${n} 次`, need: [15, 25], r: 50, ev: 'head' },
  { id: 'breaks', name: '拆零件', desc: n => `打掉 ${n} 个部位（手臂、枪、推土铲）`, need: [6, 10], r: 50, ev: 'break' },
  { id: 'elites', name: '精英猎人', desc: n => `击败 ${n} 个精英怪`, need: [3, 5], r: 60, ev: 'elite' },
  { id: 'levels', name: '稳步推进', desc: n => `通过 ${n} 关`, need: [5, 8], r: 40, ev: 'clear' },
  { id: 'boss', name: '屠龙', desc: n => `击败 ${n} 个 Boss`, need: [1, 1], r: 80, ev: 'boss' },
  { id: 'combo', name: '连杀', desc: n => `连杀达到 ${n}`, need: [12, 18], r: 60, ev: 'combo', max: true },
  { id: 'nohit', name: '毫发无伤', desc: n => `一下都不挨打通过 ${n} 关`, need: [1, 2], r: 70, ev: 'nohit' },
  { id: 'gold', name: '抓金仔', desc: n => `抓住 ${n} 个金色机器人`, need: [1, 2], r: 60, ev: 'gold' },
  { id: 'event', name: '挑战者', desc: n => `完成 ${n} 个限时挑战`, need: [2, 3], r: 50, ev: 'event' },
  { id: 'alt', name: '换把枪', desc: n => `用手枪以外的武器击杀 ${n} 个`, need: [30, 50], r: 40, ev: 'alt' },
];
const BOSSES = ['butcher', 'maw', 'anvil', 'hive', 'titan', 'unfinished'];
const A = (id, name, desc, v, need, r, glyph) => ({ id, name, desc, v, need, r, glyph });
export const ACH = [
  A('k100', '初次拆机', '累计击杀 100 个', t => t.kill, 100, 20, '✦'),
  A('k1000', '拆迁队长', '累计击杀 1000 个', t => t.kill, 1000, 60, '✦'),
  A('k5000', '废铁之王', '累计击杀 5000 个', t => t.kill, 5000, 150, '♛'),
  A('h100', '神枪手', '累计爆头击杀 100 次', t => t.head, 100, 30, '◎'),
  A('h1000', '一枪一个', '累计爆头击杀 1000 次', t => t.head, 1000, 100, '◎'),
  A('b50', '拆零件', '累计打掉 50 个部位', t => t.break, 50, 30, '⚒'),
  A('b300', '拆解大师', '累计打掉 300 个部位', t => t.break, 300, 80, '⚒'),
  A('e25', '精英猎人', '累计击败 25 个精英', t => t.elite, 25, 40, '★'),
  A('e150', '精英克星', '累计击败 150 个精英', t => t.elite, 150, 90, '★'),
  ...BOSSES.map(b => A('boss_' + b, '', '', t => t['boss_' + b], 1, 40, '☠')),
  A('lv10', '废品场毕业', '通过第 10 关', t => t.top, 10, 30, '➊'),
  A('lv20', '炼钢厂毕业', '通过第 20 关', t => t.top, 20, 60, '➋'),
  A('lv30', '通关!', '通过第 30 关', t => t.top, 30, 120, '➌'),
  A('c20', '停不下来', '连杀达到 20', t => t.combo, 20, 30, '»'),
  A('c50', '杀戮机器', '连杀达到 50', t => t.combo, 50, 80, '»'),
  A('nh1', '毫发无伤', '一下都不挨打通过一关', t => t.nohit, 1, 20, '⛨'),
  A('nh10', '铁皮金刚', '累计无伤通过 10 关', t => t.nohit, 10, 60, '⛨'),
  A('g1', '抓金仔', '抓住一个金色机器人', t => t.gold, 1, 20, '$'),
  A('g10', '金仔收藏家', '累计抓住 10 个金色机器人', t => t.gold, 10, 60, '$'),
  A('ev10', '挑战达人', '累计完成 10 个限时挑战', t => t.event, 10, 50, '⏱'),
  A('d7', '每日打卡', '每日挑战玩过 7 天', () => Object.keys(save.daily || {}).length, 7, 60, '☀'),
  A('bt20', '赏金猎人', '累计完成 20 个悬赏', t => t.bounty, 20, 80, '✚'),
  A('hard10', '硬核玩家', '硬核难度通过第 10 关', t => t.hardTop, 10, 100, '♨'),
  A('tal', '满配机身', '车库天赋全部点满', () => TALENTS.every(T => (save.talents[T.id] || 0) >= T.max) ? 1 : 0, 1, 200, '⚙'),
];
// Boss 成就的名字要等敌人表加载完才知道
export function achName(a) { if (a.id.startsWith('boss_')) { const T = TYPES[a.id.slice(5)]; return { name: '击败 ' + (T ? T.name : '???'), desc: '打倒这个 Boss 一次' }; } return a; }

function ensureDay() {
  const q = Q(), k = dayKey();
  if (q.day !== k) {
    q.day = k;
    q.list = seeded(k * 13 + 7, () => {
      const out = [];
      while (out.length < 3) { const T = B_TPL[(rand() * B_TPL.length) | 0]; if (!out.find(o => o.id === T.id)) out.push({ id: T.id, need: T.need[0] + Math.floor(rand() * (T.need[1] - T.need[0] + 1)), have: 0, done: 0 }); }
      return out;
    });
    saveProgress();
  }
  return q;
}
export const tplOf = id => B_TPL.find(t => t.id === id);
export function bounties() { return ensureDay().list; }
function pay(r) { save.parts += r; save.partsAll = (save.partsAll || 0) + r; }

export function qEvent(kind, n = 1) {
  const q = ensureDay(), t = q.tot; let paid = false;
  if (MAXK[kind]) t[kind] = Math.max(t[kind] || 0, n); else t[kind] = (t[kind] || 0) + n;
  for (const b of q.list) {
    if (b.done) continue; const T = tplOf(b.id); if (!T || T.ev !== kind) continue;
    b.have = T.max ? Math.max(b.have, n) : b.have + n;
    if (b.have >= b.need) { b.have = b.need; b.done = 1; t.bounty = (t.bounty || 0) + 1; pay(T.r); paid = true; qHooks.toast && qHooks.toast('悬赏完成', T.desc(b.need), T.r); }
  }
  if (checkAch() || paid) saveProgress();
}
export function checkAch() {
  const q = Q(), t = q.tot; let got = false;
  for (const a of ACH) {
    if (q.ach[a.id] || (a.v(t) || 0) < a.need) continue;
    q.ach[a.id] = Date.now(); pay(a.r); got = true;
    qHooks.toast && qHooks.toast('成就解锁', achName(a).name, a.r);
  }
  return got;
}

// ---------- 菜单页：今日悬赏 / 成就墙 ----------
let tab = 'b';
export const bountyDone = () => bounties().filter(b => b.done).length;
export function questsPage(p, close) {
  const q = ensureDay(), t = q.tot;
  const tabs = [['b', '今日悬赏'], ['a', '成就墙']].map(([k, s]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${s}</button>`).join('');
  let body;
  if (tab === 'b') {
    const now = new Date(), left = 24 * 60 - now.getHours() * 60 - now.getMinutes();
    body = `<p class="tip">每天 3 条，零点换新（还剩 ${Math.floor(left / 60)} 小时 ${left % 60} 分）。普通、硬核、轻松、每日挑战都算进度，完成立刻发零件进车库。</p><div class="bt5-list">` +
      q.list.map(b => { const T = tplOf(b.id); return `<div class="bt5-b${b.done ? ' done' : ''}"><div class="bt5-h"><b>${T.name}</b><em>⚙ ${T.r}</em></div><p>${T.desc(b.need)}</p>
        <div class="bt5-pg"><i style="width:${b.have / b.need * 100}%"></i><span>${b.done ? '✓ 已完成' : b.have + ' / ' + b.need}</span></div></div>`; }).join('') + '</div>';
  } else {
    const n = ACH.filter(a => q.ach[a.id]).length;
    body = `<p class="tip">已解锁 <b>${n}</b> / ${ACH.length} · 解锁时一次性奖励零件</p><div class="bt5-grid">` + ACH.map(a => {
      const N = achName(a), got = q.ach[a.id], v = Math.min(a.need, a.v(t) || 0);
      return `<div class="bt5-a${got ? ' got' : ''}" title="${N.desc}"><span class="bt5-g">${a.glyph}</span><b>${N.name}</b><small>${N.desc}</small>
        ${got ? `<em>✓ ${new Date(got).getMonth() + 1}/${new Date(got).getDate()}</em>` : `<i class="bt5-mini"><s style="width:${v / a.need * 100}%"></s></i><em>${a.need > 1 ? v + '/' + a.need + ' · ' : ''}⚙ ${a.r}</em>`}</div>`;
    }).join('') + '</div>';
  }
  p.innerHTML = close + `<h3>悬赏 · 成就 <span class="gr-bank">⚙ <b>${save.parts}</b> 零件</span><span class="tabs">${tabs}</span></h3>${body}`;
  p.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; questsPage(p, close); });
  p.querySelector('.x').onclick = () => { p.className = ''; p.innerHTML = ''; };
}
