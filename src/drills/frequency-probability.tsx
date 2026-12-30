import { Lines } from '../lib/charts';
import { n, num, pick, type Drill, type Rand } from '../lib/drill';
import { tidy } from '../lib/svg';

/** 投げる物。[名前, 「上を向いた」の形, 「上を向く」の形, 「上を向きました」の形, 「上を向きやすい」の形] */
const THINGS: [string, string, string, string, string][] = [['画びょう', '上を向いた', '上を向く', '上を向きました', '上を向きやすい'], ['びんのふた', '表が出た', '表が出る', '表が出ました', '表が出やすい'], ['紙コップ', '横向きに止まった', '横向きに止まる', '横向きに止まりました', '横向きに止まりやすい'], ['ボタン', '表が出た', '表が出る', '表が出ました', '表が出やすい']];
const TIMES = [50, 100, 200, 400, 600, 800, 1000];
/** 回数が増えると、p に近づく相対度数の例。first は、はじめのずれ */
const settle = (r: Rand, p: number, first: number) => {
  const off = [first, r.pick([-0.06, -0.05, 0.05, 0.06]), r.pick([-0.04, -0.03, 0.03, 0.04]), r.pick([-0.02, 0.02]), r.pick([-0.01, 0.01]), r.pick([-0.01, 0, 0.01]), 0];
  return off.map((d) => tidy(p + d));
};
const axis = { max: 1, step: 0.2, minor: 0.1 };

export default [
  // 相対度数を求める
  (r) => {
    const [[thing, did, , told], times] = [r.pick(THINGS), r.pick([50, 100, 200, 500, 1000])];
    const rate = r.int(16, 42) / 50;
    const hit = Math.round(rate * times);
    return num(`${thing}を ${times} 回投げると、${hit} 回${told}。${did}相対度数は？`, rate, `相対度数は、起こった回数を、投げた回数で割った値です。$${hit} ÷ ${times} = ${rate}$`);
  },
  // グラフから、確率を見積もる
  (r) => {
    const [[thing, did, will], p] = [r.pick(THINGS), r.pick([0.35, 0.4, 0.45, 0.55, 0.6, 0.65])];
    const first = r.pick([-0.14, -0.12, 0.12, 0.14]);
    const values = settle(r, p, first);
    return pick(`グラフは、${thing}を投げた回数と、${did}相対度数の例です。${will}確率は、およそいくつと考えられる？`, [p, values[0], tidy(p - Math.sign(first) * 0.1), tidy(p + (p > 0.5 ? -0.25 : 0.25))].map(n), `回数が増えると、相対度数は ${p} の近くで落ち着いています。その値を、確率と考えます。50 回のときの ${values[0]} は、まだ大きく動いている途中の値です。`, {
      fig: <Lines x={TIMES} series={[{ values }]} {...axis} />,
    });
  },
  // 2 つの物を比べる
  (r) => {
    const [[thing, did, , , easy], low] = [r.pick(THINGS), r.pick([0.35, 0.4, 0.45, 0.5])];
    const high = tidy(low + r.pick([0.15, 0.2]));
    const [a, b] = [settle(r, high, -r.pick([0.1, 0.12, 0.14])), settle(r, low, r.pick([0.12, 0.14, 0.16]))];
    const swap = r.pick([true, false]);
    const [right, wrong] = swap ? ['B', 'A'] : ['A', 'B'];
    return pick(`形のちがう${thing} A と B を投げました。グラフは、投げた回数と、${did}相対度数の例です。${easy}のは？`, [right, wrong, 'どちらも同じ'], `回数の多い右のほうで比べます。${right} は ${high}、${wrong} は ${low} の近くで落ち着いているので、${right} のほうが${easy}と考えられます。`, {
      fig: <Lines x={TIMES} series={(swap ? [b, a] : [a, b]).map((values, i) => ({ name: 'AB'[i], values }))} {...axis} />,
    });
  },
  // 確率から、回数を予想する
  (r) => {
    const [[thing, , will], rate, times] = [r.pick(THINGS), r.int(16, 42) / 50, r.pick([300, 500, 1500, 2000, 3000])];
    const hit = Math.round(rate * times);
    return num(`${will}確率が ${rate} の${thing}があります。${times} 回投げると、およそ何回${will}と考えられる？`, hit, `相対度数が ${rate} くらいになると考えて、$${times} × ${rate} = ${hit}$。およそ ${hit} 回です。ちょうどこの回数になるとは限りません。`, { unit: '回' });
  },
  // 回数が少ないときの判断
  (r) => {
    const [times, side] = [r.pick([10, 12, 14, 20]), r.pick(['表', '裏'])];
    const hit = times / 2 + r.int(2, 3); // 表と裏が同じくらい出るコインでも、よく起こるずれ
    const other = side === '表' ? '裏' : '表';
    return pick(`コインを ${times} 回投げたら、${side}が ${hit} 回出ました。このことから言えることは？`, [`${times} 回だけでは、${side}が出やすいとは決められない`, `このコインは、${side}のほうが出やすい`, `次の ${times} 回は、${other}のほうが多く出る`], `回数が少ないうちは、相対度数が大きく動きます。前に${side}が多くても、次に${other}が出やすくなることもありません。もっと多く投げて確かめます。`);
  },
] satisfies Drill;
