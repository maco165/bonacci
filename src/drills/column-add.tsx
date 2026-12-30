import { num, pick, type Drill, type Rand } from '../lib/drill';
import { Sum } from '../lib/shapes';

/** くり上がりのある、2 けたどうしのたし算 (十の位が a と c、一の位が b と d)。over なら十の位もくり上がり、答えは 100 より大きい */
const carry = (r: Rand, over = false) => {
  const a = over ? r.int(1, 9) : r.int(1, 6);
  const c = over ? r.int(10 - a, 9) : r.int(1, 8 - a);
  const b = r.int(2, 9);
  return { a, b, c, d: r.int(11 - b, 9) };
};

export default [
  // way は、0 が 2 けたの答え、1 が百の位へのくり上がり、2 が 3 けた + 2 けた (百の位はそのまま)
  (r) => {
    const way = r.int(0, 2);
    const h = way === 2 ? r.int(1, 8) : 0;
    const { a, b, c, d } = carry(r, way === 1);
    const [p, q] = [h * 100 + a * 10 + b, c * 10 + d];
    const then = [`で、答えは ${p + q} です。`, `なので、${a + c - 9} を書いて百の位へ 1 くり上げます。答えは ${p + q} です。`, `で、百の位は ${h} のままです。答えは ${p + q} です。`][way];
    return num(`$${p} + ${q}$ を、筆算で計算すると？`, p + q, `一の位は $${b} + ${d} = ${b + d}$ なので、${b + d - 10} を書いて 1 くり上げます。十の位は $${a} + ${c} + 1 = ${a + c + 1}$ ${then}`, { fig: <Sum rows={[String(p), `+ ${q}`, '―', '□'.repeat(String(p + q).length)]} /> });
  },
  // way は、上と同じ。1 は、百の位からもくり下げる
  (r) => {
    const way = r.int(0, 2);
    const h = [0, 1, r.int(1, 8)][way];
    const b = r.int(1, 8);
    const d = r.int(b + 1, 9);
    const c = way === 1 ? r.int(2, 9) : r.int(1, 6);
    const a = way === 1 ? r.int(1, c) : r.int(c + 2, 9);
    const [p, q] = [h * 100 + a * 10 + b, c * 10 + d];
    const then = way === 1
      ? `十の位も、残りの ${a - 1} から ${c} は引けません。百の位から 1 くり下げて、$${a + 9} − ${c} = ${a + 9 - c}$。答えは ${p - q} です。`
      : `十の位は $${a - 1} − ${c} = ${a - 1 - c}$ で、${h ? `百の位は ${h} のままです。` : ''}答えは ${p - q} です。`;
    return num(`$${p} − ${q}$ を、筆算で計算すると？`, p - q, `${b} から ${d} は引けません。十の位から 1 くり下げて、$${b + 10} − ${d} = ${b + 10 - d}$。${then}`, { fig: <Sum rows={[String(p), `− ${q}`, '―', '□'.repeat(String(p - q).length)]} /> });
  },
  // 足す順番をくふうする
  (r) => {
    const p = r.int(2, 8) * 10 + r.int(1, 9);
    const m = r.int(2, 9) * 10 + r.int(1, 9, [p % 10, 10 - (p % 10)]);
    return num(`$${p} + ${m} + ${100 - p}$ は？ 足して 100 になる組を、先にさがします。`, 100 + m, `先に $${p} + ${100 - p} = 100$ を作ります。残りを足して、$100 + ${m} = ${100 + m}$ です。足す順番を変えても、答えは同じです。`);
  },
  (r) => {
    const { a, b, c, d } = carry(r);
    const [p, q] = [a * 10 + b, c * 10 + d];
    const says = ['くり上げた 1 を、足していない', '位をそろえて書いていない', 'くり上げないで、2 けたのまま書いた'];
    const [rows, why] = r.pick([
      [[String(p), `+ ${q}`, '―', `${a + c}${b + d - 10}`], `一の位は $${b} + ${d} = ${b + d}$ です。くり上げた 1 を十の位に足して、正しい答えは ${p + q} です。`],
      [[String(p), `+ ${d} `, '―', String(p + d * 10)], `${d} は一の位の数なので、${b} の下に書きます。正しい答えは $${p} + ${d} = ${p + d}$ です。`],
      [[String(p), `+ ${q}`, '―', `${a + c}${b + d}`], `一の位は $${b} + ${d} = ${b + d}$ です。1 つの位に書ける数字は 1 つなので、1 をくり上げます。正しい答えは ${p + q} です。`],
    ] as const);
    const at = rows[1].endsWith(' ') ? 1 : rows[3].length > 2 ? 2 : 0;
    return pick('この筆算は、まちがっています。どこがまちがい？', [says[at], ...says.filter((_, i) => i !== at)], why, { fig: <Sum rows={[...rows]} label={`筆算。${rows[0]} の下に、${rows[1].trim().slice(2)}${at === 1 ? ' が、十の位にそろえて書いてある' : ' がある'}。答えは ${rows[3]} と書いてある`} /> });
  },
  // 初めの数へ戻る
  (r) => {
    const { a, b, c, d } = carry(r);
    const [p, q] = [a * 10 + b, c * 10 + d];
    const [what, unit] = r.pick([['折り紙', '枚'], ['シール', '枚'], ['ビーズ', '個'], ['画用紙', '枚']]);
    return r.int(0, 1)
      ? num(`${what}を ${p} ${unit}使うと、残りは ${q} ${unit}でした。初めは何${unit}？`, p + q, `使った分と残りを合わせると、初めの数に戻ります。$${p} + ${q} = ${p + q}$`, { unit })
      : num(`${what}を ${p} ${unit}もらうと、全部で ${p + q} ${unit}になりました。初めは何${unit}？`, q, `全部から、もらった分を引くと、初めの数に戻ります。$${p + q} − ${p} = ${q}$`, { unit });
  },
] satisfies Drill;
