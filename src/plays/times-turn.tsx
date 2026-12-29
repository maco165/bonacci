import { play } from '../lib/play';
import { C, r1, range, Svg } from '../lib/svg';

const S = 24; // 点と点の間

export default play({
  switches: [{ key: 'by', name: '囲み方', opts: ['たてに囲む', '横に囲む'], start: 0 }],
  sliders: [{ key: 'a', name: 'たての数', min: 1, max: 9, start: 3, unit: '個' }, { key: 'b', name: '横の数', min: 1, max: 9, start: 4, unit: '個' }],
  draw: ({ by, a, b }) => {
    const [left, top] = [(340 - b * S) / 2, (226 - a * S) / 2];
    return (
      <Svg h={226} label={`点が、たてに ${a} 個、横に ${b} 個並ぶ。${by ? `横の ${b} 個ずつを、${a} つの囲みにした` : `たての ${a} 個ずつを、${b} つの囲みにした`}`}>
        {range(0, (by ? a : b) - 1).map((i) => (
          <rect key={i} x={r1(left + (by ? 0 : i * S) + 2)} y={r1(top + (by ? i * S : 0) + 2)} width={r1((by ? b * S : S) - 4)} height={r1((by ? S : a * S) - 4)} rx="10" fill={C.red} fill-opacity=".12" stroke={C.red} stroke-width="1.800" />
        ))}
        {range(0, a * b - 1).map((i) => <circle key={i} cx={r1(left + ((i % b) + 0.5) * S)} cy={r1(top + (Math.floor(i / b) + 0.5) * S)} r="6.500" fill={C.blue} />)}
      </Svg>
    );
  },
  say: ({ by, a, b }) => (by ? `横に ${b} 個ずつの囲みが、${a} つあります。$${b} × ${a} = ${a * b}$ 個。点は 1 つも動かしていません。` : `たてに ${a} 個ずつの囲みが、${b} つあります。$${a} × ${b} = ${a * b}$ 個です。`),
});
