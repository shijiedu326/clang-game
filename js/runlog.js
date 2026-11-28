// 战绩记录：每关用时、掉血、击杀，每局死因；存进 save.stats（最近 20 局 + 累计统计）
// 结算页显示本局每关表格和死因；主菜单「战绩」页看历史、死因排行、每关平均，能复制 JSON
import { save, saveProgress } from './save.js';
import { AFFIX } from './elites.js';

const KEEP = 20;
export const RL = { run: null, lv: null, last: null, lastRun: null };
const r1 = v => Math.round(v * 10) / 10;
function st() { return save.stats || (save.stats = { runs: [], causes: {}, lv: {} }); }

// 伤害来源 → 名字
export function srcName(by) {
  if (!by) return '不明伤害';
  if (typeof by === 'string') return by;
  if (by.t) return by.elite && AFFIX[by.elite] ? `${by.t.name}（精英·${AFFIX[by.elite].name}）` : by.t.name;
  return '不明伤害';
}
export function runStart(S) {
  RL.run = { at: Date.now(), mode: S.daily ? 'daily' : 'normal', diff: S.diff || 'normal', start: S.startLevel, end: S.startLevel, score: 0, result: '', cause: null, levels: [], hurt: {} };
  RL.lv = null; RL.last = null;
}
export function lvStart(lv, t, tut) { if (RL.run) RL.lv = { lv, t0: t, dmg: 0, arm: 0, kills: 0, hits: 0, rev: 0, tut: !!tut }; }
export function logHurt(hp, arm, by) {
  if (!RL.run) return;
  const n = srcName(by); RL.run.hurt[n] = (RL.run.hurt[n] || 0) + hp + arm; RL.last = n;
  if (RL.lv) { RL.lv.dmg += hp; RL.lv.arm += arm; RL.lv.hits++; }
}
export function logKill() { if (RL.lv) RL.lv.kills++; }
export function logRevive() { if (RL.lv) RL.lv.rev++; }
export function lvEnd(t, result, hp) {
  const L = RL.lv; if (!L || !RL.run) return; RL.lv = null;
  const rec = { lv: L.lv, t: r1(t - L.t0), dmg: Math.round(L.dmg), arm: Math.round(L.arm), kills: L.kills, hits: L.hits, hp: Math.max(0, Math.round(hp)), r: result };
  if (L.rev) rec.rev = L.rev; if (L.tut) rec.tut = 1;
  RL.run.levels.push(rec);
  // 累计：每关打了几次、总用时、总掉血、死在这关几次（引导关不算用时）
  const A = st().lv, a = A[L.lv] || (A[L.lv] = { n: 0, clear: 0, t: 0, dmg: 0, die: 0, best: 0 });
  a.n++; a.dmg += rec.dmg + rec.arm;
  if (result === 'clear') { a.clear++; if (!L.tut) { a.tc = (a.tc || 0) + 1; a.t = r1(a.t + rec.t); if (!a.best || rec.t < a.best) a.best = rec.t; } }
  if (result === 'dead') a.die++;
}
// 一局结束：result = dead / quit
export function runEnd(S, result, hp) {
  const R = RL.run; if (!R) return null;
  lvEnd(S.time, result, hp); RL.run = null;
  R.end = S.level; R.score = S.score; R.result = result; R.combo = S.bestCombo || 0;
  if (result === 'dead') { R.cause = RL.last || '不明伤害'; const C = st().causes; C[R.cause] = (C[R.cause] || 0) + 1; }
  const T = st(); T.runs.push(R); if (T.runs.length > KEEP) T.runs.splice(0, T.runs.length - KEEP);
  saveProgress(); RL.lastRun = R; return R;
}

// ---------- 显示 ----------
const fmtT = s => s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${r1(s)}s`;
const topHurt = R => Object.entries(R.hurt || {}).sort((a, b) => b[1] - a[1]);
function lvTable(R, max = 99) {
  const ls = R.levels.slice(-max);
  return `<table class="st4-tb"><tr><th>关</th><th>用时</th><th>掉血</th><th>护甲</th><th>击杀</th><th>剩血</th></tr>` + ls.map(l =>
    `<tr class="${l.r === 'dead' ? 'st4-dead' : l.r === 'quit' ? 'st4-quit' : ''}"><td>${l.lv}${l.tut ? '<i>引导</i>' : ''}</td><td>${fmtT(l.t)}</td><td>${l.dmg}</td><td>${l.arm}</td><td>${l.kills}</td><td>${l.r === 'dead' ? '✕' : l.r === 'quit' ? '退出' : l.hp}${l.rev ? ' ☢' : ''}</td></tr>`).join('') + '</table>';
}
// 结算页：本局小结
export function overHtml(R) {
  if (!R) return '';
  const h = topHurt(R).slice(0, 3).map(([n, v]) => `${n} <b>${Math.round(v)}</b>`).join(' · ');
  const tot = R.levels.reduce((s, l) => s + l.t, 0);
  return `<div class="st4-over"><div class="st4-cause">死因：<b>${R.cause || '—'}</b>　<small>共 ${fmtT(tot)} · ${R.levels.length} 关</small></div>
    ${h ? `<div class="st4-hurt">伤害来源：${h}</div>` : ''}${lvTable(R, 6)}${R.levels.length > 6 ? '<small class="st4-more">只显示最后 6 关，完整的在主菜单「战绩」</small>' : ''}</div>`;
}
// 主菜单「战绩」页
let open = -1;
export function statsPage(p, close) {
  const T = st(), runs = T.runs.slice().reverse();
  const causes = Object.entries(T.causes).sort((a, b) => b[1] - a[1]).slice(0, 8), cmax = Math.max(1, ...causes.map(c => c[1]));
  const lvs = Object.keys(T.lv).map(Number).sort((a, b) => a - b);
  const runRow = (R, i) => {
    const d = new Date(R.at), dt = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return `<div class="st4-run${open === i ? ' on' : ''}" data-i="${i}"><div class="st4-rh"><span>${dt}</span><em class="${R.mode} ${R.diff || ''}">${R.mode === 'daily' ? '每日' : { easy: '轻松', hard: '硬核' }[R.diff] || '普通'}</em><span>第 ${R.start}→${R.end} 关</span><b>${R.score}</b><span class="st4-c" title="${R.cause || ''}">${R.result === 'dead' ? '☠ ' + R.cause : '退出'}</span></div>
      ${open === i ? lvTable(R) + (topHurt(R).length ? `<div class="st4-hurt">伤害来源：${topHurt(R).slice(0, 5).map(([n, v]) => `${n} <b>${Math.round(v)}</b>`).join(' · ')}</div>` : '') : ''}</div>`;
  };
  p.innerHTML = close + `<h3>战绩 RECORDS <small>自动记录：每关用时、掉血、击杀，每局死因</small> <button class="st4-copy">复制数据 JSON</button></h3>
    <div class="st4-cols"><div class="st4-l"><h4>最近 ${runs.length} 局 <small>点一局看每关明细</small></h4>${runs.length ? runs.map(runRow).join('') : '<p class="tip">还没有记录，打一局再来看。</p>'}</div>
    <div class="st4-r"><h4>死因排行</h4>${causes.length ? causes.map(([n, v]) => `<div class="st4-bar"><span>${n}</span><i style="width:${v / cmax * 100}%"></i><b>${v}</b></div>`).join('') : '<p class="tip">还没倒下过。</p>'}
      <h4>每关统计 <small>平均掉血含护甲</small></h4>${lvs.length ? `<table class="st4-tb"><tr><th>关</th><th>打过</th><th>最快</th><th>平均用时</th><th>平均掉血</th><th>倒在这</th></tr>` + lvs.map(l => { const a = T.lv[l], nc = a.tc || 0; return `<tr><td>${l}</td><td>${a.n}</td><td>${a.best ? fmtT(a.best) : '—'}</td><td>${nc ? fmtT(a.t / nc) : '—'}</td><td>${Math.round(a.dmg / a.n)}</td><td>${a.die || ''}</td></tr>`; }).join('') + '</table>' : '<p class="tip">—</p>'}</div></div>`;
  p.querySelector('.x').onclick = () => { p.className = ''; p.innerHTML = ''; };
  p.querySelectorAll('.st4-rh').forEach(h => h.onclick = () => { const i = +h.parentNode.dataset.i; open = open === i ? -1 : i; statsPage(p, close); });
  const b = p.querySelector('.st4-copy');
  b.onclick = () => {
    const txt = JSON.stringify(T);
    const ok = () => { b.textContent = '已复制 ✓'; setTimeout(() => b.textContent = '复制数据 JSON', 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => fallback(txt, ok)); else fallback(txt, ok);
  };
}
function fallback(txt, ok) { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch {} t.remove(); }
