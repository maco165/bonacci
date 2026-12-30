import type { Shown } from '../asked';
import type { Solve } from '../check';
import { area, crossings, fnOf, maths, must, near, numbers, only, real, ticked } from './lib/m3c';

type P = [number, number];
const drawn = (g: Shown, parts = 24): P[] => { must(ticked(g), `軸の数字が、その数の所に無い: ${g.label}`); const c = g.curves[0]; return Array.from({ length: parts }, (_, k) => { const s = (k + 0.37) / parts; return c.p ? c.p(c.t[0] + (c.t[1] - c.t[0]) * s) : [-5 + 10 * s, c.f(-5 + 10 * s)]; }); };

export default [
  // 整数の点ごとに、両方の式に合う t があるかを調べる。t の 1 次式のほうから t を出す
  ({ raw }) => {
    const [x, y] = maths(raw).map((s) => fnOf(s, 't'));
    const line = (f: (t: number) => number) => near(f(2) - f(1), f(1) - f(0)) && near(f(5) - f(4), f(1) - f(0));
    must(line(x) !== line(y), `どちらか一方だけが 1 次式のはず: ${raw}`);
    const [plain, other] = line(x) ? [x, y] : [y, x];
    const out: P[] = [];
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
      const [p, q] = line(x) ? [a, b] : [b, a];
      const t = (p - plain(0)) / (plain(1) - plain(0));
      if (near(other(t), q)) out.push([a, b]);
    }
    return out;
  },
  // 図の曲線の点が、式の表す点になっているもの
  ({ raw, figs }) => {
    const [x, y] = maths(raw).map((s) => fnOf(s, 'θ'));
    const at = Array.from({ length: 24 }, (_, k): P => [x((k + 0.37) * (Math.PI / 12)), y((k + 0.37) * (Math.PI / 12))]);
    const k = only(figs.map((g) => drawn(g).every((p, j) => near(p[0], at[j][0]) && near(p[1], at[j][1]))));
    const [w, h] = [x(0) - x(Math.PI), y(Math.PI / 2) - y(-Math.PI / 2)].map((v) => v / 2);
    const [cx, cy] = [(x(0) + x(Math.PI)) / 2, y(0)].map((v) => Math.round(v * 1e6) / 1e6 || 0);
    const said = near(w, h) && (cx || cy) ? `中心が (${cx}, ${cy}) で、半径 ${Math.round(w)} の円`.replaceAll('-', '−') : `x 軸と ±${Math.round(w)}、y 軸と ±${Math.round(h)} で交わる楕円`;
    must(only(figs.map((g) => g.label === said)) === k, `図の曲線と説明が合わない: ${raw} ${figs[k].label}`);
    return k;
  },
  // x = r cos θ、y = r sin θ。√3 は、30° の倍数の角で cos か sin が √3/2 になるほうに付く
  ({ raw }) => {
    const [r, θ] = /^\((.+), (.+)\)$/.exec(maths(raw)[0])!.slice(1).map((s) => real(s));
    return [Math.cos(θ), Math.sin(θ)].map((c) => (near(Math.abs(c), Math.sqrt(3) / 2) ? (r * c) / Math.sqrt(3) : r * c));
  },
  // 図の点の r と θ を測り、式に入れる
  ({ rawOpts, fig }) => {
    const at = drawn(fig).map(([x, y]) => ({ r: Math.hypot(x, y), θ: Math.atan2(y, x) }));
    must(at.every(({ r }) => r > 0.01), '原点に近すぎる点がある');
    return only(rawOpts.map((o) => { const [left, right] = maths(o)[0].split(' = '); return at.every((v) => near(real(left, v), real(right, v), 1e-6)); }));
  },
  ({ raw }) => {
    const all = maths(raw);
    if (raw.includes('車輪')) {
      const r = numbers(raw)[0];
      const at = real(all.at(-1)!.split(' = ')[1]);
      // 中心の高さ r から、円周の上の点の高さを出す。式の値とも比べる
      const high = r + r * Math.sin(-Math.PI / 2 - at);
      must(near(high, real(all.find((s) => s.includes('(1 − cos θ)'))!, { θ: at })), `式が、点の高さを表していない: ${raw}`);
      return high;
    }
    const [x, y] = [fnOf(all.find((s) => s.startsWith('x = '))!, 't'), fnOf(all.find((s) => s.startsWith('y = '))!, 't')];
    const back = crossings(y, 0.013, 40, 611);
    must(near(y(0), 0) && x(0) === 0 && back.length === 1 && area(y, 0, back[0]) > 0, `地面に戻る所が 1 つではない: ${raw}`);
    return x(back[0]);
  },
] satisfies Solve[];
