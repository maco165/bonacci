import { num, pick, type Drill, type Rand } from '../lib/drill';
import { Sum } from '../lib/shapes';

/** くり上がりが 1 回ある、2 けたどうしのたし算。答えは 100 より小さい。[十の位, 一の位] */
const carry = (r: Rand) => {
  const a = r.int(1, 6);
  const c = r.int(1, 8 - a);
  const b = r.int(2, 9);
  return { a, b, c, d: r.int(11 - b, 9) };
};

export default [
  (r) => {
    const { a, b, c, d } = carry(r);
    const [p, q] = [a * 10 + b, c * 10 + d];
    return num(`$${p} + ${q}$ を、筆算で計算すると？`, p + q, `一の位は $${b} + ${d} = ${b + d}$ なので、${b + d - 10} を書いて 1 くり上げます。十の位は $${a} + ${c} + 1 = ${a + c + 1}$ で、答えは ${p + q} です。`, { fig: <Sum rows={[String(p), `+ ${q}`, '―', '□□']} /> });
  },
  (r) => {
    const b = r.int(1, 8);
    const d = r.int(b + 1, 9);
    const c = r.int(1, 6);
    const a = r.int(c + 2, 9);
    const [p, q] = [a * 10 + b, c * 10 + d];
    return num(`$${p} − ${q}$ を、筆算で計算すると？`, p - q, `${b} から ${d} は引けません。十の位から 1 くり下げて、$${b + 10} − ${d} = ${b + 10 - d}$。十の位は $${a - 1} − ${c} = ${a - 1 - c}$ で、答えは ${p - q} です。`, { fig: <Sum rows={[String(p), `− ${q}`, '―', '□□']} /> });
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
    const [what, unit] = r.pick([['折り紙', '枚'], ['シール', '枚'], ['あめ', '個'], ['画用紙', '枚']]);
    return r.int(0, 1)
      ? num(`${what}を ${p} ${unit}使うと、残りは ${q} ${unit}でした。初めは何${unit}？`, p + q, `使った分と残りを合わせると、初めの数に戻ります。$${p} + ${q} = ${p + q}$`, { unit })
      : num(`${what}を ${p} ${unit}もらうと、全部で ${p + q} ${unit}になりました。初めは何${unit}？`, q, `全部から、もらった分を引くと、初めの数に戻ります。$${p + q} − ${p} = ${q}$`, { unit });
  },
] satisfies Drill;
