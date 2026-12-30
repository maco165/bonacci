import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const TOP = 16; // 上のテープの長さ (cm)
const K = 12.500; // 1 cm の幅

/** 長さ cm のテープを、同じ長さに n つに分ける。1 つ目に色を付ける */
const Tape = ({ cm, n, y, c }: { cm: number; n: number; y: number; c: 'blue' | 'red' }) => (
  <>
    <Tx x={20} y={y - 9} s={`${cm} cm のテープ`} at="start" size={13} c="soft" />
    {range(0, n - 1).map((i) => <rect key={i} x={r1(20 + (i * cm * K) / n)} y={y} width={r1((cm * K) / n)} height="32" fill={i ? 'none' : C[c]} fill-opacity=".45" stroke={C.ink} stroke-width="1.500" />)}
    <Tx x={r1(20 + (cm * K) / n / 2)} y={y + 51} s={`${cm / n} cm`} bold c={c} />
  </>
);

export default play({
  switches: [{ key: 'way', name: '分け方', opts: ['2 つに分ける', '4 つに分ける'], start: 0 }],
  sliders: [{ key: 'cm', name: '下のテープ', min: 4, max: 24, step: 4, start: 8, unit: 'cm' }],
  draw: ({ way, cm }) => {
    const n = way ? 4 : 2;
    return <Svg h={196} label={`${TOP} cm のテープと ${cm} cm のテープを、それぞれ同じ長さに ${n} つに分けた図。1 つ分は ${TOP / n} cm と ${cm / n} cm`}><Tape cm={TOP} n={n} y={32} c="blue" /><Tape cm={cm} n={n} y={130} c="red" /></Svg>;
  },
  say: ({ way, cm }) => {
    const n = way ? 4 : 2;
    const part = `$${way ? '{1|4}' : '{1|2}'}$`;
    return cm === TOP ? `もとの長さが同じなら、${part} の長さも同じです。どちらも ${cm / n} cm になります。` : `${TOP} cm の ${part} は ${TOP / n} cm、${cm} cm の ${part} は ${cm / n} cm です。同じ ${part} でも、長さはちがいます。`;
  },
});
