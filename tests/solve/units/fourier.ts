// フーリエ級数。「山の数が n」「ちがう波なら 0、同じ波なら π」「段の所は真ん中」は、どれも使わない。
// 波は同じ形に戻る幅から数え、積分は細い帯を足して計算し、段のある波は、大きさを積分で全部出してから本当に足す
import type { Shown } from '../asked';
import type { Solve } from '../check';
import { area, fnOf, must, near, only } from './lib/m3c';

type F = (x: number) => number;
const TURN = 2 * Math.PI;
/** 0 から 2π までの積分。同じ幅の細い帯を足す。波の和なら、帯の数が波の数より多ければ、これでぴったり出る */
const strips = (f: F, parts = 48) => { let total = 0; for (let k = 0; k < parts; k++) total += f(((k + 0.5) * TURN) / parts); return (total * TURN) / parts; };
/** 同じ積分を、別のやり方で。真ん中で分けて、波の細かい関数でも正確にする */
const halves = (f: F) => area(f, 0, Math.PI) + area(f, Math.PI, TURN);
/** 計算の小さなずれを取った、整数の答え */
const tidy = (v: number, what: string) => { must(Math.abs(v - Math.round(v)) < 1e-6, `π の整数倍にならない: ${v} ${what}`); return Math.round(v) || 0; };
const nums = (s: string) => [...s.matchAll(/(約 )?(−?\d+(?:\.\d+)?)/g)].map(([, about, v]) => ({ v: Number(v.replace('−', '-')), about: !!about }));
/** 説明の数が、本当の値か、「約」なら小数第 2 位までの値か */
const says = ({ v, about }: { v: number; about: boolean }, real: number) => (about ? Math.abs(v - real) <= 0.005 + 1e-9 && !near(v, real, 1e-6) : near(v, real, 1e-6));
/** いちばん高い所と低い所。parts 等分してさがし、その前後を 3 つに分けて、times 回しぼる */
const ends = (f: F, parts = 240, times = 32) => [1, -1].map((s) => {
  let [at, best] = [0, s * f(0)];
  for (let k = 1; k <= parts; k++) { const v = s * f((k * TURN) / parts); if (v > best) [at, best] = [k, v]; }
  let [a, b] = [((at - 1) * TURN) / parts, ((at + 1) * TURN) / parts];
  for (let k = 0; k < times; k++) { const [p, q] = [a + (b - a) / 3, b - (b - a) / 3]; if (s * f(p) < s * f(q)) a = p; else b = q; }
  return f((a + b) / 2);
});
/** 図の、ただ 1 本の曲線。説明 (label) は、読むたびに式の変換をやり直すので、誤りのときだけ読む */
const one = (g: Shown): F => { if (g.curves.length !== 1) throw new Error(`曲線が 1 本ではない: ${g.label}`); return g.curves[0].f; };

export default [
  // 480 等分した高さを並べ、いちばん高い所を a、同じ形に戻るいちばん短い幅から n を出す。説明の山と谷の数も、並べた高さから数える
  ({ raw, fig }) => {
    must(raw === '図は、$y = a sin nx$ のグラフです。$a$ は正の数です。$a$ と $n$ は？' && fig.x[0] === 0 && near(fig.x[1], TURN), raw);
    const f = one(fig);
    const high = Array.from({ length: 480 }, (_, k) => f((k * TURN) / 480));
    const back = Array.from({ length: 480 }, (_, k) => k + 1).find((s) => high.every((v, k) => near(v, high[(k + s) % 480], 1e-6)))!;
    const [a, n] = [Math.max(...high), 480 / back];
    const tops = high.filter((v, k) => v > high[(k + 479) % 480] && v > high[(k + 1) % 480]).length;
    const lows = high.filter((v, k) => v < high[(k + 479) % 480] && v < high[(k + 1) % 480]).length;
    const { label } = fig;
    const said = /^0 から上がり始める波。いちばん高い所は (\d+)、いちばん低い所は −(\d+)。0 から 2π までに、山が (\d+) つ、谷が (\d+) つある$/.exec(label)!.slice(1).map(Number);
    must(near(said[0], a) && near(-said[1], Math.min(...high)) && said[2] === tops && said[3] === lows, `図と説明がちがう: ${a} ${tops} ${lows} ${label}`);
    must(near(f(0), 0) && f(0.01) > 0 && fig.y[1] > a && fig.y[0] < -a && fig.yt.some(([v]: [number]) => near(v, a)), `図の目もりで、高さ ${a} が読めない`);
    must([0.3, 1.1, 2.9, 5.7].every((x) => near(f(x), fnOf(`${Math.round(a)} sin ${n}x`)(x))), `${Math.round(a)} sin ${n}x ではない`);
    return [Math.round(a), n];
  },
  // 問いの式の高さと、4 つの図の高さを、いくつもの x で比べる。ちがう図とは、目で分かるだけはなれているかも見る
  ({ raw, figs }) => {
    const f = fnOf(/^\$y = (.+)\$ のグラフは、どれ？$/.exec(raw)![1]);
    const at = Array.from({ length: 41 }, (_, k) => 0.05 + k * 0.152);
    const curves = figs.map(one);
    const rows = curves.map((g) => at.map(g));
    figs.forEach((g, k) => {
      const { label } = g;
      const [, ...told] = /^0 から 2π までの波。高さは、x = π\/4 で (.+)、x = π\/2 で (.+)、x = 3π\/4 で (.+)$/.exec(label)!;
      must(told.every((s, j) => says(nums(s)[0], curves[k](((j + 1) * Math.PI) / 4))), `図と説明がちがう: ${label}`);
      const [top, low] = ends(curves[k], 120, 12);
      must(top < g.y[1] && low > g.y[0], `図から波がはみ出す: ${top} ${low}`);
      figs.slice(k + 1).forEach((_, j) => must(Math.max(...rows[k].map((v, i) => Math.abs(v - rows[k + 1 + j][i]))) > 0.25, `図 ${k} と ${k + 1 + j} の見分けが付かない: ${raw}`));
    });
    const real = at.map(f);
    return only(rows.map((row) => row.every((v, i) => near(v, real[i], 1e-6))));
  },
  // 問いの式を数値で積分する。図の曲線と色も、別の積分で合うかを見る
  ({ raw, fig }) => {
    const [, src] = /^図は、\$f\(x\) = (.+)\$ のグラフです。\$∫_0\^\{2π\} f\(x\) dx\$ は、\$π\$ の何倍？$/.exec(raw)!;
    const [f, g] = [fnOf(src), one(fig)];
    must([0.2, 1.3, 2.4, 4.4, 5.9].every((x) => near(f(x), g(x), 1e-6)), `図の曲線が、問いの式とちがう: ${raw}`);
    const got = strips(f) / Math.PI;
    must(Math.abs(halves(g) / Math.PI - got) < 1e-6, `2 つの積分で、答えがちがう: ${raw}`);
    // 青は軸の上、赤は軸の下。色の付いた所を合わせると、0 から 2π までの全部になる
    const parts = fig.fill as { f: F; from: number; to: number; c: string }[];
    for (let k = 0; k < 37; k++) {
      const x = 0.013 + (k * 6.25) / 37;
      const here = parts.filter((p) => p.from <= x && x <= p.to);
      must(here.length === 2 && here.every((p) => near(p.f(x), p.c === 'blue' ? Math.max(g(x), 0) : Math.min(g(x), 0), 1e-9)), `色の付け方が、曲線とちがう: x = ${x} ${raw}`);
    }
    const { label } = fig;
    const [, sign, top, low] = /。0 から 2π まで。(いつも 0 以上で|軸の上と下を行き来し)、いちばん高い所は (.+)、いちばん低い所は (.+)$/.exec(label)!;
    const [high, deep] = ends(g);
    must(says(nums(top)[0], high) && says(nums(low)[0], deep) && (sign === 'いつも 0 以上で') === deep > -1e-9, `図と説明がちがう: ${high} ${deep} ${label}`);
    must(fig.y[1] > high && fig.y[0] < deep, `図から波がはみ出す: ${high} ${deep}`);
    return tidy(got, raw);
  },
  ({ raw }) => {
    const [, src, wave] = /^\$f\(x\) = (.+?)\$ に、\$(sin \d?x)\$ を掛けて、0 から \$2π\$ まで積分します。それを \$π\$ で割ると、いくつ？$/.exec(raw)!;
    const [f, w] = [fnOf(src), fnOf(wave)];
    const got = strips((x) => f(x) * w(x)) / Math.PI;
    must(Math.abs(strips((x) => f(x) * w(x), 35) / Math.PI - got) < 1e-9, `帯の数を変えると、答えがちがう: ${raw}`);
    return tidy(got, raw);
  },
  // 平均の高さと、sin x から sin 9x までの大きさを、段で分けて積分し、問いの x で本当に足す
  ({ raw, fig }) => {
    const at = { π: Math.PI, '2π': TURN }[/^図の波を、\$c \+ b_1 sin x \+ b_2 sin 2x \+ b_3 sin 3x \+ …\$ と表します。\$c\$ は、平均の高さです。段のある \$x = (2?π)\$ では、この和はいくつ？$/.exec(raw)![1]]!;
    const { label } = fig;
    const [high, low, again] = nums(/^段のある波。0 から π までは高さ (.+)、π から 2π までは高さ (.+)、2π から 3π までは高さ (.+)。これをくり返す$/.exec(label)!.slice(1).join(' ')).map(({ v }) => v);
    const lines = fig.curves as { f: F; from: number; to: number }[];
    must(lines.length === 3 && again === high && [high, low, high].every((v, k) => near(lines[k].from, k * Math.PI) && near(lines[k].to, (k + 1) * Math.PI) && [0.1, 0.5, 0.9].every((s) => near(lines[k].f((k + s) * Math.PI), v))), `図の段が、説明とちがう: ${label}`);
    must([high, low].every((v) => v > fig.y[0] && v < fig.y[1] && (v === 0 || fig.yt.some(([t, s]: [number, string]) => t === v && s === String(v).replace('-', '−')))), `図の目もりで、段の高さが読めない: ${label}`);
    must(high !== low && fig.xt.some(([t]: [number]) => near(t, at)), `x = ${at} に段が無い`);
    const over = (w: F) => area((x) => high * w(x), 0, Math.PI) + area((x) => low * w(x), Math.PI, TURN);
    const c = over(() => 1) / TURN;
    const b = Array.from({ length: 9 }, (_, k) => over((x) => Math.sin((k + 1) * x)) / Math.PI);
    const sum = (x: number) => b.reduce((s, v, k) => s + v * Math.sin((k + 1) * x), c);
    // sin だけで書ける波か (cos の大きさは 0 か)。平らな所の真ん中では、和が段の高さに近いか
    must([1, 2, 3, 4].every((n) => Math.abs(over((x) => Math.cos(n * x))) < 1e-9), `sin だけでは書けない波: ${label}`);
    must(Math.abs(sum(Math.PI / 2) - high) < 0.05 * (high - low) && Math.abs(sum(1.5 * Math.PI) - low) < 0.05 * (high - low), `和が、もとの波に近くない: ${sum(Math.PI / 2)} ${label}`);
    return Math.round(sum(at) * 1e9) / 1e9;
  },
] satisfies Solve[];
