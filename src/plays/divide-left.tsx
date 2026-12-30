import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 残っている硬貨 [10 円, 1 円]、1 人分 [10 円, 1 円]、答えに書いた数字 [十の位, 一の位]、書き直す前の数字、説明 */
type State = { rest: [number, number]; each: [number, number]; write: [string, string]; old?: string; say: string };
const FROM_LEFT: State[] = [
  { rest: [7, 5], each: [0, 0], write: ['', ''], say: '75 円を 3 人で分けます。大きい 10 円玉から配ります。' },
  { rest: [1, 5], each: [2, 0], write: ['2', ''], say: '10 円玉を 2 枚ずつ配ると、1 枚残ります。答えの十の位は 2 です。' },
  { rest: [0, 15], each: [2, 0], write: ['2', ''], say: '残った 10 円玉を、1 円玉 10 枚に両替します。1 円玉は、合わせて 15 枚です。' },
  { rest: [0, 0], each: [2, 5], write: ['2', '5'], say: '1 円玉を 5 枚ずつ配ると、残りは 0。$75 ÷ 3 = 25$ です。' },
  { rest: [0, 0], each: [2, 5], write: ['2', '5'], say: 'これで終わりです。十の位も一の位も、1 回ずつ書くだけで済みました。' },
];
const FROM_RIGHT: State[] = [
  { rest: [7, 5], each: [0, 0], write: ['', ''], say: '75 円を 3 人で分けます。小さい 1 円玉から配ると、どうなるでしょう。' },
  { rest: [7, 2], each: [0, 1], write: ['', '1'], say: '1 円玉を 1 枚ずつ配ると、2 枚残ります。答えの一の位に、1 と書きます。' },
  { rest: [1, 2], each: [2, 1], write: ['2', '1'], say: '10 円玉を 2 枚ずつ配ると、1 枚残ります。答えの十の位は 2 です。' },
  { rest: [0, 12], each: [2, 1], write: ['2', '1'], say: '残った 10 円玉を両替すると、1 円玉がまた増えて 12 枚になります。' },
  { rest: [0, 0], each: [2, 5], write: ['2', '5'], old: '1', say: '1 円玉をもう 4 枚ずつ配ります。一の位の 1 を、5 に書き直すことになりました。' },
];

const Coin = ({ x, y, ten }: { x: number; y: number; ten?: boolean }) => (
  <g>
    <circle cx={x} cy={y} r={ten ? 12 : 8} fill={ten ? C.gold : C.blue} fill-opacity=".2" stroke={ten ? C.gold : C.blue} stroke-width="1.800" />
    <Tx x={x} y={y + (ten ? 4.500 : 4)} s={ten ? 10 : 1} size={ten ? 13 : 11} />
  </g>
);

function Share({ rest: [t, o], each: [et, eo], write, old, label }: State & { label: string }) {
  return (
    <Svg h={190} label={label}>
      {range(1, t).map((i) => <Coin key={i} x={i * 27 - 8} y={20} ten />)}
      {range(1, o).map((i) => <Coin key={i} x={15 + ((i - 1) % 10) * 20} y={i > 10 ? 72 : 50} />)}
      {t + o === 0 && <Tx x={110} y={48} s="残りは 0 枚" c="soft" />}
      <Tx x={292} y={16} s="1 人分" size={13} c="soft" />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={262 + i * 31} y="26" width="29" height="38" rx="4" fill="none" stroke={C.soft} stroke-width="1.500" />
          {write[i] && <Tx x={276.500 + i * 31} y={54} s={write[i]} size={25} bold c={old && i ? 'red' : 'ink'} />}
        </g>
      ))}
      {old && <><Tx x={307.500} y={84} s={old} size={17} c="soft" /><path d="M298 84L317 70" stroke={C.red} stroke-width="2" /></>}
      {[0, 1, 2].map((p) => {
        const x = 6 + p * 111;
        return (
          <g key={p}>
            <rect x={x} y="98" width="106" height="86" rx="6" fill="none" stroke={C.line} stroke-width="2" />
            <Tx x={x + 53} y={115} s={`${'ABC'[p]} さん`} size={13} c="soft" />
            {range(1, et).map((i) => <Coin key={i} x={x + 53 + (i - 1.500) * 30} y={137} ten />)}
            {range(1, eo).map((i) => <Coin key={i} x={x + 53 + (i - (eo + 1) / 2) * 19} y={167} />)}
          </g>
        );
      })}
    </Svg>
  );
}

export default play({
  switches: [{ key: 'side', name: '配る順', opts: ['大きい位から', '小さい位から'], start: 0 }],
  sliders: [{ key: 'step', name: '進める', min: 0, max: 4, start: 1, fmt: (v) => (v ? `${v}` : 'はじめ') }],
  draw: ({ side, step }) => {
    const s = (side ? FROM_RIGHT : FROM_LEFT)[step];
    return <Share {...s} label={`残りは 10 円玉 ${s.rest[0]} 枚と 1 円玉 ${s.rest[1]} 枚。3 人のそれぞれに、10 円玉 ${s.each[0]} 枚と 1 円玉 ${s.each[1]} 枚`} />;
  },
  say: ({ side, step }) => (side ? FROM_RIGHT : FROM_LEFT)[step].say,
});
