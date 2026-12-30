import type { P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Geo, grid, pt, Tree, type Branch } from '../lib/shapes';
import { range } from '../lib/svg';

/** a から 1 ずつ減らして、n 個掛ける式 */
const down = (a: number, n: number) => range(0, n - 1).map((i) => a - i).join(' × ');
const perm = (n: number, k: number) => range(0, k - 1).reduce((p, i) => p * (n - i), 1);
const comb = (n: number, k: number) => perm(n, k) / perm(k, k);
/** 大小 2 個のさいころで、目の和が s になる場合の数 */
const sums = (s: number) => 6 - Math.abs(s - 7);

export default [
  // 積の法則と、和の法則
  (r) => {
    const kind = r.int(1, 3);
    if (kind === 1) {
      const s = r.int(2, 8);
      const t = s + r.int(1, 4);
      return num(`大小 2 個のさいころを投げます。目の和が ${s} か ${t} になるのは、何通り？`, sums(s) + sums(t), `和が ${s} は ${sums(s)} 通り、和が ${t} は ${sums(t)} 通りです。同時には起こらないので、足して (和の法則)、$${sums(s)} + ${sums(t)} = ${sums(s) + sums(t)}$ 通りです。`, { unit: '通り' });
    }
    if (kind === 2) {
      const [p, q] = r.pick([[3, 2], [2, 3], [4, 2], [2, 4], [3, 3]]);
      const [a, b, x, y] = r.pick([['シャツ', 'ズボン', '枚', '本'], ['パン', '飲み物', '種類', '種類'], ['本', 'しおり', '冊', '枚']]);
      const [as, bs] = ['ABCD'.slice(0, p).split(''), range(1, q).map(String)];
      const items = as.map((i): Branch => [i, bs.map((k): Branch => [k])]);
      return num(`${a}が ${as.join(', ')} の ${p} ${x}、${b}が ${bs.join(', ')} の ${q} ${y}あります。1 つずつ選ぶ組は、何通り？`, p * q, `${a}の ${p} 通りのどれにも、${b}が ${q} 通りずつ続きます。だから、掛けて (積の法則)、$${p} × ${q} = ${p * q}$ 通りです。`, { unit: '通り', fig: <Tree items={items} wide={120} label={`樹形図。${a} ${as.join('、')} のそれぞれから、${b} ${bs.join('、')} へ枝が出る`} /> });
    }
    const [p, q, s] = [r.int(2, 5), r.int(2, 5), r.int(2, 4)];
    return num(`A 町から C 町へ行きます。B 町を通る道は、A から B が ${p} 本、B から C が ${q} 本です。B を通らない道も ${s} 本あります。行き方は何通り？`, p * q + s, `B を通る行き方は、続けて選ぶので $${p} × ${q} = ${p * q}$ 通り。通らない ${s} 通りとは同時に選べないので、足して $${p * q} + ${s} = ${p * q + s}$ 通りです。`, { unit: '通り' });
  },
  // 順列
  (r) => {
    const kind = r.int(1, 3);
    if (kind === 1) {
      const [n, k] = r.pick([[4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [6, 3], [7, 2], [8, 2]]);
      return num(`${n} 人から ${k} 人を選んで、1 列に並べます。並び方は何通り？`, perm(n, k), `先頭は ${n} 通り、次は残りの ${n - 1} 通り${k > 2 ? '、と 1 人ずつ減ります' : 'です'}。$_${n}P_${k} = ${down(n, k)} = ${perm(n, k)}$ 通りです。`, { unit: '通り' });
    }
    if (kind === 2) {
      const n = r.pick([5, 6, 7]);
      const k = r.pick([2, 3]);
      return num(`1 から ${n} までの数字のカードが 1 枚ずつあります。${k} 枚を並べてできる ${k} けたの整数は、何個？`, perm(n, k), `位ごとに選びます。使ったカードは戻さないので、$${down(n, k)} = ${perm(n, k)}$ 個です。`, { unit: '個' });
    }
    const n = r.pick([4, 5, 6]);
    return num(`A さんを入れた ${n} 人が、1 列に並びます。A さんが先頭になる並び方は、何通り？`, perm(n - 1, n - 1), `A さんの場所は決まっているので、残りの ${n - 1} 人の並べ方だけを数えます。${n - 1} から 1 まで掛けた数 (${n - 1} の階乗) で、$${n - 1}! = ${down(n - 1, n - 1)} = ${perm(n - 1, n - 1)}$ 通りです。`, { unit: '通り' });
  },
  // 組合せ。順列とのちがい
  (r) => {
    const [n, k] = r.pick([[5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [5, 3], [6, 3], [7, 3], [8, 3]]);
    const answer = `$_${n}C_${k} = {${down(n, k)}|${down(k, k)}} = ${comb(n, k)}$`;
    if (r.pick([true, false])) {
      const ask = r.pick([`${n} 人から、そうじ当番を ${k} 人選びます。選び方は何通り？`, `${n} 種類のアイスから、ちがう ${k} 種類を選びます。選び方は何通り？`, `円の上に ${n} 個の点があります。${k} 個を選んで結ぶ${k === 2 ? '線分は、何本' : '三角形は、何個'}できる？`]);
      const unit = /何([本個])/.exec(ask)?.[1] ?? '通り';
      return num(ask, comb(n, k), `選ぶだけで、順番は決めません。並べて数えると同じ組が $${k}! = ${perm(k, k)}$ 回ずつ出るので割ります。${answer} ${unit}です。`, { unit });
    }
    const right = r.pick([`${n} 人から、そうじ当番を ${k} 人選ぶ`, `${n} 冊の本から、借りる ${k} 冊を選ぶ`, `円の上の ${n} 個の点から ${k} 個を選び、${k === 2 ? '線分' : '三角形'}を作る`]);
    const wrong = [`${n} 人から、${k === 2 ? '委員長と副委員長' : '委員長と副委員長と書記'}を選ぶ`, `${n} 人の競走で、1 位から ${k} 位までが決まる`, `${n} 種類の記号を、くり返しも使って ${k} 個並べる`];
    return pick(`$_${n}C_${k}$ で数えられるのは？`, [right, ...wrong], `$_${n}C_${k}$ は、順番を決めずに選ぶ数です。役や順位が付くと $_${n}P_${k}$、くり返して使えると $${n}^${k}$ になります。だから「${right}」です。`);
  },
  // 並び方の工夫。同じものを含む、円形、くり返し
  (r) => {
    const kind = r.int(1, 3);
    if (kind === 1) {
      const [p, q] = r.pick([[2, 1], [3, 1], [2, 2], [3, 2], [4, 1], [4, 2], [3, 3], [5, 2]]);
      const all = p + q;
      const [a, b] = r.pick([['赤', '白'], ['青', '黄色'], ['黒', '白']]);
      return num(`${a}い玉 ${p} 個と${b}い玉 ${q} 個を、1 列に並べます。同じ色の玉は区別しません。並び方は何通り？`, comb(all, q), `${all} か所のうち、${b}を置く ${q} か所を選ぶのと同じです。$_${all}C_${q} = ${comb(all, q)}$ 通りです。`, { unit: '通り' });
    }
    if (kind === 2) {
      const n = r.pick([4, 5, 6]);
      return num(`${n} 人が、丸いテーブルのまわりに座ります。回すと同じになる座り方は、1 通りと数えます。座り方は何通り？`, perm(n - 1, n - 1), `1 人の席を決めると、もう回せません。残りの ${n - 1} 人を並べるので、$${n - 1}! = ${perm(n - 1, n - 1)}$ 通りです。`, { unit: '通り' });
    }
    const [n, k, ask] = r.pick([
      [2, 4, '○ か × で答える問題が 4 問あります。答え方は何通り？'], [2, 5, '○ か × で答える問題が 5 問あります。答え方は何通り？'], [2, 6, '○ か × で答える問題が 6 問あります。答え方は何通り？'],
      [3, 3, '3 人でじゃんけんを 1 回します。手の出し方は何通り？'], [3, 4, '4 人でじゃんけんを 1 回します。手の出し方は何通り？'], [10, 3, '0 から 9 の数字を 3 つ並べて、鍵の番号を作ります。同じ数字を何度使ってもかまいません。番号は何通り？'], [4, 3, '答えを 4 つから 1 つ選ぶ問題が 3 問あります。答え方は何通り？'],
    ] as [number, number, string][]);
    return num(ask, n ** k, `どれも ${n} 通りから選べて、同じものをくり返してもかまいません。$${n}^${k} = ${n ** k}$ 通りです。`, { unit: '通り' });
  },
  // 最短の道順
  (r) => {
    const [w, h] = r.pick([[3, 2], [4, 2], [5, 2], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4]]);
    const via = r.pick([true, false]) && w > 2;
    const [p, q] = via ? [r.int(1, w - 1), r.int(1, h - 1)] : [0, 0];
    const [one, two] = [comb(p + q, q), comb(w - p + h - q, h - q)];
    const P: P2 = [p, q];
    const fig = (
      <Geo box={[0, 0, w, h]} max={190} label={`横に ${w} 区画、たてに ${h} 区画の道。左下が A、右上が B${via ? `。P は A から右へ ${p}、上へ ${q} の角` : ''}`} items={[
        grid([0, 0, w, h]), pt([0, 0], 'A', { d: [-8, -11] }), pt([w, h], 'B', { d: [8, 11] }), via && pt(P, 'P', { c: 'red', d: [9, 11] }),
      ]} />
    );
    if (via) return num('図の道を、A から B まで遠回りせずに行きます。P を通る道順は、何通り？', one * two, `A から P は $_${p + q}C_${q} = ${one}$ 通り、P から B は $_${w - p + h - q}C_${h - q} = ${two}$ 通りです。続けて進むので、$${one} × ${two} = ${one * two}$ 通りです。`, { unit: '通り', fig });
    return num('図の道を、A から B まで遠回りせずに行きます。道順は何通り？', two, `右へ ${w} 回、上へ ${h} 回進みます。${w + h} 回のうち、上へ進む ${h} 回を選ぶので、$_${w + h}C_${h} = ${two}$ 通りです。`, { unit: '通り', fig });
  },
] satisfies Drill;
