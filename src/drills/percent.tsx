import { Band } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { Geo, poly, seg, Tab, txt } from '../lib/shapes';
import { range } from '../lib/svg';

/** [もとにする量, 百分率]。比べる量が整数になる組 */
const PAIRS = [20, 25, 40, 50, 80].flatMap((whole) => range(15, 95, 5).filter((p) => (whole * p) % 100 === 0).map((p) => [whole, p]));
const ASKED = [
  (whole: number, part: number) => `シュートを ${whole} 本打って、${part} 本入りました。入った割合は何 %？`,
  (whole: number, part: number) => `定員 ${whole} 人のバスに、${part} 人乗っています。乗っている人は、定員の何 %？`,
  (whole: number, part: number) => `くじが ${whole} 本あります。当たりは ${part} 本です。当たりの割合は何 %？`,
];
const VOTES = [
  { what: '好きな給食', names: ['カレー', 'からあげ', 'ラーメン', 'その他'] },
  { what: '好きな教科', names: ['体育', '算数', '図工', 'その他'] },
  { what: '好きな季節', names: ['春', '夏', '秋', '冬'] },
];
const SHARES = [[40, 30, 20, 10], [35, 30, 20, 15], [45, 25, 20, 10], [40, 25, 20, 15], [50, 25, 15, 10]];
const WHOLES = [
  { unit: 'さつ', ask: (part: number, p: number) => `小説が ${part} さつあります。これは、図書館の本の ${p}% です。本は全部で何さつ？` },
  { unit: '円', ask: (part: number, p: number) => `定価の ${p}% に当たる、${part} 円で買いました。定価は何円？` },
  { unit: '人', ask: (part: number, p: number) => `バスに乗れる人数の ${p}% に当たる、${part} 人が乗っています。何人まで乗れる？`, small: true },
];
/** 2 本の数直線。上が量、下が割合。割合 rate の所が part、1 の所が □ */
const twin = (rate: number, part: number, unit: string) => (
  <Geo box={[0, 0, 20, 4]} max={120} label={`2 本の数直線。割合が ${n(rate)} の所は ${part} ${unit}、割合が 1 の所は □ ${unit}`} items={[
    poly([[0, 1.2], [18 * rate, 1.2], [18 * rate, 2.8], [0, 2.8]], { c: 'red', fill: 'red' }),
    seg([0, 2.8], [20, 2.8], { c: 'blue' }),
    seg([0, 1.2], [20, 1.2], { c: 'blue' }),
    ...[[0, '0', '0'], [18 * rate, `${part} ${unit}`, n(rate)], [18, `□ ${unit}`, '1']].flatMap(([x, up, low]) => [seg([+x, 1.2], [+x, 2.8], { w: 1.5 }), txt([+x, 3.7], String(up)), txt([+x, 0.3], String(low))]),
  ]} />
);

export default [
  // 比べる量 ÷ もとにする量
  (r) => {
    const [whole, p] = r.pick(PAIRS);
    const part = (whole * p) / 100;
    return num(r.pick(ASKED)(whole, part), p, `割合は、もとにする量を 1 と見た大きさです。$${part} ÷ ${whole} = ${n(p / 100)}$。0.01 が 1% なので、${p}% です。`, { unit: '%' });
  },
  // 入った数の多い人が、よく入ったとはいえない
  (r) => {
    const same = r.int(1, 6) === 1;
    const [few, many] = r.pick([[10, 20], [20, 25], [20, 40], [25, 50], [20, 50], [40, 50]]);
    const fits = (whole: number) => range(20, 90, 5).filter((p) => (whole * p) % 100 === 0);
    const low = r.pick(fits(many).filter((p) => (same ? fits(few).includes(p) : fits(few).some((q) => q > p && few * q < many * p))));
    const high = same ? low : r.pick(fits(few).filter((q) => q > low && few * q < many * low));
    const [a, b] = r.shuffle([[few, high], [many, low]]);
    const [x, y] = [a, b].map(([whole, p]) => (whole * p) / 100);
    return pick('シュートがよく入ったといえるのは、どちら？ 割合で比べます。', ['A さん', 'B さん', 'どちらも同じ'], `A さんは $${x} ÷ ${a[0]} = ${n(a[1] / 100)}$、B さんは $${y} ÷ ${b[0]} = ${n(b[1] / 100)}$。${same ? '割合は同じです。' : `割合の大きい、${a[1] > b[1] ? 'A' : 'B'} さんです。`}`, {
      keep: same ? 2 : a[1] > b[1] ? 0 : 1,
      fig: <Tab head={['', '打った数', '入った数']} rows={[['A さん', a[0], x], ['B さん', b[0], y]]} label={`打った数と入った数。A さんは ${a[0]} 本打って ${x} 本、B さんは ${b[0]} 本打って ${y} 本`} />,
    });
  },
  // 帯グラフの割合から、人数を出す
  (r) => {
    const { what, names } = r.pick(VOTES);
    const parts = r.pick(SHARES).map((p, i): [string, number] => [names[i], p]);
    const whole = r.pick([200, 300, 400, 500]);
    const [name, p] = parts[r.int(0, 2)];
    return num(`${whole} 人に、${what}を聞きました。${name}と答えた人は何人？`, (whole * p) / 100, `もとにする量 × 割合 で求めます。${p}% は ${n(p / 100)} なので、$${whole} × ${n(p / 100)} = ${n((whole * p) / 100)}$`, { unit: '人', fig: <Band rows={[{ parts }]} /> });
  },
  // 歩合の割引
  (r) => {
    const [d, price, thing] = [r.int(1, 4), r.int(6, 30) * 100, r.pick(['シャツ', 'くつ', 'かばん', 'ぼうし'])];
    return num(`${price} 円の${thing}が、${d} 割引です。代金は何円？`, (price * (10 - d)) / 10, `${d} 割は ${n(d / 10)} なので、もとの値段の $1 − ${n(d / 10)} = ${n(1 - d / 10)}$ をはらいます。$${price} × ${n(1 - d / 10)} = ${n((price * (10 - d)) / 10)}$`, { unit: '円' });
  },
  // 比べる量と割合から、もとにする量へ戻る
  (r) => {
    const { unit, ask, small } = r.pick(WHOLES);
    const p = r.pick([20, 30, 40, 60, 70, 80]);
    const whole = small ? r.pick([40, 50, 60, 80]) : r.int(3, 18) * 50;
    const part = (whole * p) / 100;
    return num(ask(part, p), whole, `もとにする量を □ とすると、$□ × ${n(p / 100)} = ${part}$ です。$${part} ÷ ${n(p / 100)} = ${whole}$`, { unit, fig: twin(p / 100, part, unit) });
  },
] satisfies Drill;
