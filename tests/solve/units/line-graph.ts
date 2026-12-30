import { numbers, type Asked, type Solve } from '../check';

/** 折れ線の説明「8 時 4、10 時 6、…」を、[横の名前, 値] の並びにする */
const read = (part: string) => [...part.matchAll(/(\d+ [時月]) (\d+)/g)].map((m) => [m[1], Number(m[2])] as const);
const lines = (label: string) => label.split('目もり').at(-1)!.split('。').slice(1).map(read);
/** いちばん大きいものの番号。2 つ以上あれば、答えが決まらない */
const most = (list: number[], about: string) => {
  const best = Math.max(...list);
  if (list.filter((v) => v === best).length !== 1) throw new Error(`いちばん大きいものが 1 つに決まらない: ${about}`);
  return list.indexOf(best);
};
/** 水の入れ方の言葉から、深さの変わり方 (1 区切りごとの増え方) の条件を決める */
const WATER: [RegExp, (d: number[], v: number[]) => boolean][] = [
  [/いつも同じ勢いで入れました/, (d) => d[0] > 0 && d.every((s) => s === d[0])],
  [/はじめは勢いよく、途中から少しずつ/, (d) => d.every((s) => s > 0) && d[0] > d[3] && d.every((s, i) => !i || s <= d[i - 1])],
  [/はじめは少しずつ、途中から勢いよく/, (d) => d.every((s) => s > 0) && d[0] < d[3] && d.every((s, i) => !i || s >= d[i - 1])],
  [/水を入れ、しばらく止めてから、また/, (d) => d[0] > 0 && d[3] > 0 && d.slice(1, 3).some((s) => s === 0)],
  [/半分まで入れて、そのままに/, (d, v) => d[0] > 0 && d[3] === 0 && v[4] === 5],
  [/いっぱいの水を、同じ勢いで全部ぬきました/, (d, v) => v[0] === 10 && v[4] === 0 && d.every((s) => s === d[0])],
];
/** 表の 2 つの数の、倍・差・和のうち、いつも同じものを使って、先の値を出す */
const follow = ({ fig }: Asked, x: number) => {
  const [xs, ys] = [fig.head.slice(1) as number[], fig.rows[0].slice(1) as number[]];
  const same = (f: (a: number, b: number) => number) => new Set(xs.map((a, i) => f(a, ys[i]))).size === 1;
  const rules = [
    same((a, b) => b / a) && ys[0] / xs[0] * x,
    same((a, b) => b - a) && x + (ys[0] - xs[0]),
    same((a, b) => a + b) && xs[0] + ys[0] - x,
  ].filter((v) => v !== false);
  if (rules.length !== 1) throw new Error(`きまりが ${rules.length} 個: ${xs} ${ys}`);
  return rules[0];
};

export default [
  // 読む問題は 3 通り。1 つの点の高さ、上がり方がいちばん大きい所、2 本の線がいちばんはなれている月
  ({ ask, fig, opts }) => {
    const hour = /(\d+ 時)の気温は何度/.exec(ask);
    if (hour) return new Map(lines(fig.label)[0]).get(hour[1])!;
    if (ask.startsWith('気温の上がり方')) {
      const all = new Map(lines(fig.label)[0]);
      // 選択肢の外に、もっと大きい所や、同じ大きさの所があってもいけない
      const names = [...all.keys()];
      const ups = names.slice(1).map((k, i) => all.get(k)! - all.get(names[i])!);
      const best = most(ups, fig.label);
      const name = `${names[best]}から ${names[best + 1]}`;
      if (!opts.includes(name)) throw new Error(`選択肢に無い: ${name}`);
      return name;
    }
    const [a, b] = lines(fig.label);
    const name = a[most(a.map(([, v], i) => Math.abs(v - b[i][1])), fig.label)][0];
    if (!opts.includes(name)) throw new Error(`選択肢に無い: ${name}`);
    return name;
  },
  // 表を時刻の順に並べて、気温を左から読む。点は同じ間かくに並ぶので、時刻も同じ間かくでないといけない
  ({ fig }) => {
    const [hours, temps, ...more] = [fig.head, ...fig.rows] as (string | number)[][];
    const at = hours.slice(1).map((h, i) => [Number(h), Number(temps[i + 1])]).sort((a, b) => a[0] - b[0]);
    const gaps = new Set(at.slice(1).map(([h], i) => h - at[i][0]));
    if (hours[0] !== '時刻 (時)' || temps[0] !== '気温 (度)' || more.length || temps.length !== hours.length || gaps.size !== 1 || gaps.has(0)) throw new Error(`時刻と気温の表になっていない: ${JSON.stringify([hours, temps, ...more])}`);
    return at.map(([, v]) => v);
  },
  ({ ask, figs }) => {
    const kind = WATER.find(([word]) => word.test(ask));
    if (!kind) throw new Error(`知らない入れ方: ${ask}`);
    const right = figs.flatMap((f, k) => {
      const v = numbers(f.label.split('目もり')[2].split('。')[1]);
      return kind[1](v.slice(1).map((n, i) => n - v[i]), v) ? [k] : [];
    });
    if (right.length !== 1) throw new Error(`あてはまるグラフが ${right.length} 個: ${ask}`);
    return right[0];
  },
  (q) => {
    const x = Number(/(\d+) 分後|が (\d+) 才のとき|が (\d+) cm のとき/.exec(q.ask)!.slice(1).find(Boolean));
    const y = follow(q, x);
    // 問いの文に書いてある数とも合うか
    const candle = /^(\d+) cm のろうそく/.exec(q.ask);
    const around = /まわりの長さが (\d+) cm の長方形/.exec(q.ask);
    if (candle && x + y !== Number(candle[1])) throw new Error(`もとの長さと合わない: ${q.ask}`);
    if (around && (x + y) * 2 !== Number(around[1])) throw new Error(`まわりの長さと合わない: ${q.ask}`);
    if (y < 0) throw new Error(`答えが負の数: ${q.ask}`);
    return y;
  },
  // 時間とともに変わるものは折れ線グラフ、種類ごとの数は棒グラフ
  ({ fig, opts }) => {
    const time = /\d+ 時 \d+/.test(fig.label);
    const right = opts.filter((o) => o.startsWith(time ? '折れ線グラフにする' : '棒グラフにする'));
    if (right.length !== 1 || (fig.name === 'Lines') === time) throw new Error(`直す所が無いか、選択肢が決まらない: ${fig.label}`);
    return right[0];
  },
] satisfies Solve[];
