import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { C, range, Svg, Tx } from '../lib/svg';
import { french, kanji } from '../plays/twelve-and-twenty';

/** 言葉の部品と、表す数の表 */
const Parts = ({ parts }: { parts: [word: string, value: number][] }) => (
  <Tab head={['言葉', ...parts.map(([s]) => s)]} rows={[['表す数', ...parts.map(([, v]) => v)]]} label={`言葉と、表す数の表。${parts.map(([s, v]) => `${s} は ${v}`).join('、')}`} />
);
/** 作った言葉の、まとまり 1 つ分の図 */
const Unit = ({ word, size }: { word: string; size: number }) => (
  <Svg w={size * 16 + 100} h={36} label={`丸を ${size} 個囲んだ図。これが 1 つの「${word}」`}>
    <rect x="6" y="6" width={size * 16 + 8} height="24" rx="12" fill={C.blue} fill-opacity="0.14" stroke={C.blue} stroke-width="1.500" />
    {range(1, size).map((i) => <circle key={i} cx={2 + i * 16} cy="18" r="5" fill={C.blue} />)}
    <Tx x={size * 16 + 24} y={23} s={`= 1 ${word}`} at="start" bold c="blue" />
  </Svg>
);
/** まとまりの名前と、大きさ。数を 1 つずつ言えるのは、まとまりより 1 小さい数まで */
const UNITS: [name: string, size: number][] = [['手', 5], ['箱', 6], ['週', 7], ['ダース', 12]];

export default [
  // 前に付けるか、後ろに付けるか
  (r) => {
    const [unit, k] = [r.pick([10, 100]), r.int(2, 9)];
    const [front, back] = [k * unit, unit + k];
    return num(`「${kanji(front)}」は、「${kanji(back)}」より、いくつ大きい？`, front - back, `${kanji(front)}は、${kanji(k)}が前なので、掛けて $${k} × ${unit} = ${front}$ です。${kanji(back)}は、${kanji(k)}が後ろなので、足して $${unit} + ${k} = ${back}$ です。$${front} − ${back} = ${front - back}$ です。`);
  },
  // 言葉と式
  (r) => {
    const [a, b, c] = r.some(3, 2, 9);
    if (r.int(0, 2)) {
      const last = r.pick([0, c]);
      const calc = (p: string, q: string) => `$${a} ${p} 100 + ${b} ${q} 10${last ? ` + ${last}` : ''}$`;
      const all = a * 100 + b * 10 + last;
      return pick(`「${kanji(all)}」の表す数を、式で書くと？`, [calc('×', '×'), calc('×', '+'), calc('+', '×'), calc('+', '+')], `百の前の${kanji(a)}と、十の前の${kanji(b)}は、どちらも掛けます。${last ? `終わりの${kanji(last)}は、足します。` : ''}$${a} × 100 + ${b} × 10${last ? ` + ${last}` : ''} = ${all}$ です。`);
    }
    const ten = r.pick([true, false]);
    const words = [a * 100 + b * 10, a * 100 + b, b * 100 + a, 100 + a * 10 + b].map(kanji);
    const [right, wrong] = ten ? [words[0], words[1]] : [words[1], words[0]];
    return pick(`$${a} × 100 + ${b}${ten ? ' × 10' : ''}$ の答えを、言葉で言うと？`, [right, wrong, words[2], words[3]], `100 が ${a} つなので、${kanji(a)}を百の前に付けて「${kanji(a * 100)}」です。${ten ? `10 が ${b} つなので、${kanji(b)}を十の前に付けて「${kanji(b * 10)}」です。合わせて` : `${b} は足すので、その後ろに付けて`}「${right}」です。`);
  },
  // フランス語の 70 台・80 台・90 台
  (r) => {
    const [high, back] = [r.int(0, 2) > 0, r.int(0, 2) === 0];
    const [base, word] = high ? [80, 'quatre-vingt'] : [60, 'soixante'];
    const rest = high ? r.int(1, 19) : r.int(12, 19);
    const parts: [string, number][] = high ? [['quatre', 4], ['vingt', 20]] : [['soixante', 60]];
    const rule = `フランスで使う数の言葉です。${high ? 'vingt の前の数は掛け、後ろの数は足します' : 'soixante の後ろの数は、足します'}。`;
    const first = high ? `${word} は $4 × 20 = 80$ です。` : 'soixante は 60 です。';
    if (back) return num(`${rule}${base + rest} は「${word}-□」です。□ に入る言葉の表す数は？`, rest, `${first}$${base + rest} − ${base} = ${rest}$ なので、${rest} を表す ${french(rest)} が入ります。`, { fig: <Parts parts={parts} /> });
    return num(`${rule}「${word}-${french(rest)}」は、いくつ？`, base + rest, `${first}${french(rest)} の ${rest} を足して、$${base} + ${rest} = ${base + rest}$ です。`, { fig: <Parts parts={[...parts, [french(rest), rest]]} /> });
  },
  // 10 でないまとまりで、言葉を作る
  (r) => {
    const [name, size] = r.pick(UNITS);
    const [a, b] = [r.int(2, 4), r.int(1, Math.min(size - 1, 9))];
    const all = a * size + b;
    const rule = `${size} のまとまりを「${name}」と呼ぶことにします。${name}の前の数は掛け、後ろの数は足します。`;
    const front = `${kanji(a)}${name}`;
    if (r.int(0, 2)) return num(`${rule}「${front}${kanji(b)}」は、いくつ？`, all, `前の${kanji(a)}を掛けて $${a} × ${size} = ${a * size}$、後ろの${kanji(b)}を足して $${a * size} + ${b} = ${all}$ です。`, { fig: <Unit word={name} size={size} /> });
    return num(`${rule}「${front}□」は ${all} です。□ に入る数は？`, b, `「${front}」は $${a} × ${size} = ${a * size}$ です。$${all} − ${a * size} = ${b}$ なので、後ろに付くのは ${b} です。`, { fig: <Unit word={name} size={size} /> });
  },
  // いくつまで言えるか、いくつ覚えればよいか
  (r) => {
    if (r.int(0, 1)) {
      const [name, size] = r.pick([...UNITS.slice(0, 3), ['十', 10] as [string, number]]);
      const top = size - 1;
      return num(`一から${kanji(top)}までと、${size} を表す「${name}」だけで、数を言います。「三${name}二」は $3 × ${size} + 2$ です。${name}は 1 回だけ使い、その前と後ろに 1 つずつ付けます (同じ数でもよい)。言える、いちばん大きい数は？`, top * size + top, `前も後ろも、いちばん大きい${kanji(top)}にします。「${kanji(top)}${name}${kanji(top)}」で、$${top} × ${size} + ${top} = ${top * size + top}$ です。`);
    }
    const all = r.pick([r.int(20, 99), r.int(200, 999)]);
    const names = all > 99 ? 11 : 10;
    return num(`1 から ${all} までの数は、一から九までと、十${all > 99 ? 'と百' : ''}だけで言えます。1 つずつちがう名前を付けるときと比べて、覚える名前は何個少ない？`, all - names, `1 つずつ付けると ${all} 個です。並べて作れば、一から九までの 9 個と、十${all > 99 ? 'と百の 2 個' : 'の 1 個'}で、${names} 個です。$${all} − ${names} = ${all - names}$ で、${all - names} 個少なくなります。`, { unit: '個' });
  },
] satisfies Drill;
