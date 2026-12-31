import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, wide, type Color } from '../lib/svg';

/** 数の言葉の部品。つづり、表す数、役。times はまとまりの前で掛ける数、unit はまとまり、rest は足す数 */
type Part = [form: string, value: number, role: 'times' | 'unit' | 'rest'];
type Name = { word: string; parts: Part[] };
const COLOR: Record<Part[2], Color> = { times: 'ink', unit: 'blue', rest: 'red' };

const DIGITS = ['', ...'一二三四五六七八九'];
/** 4 けたまでの数の、漢字での書き方。324 は三百二十四 */
export const kanji = (n: number) => ([[1000, '千'], [100, '百'], [10, '十'], [1, '']] as const).map(([size, name]) => {
  const d = Math.floor(n / size) % 10;
  return d ? (d > 1 || size === 1 ? DIGITS[d] : '') + name : '';
}).join('');
const japanese = (n: number): Name => {
  const [t, o] = [Math.floor(n / 10), n % 10];
  const parts: Part[] = [...(t > 1 ? [[DIGITS[t], t, 'times']] : []), ...(t ? [['十', 10, 'unit']] : []), ...(o ? [[DIGITS[o], o, 'rest']] : [])] as Part[];
  return { word: kanji(n), parts };
};

/** 1 から 12 まで */
const ENGLISH = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** -teen の前と、-ty の前に付く形。3 から 9 までと、2 から 9 まで */
const TEEN = ['thir', 'four', 'fif', 'six', 'seven', 'eigh', 'nine'];
const TY = ['twen', 'thir', 'for', 'fif', 'six', 'seven', 'eigh', 'nine'];
const english = (n: number): Name => {
  if (n < 13) return { word: ENGLISH[n], parts: [[ENGLISH[n], n, n === 10 ? 'unit' : 'rest']] };
  if (n < 20) return { word: `${TEEN[n - 13]}teen`, parts: [[TEEN[n - 13], n - 10, 'rest'], ['teen', 10, 'unit']] };
  const [t, o] = [Math.floor(n / 10), n % 10];
  return { word: `${TY[t - 2]}ty${o ? `-${ENGLISH[o]}` : ''}`, parts: [[TY[t - 2], t, 'times'], ['ty', 10, 'unit'], ...(o ? [[ENGLISH[o], o, 'rest'] as Part] : [])] };
};

/** 1 から 16 までと、20 から 60 までの 10 ごと。フランスで使う言い方 */
const FRENCH = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = ['vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
/** フランス語の 1 から 19 まで。17 からは、dix (10) に足す */
export const french = (n: number) => FRENCH[n] ?? `dix-${FRENCH[n - 10]}`;
/** 後ろに付く 0 から 19 までの部品 */
const tail = (n: number): Part[] => (n > 16 ? [['dix', 10, 'rest'], [french(n - 10), n - 10, 'rest']] : n ? [[french(n), n, 'rest']] : []);
const francais = (n: number): Name => {
  if (n < 17) return { word: french(n), parts: [[french(n), n, n === 10 ? 'unit' : 'rest']] };
  if (n < 20) return { word: french(n), parts: [['dix', 10, 'unit'], [french(n - 10), n - 10, 'rest']] };
  if (n >= 80) return { word: `quatre-vingt${n === 80 ? 's' : `-${french(n - 80)}`}`, parts: [['quatre', 4, 'times'], ['vingt', 20, 'unit'], ...tail(n - 80)] };
  const base = Math.min(Math.floor(n / 10), 6) * 10;
  const [name, o] = [TENS[base / 10 - 2], n - base];
  return { word: name + (o ? `${o === 1 || o === 11 ? ' et ' : '-'}${french(o)}` : ''), parts: [[name, base, 'unit'], ...tail(o)] };
};
const LANGS = [japanese, english, francais];

/** 言葉の順に、掛けるか足すかで結んだ計算 */
const sum = (parts: Part[]) => parts.map(([, v], i) => (i ? (parts[i - 1][2] === 'times' ? ' × ' : ' + ') : '') + v).join('');
/** まとまりに入る個数 */
const packed = (parts: Part[]) => parts.reduce((all, [, v, role], i) => all + (role === 'unit' ? v * (parts[i - 1]?.[2] === 'times' ? parts[i - 1][1] : 1) : 0), 0);

/** i 番目の丸の場所。1 段に 20 個で、真ん中を少しあける */
const at = (i: number) => [20 + (i % 20) * 15 + (i % 20 > 9 ? 15 : 0), 108 + Math.floor(i / 20) * 21];

export default play({
  switches: [{ key: 'lang', name: '言葉', opts: ['日本語', '英語', 'フランス語'] }],
  sliders: [{ key: 'n', name: '数', min: 1, max: 99, start: 97 }],
  draw: ({ lang, n }) => {
    const { word, parts } = LANGS[lang](n);
    const size = lang === 2 && n >= 80 ? 20 : 10;
    const inside = packed(parts);
    const [form, gap] = [lang ? 17 : 21, 22];
    const widths = parts.map(([s]) => Math.max(40, r1(wide(s, form) + 18)));
    const left = widths.map((_, i) => 12 + widths.slice(0, i).reduce((all, w) => all + w + gap, 0));
    return (
      <Svg h={226} label={`${n} 個の丸と、${['日本語', '英語', 'フランスで使う言い方'][lang]}の ${word}。言葉を分けると、${parts.map(([s, v]) => `${s} は ${v}`).join('、')}。${inside ? `青い枠は ${size} 個のまとまりで、${inside / size} つ` : '青い枠は無い'}。枠に入れない赤い丸は ${n - inside} 個`}>
        <Tx x={12} y={27} s={n} at="start" size={25} bold />
        <Tx x={54} y={27} s={word} at="start" size={lang ? 21 : 25} bold />
        {parts.map(([s, v, role], i) => (
          <g key={i}>
            {i > 0 && <Tx x={left[i] - gap / 2} y={67} s={parts[i - 1][2] === 'times' ? '×' : '+'} size={18} />}
            <rect x={left[i]} y="40" width={widths[i]} height="46" rx="6" fill={C[COLOR[role]]} fill-opacity="0.1" stroke={C[COLOR[role]]} stroke-width="1.500" />
            <Tx x={left[i] + widths[i] / 2} y={63} s={s} size={form} bold c={COLOR[role]} />
            <Tx x={left[i] + widths[i] / 2} y={80} s={v} size={13} c={COLOR[role]} />
          </g>
        ))}
        {range(0, inside / size - 1).map((k) => <rect key={k} x={at(k * size)[0] - 8} y={at(k * size)[1] - 8.5} width={size === 20 ? 316 : 151} height="17" rx="8.500" fill={C.blue} fill-opacity="0.14" stroke={C.blue} stroke-width="1.500" />)}
        {range(0, 99).map((i) => <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={i < n ? 4.5 : 1.5} fill={C[i < inside ? 'blue' : i < n ? 'red' : 'soft']} fill-opacity={i < n ? 1 : 0.5} />)}
        <Tx x={12} y={218} s={`青い枠 = ${size} のまとまり`} at="start" size={12.500} bold c="blue" />
        <Tx x={328} y={218} s="赤い丸 = 枠に入れない数" at="end" size={12.500} bold c="red" />
      </Svg>
    );
  },
  say: ({ lang, n }) => {
    const { word, parts } = LANGS[lang](n);
    const [t, o] = [Math.floor(n / 10), n % 10];
    const calc = `$${sum(parts)} = ${n}$ です。`;
    if (lang === 0) {
      if (!t) return `${n} は「${word}」。一から九までは、1 つずつちがう名前です。`;
      if (t === 1) return o ? `${n} は「${word}」。十の後ろの${kanji(o)}は、足します。${calc}` : '10 は「十」。10 のまとまりの名前です。';
      return `${n} は「${word}」。${o ? `前の${kanji(t)}は掛け、後ろの${kanji(o)}は足します` : `十の前の${kanji(t)}は、掛けます`}。${calc}`;
    }
    if (lang === 1) {
      if (n < 13) return `${n} は ${word}。1 から 12 までは、1 つずつちがう名前です。`;
      const [[a, x], [b]] = parts;
      return `${n} は ${word}。${a} は ${x}、${b} は 10 を表します。${calc}`;
    }
    const head = `フランスで使う言い方では、${n} は ${word}。`;
    if (n < 17) return `${head}1 から 16 までは、1 つずつちがう名前です。`;
    if (parts.length === 1) return `${head}20、30、40、50、60 にも、1 つずつちがう名前があります。`;
    return `${head}${parts.map(([s, v]) => `${s} は ${v}`).join('、')}。${calc}`;
  },
});
