import { numbers, type Solve } from '../check';

/** 式を、( ) の中 → かけ算とわり算 → たし算とひき算の順に計算する。途中が負の数や分数になる式は、4 年では計算できない */
const calc = (s: string, strict = true): number => {
  const t = s.match(/\d+|[+−×÷()]/g)!;
  let at = 0;
  const ok = (v: number) => { if (strict && (v < 0 || !Number.isInteger(v))) throw new Error(`途中が ${v} になる: ${s}`); return v; };
  const one = (): number => {
    if (t[at] !== '(') return Number(t[at++]);
    at++;
    const v = sum();
    at++;
    return v;
  };
  const product = () => { let v = one(); while (t[at] === '×' || t[at] === '÷') v = ok(t[at++] === '×' ? v * one() : v / one()); return v; };
  const sum = (): number => { let v = product(); while (t[at] === '+' || t[at] === '−') v = ok(t[at++] === '+' ? v + product() : v - product()); return v; };
  const v = sum();
  if (at !== t.length) throw new Error(`読めない式: ${s}`);
  return v;
};
const only = (opts: string[], value: number, ask: string) => {
  const right = opts.filter((o) => calc(o, false) === value);
  if (right.length !== 1) throw new Error(`${value} になる式が ${right.length} 個: ${ask} ${opts.join(' / ')}`);
  return right[0];
};

export default [
  ({ ask }) => calc(ask.replace(' は？', '')),
  ({ ask }) => calc(ask.replace(' は？', '')),
  // 場面から代金やおつりを出し、その数になる式をさがす
  ({ ask, opts }) => {
    const at = (re: RegExp) => { const m = re.exec(ask); return m && m.slice(1).map(Number); };
    const set = at(/^1 本 (\d+) 円の花と、1 枚 (\d+) 円のカードを組にして、(\d+) 組買います。代金/);
    if (set) return only(opts, Array.from({ length: set[2] }, () => set[0] + set[1]).reduce((a, b) => a + b), ask);
    const change = at(/^1 個 (\d+) 円のパンを (\d+) 個買って、(\d+) 円を出しました。おつり/);
    if (change) return only(opts, change[2] - change[0] * change[1], ask);
    const cheap = at(/^1 個 (\d+) 円のりんごが、どれも (\d+) 円安くなっています。(\d+) 個買うときの代金/);
    if (cheap) return only(opts, cheap[0] * cheap[2] - cheap[1] * cheap[2], ask);
    const two = at(/^(\d+) 円のパンと (\d+) 円の牛乳を 1 つずつ買い、(\d+) 円を出しました。おつり/);
    if (two) return only(opts, two[2] - two[0] - two[1], ask);
    throw new Error(`知らない場面: ${ask}`);
  },
  // □ に数を順に入れて、両側が等しくなる数をさがす
  ({ ask, fig }) => {
    const [left, right] = ask.replace(' です。□ に入る数は？', '').split('=');
    const all = Array.from({ length: 1001 }, (_, x) => x).filter((x) => calc(left) === calc(right.replace('□', String(x)), false));
    if (all.length !== 1) throw new Error(`□ に入る数が ${all.length} 個: ${ask}`);
    // 図のある問題は、2 つの長方形の横を合わせた長さになる
    if (fig.name) { const [height, , a, b] = numbers(fig.label); if (a + b !== all[0] || height !== calc(left) / all[0]) throw new Error(`図とちがう: ${ask} ${fig.label}`); }
    return all[0];
  },
  ({ ask, fig }) => {
    const [side] = numbers(fig.label);
    return Number(/まわりの長さは (\d+) cm/.exec(ask)![1]) / 2 - side;
  },
] satisfies Solve[];
