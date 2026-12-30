import { describe, expect, it } from 'vitest';
import { phrase } from '../src/lib/phrase';

/** 折ってよい所を「|」、折らない空白を「_」にして見る */
const see = (s: string) => phrase(s).replaceAll('\u200b', '|').replaceAll('\u00a0', '_');

describe('見出しの折れる所', () => {
  it.each([
    ['五玉は、なぜ 1 つだけ？', '五玉は、|なぜ 1_つだけ？'],
    ['動かせない物の長さは、どう比べる？', '動かせない|物の|長さは、|どう|比べる？'],
    ['傾きの変わり方は、もう 1 回微分すると分かる', '傾きの|変わり方は、|もう 1_回微分すると|分かる'],
    ['$3 × a$ を、なぜ $3a$ と書く？', '$3 × a$_を、|なぜ_$3a$_と|書く？'],
    ['円の面積は、なぜ 半径 × 半径 × 円周率？', '円の|面積は、|なぜ 半径 ×_半径 ×_円周率？'],
    ['小数', '小数'],
  ])('%s', (from, to) => expect(see(from)).toBe(to));
  it('印を取ると、もとの文に戻る', () => {
    const s = '**2 つ** の [[r:zeno|話]] と $x^2 + 1$ は、同じ';
    expect(phrase(s).replaceAll('\u200b', '').replaceAll('\u00a0', ' ')).toBe(s);
  });
});
