import { numbers, type Solve } from '../check';
import { maths, must, theOne } from '../j1-calc';

const [SSS, SAS, ASA, NONE] = ['3 組の辺がそれぞれ等しい', '2 組の辺とその間の角がそれぞれ等しい', '1 組の辺とその両端の角がそれぞれ等しい', 'どれも使えない'];
const [SAME, GIVEN, CROSS, ALT] = ['同じ辺 (共通な辺) だから', '問題の文に書いてあるから', '対頂角は等しいから', '平行線の錯角は等しいから'];

export default [
  ({ raw, fig }) => {
    const all = maths(raw);
    must(fig.label.endsWith(all.join(', ')), '図の説明が、問いと同じか');
    // △ABC の側の名前。対応する頂点は A と D、B と E、C と F
    const left = all.map((s) => {
      const [l, r] = s.split(' = ').map((v) => v.replace('∠', ''));
      must([...l].map((c) => ({ A: 'D', B: 'E', C: 'F' })[c]).join('') === r, '対応する頂点の順か');
      return l;
    });
    const [edges, angles] = [left.filter((v) => v.length === 2), left.filter((v) => v.length === 1)];
    if (edges.length === 3) return SSS;
    if (edges.length === 2) return [...edges[0]].find((c) => edges[1].includes(c)) === angles[0] ? SAS : NONE; // 2 つの辺に共通な頂点が、間の角
    must(edges.length === 1 && angles.length === 2, '辺か角が、合わせて 3 組か');
    // 両端でない角なら、残りの角を出せば使えてしまうので、問いとして決まらない
    must(angles.every((c) => edges[0].includes(c)), '両端の角か');
    return ASA;
  },
  ({ ask }) => {
    const [, one, two] = /証明で、(\S+) = (\S+) といえる理由/.exec(ask)!;
    if (one[0] !== '∠') {
      if ([...one].sort().join() === [...two].sort().join()) return SAME;
      // 仮定: 長さが同じと書いてあるか、中点か、等しい 2 辺が書いてある
      const told = ask.includes(`${one} = ${two} です`) || (/(線分 AB と CD は平行で、長さも同じ)/.test(ask) && one === 'AB' && two === 'DC') || (/それぞれの中点 O/.test(ask) && ['AO BO', 'CO DO'].includes(`${one} ${two}`));
      must(told, '問いの文に、書いてある辺か');
      return GIVEN;
    }
    if (/∠A の二等分線/.test(ask) && one === '∠BAD' && two === '∠CAD') return GIVEN;
    const [p, q] = [one.slice(1), two.slice(1)];
    // 同じ頂点で、2 本の直線が交わってできる向かい合う角
    if (p[1] === q[1]) { must(p[1] === 'O' && /AB と CD が、それぞれの中点 O/.test(ask) && p + q === 'AOCBOD', '向かい合う角か'); return CROSS; }
    // 平行な 2 本に、頂点どうしを結ぶ線が交わる。頂点を結ぶ線の両側にできる角
    must(/平行/.test(ask), '平行な直線があるか');
    must(['BAC DCA', 'BCA DAC', 'OAB ODC', 'OBA OCD'].includes(`${p} ${q}`), '錯角の位置か');
    return ALT;
  },
  // 底角は等しい
  ({ ask, nums: [deg] }) => {
    if (/∠B は \d+° です。∠A は/.test(ask)) { must(deg < 90, '三角形になるか'); return 180 - deg * 2; }
    must(/∠A は \d+° です。∠B は/.test(ask), '頂角から底角か');
    return (180 - deg) / 2;
  },
  // 平行四辺形の、となり合う角は合わせて 180°。向かい合う辺は等しい
  ({ fig }) => { const [b, , bc] = numbers(fig.label); return [180 - b, bc]; },
  // 逆の「〜ならば」には合い、「〜の倍数」にならない数
  ({ nums: [p, q, from, to], opts }) => { must(p === to && q === from, '逆の文か'); return theOne(opts, (o) => Number(o) % from === 0 && Number(o) % to !== 0); },
] satisfies Solve[];
