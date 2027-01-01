import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [TOP, SIZE] = [12, 200];

export default play({
  sliders: [{ key: 'n', name: '足す数 $n$', min: 3, max: 12, start: 6 }],
  switches: [{ key: 'turn', name: '並べ方', opts: ['階段だけ', '逆さの階段を足す'], start: 1 }],
  draw: ({ n, turn }) => {
    const u = SIZE / (n + 1);
    const left = 176 - (u * n) / 2;
    const [x, y] = [(k: number) => r1(left + u * k), (k: number) => r1(TOP + SIZE - u * k)];
    return (
      <Svg h={250} label={`1 から ${n} までの数だけ、正方形をたてに積んで横に並べた階段${turn ? `。上に逆さの階段を重ねて、たて ${n + 1}、横 ${n} の長方形になっている` : ''}`}>
        {range(1, n).flatMap((k) => range(1, turn ? n + 1 : k).map((m) => <rect key={`${k}-${m}`} x={x(k - 1)} y={y(m)} width={r1(u - 1.500)} height={r1(u - 1.500)} rx="1.500" fill={m > k ? C.red : C.blue} fill-opacity={m > k ? 0.75 : 1} />))}
        {range(1, n).map((k) => <Tx key={k} x={r1(left + u * (k - 0.5))} y={TOP + SIZE + 18} s={k} size={n > 9 ? 12 : 14} />)}
        {turn > 0 && <Tx x={r1(left - 8)} y={TOP + SIZE / 2 + 5} s={n + 1} at="end" size={15} bold />}
      </Svg>
    );
  },
  say: ({ n, turn }) => (turn ? `たてが ${n + 1}、横が ${n} の長方形になりました。階段はその半分なので、$${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}$ です。` : `青い正方形の数が、1 から ${n} までの和です。ボタンを押すと、同じ形の階段が逆さに重なります。`),
});
