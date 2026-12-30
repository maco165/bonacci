import { NumLine } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { C, range, Svg, Tx } from '../lib/svg';

/** 数のカード。位ごとに分けて、2 列ずつ並べる。sets は [カードの数, 枚数] */
function Cards({ sets }: { sets: [value: number, count: number][] }) {
  const [w, gap] = [48, 16];
  const wide = w * 2 + 4;
  const left = (340 - sets.length * wide - (sets.length - 1) * gap) / 2;
  return (
    <Svg h={Math.ceil(Math.max(...sets.map((s) => s[1])) / 2) * 26 + 6} label={sets.map(([v, k]) => `${v} のカードが ${k} 枚`).join('、')}>
      {sets.map(([v, k], s) => range(0, k - 1).map((i) => {
        const [x, y] = [left + s * (wide + gap) + (i % 2) * (w + 4), 4 + Math.floor(i / 2) * 26];
        return <g key={`${s}-${i}`}><rect x={x} y={y} width={w} height="22" rx="3" fill={[C.red, C.blue, C.gold][s]} fill-opacity=".16" stroke={[C.red, C.blue, C.gold][s]} stroke-width="1.300" /><Tx x={x + w / 2} y={y + 15.5} s={v} size={12.5} /></g>;
      }))}
    </Svg>
  );
}

export default [
  // カードの数から、数を組み立てる
  (r) => {
    const counts = [r.int(1, 6), r.int(1, 9), r.int(1, 9)];
    const sets = counts.map((k, i): [number, number] => [[10000, 1000, 100][i], k]);
    const v = sets.reduce((sum, [a, k]) => sum + a * k, 0);
    return num('カードに書いた数を全部合わせると、いくつ？', v, `10000 が ${counts[0]} 枚で ${counts[0] * 10000}、1000 が ${counts[1]} 枚で ${counts[1] * 1000}、100 が ${counts[2]} 枚で ${counts[2] * 100} です。位ごとに数字を並べて、${v} です。`, { fig: <Cards sets={sets} /> });
  },
  // 数直線を読む
  (r) => {
    const [step, base, k] = [r.pick([100, 1000, 10000]), r.int(1, 7), r.int(1, 19, [5, 10, 15])];
    const [from, big] = [base * 10 * step, 10 * step];
    const v = from + k * step;
    const near = from + Math.floor(k / 10) * big;
    return num('数直線のアが表す数は？', v, `${from} から ${from + big} までを 10 に分けているので、1 目もりは ${step} です。アは、${near} から右へ ${k % 10} 目もりなので、${v} です。`, { fig: <NumLine from={from} to={from + 2 * big} step={step} label={big} points={[[v, 'ア']]} fmt={(x) => `${from} から右へ ${Math.round((x - from) / step)} 目もり`} /> });
  },
  // 10 倍・100 倍・1000 倍と、10 で割った数
  (r) => {
    const a = r.int(12, 98, [20, 30, 40, 50, 60, 70, 80, 90]);
    if (r.int(1, 4) === 1) return num(`${a * 100} を 10 で割った数は？`, a * 10, `10 で割ると、どの数字も 1 つ右の位へ動きます。一の位の 0 が 1 つ消えて、${a * 10} です。`);
    const k = r.int(1, 3);
    return num(`${a} を ${10 ** k} 倍した数は？`, a * 10 ** k, `${10 ** k} 倍すると、どの数字も ${k} つ左の位へ動きます。空いた位に 0 を ${k} つ書いて、${a * 10 ** k} です。`);
  },
  // ある数をもとにした大きさと、1 億
  (r) => {
    if (r.int(1, 3) === 1) return r.pick([
      num('1 億は、1000 万を何個集めた数？', 10, '1000 万が 10 個で、1 億です。数字では 100000000 と書き、1 の後ろに 0 が 8 個並びます。', { unit: '個' }),
      num('1 億より 1 小さい数は？ 数字で書いてください。', 99999999, '1 億は 100000000 です。1 を引くと、上の位から順に借りて、9 が 8 個並ぶ 99999999 になります。'),
    ]);
    const [unit, a, b] = [r.pick([100, 1000, 10000]), r.int(1, 9), r.int(1, 9)];
    const [k, v] = [a * 10 + b, (a * 10 + b) * unit];
    return r.pick([true, false])
      ? num(`${v} は、${unit} を何個集めた数？`, k, `${unit} が 10 個で ${unit * 10} です。${a * 10 * unit} で ${a * 10} 個、${b * unit} で ${b} 個なので、合わせて ${k} 個です。`, { unit: '個' })
      : num(`${unit} を ${k} 個集めた数は？`, v, `${unit} が 10 個で ${unit * 10} です。${a * 10} 個で ${a * 10 * unit}、${b} 個で ${b * unit} なので、合わせて ${v} です。`);
  },
  // 1 万をもとに見て、等号と不等号を選ぶ
  (r) => {
    const [a, b, d] = [r.int(2, 9), r.int(2, 9), r.int(-1, 1)];
    const c = a + b + d;
    return pick(`$${a}0000 + ${b}0000$ □ $${c}0000$ の □ に入る記号は？`, ['$>$', '$=$', '$<$'], `1 万が何個かで比べます。左は $${a} + ${b} = ${a + b}$ で 1 万が ${a + b} 個、右は ${c} 個です。${d ? '記号は、大きいほうへ開きます' : '同じ数なので、等号でつなぎます'}。`, { keep: d + 1 });
  },
] satisfies Drill;
