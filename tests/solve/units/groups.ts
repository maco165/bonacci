import type { Shown } from '../asked';
import type { Solve } from '../check';
import { must, only } from './lib/calc';

type P2 = number[];
type Move = (p: P2) => P2;
const gap = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 真ん中が原点の、正 n 角形の頂点。上から左まわり */
const corners = (n: number): P2[] => Array.from({ length: n }, (_, k) => { const t = Math.PI / 2 + (2 * Math.PI * k) / n; return [Math.cos(t), Math.sin(t)]; });
/** 真ん中のまわりに、左へ deg 度回す */
const turn = (deg: number): Move => { const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]; return ([x, y]) => [c * x - s * y, s * x + c * y]; };
/** 真ん中と点 u を通る軸で裏返す。軸の向きの分は残し、軸に垂直な分だけ、向きを逆にする。u は紙の上の点なので、図形を動かしても変わらない */
const flip = ([a, b]: P2): Move => ([x, y]) => { const along = x * a + y * b; return [2 * along * a - x, 2 * along * b - y]; };

const NAMES: Record<string, number> = { 正三角形: 3, 正方形: 4, 正五角形: 5, 正六角形: 6, 正七角形: 7, 正八角形: 8, 正九角形: 9, 正十角形: 10, 正十二角形: 12 };
const counted = new Map<number, number>();
/** 頂点を 1 つずつ置いていき、先に置いたどの頂点との距離も変わらない置き方だけを残して、数える */
const fits = (n: number) => {
  const at = corners(n);
  const go = (put: number[]): number => {
    const k = put.length;
    if (k === n) return 1;
    return at.reduce((sum, p, to) => sum + (!put.includes(to) && put.every((q, j) => Math.abs(gap(at[q], p) - gap(at[j], at[k])) < 1e-9) ? go([...put, to]) : 0), 0);
  };
  if (!counted.has(n)) counted.set(n, go([]));
  return counted.get(n)!;
};

const PLACES = ['上', '左下', '右下'];
const SPOTS = corners(3);
/** 順に動かしたとき、上・左下・右下にあった頂点が、それぞれどの場所に来るか */
const lands = (moves: Move[]) => SPOTS.map((spot) => {
  const end = moves.reduce((p, move) => move(p), spot);
  const to = SPOTS.findIndex((s) => gap(s, end) < 1e-9);
  must(to >= 0, '動かしたあと、もとの形に重ならない');
  return to;
});
const cards = new Map<string, { letters: string[]; axis: P2 | undefined }>();
/** 三角形の図の説明から、上・左下・右下の文字と、軸の通る頂点。図に渡した値と同じかも見る。図は 24 通りだけなので、1 度読んだ図は覚えておく */
const card = (fig: Shown) => {
  const key = `${fig.name}/${fig.letters}/${fig.axis}`;
  if (!cards.has(key)) cards.set(key, readCard(fig));
  return cards.get(key)!;
};
const readCard = (fig: Shown) => {
  const { label } = fig;
  const m = /^頂点に文字を書いた正三角形。上が ([ABC])、左下が ([ABC])、右下が ([ABC])(?:。(上|左下|右下)の頂点と、三角形の真ん中を通る点線の軸がある)?$/.exec(label)!;
  const letters = m.slice(1, 4);
  must(fig.name === 'Card' && new Set(letters).size === 3 && fig.letters === letters.join(''), label);
  must(m[4] ? fig.axis === 3 + PLACES.indexOf(m[4]) : fig.axis === undefined, `軸の場所: ${label}`);
  return { letters, axis: m[4] ? SPOTS[PLACES.indexOf(m[4])] : undefined };
};
/** 図の三角形を順に動かし、文字の場所が同じになる図を選ぶ */
const after = (start: ReturnType<typeof card>, figs: Shown[], moves: Move[]) => {
  const now: string[] = [];
  lands(moves).forEach((to, from) => { now[to] = start.letters[from]; });
  const seen = figs.map((f) => { const c = card(f); must(!c.axis, '選ぶ図に軸がある'); return c.letters.join(''); });
  must(new Set(seen).size === 4, `同じ図が 2 つある: ${seen}`);
  return only(seen.map((s) => s === now.join('')));
};

export default [
  ({ ask, fig }) => {
    const [, name] = /^(正.+形)を動かして、もとの形にぴったり重ねます。重ね方は、裏返すのも入れて、全部で何通り？ 動かさないのも、1 通りと数えます。$/.exec(ask)!;
    must(name in NAMES && fig.name === 'Regular' && fig.label === name && fig.corners === NAMES[name], `${ask} ${fig.corners}`);
    return fits(NAMES[name]);
  },
  // 頂点を本当に回し、どの頂点の場所も合う角を、0° から 359° まで 1° ずつさがす
  ({ ask }) => {
    const back = /^(正.+形)を、左へ (\d+)° 回しました。どの頂点も、もとの場所に戻すには、左へあと何度回す？ 0 以上 360 未満で答えます。$/.exec(ask);
    const again = /^(正.+形)を左へ (\d+)° 回すことを、(\d+) 回続けます。左へ何度回すのと同じ？ 0 以上 360 未満で答えます。$/.exec(ask);
    const [, name, deg, times] = (back ?? again)!;
    const at = corners(NAMES[name]);
    const step = turn(Number(deg));
    let now = at;
    for (let k = 0; k < Number(times ?? 1); k++) now = now.map(step);
    must(now.every((p) => at.some((q) => gap(p, q) < 1e-9)), `回したあと、もとの形に重ならない: ${ask}`);
    const [from, to] = back ? [now, at] : [at, now];
    const all = Array.from({ length: 360 }, (_, d) => d).filter((d) => from.every((p, k) => gap(turn(d)(p), to[k]) < 1e-9));
    must(all.length === 1, `合う角が ${all.length} つ: ${ask}`);
    return all[0];
  },
  ({ ask, fig, figs }) => {
    const start = card(fig);
    const deg = /^図の三角形を、左へ (\d+)° 回します。どの図になる？$/.exec(ask);
    must(deg ? !start.axis : ask === '図の三角形を、点線の軸で裏返します。どの図になる？' && !!start.axis, ask);
    return after(start, figs, [deg ? turn(Number(deg[1])) : flip(start.axis as P2)]);
  },
  // 書いてある順に 2 つ動かす。軸は紙の上の線なので、回しても変えない
  ({ ask, fig, figs }) => {
    const start = card(fig);
    const [, first, second] = /^図の三角形を、(.+?)、(.+?)ます。どの図になる？ 軸は紙に固定した線で、三角形といっしょには動きません。$/.exec(ask)!;
    const read = (s: string): Move => { const m = /^左へ (\d+)° 回し(?:てから)?$/.exec(s); if (m) return turn(Number(m[1])); must(/^点線の軸で裏返し(?:てから)?$/.test(s) && !!start.axis, s); return flip(start.axis as P2); };
    must(first.endsWith('てから') && !second.endsWith('てから') && first.startsWith('点線') !== second.startsWith('点線'), ask);
    return after(start, figs, [read(first), read(second)]);
  },
  // 集まりの中の 2 つを、同じもの 2 回も入れて全部続けてみる。結果が 1 つもはみ出さないものだけが群
  ({ ask, opts }) => {
    must(ask === '群では、中の動きを 2 つ続けた結果も、必ず中にあります。同じ動きを 2 回続ける場合も考えます。正三角形の動きの集まりのうち、群になるのは？ 軸は、上・左下・右下の頂点を通る 3 本です。', ask);
    const read = (s: string): Move[] => {
      if (s === '何もしない') return [];
      const deg = /^左へ (\d+)° 回す$/.exec(s);
      return [deg ? turn(Number(deg[1])) : flip(SPOTS[['たての軸で裏返す', '左下の軸で裏返す', '右下の軸で裏返す'].indexOf(s)])];
    };
    return only(opts.map((o) => {
      const all = o.split('、').map(read);
      const have = new Set(all.map((m) => lands(m).join()));
      must(have.size === all.length, `同じ動きが 2 つある: ${o}`);
      const closed = all.every((a) => all.every((b) => have.has(lands([...a, ...b]).join())));
      // はみ出さないものは、何もしない動きと、もとに戻す動きも持っている
      const same = lands([]).join();
      must(!closed || (have.has(same) && all.every((a) => all.some((b) => lands([...a, ...b]).join() === same))), `群の約束が足りない: ${o}`);
      return closed;
    }));
  },
] satisfies Solve[];
