import type { P2 } from '../../lib/charts';
import { fig, h, type Doc } from '../../lib/reading';
import { C, r1, range, Svg, Tx } from '../../lib/svg';
import { Tally } from '../../plays/donut-mug';

const DEG = Math.PI / 180;
const line = (points: P2[]) => `M${points.map((p) => p.map(r1).join(' ')).join('L')}`;

/** マグカップ (取っ手は右) の中の点か。体・底の丸い角・口・取っ手を合わせた形 */
const inMug = (x: number, y: number) => {
  const oval = (a: number, b: number, rx: number, ry: number) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 <= 1;
  return (x > -33 && x < 9 && y > -25 && y < 22) || (x > -25 && x < 1 && y > 0 && y < 30) || oval(-25, 22, 8, 8) || oval(1, 22, 8, 8) || oval(-12, -25, 21, 5) || oval(9, 1, 23, 19);
};
/** ドーナツ (t = 0) が、マグカップ (t = 1) に変わる途中。真ん中から見た向きごとに、ふちまでの長さを混ぜる。dent は、くぼみの深さ (0 から 1) */
const Blend = ({ t, dent, x }: { t: number; dent: number; x: number }) => {
  const edge = range(0, 357, 3).map((d): P2 => {
    const [c, s] = [Math.cos(d * DEG), Math.sin(d * DEG)];
    let far = 45;
    while (!inMug(2 + far * c, far * s)) far -= 0.1;
    const k = 31 * (1 - t) + far * t;
    return [x + 2 * t + k * c, 42 + k * s];
  });
  const [mx, my, rx, deep] = [x - 12 * t, 20 - 3 * t, 19 * dent, 36 * dent];
  const s = { stroke: C.gold, 'stroke-width': 2.2 };
  return (
    <>
      <path d={`${line(edge)}z`} fill={C.gold} fill-opacity="0.24" stroke-linejoin="round" {...s} />
      <ellipse cx={r1(x + 18.5 * t)} cy={r1(42 + t)} rx={r1(11 - 3.5 * t)} ry={r1(11 + t / 2)} fill={C.face} {...s} />
      {dent > 0 && <><path d={`M${r1(mx - rx)} ${r1(my)}v${r1(deep)}q0 6 6 6h${r1(2 * rx - 12)}q6 0 6 -6v${r1(-deep)}`} fill="none" stroke={C.gold} stroke-width="1.300" stroke-dasharray="3 3" /><ellipse cx={r1(mx)} cy={r1(my)} rx={r1(rx)} ry={r1(4.6 * dent)} fill={C.gold} fill-opacity="0.45" {...s} /></>}
    </>
  );
};
const Stretch = () => (
  <Svg h={104} label="ドーナツが、マグカップに変わる 4 つの段階。片側を太くし、太い所の上をくぼませると、残った細い所が取っ手になる。穴は、どの段階でも 1 つ">
    {['ドーナツ', '片側を太く', 'くぼませる', 'マグカップ'].map((name, i) => <g key={name}><Blend t={[0, 0.4, 0.75, 1][i]} dent={[0, 0, 0.6, 1][i]} x={42 + i * 86} /><Tx x={42 + i * 86} y={97} s={name} size={13} />{i > 0 && <path d={`M${i * 86 - 6} 42h9m-4-4l5 4l-5 4`} fill="none" stroke={C.ink} stroke-width="2" />}</g>)}
  </Svg>
);

const [BIG, THIN, LOOK] = [56, 25, 48 * DEG]; // 輪の半径、管の半径、見下ろす角度
/** ドーナツの表面の点の、画面での場所。u は輪の向き、v は管の向き */
const skin = (u: number, v: number): P2 => {
  const d = BIG + THIN * Math.cos(v);
  return [88 + d * Math.cos(u), 74 - d * Math.sin(u) * Math.sin(LOOK) - THIN * Math.sin(v) * Math.cos(LOOK)];
};
/** 見える所と見えない所の境目の、管の向き */
const brink = (u: number) => Math.atan(Math.sin(u) / Math.tan(LOOK));
/** 管を 1 周する線をかく、輪の向き */
const SPOT = -52 * DEG;
const Cut = () => {
  const rim = (side: number) => `${line(range(0, 355, 5).map((d) => skin(d * DEG, brink(d * DEG) + side)))}z`;
  const hoop = (from: number) => line(range(0, 180, 10).map((d) => skin(SPOT, brink(SPOT) + (from + d) * DEG)));
  const [x, y] = skin(SPOT, 57 * DEG).map(r1); // 2 本の線が出会う所
  return (
    <Svg h={148} label="左はドーナツ。表面に、輪にそって 1 周する赤い線と、管を 1 周する緑の線があり、1 つの点で出会う。右は、2 本の線で切り開いた、1 枚の四角。上と下の辺が赤、左と右の辺が緑">
      <path d={`${rim(0)}${rim(Math.PI)}`} fill={C.gold} fill-opacity="0.24" fill-rule="evenodd" stroke={C.gold} stroke-width="2.200" />
      <path d={hoop(180)} fill="none" stroke={C.green} stroke-width="1.500" stroke-dasharray="3 4" />
      <ellipse cx="88" cy="74" rx={BIG} ry={r1(BIG * Math.sin(LOOK))} fill="none" stroke={C.red} stroke-width="3" />
      <path d={hoop(0)} fill="none" stroke={C.green} stroke-width="3" />
      <circle cx={x} cy={y} r="5.5" fill={C.ink} />
      <path d="M182 74h20m-7-6l8 6l-8 6" fill="none" stroke={C.ink} stroke-width="2.200" />
      <rect x="220" y="38" width="108" height="72" fill={C.gold} fill-opacity="0.24" />
      <path d="M220 38H328M220 110H328" stroke={C.red} stroke-width="3" /><path d="M220 38V110M328 38V110" stroke={C.green} stroke-width="3" />
      {[[220, 38], [328, 38], [220, 110], [328, 110]].map(([a, b]) => <circle key={`${a}-${b}`} cx={a} cy={b} r="5.5" fill={C.ink} />)}
    </Svg>
  );
};

/** 四角い額ぶち。見える面だけをかく */
const Frame = () => (
  <Svg h={174} label="四角い額ぶちの見取り図。手前の面は、外の角から中の角への 4 本の線で、4 枚に分けてある。頂点は 16、辺は 32、面は 16 で、足し引きすると 0">
    <g stroke={C.blue} stroke-width="2.200" stroke-linejoin="round" fill={C.blue}>
      <path d="M16 42L40 22H152L128 42zM128 42L152 22V134L128 154z" fill-opacity="0.34" />
      <path d="M48 74V122L70 104V74zM48 122H96V104H70z" fill-opacity="0.34" />
      <path d="M16 42H128V154H16zM48 74V122H96V74z" fill-opacity="0.14" fill-rule="evenodd" />
      <path d="M16 42L48 74M128 42L96 74M128 154L96 122M16 154L48 122" />
    </g>
    <Tally v={16} e={32} f={16} />
  </Svg>
);

export default {
  lead: '切ったり貼ったりせずに、のばし縮みだけで、一方をもう一方に変えられるからです。ドーナツの穴は、マグカップの取っ手の穴になります。',
  body: [
    h('のばし縮みで移せれば、同じ形'),
    'ねんどのドーナツの片側を太くして、そこの上をくぼませると、マグカップになります。',
    fig(<Stretch />, '穴は、どの段階でも 1 つです。飲み物を入れる所は、くぼみです。向こうへ通りぬけないので、穴ではありません。'),
    '切らず、貼らずに移せる形を、**同じ形** とみなすと決めます。この見方を「位相」や「トポロジー」といいます。',
    'ドーナツは、ボールには変えられません。試してできないだけでは証明にならないので、のばし縮みで変わらない数を使います。',
    h('ボールの表面では、いつも 2'),
    'ボールの表面に点を打ち、線で全部つないで、面に分けます。線どうしは、点の所だけで出会います。このとき、頂点 − 辺 + 面 は、いつも 2 です。',
    'いちばん上の動く図で、わけが見えます。ボールの面の 1 つを大きく開いて、表面を平らに広げた図です。開いた面は、外側になります。',
    '点が 1 つだけなら、$1 − 0 + 1 = 2$ です。新しい点へ線を伸ばすと、頂点と辺が 1 つずつ増えます。もうある点どうしを結ぶと、面が 2 つに分かれて、辺と面が 1 つずつ増えます。同じ点へ戻る線も「結ぶ」に入れて、どちらも差し引き 0 です。',
    'つながった図なら、まだかいていない線のどれかが、かいた点に必ず付いています。だから、この 2 つのやり方だけでかけて、どう分けても 2 です。立方体も、ふくらませるとボールになるので、$8 − 12 + 6 = 2$ です。線を伸ばしても面は分かれず、結ぶと 2 つに分かれることは、証明せずに使いました。',
    h('ドーナツの表面では、0 にできる'),
    'ドーナツの表面には、1 周して閉じても、面を 2 つに分けない線があります。',
    fig(<Cut />, '緑の線で切ると筒になり、赤い線でも切ると、右の 1 枚の四角に開きます。四角のかどは、どれも同じ点です。'),
    '頂点は 1、辺は 2、面は 1 なので、$1 − 2 + 1 = 0$ です。額ぶちの形でも、0 になります。',
    fig(<Frame />, '面は、穴の無い 1 枚で数えます。手前と奥の面は、ロの字のままだと穴があるので、4 枚ずつに分けました。'),
    h('変わらない数で、見分ける'),
    'のばし縮みでは、切ったり貼ったりしないので、線のつながり方は変わらず、3 つの数も変わりません。ドーナツをボールに変えられるなら、0 になる分け方が、ボールの表面にもできるはずです。でも、ボールではいつも 2 なので、変えられません。',
    '頂点 − 辺 + 面 の値を **オイラー標数** といいます。ドーナツなら、どの面も穴の無い 1 枚になるように分ければ、いつも 0 です (証明は省きます)。ただし、値が同じでも、同じ形とは限りません。輪になった 1 本の線も、頂点と辺が同じ数なので 0 です。',
    'オイラーは 1750 年の手紙に、立体の値が 2 になる式を書きました。1813 年にはリュイリエが、穴が $g$ 個ある立体では $2 − 2g$ になることを示しました。[^snTopology] 長さを見ずに、つながりだけを見るのは、[[r:bridges|橋を渡る道の問題]]と同じです。',
  ],
} satisfies Doc;
