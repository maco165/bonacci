import type { Asked, Solve } from '../check';
import { alike, calc, maths, must, near, only, rule } from './lib/calc';
import { crossings, fnOf, slope } from './lib/m3c';

const AT = [0.31, 0.94, 1.83, 3.3, 4.6, 5.9];
/** 図の説明の波。山の高さ、2π までにくり返す回数、始まり方で、式が 1 つに決まる */
const told = (label: string) => {
  const [, first, times, top, start] = /^x = 0 での高さは (−?\d)。0 から 2π までに、同じ形が ?(半分|\d 回)入る波。高さは (\d) まで。(.+)$/.exec(label)!;
  const [k, a] = [times === '半分' ? 0.5 : parseInt(times, 10), Number(top)];
  const f = { 上から始まる: (x: number) => a * Math.cos(k * x), 下から始まる: (x: number) => -a * Math.cos(k * x), 先に上がる: (x: number) => a * Math.sin(k * x), 先に下がる: (x: number) => -a * Math.sin(k * x) }[start]!;
  must(near(f(0), Number(first.replace('−', '-'))), label);
  return f;
};

/** 観覧車。時刻を少しずつ進めて、1 周の時間と、その高さを通る時刻を測る。はしを半端な数にして、刻みが答えにちょうど乗らないようにする */
const wheel = ({ raw, fig }: Asked) => {
  const y = fnOf(maths(raw)[2], 't');
  const [, first, over] = /^観覧車に乗ってから \$t\$ 分後の高さを \$y\$ m とすると、.+図は、1 周ぶんのグラフです。高さが(?:初めて (\d+) m になるのは、何分後| (\d+) m 以上なのは、1 周のうち何分間)？$/.exec(raw)!;
  const h = Number(first ?? over);
  // 上がり下がりが入れかわる時刻。乗った所がいちばん低く、1 度てっぺんを通って、同じ高さに戻るまでが 1 周
  const [top, lap] = crossings((t) => slope(y, t), 0.0113, 59.7);
  must(y(0.1) > y(0) && y(top) > y(0) && [0, 0.7, 2.9, 5.3].every((t) => near(y(t + lap), y(t))), `1 周で、もとに戻らない: ${raw}`);
  // 図の横の軸は 1 周ぶんで、曲線は問いの式、点線は問いの高さ。目もりの字は、その場所の数
  const [curve, ...more] = fig.curves;
  must(!more.length && curve.from === undefined && curve.to === undefined && alike(curve.f, y, [0, ...AT, 11.7, 20.3]), `曲線が、問いの式とちがう: ${raw}`);
  must(fig.x[0] === 0 && near(fig.x[1], lap) && fig.y[0] <= y(0) && fig.y[1] >= y(top), `図の範囲が、1 周とちがう: ${fig.x} / ${fig.y}`);
  must([...fig.xt, ...fig.yt].every(([v, s]: [number, string]) => near(v, Number(s))), `目もりの字が、場所とちがう: ${fig.xt} / ${fig.yt}`);
  must(fig.segs.length === 1 && fig.segs[0].dash && fig.segs[0].name === `${h} m` && near(fig.segs[0].a[0], 0) && near(fig.segs[0].b[0], lap) && [fig.segs[0].a, fig.segs[0].b].every((p) => p[1] === h), `点線が、高さ ${h} m に無い`);
  const said = /^山が 1 つのグラフ。(\d+) 分に高さ (\d+) m で始まり、(\d+) 分にいちばん高い (\d+) m、(\d+) 分にまた (\d+) m になる。高さ (\d+) m の所に、点線がある$/.exec(fig.label)!.slice(1).map(Number);
  must([0, y(0), top, y(top), lap, y(lap), h].every((v, i) => near(v, said[i])), `読み上げが、式とちがう: ${fig.label}`);
  // 1 周のうち、上がるときと下がるときに 1 度ずつ通る。そのあいだが、その高さ以上
  const pass = crossings((t) => y(t) - h, 0.0113, lap - 0.0127);
  must(pass.length === 2 && y(0) < h && pass[0] < top && top < pass[1], `高さ ${h} m を通るのが ${pass.length} 度: ${raw}`);
  return first ? pass[0] : pass[1] - pass[0];
};

export default [
  // π ラジアンが 180°
  ({ raw, fig }) => {
    const t = calc(maths(raw)[0]);
    must(near(fig.curves[1].t[1], t) && near(fig.points[1].at[0], Math.cos(t)) && near(fig.points[1].at[1], Math.sin(t)), fig.label);
    return (t / Math.PI) * 180;
  },
  // 円の上の点の、たての位置が sin、横の位置が cos
  ({ raw, fig, rawOpts }) => {
    const [turn, ask] = maths(raw);
    const t = calc(turn);
    const [px, py] = fig.points[1].at;
    must(near(fig.curves[1].t[1], t) && near(px, Math.cos(t)) && near(py, Math.sin(t)), '図の点がちがう');
    // 説明の「右まわり」は時計の向き。回る量と向きから、同じ点に着くはず
    const [, much, way, high, side] = /から (.+) だけ(左|右)まわりに回った点。原点の(上|下)がわで、(右|左)がわにある$/.exec(fig.label)!;
    const size = calc(much.replace(/(\d*π)\/(\d)/, '{$1|$2}')) * (way === '左' ? 1 : -1);
    must(near(size, t) && py > 0 === (high === '上') && px > 0 === (side === '右'), fig.label);
    return only(rawOpts.map((o) => near(calc(maths(o)[0]), calc(ask))));
  },
  // 山の高さ、波の数、始まり方
  ({ raw, figs }) => {
    const y = rule(maths(raw)[0]);
    figs.forEach((f) => must(alike(f.curves[0].f, told(f.label), AT), f.label));
    return only(figs.map((f) => alike(told(f.label), y, AT)));
  },
  // 山の高さが a、0 から 2π までにくり返す回数が b
  (q) => {
    const { raw, fig } = q;
    if (raw.startsWith('観覧車')) return wheel(q);
    const [, top, low, b] = /いちばん高い所は (\d)、いちばん低い所は −(\d)。0 から 2π までに、同じ形が (\d) 回/.exec(fig.label)!.map(Number);
    must(top === low && alike(fig.curves[0].f, (x) => calc(maths(raw)[0].split(' = ')[1], { a: top, b, x }), AT), fig.label);
    return [top, b];
  },
  // sin² + cos² = 1 で大きさを、角の範囲で符号を決める
  ({ raw }) => {
    const [range, given, ask] = maths(raw);
    const [low, high] = range.split(' < θ < ').map((s) => calc(s));
    const [name, v] = given.split(' θ = ');
    const mid = (low + high) / 2;
    must(near(high - low, Math.PI / 2) && Math.sign(calc(`${name} θ`, { θ: mid })) === Math.sign(calc(v)), raw);
    return Math.sign(calc(ask, { θ: mid })) * Math.sqrt(1 - calc(v) ** 2);
  },
] satisfies Solve[];
