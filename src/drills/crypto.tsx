import { lcm, num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { C, range, Svg, Tx } from '../lib/svg';
import { power } from '../plays/huge-powers';

/** [素数 p, 素数 q, 閉める鍵, 開ける鍵]。どの組でも、0 から pq − 1 までの数が、全部もとに戻る。閉める鍵は、p とも q ともちがう数 (同じだと、公開鍵に素数が見えてしまう) */
const KEYS = [[5, 11, 3, 7], [3, 17, 5, 13], [3, 19, 5, 11], [3, 19, 7, 13], [3, 23, 5, 9], [3, 29, 5, 17], [3, 31, 7, 13], [5, 17, 3, 11], [5, 23, 3, 15], [5, 23, 7, 19], [5, 29, 3, 19], [7, 19, 5, 11], [11, 17, 3, 27], [11, 17, 7, 23]];
/** 小さい数を破る問いに使う組。並びは KEYS と同じ */
const WEAK = [[5, 17, 3, 11], [5, 23, 3, 15], [5, 29, 3, 19], [7, 17, 5, 29], [7, 19, 5, 11], [7, 23, 5, 53], [7, 29, 5, 17], [11, 13, 7, 43], [11, 17, 3, 27], [11, 19, 7, 13], [11, 23, 3, 37]];

/** 送る数と鍵。閉めた数が、0 や 1 や、送る数のままになるものは除く */
const SENT = KEYS.flatMap(([p, q, e]) => range(2, 10).map((m) => ({ n: p * q, e, m }))).filter(({ n, e, m }) => m ** e > n && m ** e <= 1100 && ![0, 1, m].includes(m ** e % n));
/** 届いた暗号と鍵。rests は、暗号を 1 回、2 回、… と掛けた余り。終わりの 2 つを掛ければ、もとの数になる。もとの数が、表に見えているものは除く */
const GOT = KEYS.filter(([, , , d]) => d <= 11).flatMap(([p, q, e, d]) => range(2, 40).map((m) => {
  const [n, code] = [p * q, power(m, e, p * q)];
  return { n, d, m, code, rests: range(1, (d + 1) / 2).map((k) => power(code, k, n)) };
})).filter(({ n, m, rests }) => {
  const [a, b] = rests.slice(-2);
  return m < n && !rests.includes(m) && a > 1 && b > 1 && a * b > n && a * b <= 700;
});

const Rests = ({ list }: { list: number[] }) => <Tab head={['掛けた回数', ...range(1, list.length)]} rows={[['余り', ...list]]} />;

/** 送る人から受け取る人への流れ。アで閉めて、イで開ける */
const Flow = ({ from, to }: { from: string; to: string }) => (
  <Svg h={118} label={`${from} さんは、送る数をアの鍵で閉めて暗号にし、${to} さんへ送ります。${to} さんは、届いた暗号をイの鍵で開けて、もとの数に戻します`}>
    <Tx x={70} y={18} s={`${from} さん`} bold />
    <Tx x={270} y={18} s={`${to} さん`} bold />
    {['送る数', '暗号', 'もとの数'].map((s, i) => <g key={s}><rect x={4 + i * 130} y="46" width="72" height="36" rx="8" fill={C.blue} fill-opacity={i === 1 ? 0.25 : 0} stroke={C.blue} stroke-width="1.5" /><Tx x={40 + i * 130} y={69} s={s} /></g>)}
    {[['ア', '閉める'], ['イ', '開ける']].map(([s, act], i) => <g key={s}><path d={`M${79 + i * 130} 64h50m-8-6l8 6l-8 6`} fill="none" stroke={C.ink} stroke-width="2" /><Tx x={104 + i * 130} y={54} s={s} size={18} bold c="red" /><Tx x={104 + i * 130} y={86} s={act} size={13} /></g>)}
    <Tx x={170} y={108} s="途中で、だれかに見られるかもしれない" size={13} c="soft" />
  </Svg>
);

export default [
  // 閉める
  (r) => {
    const { n, e, m } = r.pick(SENT);
    const [all, code] = [m ** e, m ** e % n];
    return num(`公開鍵は ${n} と ${e} です。送る数を ${e} 乗して、${n} で割った余りが暗号になります。${m} の暗号は？`, code, `$${m}^${e} = ${all}$ です。$${all} = ${n} × ${(all - code) / n} + ${code}$ なので、余りは ${code} です。`);
  },
  // どちらの鍵を使うか
  (r) => {
    const [from, to] = r.shuffle(['A', 'B', 'C', 'D']);
    const shut = r.pick([true, false]);
    const [open, own] = [`${to} さんの公開鍵`, `${to} さんの秘密鍵`];
    return pick(`公開鍵はだれにでも見せ、秘密鍵は本人だけが持ちます。図は、${from} さんから ${to} さんへ、${to} さんだけが読めるように数を送る流れです。${shut ? 'ア' : 'イ'}に入る鍵は？`, [...(shut ? [open, own] : [own, open]), `${from} さんの公開鍵`, `${from} さんの秘密鍵`], shut
      ? `閉めるのは、だれでも使える ${open}です。それを開ける秘密鍵は ${to} さんだけが持っているので、ほかの人には読めません。`
      : `${open}で閉めた暗号は、${own}で開きます。それを持っているのは ${to} さんだけなので、ほかの人には読めません。`, { fig: <Flow from={from} to={to} /> });
  },
  // 開ける
  (r) => {
    const { n, d, m, code, rests } = r.pick(GOT);
    const [half, [a, b]] = [rests.length - 1, rests.slice(-2)];
    return num(`暗号は ${code} です。${code} を ${d} 回掛けて、${n} で割った余りが、もとの数です (開ける鍵は ${d})。表は、${code} を何回か掛けて、${n} で割った余りです。もとの数は？`, m, `$${d} = ${half} + ${half + 1}$ なので、${half} 回の ${a} と ${half + 1} 回の ${b} を掛けます。$${a} × ${b} = ${a * b}$、$${a * b} = ${n} × ${(a * b - m) / n} + ${m}$ なので、もとの数は ${m} です。`, { fig: <Rests list={rests} /> });
  },
  // 開ける鍵を作る
  (r) => {
    const [p, q, e, d] = r.pick(KEYS.filter(([p, q, e, d]) => (e * d - 1) / lcm(p - 1, q - 1) < 5));
    const both = lcm(p - 1, q - 1);
    const times = (e * d - 1) / both;
    const seen = range(1, Math.max(times, 2)).map((k) => both * k + 1).join(', ');
    return num(`$${p * q} = ${p} × ${q}$ で、閉める鍵は ${e} です。開ける鍵は、${e} を掛けると、$${p} − 1 = ${p - 1}$ で割っても $${q} − 1 = ${q - 1}$ で割っても 1 余る、いちばん小さい正の数です。いくつ？`, d, `${p - 1} でも ${q - 1} でも割り切れる、いちばん小さい正の数は ${both} です。その倍数に 1 を足した ${seen}, … のうち、${e} の倍数は ${e * d} が最初です。$${e * d} ÷ ${e} = ${d}$ なので、開ける鍵は ${d} です。`);
  },
  // 小さい数は、すぐに破れる
  (r) => {
    const [p, q, e, d] = r.pick(WEAK);
    return num(`公開鍵は ${p * q} と ${e} です。開ける鍵は、${p * q} を 2 つの素数の積に分けて作ります。その 2 つの素数は？`, [p, q], `小さい素数から順に割っていくと、$${p * q} = ${p} × ${q}$ と分かります。すると、${e} を掛けて、${p - 1} で割っても ${q - 1} で割っても 1 余る ${d} が、開ける鍵だと計算できます。数が小さいと、だれでも作れます。`, { parts: [['小さいほう'], ['大きいほう']] });
  },
] satisfies Drill;
