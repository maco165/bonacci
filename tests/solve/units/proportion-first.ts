import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** 場面の、□ から ○ を出す計算 */
const scene = (s: string): ((x: number) => number) => {
  const [a, b] = numbers(s);
  if (/g の箱に入れた .+ g の玉 □ 個と、全体の重さ ○ g/.test(s)) return (x) => a + b * x;
  if (/ページの本の、読んだ □ ページと、残り ○ ページ/.test(s)) return (x) => a - x;
  if (/才ちがいの姉妹の、妹 □ 才と、姉 ○ 才/.test(s)) return (x) => x + a;
  if (/^正方形の 1 辺 □ cm と、面積 ○ cm²/.test(s)) return (x) => x * x;
  if (/^面積 .+ cm² の長方形の、たて □ cm と、横 ○ cm/.test(s)) return (x) => a / x;
  if (/^1 m .+ 円のリボン □ m と、代金 ○ 円|^1 分に .+ L ずつ水を入れる時間 □ 分と、入れた水の量 ○ L|^1 時間に .+ km ずつ進む時間 □ 時間と、道のり ○ km/.test(s)) return (x) => b * x;
  const sides = /^正([三五六])角形の 1 辺 □ cm と、まわりの長さ ○ cm/.exec(s);
  if (sides) return (x) => ({ 三: 3, 五: 5, 六: 6 })[sides[1]]! * x;
  throw new Error(`知らない場面: ${s}`);
};
/** かっこの中、掛け算、足し算と引き算の順に計算する */
const calc = (s: string): number => {
  const inner = /\(([^()]+)\)/.exec(s);
  if (inner) return calc(s.replace(inner[0], String(calc(inner[1]))));
  const [first, ...rest] = s.trim().split(/ ([+−]) /);
  const times = (t: string) => t.split(' × ').reduce((v, w) => { if (!/^\d+$/.test(w)) throw new Error(`読めない式: ${s}`); return v * Number(w); }, 1);
  return rest.reduce((v, op, i) => (i % 2 ? v : v + (op === '+' ? 1 : -1) * times(rest[i + 1])), times(first));
};

export default [
  // 1 組目の何倍かを見て、同じだけ倍にする。2 組目も、同じ割合で増えているはず
  ({ ask, fig }) => {
    const [a, x, b, y, c] = numbers(fig.label);
    if (!near(x * b, y * a)) throw new Error(`比例していない表: ${ask} ${fig.label}`);
    return (x * c) / a;
  },
  // □ を 2 倍、3 倍にして、○ も 2 倍、3 倍になるかを見る
  ({ ask, opts }) => only(ask, opts.map((o) => { const f = scene(o); return [1, 2, 3, 4, 5].every((x) => near(f(x * 2), f(x) * 2) && near(f(x * 3), f(x) * 3)); })),
  // □ に 1 から 9 までを入れて、場面から出した数と、式の数がいつも同じものを選ぶ
  ({ ask, nums: [a, b, c], opts }) => {
    const f = (x: number) => {
      if (/^1 本 .+ 円のえん筆を □ 本と、.+ 円のノートを 1 さつ/.test(ask)) return b * x + c;
      if (/^たてが .+ cm、横が □ cm の長方形があります。まわりの長さは/.test(ask)) return a + x + a + x;
      if (/^水が .+ L 入った水そうから、1 分に .+ L ずつぬきます。□ 分後に残る/.test(ask)) return a - c * x;
      if (/^色紙を □ 人に .+ まいずつ配ると、.+ まい余りました。色紙は全部で/.test(ask)) return x * a + b;
      throw new Error(`知らない場面: ${ask}`);
    };
    return only(ask, opts.map((o) => [1, 2, 3, 4, 5, 6, 7, 8, 9].every((x) => calc(o.replace(/ = ?○$/, '').replace('□', String(x))) === f(x))));
  },
  // 1 分ごとの増え方が、いつも同じことを確かめてから、のばす
  ({ ask, nums, fig }) => {
    const at = [...fig.label.matchAll(/(\d+) 分 (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const up = at[1][1];
    if (at.length < 3 || at.some(([t, d]) => d !== t * up)) throw new Error(`0 から同じずつ増えていない: ${fig.label}`);
    return ask.includes('なるのは何分後') ? nums[0] / up : nums[0] * up;
  },
  // 全部の重さが何倍かを見て、数も同じだけ倍にする
  ({ nums: [some, part, all] }) => (all / part) * some,
] satisfies Solve[];
