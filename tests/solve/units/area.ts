import { numbers, type Solve } from '../check';

const size = (label: string, name: string) => Number(new RegExp(`${name}(?:の辺|は)? (\\d+) c?m`).exec(label)![1]);

export default [
  ({ fig }) => {
    const square = /^1 辺が (\d+) c?m の正方形$/.exec(fig.label);
    return square ? Number(square[1]) ** 2 : size(fig.label, 'たて') * size(fig.label, '横');
  },
  // 分かっている辺に何を掛けると面積になるか
  ({ fig, nums: [area] }) => {
    const [said, side] = numbers(fig.label);
    if (said !== area || area % side) throw new Error(`面積がちがうか、割り切れない: ${fig.label}`);
    return area / side;
  },
  // 角の欠けた長方形を、高さの線で 2 つの長方形に切って足す
  ({ fig }) => {
    const [bottom, top, left, right] = ['下', '上', '左', '右'].map((k) => size(fig.label, k));
    const [high, low] = [Math.max(left, right), Math.min(left, right)];
    if (/左上が欠けた/.test(fig.label) !== right > left || top >= bottom) throw new Error(`欠けた場所と、辺の長さが合わない: ${fig.label}`);
    return top * high + (bottom - top) * low;
  },
  // 長さを m にそろえて掛けてから、単位を直す。1 a = 100 m²、1 ha = 10000 m²、1 km² = 1000000 m²
  ({ ask }) => {
    const cm = /^(\d+) m² は、何 cm²？$/.exec(ask);
    if (cm) return Number(cm[1]) * 100 * 100;
    const [a, b] = [...ask.matchAll(/(?:たて|横) (\d+) (km|m)/g)].map((m) => Number(m[1]) * (m[2] === 'km' ? 1000 : 1));
    const unit = /何 (ha|a|km²)/.exec(ask)![1];
    return (a * b) / { a: 10 * 10, ha: 100 * 100, 'km²': 1000 * 1000 }[unit]!;
  },
  ({ nums: [around], figs }) => {
    const all = figs.map((f) => [size(f.label, 'たて'), size(f.label, '横')]);
    if (all.some(([a, b]) => (a + b) * 2 !== around)) throw new Error(`まわりが ${around} cm でない: ${figs.map((f) => f.label).join(' / ')}`);
    const areas = all.map(([a, b]) => a * b);
    const best = Math.max(...areas);
    if (areas.filter((v) => v === best).length !== 1) throw new Error('いちばん大きいものが 2 つある');
    return areas.indexOf(best);
  },
] satisfies Solve[];
