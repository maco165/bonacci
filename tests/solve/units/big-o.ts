import type { Solve } from '../check';
import { fnOf, must, near, only } from './lib/m3c';

/** 1 から n まで順に並んだ中から target をさがす。真ん中を見て、ちがえば、それをのぞいた前か後ろに進む。見た回数を返す。偶数のときの真ん中は、late なら後ろ寄り */
const search = (n: number, target: number, late: boolean) => {
  let [low, high, seen] = [1, n, 0];
  while (low <= high) {
    const mid = late ? Math.ceil((low + high) / 2) : Math.floor((low + high) / 2);
    seen++;
    if (mid === target) break;
    if (mid < target) low = mid + 1; else high = mid - 1;
  }
  return seen;
};
const kept = new Map<number, number>();
/** 多くて何回見るか。並びの中の全部と、並びに無いもの (0.5、1.5、…) を、1 つずつ本当にさがして、いちばん多い回数を取る */
const most = (n: number) => {
  if (!kept.has(n)) {
    const worst = [false, true].map((late) => { let top = 0; for (let t = 0.5; t <= n + 0.5; t += 0.5) top = Math.max(top, search(n, t, late)); return top; });
    // 残りの多いほうに進み続けて、0 になるまでの回数
    let steps = 0;
    for (let left = n; left > 0; left = Math.ceil((left - 1) / 2)) steps++;
    must(worst[0] === worst[1] && worst[0] === steps, `${n} 個から半分ずつにしぼる回数が、真ん中の取り方で変わる: ${worst}、${steps}`);
    kept.set(n, steps);
  }
  return kept.get(n)!;
};
/** n 件ずつを n 段。1 段ずつ足して数える */
const square = (n: number) => { let all = 0; for (let i = 0; i < n; i++) all += n; return all; };

const GRAPH = '図は、件数 n と、計算の回数のグラフです。ア、イ、ウは、log₂ n、n、n² のどれかです。';
/** 件数が 2 倍になったときの、回数の変わり方 */
const DOUBLED: Record<string, (before: number, after: number) => boolean> = {
  '件数が 2 倍になるたびに、回数が 4 倍になるのは？': (a, b) => near(b, 4 * a),
  '件数が 2 倍になるたびに、回数も 2 倍になるのは？': (a, b) => near(b, 2 * a),
  '件数が 2 倍になるたびに、回数が 1 回しか増えないのは？': (a, b) => near(b, a + 1),
};
/** とても大きい n まで見て、回数 ÷ 選択肢の式 が、増え続けるか、同じくらいのままか、0 に近づくか */
const compared = (count: string, option: string) => {
  const [f, g] = [count, option].map((s) => fnOf(s, 'n'));
  const [a, b] = [1e6, 1e9].map((n) => f(n) / g(n));
  return b > 1.01 * a ? '足りない' : b > 0.99 * a ? 'ちょうど' : 'ゆるい';
};

export default [
  ({ ask }) => {
    const [, , n] = /^(五十音順|名前の順|番号の順)に並んだ (\d+) (語|人|枚)の(?:単語帳|名簿|カード)から、1 \3をさがします。真ん中の(?:言葉|人|カード)を見て、ちがえば、(?:それ|その人)をのぞいた前か後ろの半分に進みます。見つかるか、残りが 0 \3になるまで続けると、見るのは多くて何回？$/.exec(ask)!;
    return most(Number(n));
  },
  // 時間の比は、回数の比。n^2 のほうは、n 件ずつを n 段と数える
  ({ ask }) => {
    const [before, seconds, after] = /^方法 A の時間は件数 n に比例し、方法 B の時間は n² に比例します。どちらも (\d+) 件で (\d+) 秒でした。(\d+) 件では、それぞれ何秒？$/.exec(ask)!.slice(1).map(Number);
    return [(seconds * after) / before, (seconds * square(after)) / square(before)];
  },
  // 説明の高さが、図の線と合うかを見てから、2 倍ごとの変わり方をくらべる
  ({ ask, opts, fig }) => {
    must(ask.startsWith(GRAPH) && fig.label.startsWith('横が件数 n、たてが回数の、3 本の線。'), `${ask} ${fig.label}`);
    const fits = DOUBLED[ask.slice(GRAPH.length)];
    const lines = opts.map((name) => {
      const told = [...new RegExp(`${name}は、([^。]+)`).exec(fig.label)![1].matchAll(/n = (\d+) で高さ (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const { f, from } = fig.curves.find((c: { name: string }) => c.name === name) as { f: (x: number) => number; from: number };
      must(told.length > 1 && told.every(([n, h]) => near(f(n), h) && n <= fig.x[1] && h <= fig.y[1]), `${name} の説明と、図の線: ${fig.label}`);
      // 図の線を、細かく見る。2 倍にした所も、図の幅の中にあるものだけ
      const seen = Array.from({ length: 60 }, (_, i) => Math.max(from, 0.1) + i / 16).filter((x) => 2 * x <= fig.x[1]);
      const kinds = [(x: number) => near(2 ** f(x), x), (x: number) => near(f(x), x), (x: number) => near(f(x), x * x)].map((is) => seen.every(is));
      only(kinds); // log₂ n、n、n² の、どれか 1 つ
      const pairs = told.flatMap(([n, h]) => told.filter(([m]) => m === 2 * n).map(([, up]) => [h, up]));
      return { byWord: pairs.length > 0 && pairs.every(([a, b]) => fits(a, b)), byLine: seen.every((x) => fits(f(x), f(2 * x))), kind: kinds.indexOf(true) };
    });
    must(new Set(lines.map((l) => l.kind)).size === 3, `同じ線が 2 本ある: ${fig.label}`);
    const at = only(lines.map((l) => l.byLine));
    must(only(lines.map((l) => l.byWord)) === at, `説明の数だけで選ぶと、ちがう線になる: ${fig.label}`);
    return at;
  },
  ({ ask, raw, rawOpts }) => {
    const people = /^(\d+) 人の中から、誕生日が同じ 2 人の組を全部見つけます。全員どうしを 1 組ずつ比べると、比べるのは全部で何組？$/.exec(ask);
    if (people) { const n = Number(people[1]); let pairs = 0; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) pairs++; return pairs; }
    const [, count] = /^データが \$n\$ 件のとき、計算は多くて \$([^$]+)\$ 回です。増え方を O で表すと？ いちばんきつい表し方を選びます。$/.exec(raw)!;
    const kinds = rawOpts.map((o) => compared(count, /^\$O\((.+)\)\$$/.exec(o)![1]));
    must(kinds.includes('足りない') && kinds.includes('ゆるい'), `${raw} ${rawOpts}`);
    return only(kinds.map((k) => k === 'ちょうど'));
  },
  // n を 1 つずつ増やして、2 つの回数をくらべる
  ({ raw, fig }) => {
    const [, a, b] = /^図のとおり、方法 A は \$([^$]+)\$ 回、方法 B は \$([^$]+)\$ 回の計算をします。B のほうが回数が少ないのは、件数 \$n\$ がいくつより小さいとき？$/.exec(raw)!;
    const said = /^横が件数 n、たてが回数のグラフ。A は直線 (\d*n)、B は曲線 (\d*n)²。はじめは B が下にあり、途中で交わって、そのあとは B が上になる$/.exec(fig.label)!;
    must(said[1] === a && `${said[2]}^2` === b, `${raw} ${fig.label}`);
    const [A, B] = [a, b].map((s) => fnOf(s, 'n'));
    const end = fig.x[1];
    for (const [name, f] of [['A', A], ['B', B]] as const) must(Array.from({ length: 21 }, (_, i) => (end * i) / 20).every((n) => near(fig.curves.find((c: { name: string }) => c.name === name).f(n), f(n))), `図の ${name}: ${raw}`);
    let at = 1;
    while (B(at) < A(at)) at++;
    must(at > 1 && B(at) === A(at), `${raw} 境目が、整数ではない`);
    for (let n = at + 1; n <= 3 * at; n++) must(B(n) > A(n), `${raw} ${n} 件`);
    // 交わる所が図の中にあり、横の目もりの字の上にある
    must(at < end && A(at) < fig.y[1] && fig.xt.some(([x]: [number]) => x === at), `交わる所が読めない: ${raw} ${JSON.stringify(fig.xt)}`);
    return at;
  },
] satisfies Solve[];
