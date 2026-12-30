import { num, pick, type Drill } from '../lib/drill';
import { Cups, Ruler } from '../lib/shapes';

/** [□ の前までの文, 正しい単位]。長さとかさ */
const LONG: [string, string][] = [['鉛筆の長さは 17', 'cm'], ['はがきの横の長さは 10', 'cm'], ['ノートの厚さは 4', 'mm'], ['米つぶの長さは 5', 'mm'], ['教室の横の長さは 8', 'm'], ['プールの長さは 25', 'm'], ['電柱の高さは 10', 'm']];
const FULL: [string, string][] = [['ふろの水のかさは 200', 'L'], ['バケツの水のかさは 8', 'L'], ['コップの水のかさは 2', 'dL'], ['小さいペットボトルのお茶は 5', 'dL'], ['小さい紙パックのジュースは 200', 'mL'], ['大さじ 1 ぱいの水は 15', 'mL']];

export default [
  (r) => {
    const [cm, mm] = [r.int(1, 9), r.int(1, 9)];
    return num('テープの長さは、何 cm 何 mm？', [cm, mm], `大きい目もりで ${cm} cm、そこから小さい目もりで ${mm} つ分です。小さい 1 目もりは 1 mm なので、${cm} cm ${mm} mm です。`, { parts: [['', 'cm'], ['', 'mm']], fig: <Ruler mm={cm * 10 + mm} max={100} /> });
  },
  (r) => {
    const [L, dL] = [r.int(1, 2), r.int(1, 9)];
    return num('1 つのますは、いっぱいで 1 L です。水は全部で何 L 何 dL？', [L, dL], `1 L は 10 dL なので、1 目もりは 1 dL です。いっぱいのますが ${L} つと、${dL} 目もり分で、${L} L ${dL} dL です。`, { parts: [['', 'L'], ['', 'dL']], fig: <Cups cups={[...Array.from({ length: L }, () => 10), dL]} max={10} step={1} big={5} unit="dL" /> });
  },
  // 単位をそろえる
  (r) => {
    const [a, b] = [r.int(2, 9), r.int(1, 9)];
    const [big, small, size, rest] = r.pick([['cm', 'mm', 10, b], ['L', 'dL', 10, b], ['m', 'cm', 100, b * 10], ['dL', 'mL', 100, b * 10], ['L', 'mL', 1000, b * 100]] as const);
    return num(`${a} ${big} ${rest} ${small} は、何 ${small}？`, a * size + rest, `1 ${big} は ${size} ${small} なので、${a} ${big} は ${a * size} ${small} です。$${a * size} + ${rest} = ${a * size + rest}$`, { unit: small });
  },
  (r) => {
    const [list, units] = r.pick([[LONG, ['mm', 'cm', 'm']], [FULL, ['mL', 'dL', 'L']]] as const);
    const [text, unit] = r.pick(list);
    const why = { mm: '1 mm は、ものさしのいちばん小さい目もりです。薄い物や、小さい物に使います。', cm: '1 cm は 10 mm です。手に持てるくらいの物の長さに使います。', m: '1 m は 100 cm です。大きな物や、離れた所までの長さに使います。', mL: '1 mL は、1 L を 1000 に分けた 1 つ分です。少しだけのかさに使います。', dL: '1 dL は、1 L を 10 に分けた 1 つ分です。コップに入るくらいのかさに使います。', L: '1 L は、大きい牛乳パック 1 本分です。たくさんのかさに使います。' }[unit]!;
    return pick(`${text} □ です。□ に合う単位は？`, [unit, ...units.filter((u) => u !== unit)], why);
  },
  // 単位ごとに足して、くり上げる
  (r) => {
    const b = r.int(3, 9);
    const d = r.int(3, 9, [10 - b]);
    const [a, c] = [r.int(1, 5), r.int(1, 4)];
    const [big, small, say] = r.pick([['cm', 'mm', (x: string, y: string) => `${x}のテープと ${y}のテープを、まっすぐつなぎます。全部で何 cm 何 mm？`], ['L', 'dL', (x: string, y: string) => `${x}の水に、${y}の水を足します。全部で何 L 何 dL？`]] as const);
    const [one, two] = [`${a} ${big} ${b} ${small} `, `${c} ${big} ${d} ${small} `];
    const up = b + d >= 10 ? 1 : 0;
    const rest = b + d - up * 10;
    return num(say(one, two), [a + c + up, rest], up ? `${small} どうしを足すと、$${b} + ${d} = ${b + d}$ です。10 ${small} を 1 ${big} にくり上げて、残りは ${rest} ${small}。${big} どうしは $${a} + ${c} + 1 = ${a + c + 1}$ です。` : `同じ単位どうしを足します。${big} は $${a} + ${c} = ${a + c}$、${small} は $${b} + ${d} = ${rest}$ です。`, { parts: [['', big], ['', small]] });
  },
] satisfies Drill;
