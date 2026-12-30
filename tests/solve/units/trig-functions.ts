import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, rule } from './lib/calc';

const AT = [0.31, 0.94, 1.83, 3.3, 4.6, 5.9];
/** 図の説明の波。山の高さ、2π までにくり返す回数、始まり方で、式が 1 つに決まる */
const told = (label: string) => {
  const [, first, times, top, start] = /^x = 0 での高さは (−?\d)。0 から 2π までに、同じ形が ?(半分|\d 回)入る波。高さは (\d) まで。(.+)$/.exec(label)!;
  const [k, a] = [times === '半分' ? 0.5 : parseInt(times, 10), Number(top)];
  const f = { 上から始まる: (x: number) => a * Math.cos(k * x), 下から始まる: (x: number) => -a * Math.cos(k * x), 先に上がる: (x: number) => a * Math.sin(k * x), 先に下がる: (x: number) => -a * Math.sin(k * x) }[start]!;
  must(near(f(0), Number(first.replace('−', '-'))), label);
  return f;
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
  ({ raw, fig }) => {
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
