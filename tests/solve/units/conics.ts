import type { Shown } from '../asked';
import type { Solve } from '../check';
import { maths, must, near, numbers, only, pair, read, ticked } from './lib/m3c';

type P = [number, number];
/** 式の、左辺 − 右辺。曲線の上の点なら 0 になる */
const gapOf = (s: string) => { const [l, r] = s.split(' = ').map((v) => read(v)); return ([x, y]: P) => l({ x, y })[0] - r({ x, y })[0]; };
/** 図の曲線の上の点を、本数ごとに */
const onCurve = (g: Shown, most = 40): P[] => (must(ticked(g), `軸の数字が、その数の所に無い: ${g.label}`), g.curves).filter((c: { p?: unknown }) => c.p).flatMap(({ p, t: [a, b] }: { p: (t: number) => P; t: P }) => Array.from({ length: 23 }, (_, k) => p(a + ((b - a) * k) / 22))).filter(([x, y]: P) => Math.abs(x) < most && Math.abs(y) < most);
/** 曲線が、式のグラフと同じか。点が全部、式に合う */
const fits = (g: Shown, s: string) => { const gap = gapOf(s); const at = onCurve(g); must(at.length > 8, '曲線の点が足りない'); return at.every((p) => near(gap(p) + 1, 1, 1e-6)); };
/** 式から、グラフの形を言葉にする。x² か y² の下の数の平方根が、軸との交点 */
const shape = (s: string) => {
  const open = /^([xy])\^2 = (−?)\d*[xy]$/.exec(s);
  if (open) return `頂点が原点で、${open[1] === 'y' ? (open[2] ? '左' : '右') : open[2] ? '下' : '上'}に開く放物線`;
  const [, p, sign, q, right] = /^\{x\^2\|(\d+)\} ([+−]) \{y\^2\|(\d+)\} = (−?1)$/.exec(s)!;
  const [a, b] = [Math.sqrt(Number(p)), Math.sqrt(Number(q))];
  if (sign === '+') return `x 軸と ±${a}、y 軸と ±${b} で交わる、閉じた曲線`;
  return right === '1' ? `x 軸と ±${a} で交わり、左右に開く 2 本の曲線` : `y 軸と ±${b} で交わり、上下に開く 2 本の曲線`;
};

export default [
  ({ raw, figs }) => {
    const s = maths(raw)[0];
    const k = only(figs.map((g) => g.label === shape(s)));
    must(only(figs.map((g) => fits(g, s))) === k, `図の曲線と説明が合わない: ${raw}`);
    return k;
  },
  // 焦点は、曲線の上のどの点からの距離を足しても (引いても) 同じになる所
  ({ raw }) => {
    const s = maths(raw)[0];
    const [p, q] = [/x\^2\|(\d+)/, /y\^2\|(\d+)/].map((re) => Number(re.exec(s)![1]));
    const oval = raw.startsWith('楕円');
    must(oval === s.includes('+') && raw.includes(oval ? '距離の和' : '距離の差'), raw);
    const c = Math.sqrt(oval ? p - q : p + q);
    const all = [0.3, 0.9, 1.4].map((t): P => (oval ? [Math.sqrt(p) * Math.cos(t), Math.sqrt(q) * Math.sin(t)] : [Math.sqrt(p) * Math.cosh(t), Math.sqrt(q) * Math.sinh(t)]))
      .map(([x, y]) => { const [far, close] = [Math.hypot(x + c, y), Math.hypot(x - c, y)]; return oval ? far + close : far - close; });
    must(all.every((v) => near(v, all[0])), `距離が一定にならない: ${raw}`);
    return [c, all[0]];
  },
  // P から焦点 (p, 0) までと、準線 x = −p までが同じ距離。y² = 4px に P を入れる
  ({ fig }) => {
    const [x, y] = numbers(fig.label);
    must(fig.label.includes(x > 0 ? '右に開く' : '左に開く') && fig.points[0].at.join() === `${x},${y}` && fits(fig, `y^2 = {${y * y}|${Math.abs(x)}}${x > 0 ? '' : ' × (−1)'} × x`), `図と説明が合わない: ${fig.label}`);
    const p = (y * y) / (4 * x);
    must(near(Math.hypot(x - p, y), Math.abs(x + p)), '焦点と準線までの距離が同じでない');
    return [p, -p];
  },
  // 図の曲線の点が、式に合うもの。説明の交点と漸近線の傾きとも比べる
  ({ rawOpts, fig }) => {
    const k = only(rawOpts.map((o) => fits(fig, maths(o)[0])));
    const [, p, q, right] = /^\{x\^2\|(\d+)\} − \{y\^2\|(\d+)\} = (−?1)$/.exec(maths(rawOpts[k])[0])!;
    const [a, b] = [Math.sqrt(Number(p)), Math.sqrt(Number(q))];
    must(fig.label.startsWith(right === '1' ? `x 軸と ±${a} で交わり、左右に開く双曲線` : `y 軸と ±${b} で交わり、上下に開く双曲線`), fig.label);
    const [top, bottom = 1] = /傾き ±(\d+)(?:\/(\d+))? の直線/.exec(fig.label)!.slice(1).map((v) => (v ? Number(v) : undefined)) as [number, number?];
    must(near(top / bottom, b / a), `漸近線の傾きがちがう: ${fig.label}`);
    must(fig.curves.filter((c: { f?: unknown }) => c.f).map((c: { f: (x: number) => number }) => c.f(1)).sort().join() === [b / a, -b / a].sort().join(), '点線が漸近線ではない');
    return k;
  },
  // 焦点が x 軸の上なら x² の下、y 軸の上なら y² の下が、(距離の和か差の半分)²
  ({ raw }) => {
    const [f1] = maths(raw)[0].split('), ').map((s) => pair(s.endsWith(')') ? s : `${s})`));
    const far = Math.hypot(...(f1 as P));
    const half = Number(/距離の[和差]が (\d+)/.exec(raw)![1]) / 2;
    if (raw.includes('差')) { must(f1[1] === 0 && half < far && raw.includes('双曲線'), raw); return [half ** 2, far ** 2 - half ** 2]; }
    must(half > far && raw.includes('楕円'), raw);
    const [wide, thin] = [half ** 2, half ** 2 - far ** 2];
    return f1[1] === 0 ? [wide, thin] : [thin, wide];
  },
] satisfies Solve[];
