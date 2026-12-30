import { num, type Drill } from '../lib/drill';
import { Geo, polar, pt, seg, Tree, type Branch } from '../lib/shapes';
import { range } from '../lib/svg';

const NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
/** name から始まる枝。使っていない字を、deep 段まで並べる */
const grow = (name: string, rest: string[], deep: number): Branch => (deep ? [name, rest.map((b) => grow(b, rest.filter((c) => c !== b), deep - 1))] : [name]);
/** コインの枝。表と裏を、deep 段まで並べる */
const toss = (name: string, deep: number): Branch => (deep ? [name, [toss('表', deep - 1), toss('裏', deep - 1)]] : [name]);

export default [
  // 順番のある並べ方。枝分かれの図を、1 つだけ見せる
  (r) => {
    const [n, k] = r.pick([[4, 2], [5, 2], [6, 2], [3, 3], [4, 3]]);
    const who = NAMES.slice(0, n);
    const all = `${who.join('、')} の ${n} `;
    const three = k === 3;
    const [ask, first] = r.pick([
      [`${all}人から、リレーの ${three ? '1 番目、2 番目、3 番目' : '1 番目と 2 番目'}を決めます。`, '1 番目'],
      three ? [`${all}人から、班長、副班長、書記を 1 人ずつ決めます。`, '班長'] : [`${all}人から、班長と副班長を 1 人ずつ決めます。`, '班長'],
      [`${all}${k === n ? '色を 1 回ずつ使って' : `色から ${k} 色を選び`}、旗の${three ? '左、真ん中、右' : '左と右'}をぬります。`, '左'],
    ]);
    const ways = range(0, k - 1).map((i) => n - i);
    return num(`${ask}図は、${first}が A のときです。決め方は全部で何通り？`, ways.reduce((p, q) => p * q, 1), `${first}が A のとき、枝の先は ${three ? `$${n - 1} × ${n - 2} = ${(n - 1) * (n - 2)}$ ` : `${n - 1} `}通りです。${first}は ${n} 通りあり、どれでも枝の数は同じです。$${ways.join(' × ')} = ${ways.reduce((p, q) => p * q, 1)}$`, {
      unit: '通り', fig: <Tree items={[grow('A', who.slice(1), k - 1)]} label={`${first}が A のときの、枝分かれの図`} />,
    });
  },
  // カードで 2 けたの整数を作る。決まりのある位から先に決める
  (r) => {
    const n = r.int(4, 5);
    const ask = (xs: number[], made: string) => `${[...xs].sort((p, q) => p - q).join('、')} の ${n} 枚のカードから 2 枚を選んで並べ、2 けたの${made}を作ります。何通りできますか？`;
    if (r.pick([true, false])) {
      return num(ask([0, ...r.some(n - 1, 1, 9)], '整数'), (n - 1) ** 2, `十の位には 0 を置けないので、${n - 1} 通りです。一の位は、残りの ${n - 1} 枚のどれでもよく、0 も使えます。$${n - 1} × ${n - 1} = ${(n - 1) ** 2}$`, { unit: '通り' });
    }
    const m = r.int(2, n - 2);
    const [odd, even] = [r.shuffle([1, 3, 5, 7, 9]).slice(0, m), r.shuffle([2, 4, 6, 8]).slice(0, n - m)];
    const [made, last] = r.pick<[string, number[]]>([['奇数', odd], ['偶数', even]]);
    return num(ask([...odd, ...even], made), last.length * (n - 1), `先に一の位を決めます。${made}になるのは、一の位が ${last.sort((p, q) => p - q).join('、')} の ${last.length} 通りです。十の位は、残りの ${n - 1} 枚のどれでもよいです。$${last.length} × ${n - 1} = ${last.length * (n - 1)}$`, { unit: '通り' });
  },
  // 2 つを選ぶ。順番を考えないので、2 で割る
  (r) => {
    const n = r.int(4, 8);
    const [ask, only, u, each, twice] = r.pick([
      [`${n} チームが、どのチームとも 1 回ずつ試合をします。`, 'A の試合', '試合', `1 チームは、ほかの ${n - 1} チームと試合をします。`, '同じ試合を 2 回ずつ'],
      [`${n} 人が、どの人とも 1 回ずつあく手をします。`, 'A のあく手', '回', `1 人は、ほかの ${n - 1} 人とあく手をします。`, '同じあく手を 2 回ずつ'],
      [`${n} 種類のアイスから、ちがう 2 種類を選びます。`, 'A を選んだとき', '通り', `1 種類めは ${n} 通り、2 種類めは残りの ${n - 1} 通りです。`, '同じ 2 種類を 2 回ずつ'],
    ]);
    const at = range(0, n - 1).map((i) => polar([0, 0], 1, 90 - (360 / n) * i));
    const twiceAll = n * (n - 1);
    return num(`${ask}図の線は、${only}だけです。全部で何${u}？`, twiceAll / 2, `${each}$${n} × ${n - 1} = ${twiceAll}$ と数えると、${twice}数えています。$${twiceAll} ÷ 2 = ${twiceAll / 2}$`, {
      unit: u, fig: <Geo box={[-1.3, -1.1, 1.3, 1.1]} max={190} label={`A から ${NAMES[n - 1]} までの ${n} 個の点。A から、ほかの ${n - 1} 個の点へ線が引いてある`} items={[...at.slice(1).map((p) => seg(at[0], p, { c: 'blue' })), ...at.map((p, i) => pt(p, NAMES[i], { d: [p[0] * 16, p[1] * 16] }))]} />,
    });
  },
  // 別々のものから 1 つずつ選ぶ。枝の数は減らない
  (r) => {
    if (r.pick([true, false])) {
      const [k, exact] = r.pick([[3, 0], [4, 0], [3, 1], [3, 2], [2, 1]]);
      if (exact) {
        const ways = [2, 1].includes(k) ? 2 : 3;
        return num(`コインを ${k} 回投げます。図は、左から順に出方を書いたものです。表がちょうど ${exact} 回出るのは、何通り？`, ways, `枝の先は全部で ${2 ** k} 通りです。そのうち、表が ${exact} 回のものは、${k === 2 ? '表裏、裏表' : exact === 1 ? '表裏裏、裏表裏、裏裏表' : '表表裏、表裏表、裏表表'}の ${ways} 通りです。`, {
          unit: '通り', fig: <Tree items={[toss('表', k - 1), toss('裏', k - 1)]} label={`コインを ${k} 回投げたときの、枝分かれの図`} />,
        });
      }
      return num(`コインを ${k} 回投げます。図は、1 回目が表のときです。表と裏の出方は、全部で何通り？`, 2 ** k, `どの回も、表と裏の 2 通りです。1 回ごとに、枝の数は 2 倍になります。$${range(1, k).map(() => 2).join(' × ')} = ${2 ** k}$`, {
        unit: '通り', fig: <Tree items={[toss('表', k - 1)]} label="1 回目が表のときの、枝分かれの図" />,
      });
    }
    const [one, two, three] = r.pick([['パン', '飲み物', 'デザート'], ['シャツ', 'ズボン', 'ぼうし'], ['めん', 'スープ', '具']]);
    const [a, b, c] = [r.int(3, 5), r.int(2, 4), r.pick([0, 2, 3])];
    const nums = c ? [a, b, c] : [a, b];
    return num(`${one}が ${a} 種類、${two}が ${b} 種類${c ? `、${three}が ${c} 種類` : ''}あります。1 種類ずつ選ぶとき、組み合わせは何通り？`, nums.reduce((p, q) => p * q, 1), `どの${one}を選んでも、${two}は ${b} 通りずつあります。${c ? `その先で、${three}は ${c} 通りずつです。` : ''}$${nums.join(' × ')} = ${nums.reduce((p, q) => p * q, 1)}$`, { unit: '通り' });
  },
  // 選ぶ数が多いときは、残す方を数える
  (r) => {
    const left = r.pick([1, 1, 2]);
    const n = left === 1 ? r.int(4, 9) : r.int(5, 6);
    const [ask, u] = r.pick([[`${n} 種類のくだものから、${n - left} 種類を選びます。`, '種類'], [`${n} 人から、そうじ当番を ${n - left} 人選びます。`, '人'], [`${n} 色のおり紙から、${n - left} 色を選びます。`, '色']]);
    const ways = left === 1 ? n : (n * (n - 1)) / 2;
    return num(`${ask}選び方は何通り？`, ways, `${n - left} ${u}を選ぶことは、残す ${left} ${u}を決めることと同じです。${left === 1 ? `残し方は ${n} 通りなので、選び方も ${n} 通りです。` : `残す 2 ${u}は、順番を考えないので、$${n} × ${n - 1} ÷ 2 = ${ways}$ 通りです。`}`, { unit: '通り' });
  },
] satisfies Drill;
