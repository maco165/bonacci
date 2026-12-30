import type { Solve } from '../check';
import { alike, area, fnOf, maths, must, near, only, real, slope } from './lib/m3c';

/** 「∫_0^4 3√{2x + 1} dx」の、下の端・上の端・中の式 */
const integral = (s: string) => { const m = /^∫_(\{[^{}]+\}|.)\^(\{[^{}]+\}|.) (.+) d[xt]$/.exec(s); if (!m) throw new Error(`定積分ではない: ${s}`); return { from: real(m[1]), to: real(m[2]), body: m[3] }; };

export default [
  // 微分すると、もとの式に戻るもの
  ({ raw, rawOpts }) => {
    const f = fnOf(/^∫ (.+) dx$/.exec(maths(raw)[0])![1]);
    return only(rawOpts.map((o) => { const s = maths(o)[0]; must(s.endsWith(' + C'), `積分定数が無い: ${o}`); return alike((x) => slope(fnOf(s.slice(0, -4)), x), f); }));
  },
  ({ raw }) => { const { from, to, body } = integral(maths(raw)[0]); return area(fnOf(body), from, to); },
  ({ raw, fig }) => {
    const { from, to, body } = integral(maths(raw)[0]);
    const f = fnOf(body);
    const fill = fig.fill[0];
    must(fill.from === from && fill.to === to && [0.1, 0.5, 0.9].every((k) => { const x = from + (to - from) * k; return near(fill.f(x), f(x)); }), `色の付いた所が、式とちがう: ${raw}`);
    must(fig.label.includes(`半径 ${to} の円`) && fig.label.includes(from < 0 ? '全体と x 軸の間' : '右半分と x 軸の間'), fig.label);
    return area(f, from, to) / Math.PI;
  },
  // 部分積分。∫x sin x は 0 から π で π、∫sin x は 2。∫xe^x は 0 から 1 で 1、∫e^x は e − 1
  ({ raw }) => {
    const { from, to, body } = integral(maths(raw)[0]);
    const m = /^\((.+)\)(?: sin x|(e)\^x)$/.exec(body)!;
    const line = fnOf(m[1]);
    const [p, q] = [line(1) - line(0), line(0)];
    const [a, b] = m[2] ? [q, p - q] : [p, 2 * q];
    must(near(area(fnOf(body), from, to), a * (m[2] ? Math.E : Math.PI) + b), `数値の積分と合わない: ${raw}`);
    return [a, b];
  },
  // t = 4x + 3 と置くと、x が 1 進むあいだに t は 4 進む。範囲が合っているかも見る
  ({ raw }) => {
    const [first, second] = maths(raw);
    const [known, value] = [integral(first.split(' = ')[0]), real(first.split(' = ')[1])];
    const { from, to, body } = integral(second);
    must(known.body === 'f(t)', first);
    const t = fnOf(/^f\((.+)\)$/.exec(body)![1]);
    must(near(t(from), known.from) && near(t(to), known.to), `範囲が合わない: ${raw}`);
    return value / (t(1) - t(0));
  },
] satisfies Solve[];
