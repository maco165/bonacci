// 単元の問題を、答えとわけを除いて並べる。tests/solve/units/ に解き直しを書くときに使う (答えを見ずに書くため)。
// npm run -s asks -- 単元 [1 つの作り方から出す数]
import path from 'node:path';
import { createServer } from 'vite';

const [id, count = '4'] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '..');
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { default: drill } = await server.ssrLoadModule(`/src/drills/${id}.tsx`);
  const { makeSet } = await server.ssrLoadModule('/src/lib/drill.tsx');
  const { askedOf } = await server.ssrLoadModule('/tests/solve/asked.ts');
  const short = (key, v) => (typeof v === 'function' ? '(関数)' : v);
  for (const [i, make] of drill.entries()) {
    console.log(`\n== ${i + 1} 番目`);
    for (let seed = 1; seed <= Number(count); seed++) {
      const [q] = makeSet([make], seed * 31, 1);
      const { ask, raw, nums, fig, opts, rawOpts, figs } = askedOf(q);
      const form = { num: q.parts ? `数を ${q.parts.length} つ: ${q.parts.map(([a, b = '']) => `${a}□${b}`).join(' ')}` : `数 ${q.unit ?? ''}`, frac: '分数', pick: '選択肢', look: '図から選ぶ', plot: `点を ${q.need} つ打つ`, rods: `棒の高さ ${q.names} (1 目もり ${q.step})` }[q.t];
      console.log(`${ask}${raw === ask ? '' : `\n  raw: ${raw}`}\n  答え方: ${form}  nums: ${JSON.stringify(nums)}${opts.length ? `\n  opts: ${JSON.stringify(opts)}${opts.some((o, k) => o !== rawOpts[k]) ? `\n  rawOpts: ${JSON.stringify(rawOpts)}` : ''}` : ''}${fig.name ? `\n  fig: ${JSON.stringify(fig, short).slice(0, 700)}` : ''}${figs.map((f, k) => `\n  figs[${k}]: ${JSON.stringify(f, short).slice(0, 400)}`).join('')}`);
    }
  }
} finally {
  await server.close();
}
