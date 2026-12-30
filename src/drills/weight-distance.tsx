import { num, pick, type Drill } from '../lib/drill';
import { Dial } from '../lib/shapes';
import { C, Svg, Tx } from '../lib/svg';

/** 1000 をこえる数を、2 つの単位で言う */
const both = (v: number, big: string, small: string) => [v >= 1000 ? `${Math.floor(v / 1000)} ${big}` : '', v % 1000 ? `${v % 1000} ${small}` : ''].filter(Boolean).join(' ');

/** 家から学校を通って、図書館まで行く道。長いほうの道が長く見えるように、学校を寄せる */
function Route({ a, b }: { a: number; b: number }) {
  const x = Math.round(170 + (60 * (a - b)) / (a + b));
  const spots: [x: number, y: number, name: string][] = [[36, 92, '家'], [x, 40, '学校'], [304, 92, '図書館']];
  return (
    <Svg h={126} label={`道の図。家から学校まで ${both(a, 'km', 'm')}、学校から図書館まで ${both(b, 'km', 'm')}`}>
      <path d={`M36 92L${x} 40L304 92`} fill="none" stroke={C.blue} stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />
      {spots.map(([cx, cy, name], i) => <g key={name}><circle cx={cx} cy={cy} r="7" fill={C.red} /><Tx x={cx} y={i === 1 ? cy - 16 : cy + 26} s={name} size={15} bold /></g>)}
      <Tx x={(36 + x) / 2 - 14} y={52} s={both(a, 'km', 'm')} at="end" size={14} />
      <Tx x={(x + 304) / 2 + 14} y={52} s={both(b, 'km', 'm')} at="start" size={14} />
    </Svg>
  );
}

/** 単位を選ぶ問題。[文, 数, 正しい単位, ほかの単位, 考え方] */
const THINGS: [string, number, string, string[], string][] = [
  ['りんご 1 個の重さは、約', 300, 'g', ['kg', 't'], '300 kg だと、大人 5 人分ほどの重さになってしまいます。'],
  ['1 円玉 1 枚の重さは', 1, 'g', ['kg', 't'], '1 kg は 1000 g なので、1 円玉 1000 枚分の重さです。'],
  ['大きな袋に入った米の重さは', 10, 'kg', ['g', 't'], '10 g は 1 円玉 10 枚分、10 t は 10000 kg です。'],
  ['自転車の重さは、約', 15, 'kg', ['g', 't'], '15 g は 1 円玉 15 枚分、15 t は 15000 kg です。'],
  ['ゾウの体重は、約', 6, 't', ['kg', 'g'], '6 kg なら、人が手で持てる重さです。6 t は 6000 kg です。'],
  ['大きなダンプカーが運ぶ土の重さは、約', 10, 't', ['kg', 'g'], '10 kg なら、人が手で運べます。10 t は 10000 kg です。'],
  ['マラソンで走る道のりは、約', 42, 'km', ['m', 'cm'], '42 m なら、すぐに走り終わります。42 km は 42000 m です。'],
  ['富士山の高さは', 3776, 'm', ['km', 'cm'], '3776 cm だと、約 38 m しかありません。'],
  ['学校のプールの長さは', 25, 'm', ['cm', 'km'], '25 cm は、ノート 1 冊のたての長さほどです。'],
  ['1 時間歩いて進む道のりは、約', 4, 'km', ['m', 'cm'], '4 m なら、数歩で着きます。4 km は 4000 m です。'],
  ['教科書の厚さは、約', 8, 'mm', ['cm', 'm'], '8 cm だと、本を何冊も重ねた厚さになってしまいます。'],
];
const SCALES = ['1 kg まで量れるはかり', '4 kg まで量れるはかり', '100 kg まで量れるはかり'];
/** 道具を選ぶ問題。[問い, 選択肢 (先頭が正解), 考え方] */
const TOOLS: [string, string[], string][] = [
  ['木のみきのまわりの長さを測ります。合う道具は？', ['まきじゃく', '30 cm のものさし', 'はかり'], 'みきは丸いので、まっすぐなものさしは当てられません。まきじゃくなら、巻きつけて測れます。はかりは、重さを量る道具です。'],
  ['教室のたての長さを測ります。合う道具は？', ['まきじゃく', '30 cm のものさし', 'はかり'], '教室は 30 cm よりずっと長いので、長いまきじゃくを使います。はかりは、重さを量る道具です。'],
  ['重さが 600 g ぐらいの本を量ります。いちばん細かく分かる道具は？', [SCALES[0], SCALES[1], SCALES[2]], '600 g は 1 kg より軽いので、どのはかりでも量れます。軽い物用のはかりほど、1 目もりが小さく、細かく読めます。'],
  ['重さが 3 kg ぐらいのかばんを量ります。いちばん細かく分かる道具は？', [SCALES[1], SCALES[0], SCALES[2]], '1 kg までのはかりでは、量りきれません。残りの 2 つでは、4 kg までのはかりのほうが、1 目もりが小さく、細かく読めます。'],
  ['重さが 30 kg ぐらいの荷物を量ります。合う道具は？', [SCALES[2], SCALES[1], SCALES[0]], '1 kg までと 4 kg までのはかりでは、量りきれません。先に見当をつけてから、道具を選びます。'],
];

export default [
  // 単位をそろえる
  (r) => {
    const [k, m] = [r.int(1, 5), r.pick([r.int(1, 9) * 100, r.int(11, 99) * 10, r.int(1, 9) * 10])];
    const v = k * 1000 + m;
    const [big, small] = r.pick([['km', 'm'], ['kg', 'g']]);
    if (r.int(1, 4) === 1) return num(`${k} t は何 kg？`, k * 1000, `1 t は 1000 kg です。${k} t は 1000 kg が ${k} つなので、${k * 1000} kg です。`, { unit: 'kg' });
    return r.pick([true, false])
      ? num(`${k} ${big} ${m} ${small} は何 ${small}？`, v, `1 ${big} は 1000 ${small} なので、${k} ${big} は ${k * 1000} ${small} です。$${k * 1000} + ${m} = ${v}$`, { unit: small })
      : num(`${v} ${small} は何 ${big} 何 ${small}？`, [k, m], `1000 ${small} が 1 ${big} です。${v} は、1000 が ${k} つと ${m} なので、${k} ${big} ${m} ${small} です。`, { parts: [['', big], ['', small]] });
  },
  // はかりを読む
  (r) => {
    const [max, step, big] = r.pick([[1000, 10, 100], [2000, 20, 200], [4000, 50, 500]]);
    const [part, k] = [r.int(0, max / big - 1), r.int(1, big / step - 1)];
    const g = part * big + k * step;
    return num('はかりの針が指す重さは何 g？', g, `字の付いた目もりは ${big} g ごとで、その間が ${big / step} に分かれているので、1 目もりは ${step} g です。${part ? '' : 'いちばん上の '}${part * big} g から ${k} 目もり進んで、${g} g です。`, { unit: 'g', fig: <Dial g={g} max={max} step={step} big={big} /> });
  },
  // 道のりを足す
  (r) => {
    const k100 = r.int(2, 9);
    const [a, b] = [1000 + k100 * 100, r.int(2, 9, [10 - k100]) * 100]; // ちょうど何 km にはしない
    const extra = r.pick([0, 1000]);
    const all = a + b + extra;
    const [k, m] = [Math.floor(all / 1000), all % 1000];
    return num('家から学校を通って、図書館へ行く道のりは、何 km 何 m？', [k, m], `m の数を足すと、$${a % 1000} + ${b} = ${(a % 1000) + b}$ です。${(a % 1000) + b >= 1000 ? '1000 m を 1 km にくり上げて' : 'km の数と合わせて'}、${k} km ${m} m です。`, { parts: [['', 'km'], ['', 'm']], fig: <Route a={a} b={b + extra} /> });
  },
  // 合う単位や、合う道具を選ぶ
  (r) => {
    if (r.int(1, 3) === 1) return pick(...r.pick(TOOLS));
    const [text, v, ok, bad, how] = r.pick(THINGS);
    return pick(`${text} ${v} □ です。□ に合う単位は？`, [ok, ...bad], `${how}合う単位は ${ok} です。`);
  },
  // 入れ物の重さを引く
  (r) => {
    const [box, v] = [r.int(2, 6) * 50, r.int(14, 24, [20]) * 50];
    const all = box + v;
    const [thing, unit] = r.pick([['みかん', 'かご'], ['米', '袋'], ['砂', 'バケツ'], ['ぶどう', '箱']]);
    return num(`${unit}に${thing}を入れて量ると、${both(all, 'kg', 'g')} でした。${unit}だけの重さは ${box} g です。${thing}は何 g？`, v, `${all >= 1000 ? `${both(all, 'kg', 'g')} は ${all} g です。` : ''}全体から${unit}の重さを引きます。$${all} − ${box} = ${v}$`, { unit: 'g' });
  },
] satisfies Drill;
