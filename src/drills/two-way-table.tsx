import { num, pick, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';

/** 2 つの見方。cells は [どちらも, a だけ, b だけ, どちらでもない] の人、all は [a の人, b の人]、not は a でない人 */
const TOPICS = [
  { what: '犬と猫が好きか', names: ['犬', '猫'], a: ['犬が好き', '犬は苦手'], b: ['猫が好き', '猫は苦手'], cells: ['犬も猫も好きな人', '犬だけ好きな人', '猫だけ好きな人', '犬も猫も苦手な人'], all: ['犬が好きな人', '猫が好きな人'], not: '犬が苦手な人', marks: '○ は好き、× は苦手' },
  { what: '海と山が好きか', names: ['海', '山'], a: ['海が好き', '海は苦手'], b: ['山が好き', '山は苦手'], cells: ['海も山も好きな人', '海だけ好きな人', '山だけ好きな人', '海も山も苦手な人'], all: ['海が好きな人', '山が好きな人'], not: '海が苦手な人', marks: '○ は好き、× は苦手' },
  { what: '兄と弟がいるか', names: ['兄', '弟'], a: ['兄がいる', '兄はいない'], b: ['弟がいる', '弟はいない'], cells: ['兄も弟もいる人', '兄だけいる人', '弟だけいる人', '兄も弟もいない人'], all: ['兄がいる人', '弟がいる人'], not: '兄がいない人', marks: '○ はいる、× はいない' },
];
/** 4 つのますの人数と、合計 */
const make = (r: Rand) => {
  const [both, onlyA, onlyB, none] = [r.int(3, 9), r.int(3, 9), r.int(3, 9), r.int(2, 6)];
  return { ...r.pick(TOPICS), both, onlyA, onlyB, none, A: both + onlyA, B: both + onlyB, notA: onlyB + none, total: both + onlyA + onlyB + none };
};
/** ますの番号から、[行, 列] */
const AT = [[0, 0], [0, 1], [1, 0], [1, 1]];
/** 全部うまった表。red は、赤くするますの番号 */
const whole = (t: ReturnType<typeof make>, red?: number) => {
  const [i, j] = AT[red ?? 0];
  return (
    <Tab head={['', ...t.b, '合計']} hi={red === undefined ? [] : [[i, j + 1]]} label={`${t.what}の表${red === undefined ? '' : `。赤いますは、「${t.a[i]}」の行と「${t.b[j]}」の列が交わる所`}`} rows={[[t.a[0], t.both, t.onlyA, t.A], [t.a[1], t.onlyB, t.none, t.notA], ['合計', t.B, t.onlyA + t.none, t.total]]} />
  );
};

export default [
  // 交わるますと、合計を読む
  (r) => {
    const t = make(r);
    const k = r.int(0, 5);
    const start = `${t.total} 人に、${t.what}を聞きました。`;
    if (k > 3) {
      const [name, line, only, sum] = k === 4 ? [t.all[0], `「${t.a[0]}」の行`, t.onlyA, t.A] : [t.all[1], `「${t.b[0]}」の列`, t.onlyB, t.B];
      return num(`${start}${name}は、全部で何人？`, sum, `${line}の、合計を見ます。${t.cells[0]}と、${t.cells[k - 3]}を合わせた数です。$${t.both} + ${only} = ${sum}$`, { unit: '人', fig: whole(t) });
    }
    const v = [t.both, t.onlyA, t.onlyB, t.none][k];
    return num(`${start}${t.cells[k]}は何人？`, v, `「${t.a[AT[k][0]]}」の行と、「${t.b[AT[k][1]]}」の列が交わるますを見ます。${v} 人です。`, { unit: '人', fig: whole(t) });
  },
  // 空いた所をうめる
  (r) => {
    const t = make(r);
    const first = r.pick([true, false]);
    const rows = first
      ? [[t.a[0], t.both, '', t.A], [t.a[1], '', '□', ''], ['合計', t.B, '', t.total]]
      : [[t.a[0], '', t.onlyA, t.A], [t.a[1], '□', t.none, ''], ['合計', '', '', t.total]];
    const why = first
      ? `${t.not}は $${t.total} − ${t.A} = ${t.notA}$ 人、${t.cells[2]}は $${t.B} − ${t.both} = ${t.onlyB}$ 人です。$${t.notA} − ${t.onlyB} = ${t.none}$`
      : `${t.not}は $${t.total} − ${t.A} = ${t.notA}$ 人です。そこから、${t.cells[3]}の ${t.none} 人を引きます。$${t.notA} − ${t.none} = ${t.onlyB}$`;
    return num(`${t.what}を調べた表です。空いた所を考えると、□ に入る数は？`, first ? t.none : t.onlyB, why, { unit: '人', fig: <Tab head={['', ...t.b, '合計']} rows={rows} label={`${t.what}の表。空いた所がある`} /> });
  },
  // 1 人ずつの記録から数える
  (r) => {
    const t = r.pick(TOPICS);
    const k = r.int(0, 3);
    const kinds = r.shuffle([0, 1, 2, 3, k, r.int(0, 3), r.int(0, 3)]);
    const who = kinds.flatMap((v, i) => (v === k ? [i + 1] : []));
    const mark = (on: boolean) => (on ? '○' : '×');
    return num(`7 人の記録です。${t.marks}の印です。${t.cells[k]}は何人？`, who.length, `${t.names[0]}が ${mark(k < 2)}、${t.names[1]}が ${mark(k % 2 === 0)} の人を、1 番から順に、もれなく数えます。${who.join('、')} 番の ${who.length} 人です。`, { unit: '人', fig: <Tab head={['番号', ...kinds.map((_, i) => i + 1)]} rows={[[t.names[0], ...kinds.map((v) => mark(v < 2))], [t.names[1], ...kinds.map((v) => mark(v % 2 === 0))]]} label="1 人ずつの記録" /> });
  },
  // ますの意味
  (r) => {
    const t = make(r);
    const k = r.int(0, 3);
    const [i, j] = AT[k];
    return pick(`${t.what}を調べた表です。赤いますの ${[t.both, t.onlyA, t.onlyB, t.none][k]} は、どんな人の数？`, [t.cells[k], ...t.cells.filter((_, c) => c !== k)], `左を見ると「${t.a[i]}」、上を見ると「${t.b[j]}」です。両方に当てはまる、${t.cells[k]}の数です。`, { fig: whole(t, k) });
  },
  // 文から表を作る
  (r) => {
    const t = make(r);
    return num(`${t.total} 人のうち、${t.all[0]}は ${t.A} 人、${t.all[1]}は ${t.B} 人、${t.cells[3]}は ${t.none} 人です。${t.cells[0]}は何人？`, t.both, `表にして考えます。${t.not}は $${t.total} − ${t.A} = ${t.notA}$、そのうち${t.cells[2]}は $${t.notA} − ${t.none} = ${t.onlyB}$ です。$${t.B} − ${t.onlyB} = ${t.both}$`, { unit: '人' });
  },
] satisfies Drill;
