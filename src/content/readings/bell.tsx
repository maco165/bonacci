import { fig, h, type Doc } from '../../lib/reading';
import { C, r1, range, Svg, Tx } from '../../lib/svg';

const choose = (m: number, k: number): number => (k === 0 ? 1 : (choose(m, k - 1) * (m - k + 1)) / k);
/** 上から m 段目、右へ k 回はねた所の場所 */
const at = (m: number, k: number): [number, number] => [170 + (k - m / 2) * 56, 20 + m * 40];
const PATH: [number, number][] = [[0, 0], [1, 1], [2, 1], [3, 1], [4, 2]];
const [FLOOR, WIDE] = [128, 46];
const X = (z: number) => r1(170 + z * WIDE);
const Y = (z: number) => r1(FLOOR - Math.exp((-z * z) / 2) * 108);
const line = (a: number, b: number) => range(a, b, 0.05).map((z) => `${X(z)} ${Y(z)}`).join('L');

export default {
  lead: '真ん中へ行く道すじが、端へ行く道すじよりずっと多いからです。1 個の玉がどこへ行くかは分からなくても、たくさん落とすと、道すじの多い所が高く積もります。',
  body: [
    h('真ん中へ行く道すじは、たくさんある'),
    '玉がくぎに当たるたびに、左か右へ同じ確からしさではねる板を考えます。4 段のくぎを通ると、右へはねた回数は、0 回から 4 回のどれかになります。',
    fig(
      <Svg h={204} label="4 段のくぎの板。それぞれの場所へ行く道すじの数が書いてあり、いちばん下は左から 1, 4, 6, 4, 1">
        {range(0, 3).flatMap((m) => range(0, m).flatMap((k) => [0, 1].map((d) => { const [[x, y], [u, v]] = [at(m, k), at(m + 1, k + d)]; return <path key={`${m}-${k}-${d}`} d={`M${x} ${y}L${u} ${v}`} stroke={C.line} stroke-width="2" />; })))}
        <path d={`M${PATH.map(([m, k]) => at(m, k).join(' ')).join('L')}`} fill="none" stroke={C.red} stroke-width="3" stroke-linejoin="round" />
        {range(0, 4).flatMap((m) => range(0, m).map((k) => { const [x, y] = at(m, k); return <g key={`${m}-${k}`}>{m < 4 ? <circle cx={x} cy={y} r="13" fill={C.face} stroke={C.ink} stroke-width="1.5" /> : <rect x={x - 17} y={y - 14} width="34" height="28" rx="3" fill={C.blue} />}<Tx x={x} y={y + 5} s={choose(m, k)} size={m < 4 ? 14 : 17} bold={m === 4} c={m < 4 ? 'ink' : 'on'} /></g>; }))}
      </Svg>,
      '数字は、そこへ行く道すじの数。赤い線は、右・左・左・右とはねた 1 個の例です。',
    ),
    '左の端へ行くには、4 回とも左へはねるしかないので、道すじは 1 通りです。真ん中は、右が 2 回、左が 2 回なら順番は何でもよいので、$_4C_2 = 6$ 通りあります。',
    '道すじは全部で $2^4 = 16$ 通りです。1 個の玉が真ん中へ行く確率は ${6|16}$、左の端は ${1|16}$ になります。起こる確率が毎回同じことを $n$ 回くり返すとき、起こる回数の分布を **二項分布** といいます。',
    h('段を増やすと、1 つの曲線に近づく'),
    '段が増えると、棒の並びはなめらかになり、決まった形の曲線に近づきます。この曲線で表す分布が **正規分布** です。ド・モアブルは 1733 年に、回数が多いときの二項分布を、この曲線で近似できると発表しました[^m2bMoivre]。近づくことの証明は、ここでは省きます。',
    'いちばん上の動く図は、玉を乱数で落とした例です。玉が少ないうちはでこぼこですが、増やすと、道すじの数で決まる形に近づきます。',
    h('平均と標準偏差で、形が決まる'),
    '正規分布は、平均の所がいちばん高く、左右が同じ形です。平均から標準偏差 1 つ分までの範囲に約 68%、2 つ分までの範囲に約 95% が入ります。',
    fig(
      <Svg h={204} label="正規分布の曲線。平均から標準偏差 1 つ分までの範囲に約 68%、2 つ分までの範囲に約 95% が入る">
        <path d={`M${X(-2)} ${FLOOR}L${line(-2, 2)}L${X(2)} ${FLOOR}z`} fill={C.blue} opacity="0.2" />
        <path d={`M${X(-1)} ${FLOOR}L${line(-1, 1)}L${X(1)} ${FLOOR}z`} fill={C.blue} opacity="0.35" />
        <path d={`M${line(-3.5, 3.5)}`} fill="none" stroke={C.blue} stroke-width="2.5" />
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        <Tx x={170} y={FLOOR + 18} s="平均" size={13} />
        {([[1, 170, '約 68%'], [2, 194, '約 95%']] as const).map(([z, y, s]) => <g key={z}><path d={`M${X(-z)} ${y - 4}H138M202 ${y - 4}H${X(z)}M${X(-z)} ${y - 9}v10M${X(z)} ${y - 9}v10`} fill="none" stroke={C.ink} stroke-width="1.3" /><Tx x={170} y={y + 1} s={s} size={14} bold /></g>)}
      </Svg>,
      '短い線が標準偏差 1 つ分ずつ、長い線が 2 つ分ずつの範囲です。',
    ),
    'コインを 400 回投げるとき、表の数の平均は 200、標準偏差は $√{400 × {1|2} × {1|2}} = 10$ です。だから、表の数は 95% くらいの確率で、180 から 220 までに入ります。',
    '道すじの数は、[[r:pascal|パスカルの三角形]]と同じ数です。ばらつきの大きさを見積もれることは、[[inference|推定と仮説検定]]で役に立ちます。',
  ],
} satisfies Doc;
