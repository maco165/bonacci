import { play } from '../lib/play';
import { C, Svg, Tx } from '../lib/svg';

// 37 + 25 を、右から計算したときと、左から計算したとき
const [TENS, ONES] = [150, 194];
const LABEL = [
  ['一の位に 2 を書き、十の位へ 1 を送った', '十の位に 6 を書いた', '答えは 62。書き直しは無い'],
  ['十の位に 5 を書いた', '一の位に 2 を書き、十の位へ 1 を送った', '十の位の 5 を消して、6 に書き直した'],
];

export default play({
  switches: [{ key: 'way', name: '計算する向き', opts: ['右の位から', '左の位から'], start: 0 }],
  sliders: [{ key: 'step', name: '進み', min: 1, max: 3, start: 3, unit: '番目' }],
  draw: ({ way, step }) => {
    // いま計算している位
    const now = step === 3 && !way ? null : way ? (step === 2 ? ONES : TENS) : step === 1 ? ONES : TENS;
    const sent = way ? step >= 2 : true;
    const wrong = way === 1 && step === 3;
    return (
      <Svg h={196} label={`37 + 25 の筆算。${LABEL[way][step - 1]}`}>
        {now && <rect x={now - 20} y="4" width="40" height="186" rx="8" fill={C.red} fill-opacity=".12" />}
        {sent && <Tx x={TENS} y={22} s="1" size={18} bold c="red" />}
        <Tx x={TENS} y={58} s="3" size={34} /><Tx x={ONES} y={58} s="7" size={34} />
        <Tx x={106} y={98} s="+" size={30} /><Tx x={TENS} y={98} s="2" size={34} /><Tx x={ONES} y={98} s="5" size={34} />
        <path d="M88 110H224" stroke={C.ink} stroke-width="2.500" />
        {(way || step >= 2) && <Tx x={TENS} y={148} s={way ? '5' : '6'} size={34} bold c={wrong ? 'soft' : 'ink'} />}
        {(way === 0 || step >= 2) && <Tx x={ONES} y={148} s="2" size={34} bold />}
        {wrong && <><path d={`M${TENS - 13} 128L${TENS + 13} 146M${TENS + 13} 128L${TENS - 13} 146`} stroke={C.red} stroke-width="3" /><Tx x={TENS} y={186} s="6" size={34} bold c="red" /></>}
      </Svg>
    );
  },
  say: ({ way, step }) => [
    ['一の位は $7 + 5 = 12$ です。2 を書いて、10 のまとまり 1 つを十の位へ送ります。', '十の位は $3 + 2 + 1 = 6$ です。送られてきた 1 も、いっしょに足せます。', '答えは 62 です。どの位も 1 回で書けて、書き直しは **0 回** です。'],
    ['十の位は $3 + 2 = 5$ なので、先に 5 と書きます。一の位は、まだ計算していません。', '一の位は $7 + 5 = 12$ です。2 を書いて、1 を十の位へ送ります。', '送られてきた 1 を足すので、5 を消して 6 に書き直します。書き直しは **1 回** です。'],
  ][way][step - 1],
});
