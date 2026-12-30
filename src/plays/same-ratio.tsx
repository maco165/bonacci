import { rat } from '../lib/drill';
import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, type Color } from '../lib/svg';

const mix = (how: number, k: number) => (how ? [2 + k, 3 + k] : [2 * k, 3 * k]);

// 2 : 3 の両方に、同じ数を掛けるか、同じ数を足す。下の帯の分かれ目が、動くか動かないかを見る
export default play({
  switches: [{ key: 'how', name: '両方に', opts: ['同じ数を掛ける', '同じ数を足す'], start: 0 }],
  sliders: [{ key: 'k', name: '掛ける数、足す数', min: 1, max: 5, start: 2 }],
  draw: ({ how, k }) => {
    const [a, b] = mix(how, k);
    const cut = r1(20 + (300 * a) / (a + b));
    const row = (y: number, count: number, name: string, c: Color) => (
      <>
        <Tx x={34} y={y + 14} s={name} size={15} c={c} bold />
        {range(0, count - 1).map((i) => <rect key={i} x={54 + i * 18} y={y} width="15" height="18" rx="2" fill={C[c]} fill-opacity=".75" />)}
      </>
    );
    return (
      <Svg h={186} label={`酢 ${a} 杯と油 ${b} 杯。全体の帯のうち、酢の部分は、もとの 2 : 3 の分かれ目${how ? 'より長い' : 'とぴったり同じ'}`}>
        {row(10, a, '酢', 'red')}
        {row(38, b, '油', 'blue')}
        <Tx x={20} y={92} s="全体を 1 本の帯にすると" at="start" size={13.5} c="soft" />
        <rect x="20" y="102" width={r1(cut - 20)} height="34" fill={C.red} fill-opacity=".3" stroke={C.red} stroke-width="2" />
        <rect x={cut} y="102" width={r1(320 - cut)} height="34" fill={C.blue} fill-opacity=".25" stroke={C.blue} stroke-width="2" />
        <Tx x={r1((20 + cut) / 2)} y={124} s="酢" /><Tx x={r1((cut + 320) / 2)} y={124} s="油" />
        <path d="M140 96V150" stroke={C.ink} stroke-width="2.200" stroke-dasharray="5 4" />
        <Tx x={140} y={168} s="$2 : 3$ の分かれ目" size={14} />
      </Svg>
    );
  },
  say: ({ how, k }) => {
    const [a, b] = mix(how, k);
    return how
      ? `$2 : 3$ の両方に ${k} を足すと、$${a} : ${b}$ です。$${a} ÷ ${b} = ${rat(a, b)}$ は $${fr(2, 3)}$ より大きく、分かれ目が動きます。味は変わります。`
      : `$2 : 3$ の両方に ${k} を掛けると、$${a} : ${b}$ です。$${a} ÷ ${b} = ${fr(2, 3)}$ のままなので、分かれ目は動きません。`;
  },
});
