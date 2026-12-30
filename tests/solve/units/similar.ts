import { numbers, type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

const [SSS, SAS, AA, NONE] = ['3 組の辺の比がすべて等しい', '2 組の辺の比とその間の角がそれぞれ等しい', '2 組の角がそれぞれ等しい', 'どれも使えない'];
/** 「三角形 ABC の AB は 15 cm、角 B は 50°」から、辺の長さと角の大きさ */
const parts = (s: string) => new Map([...s.matchAll(/(?:([A-F]{2}) は (\d+) cm|角 ([A-F]) は (\d+)°)/g)].map((m) => [m[1] ?? m[3], Number(m[2] ?? m[4])] as const));
/** △ABC の名前に直す。対応する頂点は A と D、B と E、C と F */
const rename = (key: string) => [...key].map((c) => ({ D: 'A', E: 'B', F: 'C' })[c] ?? c).join('');

export default [
  // 対応する辺の比は、どれも同じ
  ({ fig }) => { const [ab, bc, de] = numbers(fig.label); return (bc * de) / ab; },
  ({ fig, opts }) => {
    const [one, two] = fig.label.split('。').map(parts);
    const mate = new Map([...two].map(([k, v]) => [rename(k), v]));
    const edges = [...one.keys()].filter((k) => k.length === 2);
    const angles = [...one.keys()].filter((k) => k.length === 1);
    const usable = (): string => {
      if (edges.length === 0) {
        // 2 つの角が分かれば、残りの角も分かる
        const full = (m: Map<string, number>) => { const known = ['A', 'B', 'C'].filter((k) => m.has(k)); must(known.length === 2, '角が 2 つか'); const rest = 180 - known.reduce((s, k) => s + m.get(k)!, 0); return ['A', 'B', 'C'].map((k) => m.get(k) ?? rest); };
        const [p, q] = [full(one), full(mate)];
        // 名前の順に合わなければ、どの順でも合わない問題でなければ困る
        const same = p.every((v, i) => v === q[i]);
        must(same || [...p].sort().join() !== [...q].sort().join(), '頂点の順を入れかえると、相似になってしまう');
        return same ? AA : NONE;
      }
      must(edges.every((k) => mate.has(k)) && angles.every((k) => mate.has(k)), '同じ場所の辺と角か');
      const rates = edges.map((k) => mate.get(k)! / one.get(k)!);
      const same = rates.every((v) => near(v, rates[0]));
      if (edges.length === 3) {
        const sorted = [edges.map((k) => one.get(k)!), edges.map((k) => mate.get(k)!)].map((v) => v.sort((a, b) => a - b));
        must(same || !sorted[0].every((v, i) => near(sorted[1][i] / v, sorted[1][0] / sorted[0][0])), '頂点の順を入れかえると、相似になってしまう');
        return same ? SSS : NONE;
      }
      must(edges.length === 2 && angles.length === 1, '辺 2 つと角 1 つか');
      const between = [...edges[0]].find((c) => edges[1].includes(c));
      return same && between === angles[0] && one.get(angles[0]) === mate.get(angles[0]) ? SAS : NONE;
    };
    return opts.indexOf(usable());
  },
  // AD : AB = DE : BC、AD : DB = AE : EC
  ({ ask, fig }) => {
    const [ad, db, other] = numbers(fig.label);
    if (ask.includes('BC の長さは')) { must(fig.label.includes('、DE は'), 'DE の長さがあるか'); return (other * (ad + db)) / ad; }
    must(ask.includes('EC の長さは') && fig.label.includes('、AE は'), 'AE の長さがあるか');
    return (other * db) / ad;
  },
  // 面積の比は相似比の 2 乗、体積の比は 3 乗
  ({ ask, nums: [, m, n, v] }) => { must(ask.includes('面積') !== ask.includes('体積') && m < n, '面積か体積か'); return v * (n / m) ** (ask.includes('面積') ? 2 : 3); },
  // 高さ : 影 が同じ
  ({ nums: [pole, short, long], fig }) => { must([long, pole, short].every((v, i) => numbers(fig.label)[i] === v), '図の数が、問いと同じか'); return (pole / short) * long; },
] satisfies Solve[];
