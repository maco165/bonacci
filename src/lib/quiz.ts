import tally from '../content/quiz/tally.json';

/** 図: 刻み目 (本数) / 羊と刻み目 (刻み目の数, 余り) / エジプトの数字 (数) */
export type Fig = ['tally', number] | ['match', number, number] | ['egypt', number];
export type Question =
  | { type: 'num'; q: string; fig: Fig; ans: number; unit: string; why: string }
  | { type: 'pick'; q: string; opts: string[]; ans: number; why: string; count?: number }
  | { type: 'build'; q: string; target: number; ans: number[]; why: string };

/** 問題の組。鍵はテーマの道の名前 */
export const SETS = { tally: tally as Question[] };
export type SetId = keyof typeof SETS;

/** 打った答えを数にする。全角も受け取る。数字だけでなければ null */
export function readNumber(typed: string) {
  const s = typed.normalize('NFKC').trim();
  return /^\d+$/.test(s) ? Number(s) : null;
}
