import type { ComponentChildren } from 'preact';
import { num, pick, rat, type Drill } from '../lib/drill';
import { arc, circ, Geo, polar, poly, seg, Solid, txt } from '../lib/shapes';
import { C, r1, Svg, Tx } from '../lib/svg';

type P3 = [number, number, number];
/** 直方体の頂点。[横, 奥行き, 高さ] の、どちらの端か */
const CORNERS: Record<string, P3> = { A: [0, 1, 1], B: [0, 0, 1], C: [1, 0, 1], D: [1, 1, 1], E: [0, 1, 0], F: [0, 0, 0], G: [1, 0, 0], H: [1, 1, 0] };
const EDGES = ['AB', 'BC', 'CD', 'AD', 'EF', 'FG', 'GH', 'EH', 'AE', 'BF', 'CG', 'DH'];
const FACES = ['ABCD', 'EFGH', 'BFGC', 'AEHD', 'AEFB', 'DHGC'];
/** 辺の向き。0 は横、1 は奥行き、2 は高さ */
const way = (edge: string) => [0, 1, 2].find((i) => CORNERS[edge[0]][i] !== CORNERS[edge[1]][i])!;
/** 面に垂直な向き */
const upright = (face: string) => [0, 1, 2].find((i) => [...face].every((v) => CORNERS[v][i] === CORNERS[face[0]][i]))!;

/** 頂点に名前を付けた直方体。hi の辺か面を赤くする */
function Crate({ size: [w, d, h], hi, label }: { size: P3; hi: string; label: string }) {
  const [x0, y0] = [(340 - w - d * 0.62) / 2, 22 + h + d * 0.42];
  const at = (name: string) => { const [i, j, k] = CORNERS[name]; return [r1(x0 + w * i + d * 0.62 * j), r1(y0 - h * k - d * 0.42 * j)]; };
  const draw = (names: string) => `M${[...names].map((v) => at(v).join(' ')).join('L')}`;
  const face = hi.length > 2;
  return (
    <Svg h={r1(y0 + 24)} label={label}>
      {face && <path d={`${draw(hi)}z`} fill={C.red} fill-opacity=".22" />}
      {EDGES.map((e) => <path key={e} d={draw(e)} fill="none" stroke={!face && e === hi ? C.red : C.blue} stroke-width={!face && e === hi ? 4 : 2.2} stroke-dasharray={e.includes('E') ? '4 4' : undefined} stroke-linecap="round" />)}
      {Object.entries(CORNERS).map(([name, [i, , k]]) => { const [x, y] = at(name); return <Tx key={name} x={x + (i ? 11 : -11)} y={y + ({ B: 0, C: 16, E: 2, H: 14 }[name] ?? (k ? -3 : 14))} s={name} size={15} halo />; })}
    </Svg>
  );
}

/** 投影図の形。[立面図, 平面図, 立面図の言葉, 平面図の言葉] */
const VIEWS: Record<string, [ComponentChildren, ComponentChildren, string, string]> = (() => {
  const s = { fill: C.blue, 'fill-opacity': 0.15, stroke: C.blue, 'stroke-width': 2.2, 'stroke-linejoin': 'round' as const };
  const thin = { fill: 'none', stroke: C.blue, 'stroke-width': 1.6 };
  const [rect, tri] = [<rect x="-42" y="-84" width="84" height="84" {...s} />, <path d="M-42 0H42L0-84z" {...s} />];
  const [disc, square, delta] = [<circle cy="46" r="42" {...s} />, <rect x="-42" y="4" width="84" height="84" {...s} />, <path d="M-42 8H42L0 81z" {...s} />];
  return {
    円柱: [rect, disc, '長方形', '円'],
    円すい: [tri, <>{disc}<circle cy="46" r="2.5" fill={C.blue} /></>, '二等辺三角形', '中心に点のある円'],
    四角柱: [rect, square, '長方形', '正方形'],
    四角すい: [tri, <>{square}<path d="M-42 4L42 88M42 4L-42 88" {...thin} /></>, '二等辺三角形', '対角線を 2 本引いた正方形'],
    三角柱: [<>{rect}<path d="M0 0V-84" {...thin} /></>, delta, '真ん中にたての線がある長方形', '正三角形'],
    三角すい: [<>{tri}<path d="M0 0V-84" {...thin} /></>, <>{delta}<path d="M-42 8L0 32.300L42 8M0 32.300V81" {...thin} /></>, '真ん中にたての線がある三角形', '真ん中から 3 つの頂点へ線を引いた正三角形'],
    球: [<circle cy="-46" r="42" {...s} />, disc, '円', '円'],
  };
})();
/** 投影図。上に立面図、下に平面図。high は立面図の高さの割合 */
const Views = ({ name, wide, high, label }: { name: string; wide: number; high: number; label: string }) => (
  <Svg h={206} label={label}>
    <path d="M60 103H280" stroke={C.ink} stroke-width="1.500" />
    <g transform={`translate(170 ${name === '球' ? 97 : 99}) scale(${wide} ${name === '球' ? wide : high})`}>{VIEWS[name][0]}</g>
    <g transform={`translate(170 107) scale(${wide})`}>{VIEWS[name][1]}</g>
    <Tx x={62} y={60} s="立面図" at="start" c="soft" /><Tx x={62} y={158} s="平面図" at="start" c="soft" />
  </Svg>
);
const WHYS: Record<string, string> = {
  円柱: '真上から見ると円、正面から見ると長方形なので、底面が円の柱です。',
  円すい: '真上から見ると円、正面から見ると三角形なので、底面が円で、先がとがっています。円の中の点は、頂点です。',
  四角柱: '真上から見ると正方形、正面から見ると長方形なので、底面が四角形の柱です。',
  四角すい: '真上から見ると正方形、正面から見ると三角形です。対角線は、頂点から底面のかどへ下りる辺です。',
  三角柱: '真上から見ると三角形、正面から見ると長方形です。真ん中の線は、手前に見える辺です。',
  三角すい: '真上から見ると三角形、正面から見ても三角形です。中の線は、頂点から底面のかどへ下りる辺です。',
  球: 'どこから見ても円に見える立体は、球です。',
};

/** 半球の見取り図 */
const Dome = ({ name, label }: { name: string; label: string }) => (
  <Svg h={138} label={label}>
    <g fill="none" stroke={C.blue} stroke-width="2.200"><path d="M80 104A90 90 0 0 1 260 104A90 24 0 0 1 80 104" /><path d="M80 104A90 24 0 0 1 260 104" stroke-width="1.500" stroke-dasharray="4 4" /></g>
    <path d="M170 104H260" stroke={C.red} stroke-width="2.200" /><circle cx="170" cy="104" r="3.500" fill={C.red} /><Tx x={215} y={97} s={name} halo />
  </Svg>
);

/** 円すいの [底面の半径, 母線] */
const CONES: [number, number][] = [[2, 5], [2, 6], [2, 8], [3, 5], [3, 6], [3, 8], [3, 9], [4, 8], [4, 9], [4, 10], [5, 8], [5, 10], [5, 12]];

export default [
  // 空間の直線と平面
  (r) => {
    const size: P3 = [r.pick([120, 140]), r.pick([80, 100]), r.pick([70, 90])];
    if (r.pick([true, false])) {
      const e = r.pick(EDGES);
      const meet = (f: string) => [...f].some((v) => e.includes(v));
      const others = r.shuffle(EDGES.filter((f) => f !== e));
      const twist = others.filter((f) => way(f) !== way(e) && !meet(f));
      const [along, cross] = [others.filter((f) => way(f) === way(e)), others.filter(meet)];
      return pick(`直方体で、辺 ${e} とねじれの位置にある辺は？`, [`辺 ${twist[0]}`, `辺 ${along[0]}`, `辺 ${cross[0]}`, `辺 ${cross[1]}`], `平行でなく、交わりもしない 2 直線を、ねじれの位置にあるといいます。辺 ${along[0]} は平行で、辺 ${cross[0]} と辺 ${cross[1]} は交わります。`, {
        fig: <Crate size={size} hi={e} label={`直方体 ABCD-EFGH。上の面が ABCD、下の面が EFGH で、A の真下が E、B の真下が F、C の真下が G、D の真下が H。赤い辺は ${e}`} />,
      });
    }
    const f = r.pick(FACES);
    const shuffled = r.shuffle(EDGES);
    const [stand, on] = [shuffled.filter((e) => way(e) === upright(f)), shuffled.filter((e) => [...e].every((v) => f.includes(v)))];
    const along = shuffled.filter((e) => way(e) !== upright(f) && !on.includes(e));
    return pick(`直方体で、面 ${f} と平行な辺は？`, [`辺 ${along[0]}`, `辺 ${stand[0]}`, `辺 ${stand[1]}`, `辺 ${on[0]}`], `面と平行な辺は、どこまで延ばしても面と交わりません。辺 ${stand[0]} と辺 ${stand[1]} は面に垂直で、辺 ${on[0]} は面の上にあります。`, {
      fig: <Crate size={size} hi={f} label={`直方体 ABCD-EFGH。上の面が ABCD、下の面が EFGH で、A の真下が E、B の真下が F、C の真下が G、D の真下が H。赤い面は ${f}`} />,
    });
  },
  // 投影図
  (r) => {
    const name = r.pick(Object.keys(VIEWS));
    const near: Record<string, string[]> = { 円柱: ['球', '四角柱', '円すい'], 円すい: ['円柱', '四角すい', '球'], 四角柱: ['円柱', '四角すい', '三角柱'], 四角すい: ['四角柱', '円すい', '三角すい'], 三角柱: ['三角すい', '四角柱', '円柱'], 三角すい: ['三角柱', '四角すい', '円すい'], 球: ['円柱', '円すい', '四角柱'] };
    const [, , front, top] = VIEWS[name];
    return pick('図は、ある立体の投影図です。立面図は正面から、平面図は真上から見た形です。この立体は？', [name, ...near[name]], WHYS[name], {
      fig: <Views name={name} wide={r.pick([0.8, 0.9, 1])} high={r.pick([0.75, 0.9, 1.05])} label={`投影図。立面図は${front}、平面図は${top}`} />,
    });
  },
  // 回転体の体積
  (r) => {
    const cone = r.pick([true, false]);
    const [a, h] = [r.int(2, 5), cone ? r.pick([3, 6, 9]) : r.int(3, 9)];
    const v = (a * a * h) / (cone ? 3 : 1);
    const shape = cone ? '直角三角形' : '長方形';
    return num(`図の${shape}を、直線 ℓ を軸として 1 回転させます。できる立体の体積は？`, v, `このようにできる立体を、回転体といいます。底面の半径 ${a} cm、高さ ${h} cm の${cone ? '円すい' : '円柱'}なので、$π × ${a}^2 × ${h}${cone ? ` × ${rat(1, 3)}` : ''} = ${v}π$ (cm³)`, {
      parts: [['', 'π cm³']],
      fig: <Geo box={[-a, -h * 0.1, a, h * 1.12]} max={210} label={`${shape}の、長さ ${h} cm の辺が、たての直線 ℓ に重なる。ℓ に垂直な辺は ${a} cm`} items={[
        poly(cone ? [[0, 0], [a, 0], [0, h]] : [[0, 0], [a, 0], [a, h], [0, h]], { c: 'blue', fill: 'blue' }),
        seg([0, 0], [a, 0], { c: 'blue', name: `${a} cm` }), seg([0, h], [0, 0], { c: 'blue', name: `${h} cm` }),
        seg([0, -h * 0.1], [0, h * 1.12], { c: 'red', dash: true }), txt([-h * 0.05, h * 1.08], 'ℓ', { c: 'red', size: 17 }),
      ]} />,
    });
  },
  // 円すいの展開図と表面積
  (r) => {
    const [a, l] = r.pick(CONES);
    const deg = (360 * a) / l;
    const [ends, wide] = [[polar([0, 0], l, 270 - deg / 2), polar([0, 0], l, 270 + deg / 2)], deg > 180 ? l : l * Math.sin((deg * Math.PI) / 360)];
    return num('図は、円すいの展開図です。この円すいの側面積と表面積は？', [a * l, a * (a + l)], `おうぎ形の弧は、底面の円周 $${2 * a}π$ cm と同じ長さなので、半径 ${l} cm の円の $${rat(a, l)}$ です。側面積は $π × ${l}^2 × ${rat(a, l)} = ${a * l}π$ で、底面積 $${a * a}π$ を足すと $${a * (a + l)}π$ です。`, {
      parts: [['側面積', 'π cm²'], ['表面積', 'π cm²']],
      fig: <Geo box={[-Math.max(wide, a), -l - 2 * a, Math.max(wide, a), Math.max(0, ends[0][1]) + l * 0.08]} max={250} label={`円すいの展開図。半径 ${l} cm のおうぎ形と、その弧に付いた、半径 ${a} cm の円`} items={[
        arc([0, 0], l, 270 - deg / 2, 270 + deg / 2, { pie: true, c: 'blue', fill: 'blue' }), circ([0, -l - a], a, { c: 'red', fill: 'red' }),
        seg([0, 0], ends[1], { c: 'blue', name: `${l} cm`, side: -1 }), seg([0, -l - a], [a, -l - a], { c: 'red' }), txt([a * 0.36, -l - a * 0.62], `${a} cm`, { c: 'red' }),
      ]} />,
    });
  },
  // 球と半球
  (r) => {
    const [a, how] = r.pick([[3, '半径'], [6, '半径'], [3, '直径'], [6, '直径'], [3, '半球'], [6, '半球']] as [number, string][]);
    const parts: [string, string][] = [['表面積', 'π cm²'], ['体積', 'π cm³']];
    if (how === '半球') return num(`半径 ${a} cm の球を、中心を通る平面で半分に切りました。この半球の表面積と体積は？`, [3 * a * a, (2 * a ** 3) / 3], `曲面は球の半分で $${2 * a * a}π$、切り口の円は $${a * a}π$。表面積は、合わせて $${3 * a * a}π$ (cm²) です。体積は球の半分で、$${(4 * a ** 3) / 3}π ÷ 2 = ${(2 * a ** 3) / 3}π$ (cm³) です。`, { parts, fig: <Dome name={`${a} cm`} label={`半径 ${a} cm の半球。切り口の円が下にある`} /> });
    return num(`${how === '直径' ? `直径 ${2 * a}` : `半径 ${a}`} cm の球の、表面積と体積は？`, [4 * a * a, (4 * a ** 3) / 3], `${how === '直径' ? `半径は ${a} cm です。` : ''}表面積は $4π × ${a}^2 = ${4 * a * a}π$ (cm²)、体積は $${rat(4, 3)}π × ${a}^3 = ${(4 * a ** 3) / 3}π$ (cm³) です。`, { parts, fig: <Solid kind="sphere" size={[a]} names={how === '直径' ? [] : [`${a} cm`]} label={`${how} ${how === '直径' ? 2 * a : a} cm の球`} /> });
  },
] satisfies Drill;
