import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 上下に並べたテープ。cuts は、もとの大きさで区切った数 */
const Tapes = ({ rows, label }: { rows: { name: string; size: number; text: string; cuts?: number }[]; label: string }) => {
  const k = 252 / Math.max(...rows.map((t) => t.size));
  return (
    <Svg h={rows.length * 50} label={label}>
      {rows.map(({ name, size, text, cuts = 1 }, i) => {
        const [y, w, c] = [5 + i * 50, size * k, i ? C.blue : C.red];
        return (
          <g key={name}>
            <Tx x={4} y={y + 16} s={name} at="start" bold />
            {range(1, cuts).map((j) => <rect key={j} x={r1(76 + (w / cuts) * (j - 1))} y={y} width={r1(w / cuts)} height={22} fill={c} fill-opacity=".25" stroke={c} stroke-width="1.5" />)}
            <Tx x={r1(76 + w / 2)} y={y + 38} s={text} />
          </g>
        );
      })}
    </Svg>
  );
};
/** 数と単位。cm や kg のあとに字が続くので、空白を入れる */
const amount = (v: number, unit: string) => `${v} ${unit}${/[a-zL]$/.test(unit) ? ' ' : ''}`;

export default [
  // 何倍か
  (r) => {
    const [a, k] = [r.int(4, 12), r.int(2, 9)];
    const [less, more, unit, what] = r.pick([['赤', '青', 'cm', 'テープの長さ'], ['小', '大', 'kg', '箱の重さ'], ['弟', '兄', '個', '拾ったどんぐりの数']]);
    return num(`${what}は、${less}が ${a} ${unit}、${more}が ${amount(a * k, unit)}です。${more}は、${less}の何倍？`, k, `${less}の ${amount(a, unit)}を 1 と見て、${more}がその何個分かを求めます。$${a * k} ÷ ${a} = ${k}$`, { unit: '倍', fig: <Tapes label={`大きさを比べる図。${less}は ${a} ${unit}、${more}は ${a * k} ${unit}`} rows={[{ name: less, size: a, text: `${a} ${unit}` }, { name: more, size: a * k, text: `${a * k} ${unit}` }]} /> });
  },
  // もとの何倍かから、いまの大きさを出す
  (r) => {
    const k = r.int(3, 8);
    const [what, unit, a] = r.pick([['子犬の体重', 'g', r.int(4, 9) * 50], ['ヒマワリの高さ', 'cm', r.int(3, 6) * 5], ['貯金', '円', r.int(2, 9) * 100]] as [string, string, number][]);
    return num(`${what}は、はじめ ${amount(a, unit)}でした。いまは、はじめの ${k} 倍です。いまは何${unit === '円' ? '' : ' '}${unit}？`, a * k, `はじめの ${amount(a, unit)}を 1 と見ると、いまはその ${k} 個分です。$${a} × ${k} = ${a * k}$`, { unit, fig: <Tapes label={`はじめは ${a} ${unit}。いまは、はじめの ${k} 個分で、□ ${unit}`} rows={[{ name: 'はじめ', size: 1, text: `${a} ${unit}` }, { name: 'いま', size: k, cuts: k, text: `□ ${unit}` }]} /> });
  },
  // もとにする大きさへ戻る
  (r) => {
    const [a, k] = [r.int(4, 12), r.int(3, 9)];
    const [big, small, want, unit] = r.pick([['ビルの高さ', '木', '木の高さ', 'm'], ['水そうに入る水', 'バケツ', 'バケツに入る水', 'L'], ['大人のカメの重さ', '子どものカメ', '子どものカメの重さ', 'kg']]);
    return num(`${big}は ${a * k} ${unit} で、${small}の ${k} 倍です。${want}は？`, a, `${small}の ${k} 個分が ${a * k} ${unit} です。$□ × ${k} = ${a * k}$ なので、わり算で戻します。$${a * k} ÷ ${k} = ${a}$`, { unit });
  },
  // 差が同じでも、倍はちがう
  (r) => {
    const [k1, k2] = r.pick([[3, 2], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2]]);
    const price = r.pick([true, false]);
    const d = r.pick([5, 10, 20]) * (price ? 5 : 1);
    const [a, b] = [d * (k2 - 1), d * (k1 - 1)];
    const unit = price ? '円' : 'cm';
    const [win, lose] = r.shuffle(price ? ['にんじん', 'たまねぎ'] : ['A のゴム', 'B のゴム']);
    const more = amount(a * k1 - a, unit);
    const rows = [[win, a, a * k1], [lose, b, b * k2]].sort((p, q) => (p[0] < q[0] ? -1 : 1)).map(([name, from, to]) => [name, `${from} ${unit}`, `${to} ${unit}`]);
    return pick(price ? '野菜の値段が上がりました。もとの何倍かで比べると、上がり方が大きいのは？' : 'ゴムを引っぱりました。もとの何倍かで比べると、よく伸びたのは？', [win, lose, 'どちらも同じ'], `${win}は $${a * k1} ÷ ${a} = ${k1}$ (倍)、${lose}は $${b * k2} ÷ ${b} = ${k2}$ (倍) です。差はどちらも ${more}ですが、もとの大きさがちがうので、倍はちがいます。`, { fig: <Tab head={['', 'もと', price ? 'いま' : '伸びたあと']} rows={rows} /> });
  },
  // 何倍の何倍を、逆に戻る
  (r) => {
    const [p, q, a] = [r.int(2, 4), r.int(2, 3), r.int(3, 12)];
    const all = p * q;
    return num(`黄のリボンは ${a * all} cm で、青のリボンの ${q} 倍です。青は、赤の ${p} 倍です。赤のリボンは何 cm？`, a, `黄は、赤の ${p} 倍の、さらに ${q} 倍です。$${p} × ${q} = ${all}$ なので、赤の ${all} 倍が ${a * all} cm です。$${a * all} ÷ ${all} = ${a}$`, { unit: 'cm' });
  },
] satisfies Drill;
