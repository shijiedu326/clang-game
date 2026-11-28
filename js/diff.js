// 难度：轻松 / 普通 / 硬核（每日挑战固定普通）。存在 settings.diff
export const DIFFS = {
  easy: { name: '轻松', take: 0.6, hp: 0.8, heal: 15, parts: 0.8, score: 0.7, elite: 0.5, desc: '敌人伤害 -40%、血量 -20%，过关多回 15 血；零件 ×0.8、分数 ×0.7' },
  normal: { name: '普通', take: 1, hp: 1, heal: 0, parts: 1, score: 1, elite: 1, desc: '标准难度' },
  hard: { name: '硬核', take: 1.35, hp: 1.2, heal: 0, parts: 1.5, score: 1.5, elite: 1.6, desc: '敌人伤害 +35%、血量 +20%、精英更多；零件和分数 ×1.5' },
};
export const diffOf = S => DIFFS[(S && S.diff) || 'normal'] || DIFFS.normal;
