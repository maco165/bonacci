import type { Shown } from '../asked';
import type { Solve } from '../check';
import { must, only } from './lib/m3c';
import { num } from './lib/moves';

type Net = { label: string; names: string[]; lines: { a: string; b: string; t: number }[]; arrow: boolean; said: Map<string, string> };
/** 図の説明から、駅と線と、点の横の字を読む。図に渡した点・線・色とも照らす */
const net = (fig: Shown): Net => {
  const { label, arrow = false } = fig; // 説明は、読むたびに図を描くので、1 度だけ読む
  const names: string[] = fig.dots.map((d: { name: string }) => d.name);
  const lines = new RegExp(`${arrow ? '矢印' : '線'}は、([^。]+)`).exec(label)![1].split('、').map((s) => {
    const [, a, b, t] = (arrow ? /^([A-Z]) から ([A-Z]) へ (−?\d+)$/ : /^([A-Z]) と ([A-Z]) が (\d+) 分$/).exec(s)!;
    return { a, b, t: num(t) };
  });
  const side = /点の横の字は、([^。]+)$/.exec(label)?.[1].split('、').map((s) => /^([A-Z]) が (.+)$/.exec(s)!.slice(1) as [string, string]) ?? [];
  const drawn = (l: { a: number; b: number; name: string }) => `${names[l.a]}${names[l.b]} ${l.name.replace(' 分', '')}`;
  must(new Set(names).size === names.length && lines.length === fig.links.length && lines.every((l, i) => drawn(fig.links[i]) === `${l.a}${l.b} ${String(l.t).replace('-', '−')}`), `線の説明と図: ${label}`);
  must(new Set(lines.map((l) => (arrow ? [l.a, l.b] : [l.a, l.b].sort()).join())).size === lines.length && lines.every((l) => l.a !== l.b && (arrow || l.t > 0)), `線が重なるか、時間が 0 以下: ${label}`);
  must(side.length === fig.dots.filter((d: { sub?: string }) => d.sub).length && side.every(([name, s]) => fig.dots[names.indexOf(name)].sub === s), `点の横の字: ${label}`);
  return { label, names, lines, arrow, said: new Map(side) };
};
type Way = { by: string[]; t: number };
/** from から to への道を全部。同じ所は 2 度通らない。through を渡すと、途中に通ってよい所を決められる */
const ways = ({ lines, arrow }: Net, from: string, to: string, through?: string[]): Way[] => {
  const all: Way[] = [];
  const go = (by: string[], t: number) => {
    const at = by.at(-1)!;
    if (at === to) { all.push({ by, t }); return; }
    if (by.length > 1 && through && !through.includes(at)) return;
    for (const l of lines) for (const [p, q] of arrow ? [[l.a, l.b]] : [[l.a, l.b], [l.b, l.a]]) if (p === at && !by.includes(q)) go([...by, q], t + l.t);
  };
  go([from], 0);
  return all;
};
/** いちばん短い時間。道が無ければ Infinity */
const least = (all: Way[]) => Math.min(...all.map((w) => w.t));
/** いちばん小さいもの。2 つあれば、問題がおかしい */
const first = (rows: [name: string, t: number][], what: string) => {
  const low = Math.min(...rows.map(([, t]) => t));
  const same = rows.filter(([, t]) => t === low);
  must(same.length === 1, `いちばん小さいものが ${same.map(([name]) => name)}: ${what}`);
  return same[0][0];
};
const minutes = (s: string) => Number(/^(?:仮 )?(\d+) 分$/.exec(s)![1]);

const streets = new Map<string, [number, number]>();
/** 右と上の並びを全部書き出して道を数え、交差点ごとに「左から来る数 + 下から来る数」を足したものとも合わせる */
const blocks = (wide: number, high: number): [number, number] => {
  const key = `${wide} ${high}`;
  if (!streets.has(key)) {
    let listed = 0;
    for (let bits = 0; bits < 2 ** (wide + high); bits++) if ([...bits.toString(2)].filter((c) => c === '1').length === wide) listed++;
    const at: number[][] = [];
    let spots = 0;
    for (let x = 0; x <= wide; x++) { at[x] = []; for (let y = 0; y <= high; y++) { at[x][y] = x || y ? (at[x - 1]?.[y] ?? 0) + (at[x][y - 1] ?? 0) : 1; spots++; } }
    must(listed === at[wide][high], `${key} の道の数`);
    streets.set(key, [listed, spots]);
  }
  return streets.get(key)!;
};

export default [
  ({ ask, fig }) => {
    must(ask === '数字は、となりの駅まで乗る時間です。乗りかえの時間は考えません。S 駅から G 駅まで、いちばん早くて何分？', ask);
    const map = net(fig);
    const all = ways(map, 'S', 'G');
    // 時間を聞くだけだが、わけに書く道も 1 つに決まるように、いちばん早い道は 1 本だけ
    first(all.map((w) => [w.by.join('→'), w.t]), map.label);
    return least(all);
  },
  // 青い駅の時間と「仮」の時間を、全部の道から出し直す。次に決まるのは、まだ青くない駅のうち、本当の時間がいちばん短い駅
  ({ ask, opts, fig }) => {
    must(ask === '青い駅は、S 駅からのいちばん短い時間が決まった駅です。「仮」は、青い駅だけを通って着く、いちばん短い時間です。時間の短い駅から順に決めるとき、次に決まる駅は？', ask);
    const map = net(fig);
    const blue = /青い駅は ([^。]+)。/.exec(map.label)![1].split('、');
    must(map.names.every((name, i) => blue.includes(name) === (fig.dots[i].c === 'blue')), `青い駅: ${map.label}`);
    const rest = map.names.filter((name) => !blue.includes(name));
    must(blue.every((name) => minutes(map.said.get(name)!) === (name === 'S' ? 0 : least(ways(map, 'S', name)))), `青い駅の時間: ${map.label}`);
    const shown = rest.map((name): [string, number] => {
      const t = least(ways(map, 'S', name, blue));
      must(map.said.get(name) === (t === Infinity ? 'まだ' : `仮 ${t} 分`), `${name} の仮の時間は ${t}: ${map.label}`);
      return [name, t];
    });
    const next = first(shown, map.label);
    must(first(rest.map((name) => [name, least(ways(map, 'S', name))]), map.label) === next, `仮の時間で選ぶと、いちばん近い駅にならない: ${map.label}`);
    must(opts.length === rest.length && opts.every((o) => rest.includes(o[0])), `${opts} ${map.label}`);
    return `${next} 駅`;
  },
  ({ ask, fig }) => {
    const told = Number(/^「仮」は、S 駅から直接乗ったときの時間です。いま、X 駅が (\d+) 分に決まりました。X 駅を通る行き方とくらべ、早いほうを新しい仮の時間にします。A 駅と B 駅は、それぞれ何分？$/.exec(ask)![1]);
    const map = net(fig);
    const [direct, best] = [(name: string) => least(ways(map, 'S', name, [])), (name: string) => least(ways(map, 'S', name))];
    must(minutes(map.said.get('X')!) === told && best('X') === told && first(['X', 'A', 'B'].map((name) => [name, direct(name)]), map.label) === 'X', `X の時間: ${map.label}`);
    return ['A', 'B'].map((name) => {
      must(map.said.get(name) === `仮 ${direct(name)} 分`, `${name} の仮の時間: ${map.label}`);
      return least(ways(map, 'S', name, ['X']));
    });
  },
  ({ ask, fig }) => {
    must(ask === '図の線が道です。S から G まで、右か上へだけ進む道は何通り？ また、たての線と横の線が出合う点 (S、G、角もふくむ) は何個？', ask);
    const [wide, high] = /^横に (\d+) つ、たてに (\d+) つ並んだ、ます目の線の図。左下の角が S、右上の角が G$/.exec(fig.label)!.slice(1).map(Number);
    must(fig.a === wide && fig.b === high, fig.label);
    return blocks(wide, high);
  },
  ({ ask, opts, fig }) => {
    if (fig.name) {
      must(ask === '矢印の数字は、車が使う電気の量です。B から A へは下り坂で、電気が戻るので、負の数です。S から A まで、使う量はいちばん少なくていくつ？', ask);
      const map = net(fig);
      must(map.lines.every((l) => (l.t < 0) === (`${l.a}${l.b}` === 'BA')), map.label);
      const all = ways(map, 'S', 'A');
      first(all.map((w) => [w.by.join('→'), w.t]), map.label);
      return least(all);
    }
    // 仮の時間がいちばん短い駅を、もう決めてよいわけ。ほかの駅を先に通る道は、そこまでの時間だけで、もう長い
    const [, list, name, t] = /^どの線の時間も 0 以上です。仮の時間は、(.+)で、ほかの駅はまだ分かりません。([A-Z]) 駅を (\d+) 分と決めてよいのは、なぜ？$/.exec(ask)!;
    const times = list.split('、').map((s) => { const [, at, v] = /^([A-Z]) 駅が (\d+) 分$/.exec(s)!; return [at, Number(v)] as [string, number]; });
    must(first(times, ask) === name && Object.fromEntries(times)[name] === Number(t), ask);
    const others = times.filter(([at]) => at !== name);
    return only(opts.map((o) => {
      const late = /^([A-Z]) 駅か ([A-Z]) 駅を先に通ると、そこまでで (\d+) 分以上かかるから$/.exec(o);
      if (late) return others.map(([at]) => at).join() === `${late[1]},${late[2]}` && others.every(([, v]) => v >= Number(late[3])) && Number(late[3]) > Number(t);
      // 図の上の近さと、駅の数は、時間とは別。道は、まだ全部は調べていない
      must([`${name} 駅は、路線図の中で、S 駅のいちばん近くにあるから`, `${name} 駅へは、ほかのどの駅よりも、通る駅の数が少ないから`, `${name} 駅へ行く道を全部調べて、${t} 分がいちばん早かったから`].includes(o), `まだ考えていない選択肢: ${o}`);
      return false;
    }));
  },
] satisfies Solve[];
