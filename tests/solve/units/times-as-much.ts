import { numbers, type Solve } from '../check';

export default [
  // 「◯は、△の何倍？」は、△を 1 と見る。大きさは名前で取る
  ({ ask, fig }) => {
    const size = (s: string) => new Map([...s.matchAll(/(弟|兄|赤|青|小|大)[がは] (\d+) (?:個|cm|kg)/g)].map((m) => [m[1], Number(m[2])]));
    const [, what, base] = /。(.)は、(.)の何倍？$/.exec(ask)!;
    const [said, drawn] = [size(ask.split('。')[0]), size(fig.label)];
    if (said.size !== 2 || said.get(what) !== drawn.get(what) || said.get(base) !== drawn.get(base)) throw new Error(`図の説明と問いの数がちがう: ${ask} ${fig.label}`);
    return said.get(what)! / said.get(base)!;
  },
  ({ ask, fig }) => {
    const [, first, times] = /はじめ (\d+) .+はじめの (\d+) 倍/.exec(ask)!.map(Number);
    if (String(numbers(fig.label)) !== String([first, times])) throw new Error(`図の説明と問いの数がちがう: ${ask} ${fig.label}`);
    return first * times;
  },
  // もとの □ 倍が、いまの大きさ
  ({ ask, nums: [big, times] }) => {
    if (!/で、.+の \d+ 倍です。/.test(ask) || big % times) throw new Error(ask);
    return big / times;
  },
  ({ ask, fig, opts }) => {
    const rows = (fig.rows as string[][]).map(([name, a, b]) => ({ name, times: numbers(b)[0] / numbers(a)[0], more: numbers(b)[0] - numbers(a)[0] }));
    if (!ask.includes('もとの何倍かで比べると')) throw new Error(ask);
    const [p, q] = rows;
    const name = p.times === q.times ? 'どちらも同じ' : (p.times > q.times ? p : q).name;
    if (!opts.includes(name)) throw new Error(`選択肢に無い: ${name}`);
    return name;
  },
  // 黄 → 青 → 赤 と、順に戻す
  ({ ask }) => {
    const [, yellow, a, b] = /^黄のリボンは (\d+) cm で、青のリボンの (\d+) 倍です。青は、赤の (\d+) 倍です。赤のリボンは何 cm？$/.exec(ask)!.map(Number);
    const blue = yellow / a;
    if (!Number.isInteger(blue) || !Number.isInteger(blue / b)) throw new Error(`割り切れない: ${ask}`);
    return blue / b;
  },
] satisfies Solve[];
