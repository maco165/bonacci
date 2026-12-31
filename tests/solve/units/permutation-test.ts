import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { mean } from './lib/spread';
import { choose } from './lib/trials';

const num = (s: string) => Number(s.replace('−', '-'));
const kept = new Map<string, { all: number[][]; at: Map<string, number> }>();
/** n 個から k 個を選ぶ選び方を全部と、選び方からその番号を引く表。同じ組は 1 度だけ数え上げる */
const ways = (n: number, k: number) => { const key = `${n} ${k}`; if (!kept.has(key)) { const all = choose(n, k); kept.set(key, { all, at: new Map(all.map((p, i) => [p.join(), i])) }); } return kept.get(key)!; };
const picks = (n: number, k: number) => ways(n, k).all;
/** A の名札を k 枚付ける付け方を全部ためし、それぞれの、平均の差 (A − B) */
const gaps = (all: number[], k: number) => picks(all.length, k).map((a) => mean(a.map((i) => all[i])) - mean(all.filter((_, i) => !a.includes(i))));
/** いまの差と同じか、それより端にある付け方の割合 */
const share = (list: number[], now: number, sides: string) => {
  const [up, down] = [list.filter((v) => v >= now - 1e-9).length, list.filter((v) => v <= -now + 1e-9).length];
  must(now > 0 && list.some((v) => near(v, now)), `いまの差 ${now} が、付け方の中に無い`);
  return (sides === '両側' ? up + down : up) / list.length;
};

export default [
  // 読み上げのとおりに 2 組に分けて、平均を引く
  ({ ask, fig: { label, values, a } }) => {
    const n = Number(/^(\d) 個の成績に、A と B の名札を付けかえました。A の平均から B の平均を引いた差は？$/.exec(ask)![1]);
    const tags = new RegExp(`^名札の付いた ${n} 個の値。(.+)$`).exec(label)![1].split('、').map((s) => /^(\d+) は ([AB])$/.exec(s)!);
    const of = (name: string) => tags.filter((t) => t[2] === name).map((t) => Number(t[1]));
    must(tags.length === n && of('A').length === of('B').length && tags.map((t) => Number(t[1])).join() === values.join() && of('A').join() === a.join(), label);
    return mean(of('A')) - mean(of('B'));
  },
  // A の名札を付ける所の選び方を、全部並べて数える
  ({ ask }) => {
    const [, a, b, all, a2, b2] = /^A を (\d+) 回、B を (\d+) 回試して、(\d+) 個の成績があります。A の名札 (\d+) 枚と、B の名札 (\d+) 枚の付け方は、全部で何通り？$/.exec(ask)!.map(Number);
    must(a + b === all && a === a2 && b === b2 && picks(all, a).length === picks(all, b).length, ask);
    return picks(all, a).length;
  },
  // 点を 1 つずつ見て、いまの差か、それより端にあるものを数える
  ({ ask, fig: { label, values } }) => {
    const [, count, now, side] = /^図は、名札の付け方 (\d+) 通りの、平均の差 \(A − B\) です。点 1 つが 1 通りです。いまの差は (\d+) です。(A が大きい側だけで \2 以上を数える、片側|\2 以上と、反対の端の −\2 以下を数える、両側)の p 値は？$/.exec(ask)!;
    const dots = /^ドットプロット。(.+)$/.exec(label)![1].split('、').flatMap((s) => { const [, v, n] = /^(−?\d+) が (\d+) 個$/.exec(s)!; return Array<number>(Number(n)).fill(num(v)); });
    must(dots.length === Number(count) && dots.join() === [...values].sort((p, q) => p - q).join(), label);
    // 図の差が、本当に 8 個 (6 個) の値から作られたものか。となり合う 2 つの名札を入れかえたときの変わり方から、値のあいだの幅を戻し、全部の差を作り直す
    const n = [6, 8].find((v) => picks(v, v / 2).length === dots.length)!;
    const at = (a: number[]) => values[ways(n, n / 2).at.get(a.join())!] as number;
    const steps = Array.from({ length: n - 1 }, (_, i) => {
      const before = picks(n, n / 2).find((p) => p.includes(i) && !p.includes(i + 1))!;
      return ((at(before.map((v) => (v === i ? i + 1 : v)).sort((p, q) => p - q)) - at(before)) * n) / 4;
    });
    const data = steps.reduce((xs, s) => [...xs, xs.at(-1)! + s], [0]);
    must(steps.every((s) => s > 0 && near(s, Math.round(s))) && gaps(data, n / 2).every((v, i) => near(v, values[i])), `差の並びが、${n} 個の値から作られていない: ${data.join()}`);
    return share(dots, Number(now), side.slice(-2));
  },
  ({ ask, opts }) => {
    /** 知っている選択肢だけで、合うものがちょうど 1 つか */
    const right = (yes: string, no: string[]) => only(opts.map((o) => { must(o === yes || no.includes(o), `まだ考えていない選択肢: ${o}`); return o === yes; }));
    // 戻さずに付けかえる。値も、名札の枚数も、もとのまま
    const rule = /^A と B を (\d+) 回ずつ試した、(\d+) 個の値があります。並べかえ検定で、名札を付けかえるときの決まりは？$/.exec(ask);
    if (rule) { must(2 * Number(rule[1]) === Number(rule[2]), ask); return right(`値は 1 回ずつ使い、名札は A も B も ${rule[1]} 枚のまま`, ['A と B の枚数を、毎回変える', '値を戻しながら引くので、同じ値を 2 回使うこともある', 'A の平均が大きくなる付け方だけを使う']); }
    // 差が無いという仮定のもとでは、どの付け方も同じくらい起きやすい。平均が同じになることも、差が変わらないことも、正規分布も出てこない
    if (/^.+ A と.+ B .+を比べます。「本当は差が無い」と仮定すると、名札を付けかえてよいのは、なぜ？$/.test(ask)) {
      const all = gaps([8, 9, 10, 13, 4, 5, 6, 7], 4);
      must(!all.every((v) => near(v, 0)) && !all.every((v) => near(v, all[0])), '付けかえると、差は変わる');
      return right('どの値も、どちらの名札でも、同じように出たはずだから', ['A と B の平均が、ぴったり同じになるはずだから', '値の分布が、正規分布に決まるから', '付けかえても、平均の差は変わらないから']);
    }
    // 日ごとにつながっているデータは、1 つずつ付けかえると、つながりが壊れる
    if (ask === '名札を 1 つずつ付けかえる検定が、そのままでは使えないのは、どのデータ？') return only(opts.map((o) => {
      const linked = /^(毎日はかった気温の、\d+ 月の \d+ 日と \d+ 月の \d+ 日|毎日はかった川の水位の、はじめの \d+ 日とあとの \d+ 日|よい日が続きやすい成績の、前半 \d+ 日と後半 \d+ 日)$/.test(o);
      must(linked !== /^(くじで 2 組に分けた \d+ 人の、テストの点|2 枚のコインを、\d+ 回ずつ投げた結果|無作為に選んだ、2 つの町の \d+ 人ずつの身長)$/.test(o), `まだ考えていない選択肢: ${o}`);
      return linked;
    }));
    // 線より大きいので「差がある」とは言えない。p 値は、差が無い確率でも、差が無いことの証明でもない
    const over = /^線を片側 (\d+)% と決めてから、名札を付けかえました。片側の p 値は (\d+)% でした。言えることは？$/.exec(ask);
    if (over) { must(Number(over[2]) > Number(over[1]), ask); return right('差があるとは言えない', ['A と B に、差は無い', `A と B に差が無い確率が、${over[2]}%`, 'もう一度試しても、差は出ない']); }
    // 全部を並べる代わりに、無作為に選んだ付け方での割合を見る。付け方の数は、1 個ずつ増やしながら数える
    const [, k, total] = /^A と B を (\d+) 回ずつ試しました。名札の付け方は (\d+) 通りあります。全部は計算しないで、p 値を見積もるには？$/.exec(ask)!.map(Number);
    let row = [1];
    for (let i = 0; i < 2 * k; i++) row = [1, ...row.slice(1).map((v, j) => v + row[j]), 1];
    must(row[k] === total, `${ask} 付け方は ${row[k]} 通り`);
    return right('無作為に何千回か付けかえて、いまの差以上になる割合を見る', [`はじめの 4 回ずつだけを使って、${picks(8, 4).length} 通りを調べる`, '差が大きくなる付け方だけを選んで、割合を見る', 'いまの平均の差を、付け方の数で割る']);
  },
  ({ ask, fig: { label, head, rows } }) => {
    const few = /^A と B を同じ回数ずつ試して、A の成績は、どれも B の成績より上でした。並べかえ検定で、(片側|両側)の p 値が ([\d.]+)% より小さくなるのは、少なくとも何回ずつ試したとき？$/.exec(ask);
    if (few) {
      // B に 1 から、A にその先の数を入れて、2 回ずつから順に、付け方を全部ためす
      const table = [...label.matchAll(/(\d) 回ずつなら (\d+) 通り/g)].map((m) => m.slice(1).map(Number));
      must(table.every(([n, all], i) => picks(2 * n, n).length === all && head[i + 1] === n && rows[0][i + 1] === all), label);
      const p = table.map(([n]) => { const all = Array.from({ length: 2 * n }, (_, i) => 2 * n - i); return share(gaps(all, n), n, few[1]); });
      const line = Number(few[2]) / 100;
      must(p.every((v) => !near(v, line)) && p.some((v) => v < line), `${ask} 線とちょうど同じか、表の中に無い: ${p.join()}`);
      return table[p.findIndex((v) => v < line)][0];
    }
    const [, a, b, side] = /^A の成績は ([\d, ]+)、B の成績は ([\d, ]+) でした。名札を付けかえて、平均の差 \(A − B\) を比べます。(いまの差以上を数える、片側|いまの差以上と、反対の端も数える、両側)の p 値は？$/.exec(ask)!;
    const [x, y] = [a, b].map((s) => s.split(', ').map(Number));
    return share(gaps([...x, ...y], x.length), mean(x) - mean(y), side.slice(-2));
  },
] satisfies Solve[];
