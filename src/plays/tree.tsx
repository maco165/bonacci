import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const NAMES = ['A', 'B', 'C', 'D'];
/** 書く順の並べ方。AB、AC、AD、BA、… の 12 通り */
export const PAIRS = NAMES.flatMap((a) => NAMES.filter((b) => b !== a).map((b) => a + b));
/** 後ろの字が、前の字より先に来る組。選ぶだけなら、前に出た組と同じ */
export const again = (p: string) => p[1] < p[0];

/** 1 番目の字ごとの、4 つの木。at は書いた組。twice を付けると、前に出た組を赤にする */
export const Trees = ({ at, twice }: { at: string[]; twice?: boolean }) => (
  <>
    {NAMES.map((a, i) => {
      const x = 24 + i * 84;
      const color = (p: string) => (twice && again(p) ? 'red' : 'ink');
      return (
        <g key={a}>
          {i > 0 && <path d={`M${x - 20} 10V84`} stroke={C.line} />}
          {NAMES.filter((b) => b !== a).map((b, j) => at.includes(a + b) && (
            <g key={b}>
              <path d={`M${x + 11} 46L${x + 36} ${18 + j * 28}`} stroke={C[color(a + b) === 'red' ? 'red' : 'blue']} stroke-width="1.8" />
              <Tx x={x + 46} y={23.5 + j * 28} s={b} size={16} c={color(a + b)} />
            </g>
          ))}
          <Tx x={x} y={51.5} s={a} size={16} bold c={at.some((p) => p[0] === a) ? 'ink' : 'soft'} />
        </g>
      );
    })}
  </>
);

export default play({
  sliders: [{ key: 'k', name: '書いた枝', min: 1, max: 12, start: 3, unit: '本' }],
  switches: [{ key: 'way', name: '数え方', opts: ['並べる', '選ぶだけ'] }],
  draw: ({ k, way }) => {
    const at = PAIRS.slice(0, k);
    return (
      <Svg h={136} label={`枝分かれの図。書いた順に、${at.join('、')}${way && at.some(again) ? `。このうち ${at.filter(again).join('、')} は、前に出た 2 人と同じ組` : ''}`}>
        <Trees at={at} twice={way === 1} />
        <path d="M10 98H330" stroke={C.line} />
        {at.map((p, i) => {
          const x = r1(18 + i * 27.6);
          const red = way === 1 && again(p);
          return <g key={p}><Tx x={x} y={122} s={p} size={13.5} c={red ? 'red' : 'ink'} />{red && <path d={`M${x - 11} 117.500h22`} stroke={C.red} stroke-width="1.6" />}</g>;
        })}
      </Svg>
    );
  },
  say: ({ k, way }) => {
    const p = PAIRS[k - 1];
    const same = PAIRS.slice(0, k).filter(again).length;
    if (way) return same ? `書いた ${k} 本のうち、赤い ${same} 本は、前に出た 2 人と同じ組です。ちがう組は ${k - same} 通りです。` : `前に出た 2 人と同じ組は、まだありません。ちがう組は ${k} 通りです。`;
    if (k === 12) return '12 本めの DC で、書き終わりました。4 つの木から 3 本ずつなので、$4 × 3 = 12$ 通りです。';
    return k % 3 ? `${k} 本めは ${p} です。1 番目を ${p[0]} に決めたまま、2 番目を順に書いています。` : `${k} 本めは ${p} です。1 番目が ${p[0]} の枝は 3 本とも書けたので、次は 1 番目を ${PAIRS[k][0]} にします。`;
  },
});
