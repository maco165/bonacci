// 場面を集めて、ブラウザーで並べて走らせる
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import * as playwright from 'playwright';
import { serve } from '../serve.mjs';
import { cut, faint, guess, ink, near, piled, seen, sized, torn } from './looks.mjs';

const dist = path.resolve(import.meta.dirname, '../../dist');
/** 組み立てた全部のページの道 */
export const paths = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => f.slice(0, -'index.html'.length));
const server = await serve();
export const { base } = server;
/** 使うブラウザー。BROWSER=webkit で、Safari と同じ系統になる */
export const engine = process.env.BROWSER ?? 'chromium';
const browser = await playwright[engine].launch();
const jobs = [];
const shared = new Map();
const failures = [];
let checks = 0;
/** 1 つの場面に使ってよい秒数。GitHub の機械では、長い場面でも 1 分ほどで終わる */
const LIMIT = 240;

/** 動く部品が、全部動き始めたか */
export const ready = () => !document.querySelector('[data-island]:not([data-ready])');
/** 問題文へキーボードの位置が移るのを待つ。その前に打つと、Enter が答えの欄に届かない */
export const asked = (page) => page.waitForFunction(() => document.activeElement.matches('.q h2, .q h3'));

/** どのページでも、look.cut() のように見方を呼べるようにし、乱数を毎回同じ並びにする (たまにだけ落ちる検査にしない) */
const PREPARE = `window.look = { cut: ${cut}, faint: ${faint}, guess: ${guess}, ink: ${ink}, near: ${near}, piled: ${piled}, seen: ${seen}, sized: ${sized}, torn: ${torn} };
let seed = 1;
Math.random = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 16777216; };`;

async function contextOf({ fonts = false, keeps = true, still = false, ...options }) {
  const context = await browser.newContext({ viewport: { width: 390, height: 700 }, ...options });
  const style = [!keeps && '*{overflow-anchor:none}', still && '*,::before,::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}'].filter(Boolean).join('');
  await context.addInitScript(PREPARE);
  if (!fonts) await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  if (style) await context.addInitScript((text) => addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: text }))), style);
  return context;
}

/**
 * 1 つの場面。ページのエラーも、失敗として数える。
 * fonts: 書体を読む (大きさや位置を見る場面だけ)。still: 動きを止める。
 * keeps: false で、上の高さが変わっても見ている所を保つ働きを切る (Chromium にはあるが、無いブラウザーもある)。
 * shared: 同じ名前の場面で、書体などの控えと、残した記録を分け合う
 */
export function scene(name, { shared: group, ...options }, run) {
  if (process.argv[2] && !name.includes(process.argv[2])) return;
  jobs.push(async () => {
    if (group && !shared.has(group)) shared.set(group, contextOf(options));
    const context = await (group ? shared.get(group) : contextOf(options));
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    // ページを開き、動く部品が全部動き始めるのを待つ
    const open = async (to) => {
      const res = await page.goto(base + to);
      await page.waitForFunction(ready);
      return res;
    };
    const ok = (what, got, want = true) => {
      checks++;
      if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${name}: ${what}: ${JSON.stringify(got)} ではなく ${JSON.stringify(want)}`);
    };
    // 「ResizeObserver loop」は、大きさの知らせを次の描き直しへ回したという、害の無い知らせ
    const bad = (text) => !/^ResizeObserver loop/.test(text) && failures.push(`${name}: エラー: ${text}`);
    page.on('pageerror', (e) => bad(e.message));
    page.on('console', (m) => m.type() === 'error' && !/fonts\.g|404/.test(m.text() + m.location().url) && bad(m.text()));
    let timer;
    const late = new Promise((_, fail) => { timer = setTimeout(() => fail(new Error(`${LIMIT} 秒たっても終わらない`)), LIMIT * 1000); });
    try {
      await Promise.race([run(page, ok, open), late]);
    } catch (e) {
      const line = /(?!stage)\b\w+\.mjs:\d+/.exec(e.stack.slice(e.stack.indexOf('\n    at ')))?.[0] ?? '';
      failures.push(`${name}: 途中で止まった: ${line} ${e.message.split('\n')[0]}`);
    }
    clearTimeout(timer);
    await (group ? page : context).close();
  });
}

/** 集めた場面を、3 つずつ並べて走らせる。PART=2/4 なら、4 つに分けた 2 番目だけ */
export async function play() {
  const [part, parts] = (process.env.PART ?? '1/1').split('/').map(Number);
  jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % parts === part - 1));
  const total = jobs.length;
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (jobs.length) await jobs.shift()();
  }));
  await browser.close();
  server.close();
  if (failures.length || !total) {
    console.error(failures.join('\n') || '走らせる場面がありません');
    process.exitCode = 1;
  } else console.log(`OK ${paths.length} ページ、${total} 場面、${checks} 件${parts > 1 ? ` (${part}/${parts})` : ''}`);
}
