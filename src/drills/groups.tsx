import { look, num, pick, type Drill } from '../lib/drill';
import { Geo, polar, poly } from '../lib/shapes';
import { range, Svg } from '../lib/svg';
import { after, isFlip, MOVES, PLACES, seats, Tri } from '../plays/six-moves';

const SHAPES: [name: string, corners: number][] = [['正三角形', 3], ['正方形', 4], ['正五角形', 5], ['正六角形', 6], ['正七角形', 7], ['正八角形', 8], ['正九角形', 9], ['正十角形', 10], ['正十二角形', 12]];
/** 左へ何度回すと、もとの形に重なるか */
const TURNS: [name: string, deg: number][] = [['正三角形', 120], ['正方形', 90], ['正五角形', 72], ['正六角形', 60], ['正八角形', 45]];
const Regular = ({ name, corners }: { name: string; corners: number }) => <Geo box={[-1.1, -1.1, 1.1, 1.1]} max={150} label={name} items={[poly(range(0, corners - 1).map((i) => polar([0, 0], 1, 90 + ((i + (corners % 2 ? 0 : 0.5)) * 360) / corners)), { c: 'blue', fill: 'blue' })]} />;

/** 頂点に文字を書いた正三角形を 1 つ。axis は、いっしょに描く軸の動きの番号 */
const Card = ({ letters, axis }: { letters: string; axis?: number }) => (
  <Svg w={150} h={132} label={`頂点に文字を書いた正三角形。${seats(letters)}${axis === undefined ? '' : `。${PLACES[axis - 3][0]}の頂点と、三角形の真ん中を通る点線の軸がある`}`}>
    <Tri at={[75, 76]} r={44} letters={letters} move={axis} />
  </Svg>
);
/** 裏返しで動かない文字 */
const still = (letters: string, flip: number) => letters[flip - 3];
/** 群になる集まり。番号は MOVES の順 */
const CLOSED = [[0, 1, 2], [0, 3], [0, 4], [0, 5]];
const listed = (set: number[]) => set.map((k) => MOVES[k].name).join('、');

export default [
  // 正 n 角形の重ね方は 2n 通り
  (r) => {
    const [name, corners] = r.pick(SHAPES);
    return num(`${name}を動かして、もとの形にぴったり重ねます。重ね方は、裏返すのも入れて、全部で何通り？ 動かさないのも、1 通りと数えます。`, corners * 2, `1 つの頂点の行き先は ${corners} 通りです。そのそれぞれに、表のままの置き方と、裏返した置き方が 1 つずつあるので、$${corners} × 2 = ${corners * 2}$ 通りです。`, { unit: '通り', fig: <Regular name={name} corners={corners} /> });
  },
  // 回転をくり返す。もとに戻す
  (r) => {
    const [name, deg] = r.pick(TURNS);
    if (r.pick([true, true, false])) {
      const k = r.pick(range(4, 12).filter((v) => deg * v > 360 && (deg * v) % 360));
      const total = deg * k;
      return num(`${name}を左へ ${deg}° 回すことを、${k} 回続けます。左へ何度回すのと同じ？ 0 以上 360 未満で答えます。`, total % 360, `$${deg} × ${k} = ${total} = 360 × ${Math.floor(total / 360)} + ${total % 360}$ です。360° 回すと元に戻るので、左へ ${total % 360}° 回すのと同じです。`, { unit: '度' });
    }
    const done = deg * r.int(1, 360 / deg - 1);
    return num(`${name}を、左へ ${done}° 回しました。どの頂点も、もとの場所に戻すには、左へあと何度回す？ 0 以上 360 未満で答えます。`, 360 - done, `合わせて 360° 回ると、どの頂点も、もとの場所に戻ります。$360 − ${done} = ${360 - done}$ なので、あと ${360 - done}° です。`, { unit: '度' });
  },
  // 1 回動かしたあとの、頂点の場所
  (r) => {
    const [from, move] = [after('ABC', r.int(0, 5)), r.int(1, 5)];
    // 逆の向きに回した図か、別の軸で裏返した図を、必ず入れる
    const near = isFlip(move) ? r.pick([3, 4, 5].filter((k) => k !== move)) : 3 - move;
    const rest = r.shuffle([1, 2, 3, 4, 5].filter((k) => k !== move && k !== near)).slice(0, 2);
    const to = after(from, move);
    return look(`図の三角形を、${isFlip(move) ? '点線の軸で裏返します' : `${MOVES[move].name.replace('回す', '回します')}`}。どの図になる？`, [move, near, ...rest].map((k) => <Card letters={after(from, k)} />), isFlip(move)
      ? `軸の上にある ${still(from, move)} は動かず、ほかの 2 つが入れかわります。${seats(to)} になります。`
      : `左へ 120° 回すと、どの文字も、上から左下、左下から右下、右下から上へ動きます。${move === 2 ? 'これを 2 回分続けると、' : ''}${seats(to)} になります。`, { fig: <Card letters={from} axis={isFlip(move) ? move : undefined} /> });
  },
  // 2 つ続けて動かす。順番を変えると、結果がちがう
  (r) => {
    const [from, turn, flip] = [after('ABC', r.int(0, 5)), r.int(1, 2), r.int(3, 5)];
    const first = r.pick([true, false]); // 先に回すか
    const name = MOVES[turn].name;
    const [a, b] = first ? [turn, flip] : [flip, turn];
    const mid = after(from, a);
    const to = after(mid, b);
    return look(`図の三角形を、${first ? `${name.replace('回す', '回してから')}、点線の軸で裏返します` : `点線の軸で裏返してから、${name.replace('回す', '回します')}`}。どの図になる？ 軸は紙に固定した線で、三角形といっしょには動きません。`, [to, after(after(from, b), a), mid, after(from, b)].map((letters) => <Card letters={letters} />), first
      ? `先に回すと、${seats(mid)} です。次に裏返すと、軸の上の ${still(mid, flip)} は動かず、ほかの 2 つが入れかわって、${seats(to)} になります。順番を逆にすると、ちがう図になります。`
      : `先に裏返すと、軸の上の ${still(from, flip)} は動かず、${seats(mid)} です。次に回すと、${seats(to)} になります。順番を逆にすると、ちがう図になります。`, { fig: <Card letters={from} axis={flip} /> });
  },
  // 続けた結果がはみ出さない集まり
  (r) => {
    const right = r.pick(CLOSED);
    const once = r.int(1, 2);
    const flips = r.pick([[3, 4], [3, 5], [4, 5]]);
    return pick('群では、中の動きを 2 つ続けた結果も、必ず中にあります。同じ動きを 2 回続ける場合も考えます。正三角形の動きの集まりのうち、群になるのは？ 軸は、上・左下・右下の頂点を通る 3 本です。', [listed(right), listed([0, once]), listed([1, 2]), listed([0, ...flips])], `「${listed(right)}」は、どう続けても、結果が中にあります。ほかの 3 つでは、${once * 120}° を 2 回続けた ${once === 1 ? 240 : 120}°、120° と 240° を続けた「何もしない」、2 つの裏返しを続けた回転が、はみ出します。`);
  },
] satisfies Drill;
