// オイラーの公式。e^{iθ} の値は、cos と sin も、1 周で元に戻ることも使わず、e^x の展開の x に iθ を入れた項を、実際に 1 つずつ足して出す。
// 大きい角では、大きな項どうしが打ち消し合ってけたが落ちるので、60 けたの整数で計算する。円周率も、ここで計算する
import type { Solve } from '../check';
import { near, must, numbers, only, read, times, type Z } from './lib/m3c';

const ONE = 10n ** 60n;
/** tan の値が 1/n になる角 */
const narrow = (n: bigint) => { let sum = 0n; for (let [term, k] = [ONE / n, 1n]; term; term = -term / (n * n), k += 2n) sum += term / k; return sum; };
const PI = 16n * narrow(5n) - 4n * narrow(239n);
const kept = new Map<string, Z>();
/** θ が π の a/b 倍のときの、1 + iθ + (iθ)²/2 + (iθ)³/6 + … */
const added = (a: number, b = 1): Z => {
  const key = `${a}/${b}`;
  if (!kept.has(key)) {
    const angle = (PI * BigInt(a)) / BigInt(b);
    const sum = [0n, 0n];
    let term = [ONE, 0n];
    for (let n = 1n; term[0] || term[1]; n++) {
      sum[0] += term[0];
      sum[1] += term[1];
      term = [(-term[1] * angle) / ONE / n, (term[0] * angle) / ONE / n]; // i を掛けると、実部と虚部が入れかわり、片方の符号が変わる
    }
    kept.set(key, sum.map((v) => Number(v / 10n ** 45n) / 1e15) as Z);
  }
  return kept.get(key)!;
};
/** 「−{3π|2}」「2π」「π」を、π の何倍かの分数 [上, 下] にする */
const share = (s: string): [number, number] => { const [, minus, top, low] = /^(−?)\{?(\d*)π(?:\|(\d+)\})?$/.exec(s)!; return [(minus ? -1 : 1) * Number(top || 1), Number(low ?? 1)]; };
const same = (a: Z, b: Z) => near(a[0], b[0], 1e-9) && near(a[1], b[1], 1e-9);
/** iθ を n 回掛けて、1 から n までの数で順に割った値 */
const term = (theta: number, n: number, over = true): Z => { let v: Z = [1, 0]; for (let k = 1; k <= n; k++) v = times(v, [0, over ? theta / k : theta]); return v; };
/** 「$5e^{iθ}$」を、係数と角にした値 */
const sized = (size: string, angle: string): Z => { const [x, y] = added(...share(angle)); const r = Number(size || 1); return [r * x, r * y]; };
/** ちょうどの整数。計算の誤差だけを落とす */
const whole = (v: number) => { must(near(v, Math.round(v), 1e-9), `整数ではない: ${v}`); return Math.round(v) || 0; };
const THETAS = [0.7, 1.3];

export default [
  // 選択肢の式に角の値を入れ、本当に掛けた値、本当に足した値と比べる
  ({ raw, rawOpts }) => {
    const pick = (want: (theta: number) => Z) => only(rawOpts.map((o) => THETAS.every((θ) => same(read(o.slice(1, -1))({ θ }), want(θ)))));
    const power = /^\$\(iθ\)\^\{?(\d+)\}?\$ を、\$i\$ のべき乗の無い形にすると？$/.exec(raw);
    if (power) return pick((t) => term(t, Number(power[1]), false));
    const one = /^\$e\^x\$ の展開の \$x\$ に、\$iθ\$ を入れます。\$x\^(\d)\$ の項 \$\{x\^(\d)\|(\d+)\}\$ は、何に変わる？$/.exec(raw);
    if (one) {
      const n = Number(one[1]);
      must(one[1] === one[2] && near(read(`{1|${one[3]}}`)({})[0], Array.from({ length: n }, (_, k) => k + 1).reduce((v, k) => v / k, 1)), `e^x の展開の項ではない: ${raw}`);
      return pick((t) => term(t, n));
    }
    const [, series, ask] = /^\$e\^\{iθ\} = (.+?) [+−] …\$ です。(.+)$/.exec(raw)!;
    must(THETAS.every((θ) => same(read(series)({ θ }), [0, 1, 2, 3, 4, 5].reduce<Z>((s, n) => { const [x, y] = term(θ, n); return [s[0] + x, s[1] + y]; }, [0, 0]))), `問いの展開が、合わない: ${series}`);
    const part = ['$i$ の付かない項だけを集めると、どの関数の展開と同じ？', '$i$ の付く項を集めて、$i$ でくくると、かっこの中は、どの関数の展開と同じ？'].indexOf(ask);
    must(part >= 0, raw);
    return pick((t) => [Array.from({ length: 30 }, (_, n) => term(t, n)[part]).reduce((s, v) => s + v, 0), 0]);
  },
  ({ raw }) => {
    const [, angle, size] = /^x 軸を実軸、y 軸を虚軸とします。\$θ = (.+?)\$ のとき、\$(\d*)e\^\{iθ\}\$ を表す点を打ってください。$/.exec(raw)!;
    return [sized(size, angle).map(whole) as [number, number]];
  },
  // 整数にならないほうが、√3 の付くほう。√3 で割ると、整数になるはず
  ({ raw }) => {
    const [, angle, size] = /^\$θ = (.+?)\$ のとき、\$(\d*)e\^\{iθ\}\$ の実部と虚部は？$/.exec(raw)!;
    const both = sized(size, angle);
    must(both.filter((v) => near(v, Math.round(v), 1e-9)).length === 1, `√3 の付くほうが、1 つに決まらない: ${raw} ${both}`);
    return both.map((v) => whole(near(v, Math.round(v), 1e-9) ? v : v / Math.sqrt(3)));
  },
  // 説明の目もりの数から点を出し、P と Q を複素数として掛ける。図の点の場所も、同じ目もりの所にあるか
  ({ raw, fig, opts }) => {
    must(raw === '半径 1 の円の、1 周を 12 等分しました。$P = e^{iα}$、$Q = e^{iβ}$ のとき、積 $PQ$ を表す点は？' && opts.join() === 'A,B,C,D', raw);
    const said = /^半径 1 の円の、1 周を 12 等分した図。右のはしの 1 から左まわりに数えて、(.+) 目もり進んだ所にある$/.exec(fig.label)![1].split('、').map((s) => { const [, name, k] = /^([PQA-D]) は (\d+)$/.exec(s)!; return [name, Number(k)] as const; });
    const at = new Map(said.map(([name, k]) => [name, added(2 * k, 12)]));
    must([...at.keys()].join() === 'P,Q,A,B,C,D' && new Set(said.slice(2).map(([, k]) => k)).size === 4, `点が足りないか、重なっている: ${fig.label}`);
    const drawn = new Map(fig.points.map((p: { name: string; at: number[] }) => [p.name, p.at] as const)) as Map<string, number[]>;
    must(drawn.size === 6 && [...at].every(([name, p]) => drawn.get(name)!.every((v, i) => Math.abs(v - p[i]) < 6e-4)), `図の点が、説明の目もりの所に無い: ${fig.label}`);
    // 円と、12 本の目もり。どの目もりも、円をまたぐ
    const circle = fig.curves[0];
    must(fig.curves.length === 1 && Array.from({ length: 13 }, (_, k) => circle.p(circle.t[0] + ((circle.t[1] - circle.t[0]) * k) / 12)).every((p, k) => same(p, added(2 * k, 12))), '円が、半径 1 ではない');
    must(fig.segs.length === 12 && fig.segs.every((s: { a: number[]; b: number[] }, k: number) => { const p = added(2 * k, 12); return [[s.a, 0.95], [s.b, 1.05]].every(([q, r]) => (q as number[]).every((v, i) => Math.abs(v - (r as number) * p[i]) < 6e-4)); }), '目もりの場所がちがう');
    const goal = times(at.get('P')!, at.get('Q')!);
    return only(opts.map((name) => same(at.get(name)!, goal)));
  },
  ({ raw, rawOpts }) => {
    const [, angle] = /^\$θ = (.+?)\$ のとき、\$e\^\{iθ\}\$ の値は？$/.exec(raw)!;
    must(numbers(raw).every((v) => v > 0), raw);
    return only(rawOpts.map((o) => same(read(o.replaceAll('$', ''))({}), added(...share(angle)))));
  },
] satisfies Solve[];
