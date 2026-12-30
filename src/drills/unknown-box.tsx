import { num, pick, type Drill } from '../lib/drill';
import { C, range, Svg, Tx } from '../lib/svg';

/** テープの図。上が全体、下がその中身。同じ大きさの □ が並ぶときは times に数を書く */
function Tape({ all, part, times, unit }: { all: number; part?: number; times?: number; unit: string }) {
  const [left, wide] = [20, 300];
  const u = unit === 'm' ? 'm ' : unit; // 読み上げの文で、英字の後ろは 1 字あける
  const cut = times ? 0 : 168; // □ の幅。答えが分からないように、いつも同じ所で分ける
  const blocks: [x: number, w: number, s: string][] = times ? range(0, times - 1).map((i) => [left + (wide / times) * i, wide / times, '□']) : [[left, cut, `□ ${unit}`], [left + cut, wide - cut, `${part} ${unit}`]];
  return (
    <Svg h={96} label={times ? `テープの図。全体は ${all} ${unit}。同じ大きさの □ ${u}が ${times} つ並ぶ` : `テープの図。全体は ${all} ${unit}。その中身は、□ ${u}と ${part} ${unit}`}>
      <path d={`M${left} 30v-8H${left + wide}v8`} fill="none" stroke={C.soft} stroke-width="1.500" />
      <Tx x={left + wide / 2} y={16} s={`${all} ${unit}`} size={15} bold />
      {blocks.map(([x, w, s], i) => (
        <g key={i}>
          <rect x={x} y="38" width={w} height="44" fill={s.startsWith('□') ? C.red : C.blue} fill-opacity=".18" stroke={C.ink} stroke-width="1.500" />
          <Tx x={x + w / 2} y={66} s={s} size={16} bold />
        </g>
      ))}
    </Svg>
  );
}

export default [
  // 式の □ に入る数
  (r) => {
    const [a, b] = [r.int(6, 40), r.int(4, 19)];
    return r.pick([true, false])
      ? num(`$□ + ${b} = ${a + b}$ の □ に入る数は？`, a, `□ に ${b} を足すと ${a + b} なので、□ は ${a + b} から ${b} を引いた数です。$${a + b} − ${b} = ${a}$`)
      : num(`$□ − ${b} = ${a}$ の □ に入る数は？`, a + b, `□ から ${b} を取ると ${a} 残るので、もとの □ は 2 つを合わせた数です。$${a} + ${b} = ${a + b}$`);
  },
  // お話を、出てくる順に式にする
  (r) => {
    const kind = r.int(0, 3);
    const [a, b, k] = [r.int(9, 30), r.int(4, 8), r.int(3, 9)];
    const [ask, ok, bad, how] = [
      [`色紙が □ 枚ありました。${b} 枚もらったので、${a + b} 枚になりました。`, `□ + ${b} = ${a + b}`, [`□ − ${b} = ${a + b}`, `□ + ${a + b} = ${b}`], 'もらったので、足します'],
      [`あめが □ 個ありました。${b} 個食べたので、残りは ${a} 個です。`, `□ − ${b} = ${a}`, [`□ + ${b} = ${a}`, `${b} − □ = ${a}`], '食べて減ったので、引きます'],
      [`クッキーを □ 個ずつ、${b} 箱に入れました。クッキーは全部で ${b * k} 個です。`, `□ × ${b} = ${b * k}`, [`□ + ${b} = ${b * k}`, `□ ÷ ${b} = ${b * k}`], '同じ数ずつが何箱分かなので、掛けます'],
      [`□ 本の鉛筆を、${b} 人で同じ数ずつ分けました。1 人分は ${k} 本です。`, `□ ÷ ${b} = ${k}`, [`□ × ${b} = ${k}`, `□ − ${b} = ${k}`], '同じ数ずつ分けたので、割ります'],
    ][kind] as [string, string, string[], string];
    return pick(`${ask}お話のとおりの式は？`, [ok, ...bad].map((s) => `$${s}$`), `${how}。お話に出てくる順に書くと、$${ok}$ です。`);
  },
  // かけ算・わり算の □。文章から式を立てて求める
  (r) => {
    const [a, b] = [r.int(3, 9), r.int(3, 9)];
    const all = a * b;
    if (r.pick([true, false])) {
      const [thing, box, u] = r.pick([['ボール', '箱', '個'], ['花', '束', '本'], ['カード', '袋', '枚']] as const);
      return num(`${thing}を □ ${u}ずつ ${b} ${box}にすると、全部で ${all} ${u}でした。□ に入る数は？`, a, `式は $□ × ${b} = ${all}$ です。□ は、${all} を ${b} で割った数なので、$${all} ÷ ${b} = ${a}$`);
    }
    return num(`□ cm のテープを、同じ長さに ${b} つに切ると、1 つが ${a} cm でした。□ に入る数は？`, all, `式は $□ ÷ ${b} = ${a}$ です。${a} cm が ${b} つで、もとの長さになるので、$${a} × ${b} = ${all}$`);
  },
  // 図に合う式を選ぶ
  (r) => {
    const unit = r.pick(['個', '枚', '本', 'm']);
    if (r.pick([true, false])) {
      const [k, one] = [r.int(3, 5), r.int(4, 9)];
      return pick('図に合う式は？', [`$□ × ${k} = ${k * one}$`, `$□ + ${k} = ${k * one}$`, `$□ ÷ ${k} = ${k * one}$`], `同じ大きさの □ が ${k} つ並んで、全体が ${k * one} です。$□ × ${k} = ${k * one}$`, { fig: <Tape all={k * one} times={k} unit={unit} /> });
    }
    const [a, b] = [r.int(9, 25), r.int(4, 8)];
    return pick('図に合う式は？', [`$□ + ${b} = ${a + b}$`, `$□ − ${b} = ${a + b}$`, `$□ + ${a + b} = ${b}$`], `□ と ${b} を合わせると、全体の ${a + b} になります。$□ + ${b} = ${a + b}$`, { fig: <Tape all={a + b} part={b} unit={unit} /> });
  },
  // まちがえた計算から、もとの数に戻る
  (r) => {
    const [a, b] = [r.int(15, 40), r.int(3, 9)];
    return r.pick([true, false])
      ? num(`ある数に ${b} を足すところを、まちがえて引いたので、${a - b} になりました。正しい答えは？`, a + b, `ある数を □ とすると、$□ − ${b} = ${a - b}$ なので、□ は ${a} です。正しい答えは $${a} + ${b} = ${a + b}$`)
      : num(`ある数から ${b} を引くところを、まちがえて足したので、${a + b} になりました。正しい答えは？`, a - b, `ある数を □ とすると、$□ + ${b} = ${a + b}$ なので、□ は ${a} です。正しい答えは $${a} − ${b} = ${a - b}$`);
  },
] satisfies Drill;
