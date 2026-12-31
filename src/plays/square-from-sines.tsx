import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 30]; // つまみの目もりごとの、足す波の数
const STEP = Math.PI / 4; // 段のある波の高さ
const [FROM, TO, POINTS] = [-0.62, 2 * Math.PI + 0.62, 960]; // いちばん細かい波でも、1 つを 14 点で描く
const [MID, TALL] = [116, 84]; // 横の軸の場所と、高さ 1 の長さ
const X = (x: number) => r1(170 + (x - Math.PI) * 43);
const Y = (y: number) => r1(MID - y * TALL);
const XS = range(0, POINTS).map((i) => FROM + ((TO - FROM) * i) / POINTS);
const line = (ys: number[]) => `M${ys.map((y, i) => `${X(XS[i])} ${Y(y)}`).join('L')}`;
/** 波を 1 つずつ足した高さを、始めに 1 回だけ計算して、線にしておく */
const VIEWS = (() => {
  const sum = XS.map(() => 0);
  return range(1, COUNTS[COUNTS.length - 1]).flatMap((k) => {
    const last = XS.map((x) => Math.sin((2 * k - 1) * x) / (2 * k - 1));
    last.forEach((v, i) => { sum[i] += v; });
    return COUNTS.includes(k) ? [{ sum: line(sum), last: line(last), top: Math.max(...sum) }] : [];
  });
})();
const term = (k: number) => (k === 1 ? 'sin x' : `{1|${2 * k - 1}} sin ${2 * k - 1}x`);
const written = (n: number) => (n < 4 ? range(1, n).map(term).join(' + ') : `${term(1)} + ${term(2)} + … + ${term(n)}`);
const many = (n: number) => `${n} ${n < 10 ? 'つ' : '個'}`;
/** 段のある波。平らな所と、段の所 */
const FLAT = [[FROM, 0, -1], [0, Math.PI, 1], [Math.PI, 2 * Math.PI, -1], [2 * Math.PI, TO, 1]].map(([a, b, s]) => `M${X(a)} ${Y(s * STEP)}H${X(b)}`).join('');
const JUMPS = [0, Math.PI, 2 * Math.PI].map((x) => `M${X(x)} ${Y(-STEP)}V${Y(STEP)}`).join('');

export default play({
  sliders: [{ key: 'k', name: '足す波の数', min: 0, max: COUNTS.length - 1, start: 2, fmt: (k) => many(COUNTS[k]) }],
  draw: ({ k }) => {
    const [n, { sum, last, top }] = [COUNTS[k], VIEWS[k]];
    return (
      <Svg h={230} label={`点線は、高さが $±{π|4}$ (約 0.79) の、段のある波。青い線は、$${written(n)}$${n > 1 ? ` の ${many(n)}の波の和` : ''}。いちばん高い所は約 ${top.toFixed(2)}。段の所では、どちらの高さでもなく、真ん中の 0 を通る${n > 1 ? `。赤い線は、最後に足した $${term(n)}$` : ''}`}>
        <path d={`M8 ${MID}H332M${X(0)} 26V206`} stroke={C.soft} stroke-width="1.2" />
        {/* 波が 1 つのときは、赤い線が青い線の真下に隠れる。線も、下の字も出さない */}
        {n > 1 && <path d={last} fill="none" stroke={C.red} stroke-width="1.8" stroke-linejoin="round" />}
        <path d={FLAT} stroke={C.ink} stroke-width="2" stroke-dasharray="5 4" />
        <path d={JUMPS} stroke={C.ink} stroke-width="1.2" stroke-dasharray="2 4" />
        <path d={sum} fill="none" stroke={C.blue} stroke-width="3" stroke-linejoin="round" />
        {[0, Math.PI, 2 * Math.PI].map((x) => <circle key={x} cx={X(x)} cy={MID} r="4" fill={C.blue} stroke={C.face} stroke-width="1.5" />)}
        <Tx x={X(0) - 5} y={Y(STEP) + 5} s="${π|4}$" at="end" size={13} halo />
        <Tx x={X(0) - 7} y={MID + 17} s="0" at="end" size={13} halo />
        <Tx x={X(Math.PI) + 6} y={MID - 7} s="$π$" at="start" size={14} halo />
        <Tx x={X(2 * Math.PI) - 6} y={MID - 7} s="$2π$" at="end" size={14} halo />
        <Tx x={170} y={17} s={`$${written(n)}$`} size={15} bold c="blue" />
        {n > 1 && <Tx x={170} y={224} s={`最後に足した波 $${term(n)}$`} size={14} c="red" />}
      </Svg>
    );
  },
  say: ({ k }) => {
    const [n, over] = [COUNTS[k], (VIEWS[k].top - STEP).toFixed(2)];
    if (n === 1) return '波が 1 つだけでは、平らな所をまねできません。つまみを右へ動かして、細かい波を足してください。';
    if (n < 8) return `${many(n)}の波の和 (青) です。平らな所に近づき、いちばん高い所は約 ${over} だけはみ出しています。`;
    return `${many(n)}の波の和です。平らな所は、点線とほぼ重なりました。段のすぐ横のはみ出しは細くなっても、約 ${over} 残っています。`;
  },
});
