import type { Solve } from '../check';

/** 印の付いた式 (${4(√11 + √7)|9}$ など) を、小数で計算する */
const value = (raw: string): number => {
  const js = raw.replaceAll('$', '').replaceAll('−', '-').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d)(?=\(|Math)/g, '$1*').replace(/^(.*)$/, '$1');
  const cut = /^\{(.+)\|(.+)\}$/.exec(js);
  return Function(`return ${cut ? `(${cut[1]})/(${cut[2]})` : js}`)();
};
/** 条件に合う選択肢が 1 つだけのとき、その番号。2 つ以上や 0 なら、問題がおかしい */
const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };
/** (ax + b)(cx + d) の [a, b, c, d] */
const factors = (raw: string) => {
  const m = [...raw.matchAll(/\((\d*)x ([+−]) (\d+)\)/g)].flatMap(([, a, sign, b]) => [Number(a || 1), sign === '+' ? Number(b) : -Number(b)]);
  if (m.length !== 4) throw new Error(`2 つのかっこに見えない: ${raw}`);
  return m;
};
const expand = ([a, b, c, d]: number[]) => [a * c, a * d + b * c, b * d];
/** ax^2 + bx + c の [a, b, c] */
const quadratic = (raw: string) => {
  const m = /(\d*)x\^2(?: ([+−]) (\d*)x)?(?: ([+−]) (\d+))?/.exec(raw)!;
  const signed = (sign?: string, n?: string) => (sign ? (sign === '+' ? 1 : -1) * Number(n || 1) : 0);
  return [Number(m[1] || 1), signed(m[2], m[3]), signed(m[4], m[5])];
};

export default [
  // 根号の値をおよそで出し、図の説明にある位置と比べる
  ({ raw, fig }) => {
    const v = value(/\$(.+?)\$/.exec(raw)![1]);
    const far = [...fig.label.matchAll(/([A-D]) は 約 ([\d.]+)/g)].map((m) => Math.abs(Number(m[2]) - v));
    return only(far.map((d) => d < 0.051));
  },
  // もとの分数と同じ大きさで、分母に √ が残らないもの
  ({ raw, rawOpts }) => {
    const v = value(/\$(.+?)\$/.exec(raw)![1]);
    return only(rawOpts.map((o) => Math.abs(value(o) - v) < 1e-9 && !/\|.*√/.test(o)));
  },
  ({ raw }) => expand(factors(raw)),
  // 選択肢を展開して、もとの式に戻るもの
  ({ raw, rawOpts }) => {
    const want = quadratic(raw).join();
    return only(rawOpts.map((o) => expand(factors(o)).join() === want));
  },
  // x² + y² は、そのまま 2 乗して足す。くり返す小数は、10 か 100 か 1000 を掛けて、もとを引く (99 倍などになる)
  ({ ask, nums }) => {
    if (ask.includes('√')) { const [a, b] = nums.map(Math.sqrt); return (a + b) ** 2 + (a - b) ** 2; }
    const [, whole, tail, part] = /(\d+)\.(\d+)… のように、(\d+) を/.exec(ask)!;
    if (!`${part.repeat(tail.length)}`.startsWith(tail)) throw new Error(`くり返しが合わない: ${ask}`);
    return Number(whole) + Number(part) / (10 ** part.length - 1);
  },
] satisfies Solve[];
