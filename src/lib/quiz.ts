import tally from '../content/quiz/tally.json';
import zero from '../content/quiz/zero.json';

/** 図: 刻み目 (本数) / 羊と刻み目 (刻み目の数, 余り) / エジプトの数字 (数) / 石を置いた板 (数, いくつずつまとめるか。書かなければ 10) */
export type Fig = ['tally', number] | ['match', number, number] | ['egypt', number] | ['stones', number, number?];
export type Question =
  | { type: 'num'; q: string; fig: Fig; ans: number; unit: string; why: string }
  | { type: 'pick'; q: string; opts: string[]; ans: number; why: string; count?: number; bare?: number }
  | { type: 'build'; board?: boolean; q: string; target: number; ans: number[]; why: string };

/** 問題の組。鍵はテーマの道の名前 */
export const SETS = { tally: tally as Question[], zero: zero as Question[] };
export type SetId = keyof typeof SETS;
/** 組ごとの、テーマの名前と、全部解けた人の次の行き先 */
export const AFTER: Record<SetId, { name: string; done: string; next: [string, string] }> = {
  tally: { name: '数の始まり', done: '全部つながりました。昔の数字の読み書きを、もっと試せます。', next: ['practice/rewrite/', '書きかえの練習へ'] },
  zero: { name: '0 と位取り', done: '全部正解です。同じしくみで、0 と 1 だけの書き方も読めます。', next: ['practice/euclid-base/', '2 進法の練習へ'] },
};

/** 打った答えを数にする。全角も受け取る。数字だけでなければ null */
export function readNumber(typed: string) {
  const s = typed.normalize('NFKC').trim();
  return /^\d+$/.test(s) ? Number(s) : null;
}
