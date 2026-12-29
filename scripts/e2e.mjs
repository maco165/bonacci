// 組み立てたサイトを、ブラウザーで実際に動かして確かめる。先に npm run build が要る。
// npm run e2e -- 問題 のように書くと、名前に「問題」が入る場面だけを走らせる
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const dist = path.resolve(import.meta.dirname, '../dist');
const paths = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => f.slice(0, -'index.html'.length));
const { base, close } = await serve();
const browser = await chromium.launch();
const failures = [];
let checks = 0;

const ready = () => !document.querySelector('[data-island]:not([data-ready])');
/** 問題文へキーボードの位置が移るのを待つ。その前に打つと、Enter が答えの欄に届かない */
const asked = (page) => page.waitForFunction(() => document.activeElement.matches('.q h2, .q h3'));

/**
 * 1 つの場面。ページのエラーも、失敗として数える。書体は、大きさや位置を見る場面 (fonts: true) だけで読む。
 * Chromium は、上の高さが変わっても見ている所を保つ。その働きが無いブラウザーでの位置を見る場面では切る (keeps: false)
 */
async function scene(name, { fonts = false, keeps = true, ...options }, run) {
  if (process.argv[2] && !name.includes(process.argv[2])) return;
  const context = await browser.newContext({ viewport: { width: 390, height: 700 }, ...options });
  if (!fonts) await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  if (!keeps) await context.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '*{overflow-anchor:none}' }))));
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
  page.on('pageerror', (e) => failures.push(`${name}: エラー: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g|404/.test(m.text() + m.location().url) && failures.push(`${name}: エラー: ${m.text()}`));
  try {
    await run(page, ok, open);
  } catch (e) {
    failures.push(`${name}: 途中で止まった: ${e.message.split('\n')[0]}`);
  }
  await context.close();
}

/** 後ろの色と見分けにくい所。文字は WCAG の 4.5 (大きい字は 3)、キーボードで選んだ所の枠は 3。押せない状態の部品は除く */
const faint = () => {
  const parse = (c) => {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
    return [r, g, b, a];
  };
  const light = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const behind = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c[3]) layers.push(c);
      if (c[3] === 1) break;
    }
    return layers.reverse().reduce((under, c) => under.map((v, i) => v * (1 - c[3]) + c[i] * c[3]), [255, 255, 255]);
  };
  const ratio = (color, back) => {
    const [a, b] = [light(parse(color)), light(back)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };
  const bad = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement;
    if (!walk.currentNode.data.trim() || el.closest('svg, .vh, .skip, :disabled, [aria-disabled=true]') || !el.getClientRects().length) continue;
    const s = getComputedStyle(el);
    const r = ratio(s.color, behind(el));
    const size = parseFloat(s.fontSize);
    if (r < (size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5)) bad.add(`${walk.currentNode.data.trim().slice(0, 14)} ${r.toFixed(1)}`);
  }
  for (const el of document.querySelectorAll('a[href]:not(.skip), button:enabled, input')) {
    el.focus({ preventScroll: true });
    const s = getComputedStyle(el);
    // 枠は、離して描くと親の色の上に、内側に描くと自分の色の上に出る
    const r = s.outlineStyle === 'none' ? 1 : ratio(s.outlineColor, behind(parseFloat(s.outlineOffset) < 0 ? el : el.parentElement));
    if (r < 3) bad.add(`枠 ${(el.innerText || el.ariaLabel || el.querySelector('[aria-label]').ariaLabel).slice(0, 14)} ${r.toFixed(1)}`);
  }
  return [...bad];
};

/** 線や形が、図の枠 (svg の実際の大きさ) の外に出て切れている図。羊の場面は、わざと外まで描くので除く */
const cut = () => [...document.querySelectorAll('svg:not(.defs, .scene svg)')].filter((svg) => {
  const box = svg.getBoundingClientRect();
  return [...svg.querySelectorAll('path, circle, ellipse, rect, line, use, text')].some((e) => {
    const r = e.getBoundingClientRect();
    if (e.tagName !== 'text' && (r.top < box.top - 1 || r.bottom > box.bottom + 1)) return true; // 文字の枠は、見える字より上下に大きい
    return r.left < box.left - 1 || r.right > box.right + 1;
  });
}).map((svg) => svg.closest('[aria-label]')?.ariaLabel ?? svg.parentElement.className);

/** ほかの文字と重なっている文字。画面に固定した上の帯とメニューは除く */
const piled = () => {
  const words = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    if (!walk.currentNode.data.trim() || walk.currentNode.parentElement.closest('header, .vh, .skip')) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    // 文字の枠は、見える字より上下に大きい。枠の真ん中から、字の大きさの 4 割ずつを、見える字とみなす
    const half = parseFloat(getComputedStyle(walk.currentNode.parentElement).fontSize) * 0.4;
    for (const { left, right, top, bottom } of range.getClientRects()) {
      const middle = (top + bottom) / 2;
      if (right - left > 1) words.push({ left, right, top: middle - half, bottom: middle + half, node: walk.currentNode });
    }
  }
  words.sort((a, b) => a.top - b.top);
  const bad = new Set();
  words.forEach((a, i) => {
    for (const b of words.slice(i + 1)) {
      if (b.top >= a.bottom - 1) break;
      if (a.node !== b.node && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1) bad.add(`${a.node.data.trim().slice(0, 8)}×${b.node.data.trim().slice(0, 8)}`);
    }
  });
  return [...bad];
};

/** 上の帯や下のメニューに隠れずに、全部が見えているか */
const seen = (sel) => {
  const [box, header, nav] = [sel, 'header', 'header nav'].map((s) => document.querySelector(s).getBoundingClientRect());
  const below = getComputedStyle(document.querySelector('header nav')).position === 'fixed';
  return box.top >= (below ? 0 : header.bottom) && box.bottom <= (below ? nav.top : innerHeight);
};

const jobs = [];

// 195 は、スマホで 200% に拡大したときの幅。844×390 は、横向きのスマホ
for (const [width, height] of [[195, 350], [320, 568], [390, 700], [768, 1024], [844, 390], [1280, 800]]) {
  jobs.push(() => scene(`幅 ${width}`, { fonts: true, viewport: { width, height } }, async (page, ok, open) => {
    for (const to of paths) {
      await open(to);
      const got = await page.evaluate(() => {
        const nav = document.querySelector('header nav');
        const box = nav.getBoundingClientRect();
        scrollTo({ top: 1e6, behavior: 'instant' });
        const last = [...document.querySelectorAll('footer p')].at(-1).getBoundingClientRect().bottom;
        const fixed = getComputedStyle(nav).position === 'fixed';
        return {
          over: document.documentElement.scrollWidth - innerWidth,
          bottom: fixed && Math.round(box.bottom) === innerHeight,
          inside: box.left >= 0 && box.right <= innerWidth,
          hidden: fixed && last > nav.getBoundingClientRect().top,
          clipped: [...document.querySelectorAll('header nav a, .tabs a, button, .button')].filter((a) => a.scrollWidth > a.clientWidth + 1).map((a) => a.textContent),
          small: [...document.querySelectorAll('button, .button, nav a, .links a')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 38).map((e) => e.textContent),
        };
      });
      ok(`${to || 'ホーム'}`, got, { over: 0, bottom: width < 840, inside: true, hidden: false, clipped: [], small: [] });
      ok(`${to || 'ホーム'} の図が切れず、文字が重ならない`, [await page.evaluate(cut), await page.evaluate(piled)], [[], []]);
    }
  }));
}

for (const [colorScheme, width] of [['light', 390], ['dark', 390], ['light', 1280], ['dark', 1280]]) {
  jobs.push(() => scene(`文字と枠の濃さ (${colorScheme}、幅 ${width})`, { colorScheme, viewport: { width, height: 700 } }, async (page, ok, open) => {
    for (const to of paths) {
      await open(to);
      await page.keyboard.press('Tab'); // キーボードを使うと、枠が出るようになる
      ok(to || 'ホーム', await page.evaluate(faint), []);
    }
  }));
}

jobs.push(() => scene('ホームの最初の画面と羊', { fonts: true }, async (page, ok, open) => {
  await open('');
  const notches = () => page.evaluate(() => [...document.querySelectorAll('.notch')].filter((e) => e.style.opacity === '1').length);
  const out = page.getByRole('button', { name: '羊を 1 匹出す' });
  ok('題・羊・ボタン・説明が、メニューの上に見える', [await page.evaluate(seen, 'h1'), await page.evaluate(seen, '.scene svg'), await page.evaluate(seen, '.ctl'), await page.evaluate(seen, '.say')], [true, true, true, true]);
  // 押せない印のボタンも、押すとわけを言う (force が無いと、押せるまで待ってしまう)
  await page.getByRole('button', { name: '夕方にする' }).click({ force: true });
  ok('羊が 3 匹になるまで夕方にできない', await page.locator('.say').innerText(), '先に、羊を 3 匹以上出してください。');
  for (let i = 0; i < 5; i++) await out.click();
  ok('出した数だけ刻む', await notches(), 5);
  ok('押したあとも、結果が見える', [await page.evaluate(seen, '.scene svg'), await page.evaluate(seen, '.say')], [true, true]);
  await page.getByRole('button', { name: '夕方にする' }).click();
  await page.getByRole('button', { name: '探しに行く' }).waitFor();
  await page.waitForFunction(() => /1 本余りました/.test(document.querySelector('.say').textContent));
  ok('4 本がつながり、1 本余る', [await page.locator('.notch.ok').count(), await page.locator('.notch.left').count()], [4, 1]);
  await page.getByRole('button', { name: '探しに行く' }).click();
  await page.getByRole('button', { name: '最初から' }).waitFor();
  ok('全部つながる', [await page.locator('.notch.ok').count(), await page.locator('.notch.left').count()], [5, 0]);
  await page.getByRole('button', { name: '最初から' }).click();
  ok('最初に戻る', [await notches(), await page.locator('.dusk').count()], [0, 0]);
  for (let i = 0; i < 14; i++) await out.click({ force: true });
  ok('12 匹で止まる', await page.locator('.scene svg').getAttribute('aria-label'), '羊と骨の図。囲いの外の羊 12 匹、骨の刻み目 12 本');
}));

for (const [width, height] of [[320, 568], [667, 375], [844, 390], [840, 700], [768, 1024], [1920, 1080]]) {
  jobs.push(() => scene(`ホームの最初の画面 (${width}×${height})`, { fonts: true, viewport: { width, height } }, async (page, ok, open) => {
    await open('');
    ok('羊の図とボタンが見える', [await page.evaluate(seen, '.scene svg'), await page.evaluate(seen, '.ctl')], [true, true]);
    ok('2 つの丘が、帯の両端まで届く', await page.evaluate(() => {
      const band = document.querySelector('.hero').getBoundingClientRect();
      return [...document.querySelectorAll('.scene svg > path')].slice(0, 2).map((e) => e.getBoundingClientRect()).every((r) => r.left <= band.left && r.right >= band.right);
    }));
  }));
}

jobs.push(() => scene('4 つの書き方', {}, async (page, ok, open) => {
  await open('themes/tally/');
  const counts = () => page.locator('.cnt .num').allInnerTexts();
  await page.getByRole('button', { name: '999', exact: true }).click();
  ok('999', await counts(), ['999', '200', '27', '3']);
  await page.getByRole('button', { name: '7', exact: true }).click();
  ok('7', await counts(), ['7', '2', '7', '1']);
  await page.getByLabel('書き表す数').fill('132');
  ok('つまみで 132', [await counts(), await page.locator('.pick output').innerText()], [['132', '27', '6', '3'], '132']);
}));

jobs.push(() => scene('問題', {}, async (page, ok, open) => {
  await open('practice/');
  const go = async (name) => page.getByRole('button', { name, exact: true }).click();
  const next = async () => {
    await page.waitForFunction(() => document.activeElement.matches('.next')); // 答えたあと、次へのボタンに移る
    await page.locator('.next').click();
    await asked(page);
  };
  await page.getByLabel('答え').fill('十七');
  await go('答える');
  ok('数字でない答え', await page.locator('.res').innerText(), '数字で入れてください。');
  for (const right of ['１７', '7', '243']) {
    await page.getByLabel('答え').fill(right);
    await page.keyboard.press('Enter');
    ok(`${right} は正解`, await page.locator('.res b').innerText(), '正解です');
    await next();
  }
  for (const [value, times] of [[100, 1], [10, 3], [1, 2]]) for (let i = 0; i < times; i++) await page.getByRole('button', { name: `${value} を 1 つ足す` }).click();
  await go('答える');
  ok('132 を並べて正解', await page.locator('.res b').innerText(), '正解です');
  await next();
  await go('9 個');
  ok('違う答え', await page.locator('.res b').innerText(), '答えは 27 個 です');
  await next();
  await page.getByRole('button', { name: /26 と 206/ }).click();
  await next();
  ok('終わり', await page.locator('.q h3').innerText(), '6 問中 5 問、正解でした');
  ok('間違えたら、テーマのページへ行ける', await page.getByRole('link', { name: 'テーマのページ' }).evaluate((e) => new URL(e.href).pathname), '/bonacci/themes/tally/');
  await go('もう一度解く');
  ok('1 問目に戻る', await page.locator('.q small').innerText(), '6 問中 1 問目');
}));

jobs.push(() => scene('JavaScript が遅れて届くとき', {}, async (page, ok) => {
  let arrive;
  const late = new Promise((done) => (arrive = done));
  await page.route('**/assets/*.js', (route) => late.then(() => route.continue()));
  await page.goto(base + 'practice/', { waitUntil: 'commit' });
  await page.getByLabel('答え').fill('17');
  arrive();
  await page.waitForFunction(ready);
  await page.getByRole('button', { name: '答える' }).click();
  ok('届く前に打った答えも読む', await page.locator('.res').innerText().then((t) => t.split('\n')[0]), '正解です');
}));

/** 時計を止めて開く。ここからは、進めた分だけ時間がたつ (検査が遅れても、見せている図が消えない) */
const freeze = async (page, open, to) => {
  await page.clock.install({ time: 0 });
  await open(to);
  await page.clock.pauseAt(60000);
};
/** 図の線の数を数えて答える */
const lines = (page) => page.evaluate(() => (document.querySelector('.stage path')?.getAttribute('d').match(/M/g) ?? []).length);

jobs.push(() => scene('ひと目で (4 回)', {}, async (page, ok, open) => {
  await freeze(page, open, 'readings/why-four/');
  for (const n of [3, 8, 4, 8]) {
    await page.locator('.flash button').click();
    ok('見せる本数', await lines(page), n);
    await page.clock.runFor(500);
    await page.getByRole('button', { name: '5', exact: true }).click();
  }
  ok('結果', await page.locator('.flash li').allInnerTexts(), ['3 本: 5 本と答えました', '8 本: 5 本と答えました', '4 本: 5 本と答えました', '8 本 (5 本の束つき): 5 本と答えました']);
}));

jobs.push(() => scene('ひと目で (見せる長さ)', {}, async (page, ok, open) => {
  await freeze(page, open, 'practice/glance/');
  await page.getByRole('button', { name: '0.4 秒だけ見る' }).click();
  ok('押したら見える', (await lines(page)) > 0);
  await page.clock.runFor(380);
  ok('0.38 秒ではまだ見える', (await lines(page)) > 0);
  await page.clock.runFor(80);
  ok('0.46 秒では消えている', [await lines(page), await page.locator('.stage').innerText()], [0, '何本ありましたか']);
}));

jobs.push(() => scene('ひと目で (16 回)', {}, async (page, ok, open) => {
  await freeze(page, open, 'practice/glance/');
  for (let i = 0; i < 16; i++) {
    await page.locator('.flash button').click();
    const n = await lines(page);
    await page.clock.runFor(500);
    await page.getByRole('button', { name: `${n > 5 ? n - 1 : n}`, exact: true }).click();
  }
  ok('5 本まで当たった', await page.locator('.stage').innerText(), '5 本までは、全部当たりました');
  ok('本数ごとの当たり', await page.locator('.hits .hit').count(), 10);
}));

jobs.push(() => scene('書きかえ', {}, async (page, ok, open) => {
  const read = { '刻み目を読む': (s) => s[1] * 5 + s[2], 'エジプトの数字を読む': (s) => s[1] * 100 + s[3] * 10 + s[5] };
  for (const name of ['刻み目を読む', 'エジプトの数字を読む', 'バビロニアの数字を読む', 'エジプトの数字で書く']) {
    await open('practice/rewrite/');
    await page.getByRole('button', { name }).click();
    for (let i = 0; i < 10; i++) {
      await asked(page);
      if (name === 'エジプトの数字で書く') {
        const n = Number(await page.locator('.q h2 .num').innerText());
        for (const v of [100, 10, 1]) for (let k = Math.floor(n / v) % 10; k > 0; k--) await page.getByRole('button', { name: `${v} を 1 つ足す` }).click();
        await page.getByRole('button', { name: '答える' }).click();
      } else {
        const say = await page.locator('.q .fig').getAttribute('aria-label');
        const nums = say.match(/\d+/g).map(Number);
        const n = name === 'バビロニアの数字を読む' ? [...say.matchAll(/(\d+) の枠に、10 が (\d) つと 1 が (\d) つ/g)].reduce((sum, m) => sum + m[1] * (m[2] * 10 + +m[3]), 0) : read[name](nums);
        await page.getByLabel('答え').fill(String(i === 3 ? n + 1 : n));
        await page.keyboard.press('Enter');
      }
      await page.locator('.next').click();
    }
    const wrong = name === 'エジプトの数字で書く' ? 0 : 1;
    ok(name, [await page.locator('.q h2').innerText(), await page.locator('.wrong li').count()], [`10 問中 ${10 - wrong} 問、正解でした`, wrong]);
  }
}));

jobs.push(() => scene('数の図鑑', { fonts: true }, async (page, ok, open) => {
  await open('numbers/');
  const cell = (n) => page.locator(`#n${n}`);
  const top = (n) => cell(n).evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const shown = () => page.locator('.panel .lead b').innerText();
  ok('はじめは 12 が開いている', await shown(), '12');
  ok('表の始まりと、説明の数が、最初の画面に見える', await page.evaluate(seen, '.lead b'));
  const before = await top(7);
  await cell(7).click();
  ok('7 を押しても、7 の場所が動かない', [await shown(), Math.abs((await top(7)) - before) <= 1], ['7', true]);
  await cell(45).evaluate((e) => e.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await cell(45).click();
  await page.waitForTimeout(700);
  ok('画面の下の端で 45 を押すと、説明が見える所まで送る', [await shown(), await page.evaluate(seen, '.lead b')], ['45', true]);
  ok('45 の割り切れる数', await page.locator('.chips button').allInnerTexts(), ['1', '3', '5', '9', '15', '45']);
  await page.locator('.chips').getByRole('button', { name: '9', exact: true }).click();
  await page.waitForFunction(() => document.activeElement.id === 'n9');
  ok('約数の 9 へ移る', [await shown(), new URL(page.url()).hash], ['9', '#n9']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  ok('矢印キーで 20 へ', await shown(), '20');
  for (const [kind, n] of [['四角の数', 10], ['三角の数', 13], ['フィボナッチ', 10], ['3 の倍数', 33], ['9 の倍数', 11], ['素数', 25]]) {
    await page.getByRole('button', { name: kind, exact: true }).click();
    ok(kind, [await page.locator('.chart > .on').count(), await page.locator('.filter .num').innerText()], [n, `${n}`]);
  }
}));

jobs.push(() => scene('数の図鑑で、上の説明が閉じるとき', { fonts: true, keeps: false }, async (page, ok, open) => {
  await open('numbers/');
  // 閉じた分だけ戻せるように、先に下へ送っておく (ページの先頭では、戻す余地が無い)
  await page.locator('#n45').evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const top = () => page.locator('#n45').evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const before = await top();
  await page.locator('#n45').click();
  ok('押した 45 の場所が動かない', [await page.locator('.panel .lead b').innerText(), Math.abs((await top()) - before) <= 1], ['45', true]);
}));

jobs.push(() => scene('図鑑の 60 へのリンク', { fonts: true, keeps: false }, async (page, ok, open) => {
  await open('readings/clock-60/');
  await page.getByRole('link', { name: '60 を図鑑で引く' }).click();
  await page.waitForFunction(() => document.querySelector('.lead b')?.textContent === '60');
  await page.waitForTimeout(700);
  ok('60 が開いて、画面に見える', [await page.evaluate(seen, '#n60'), await page.evaluate(seen, '.lead b')], [true, true]);
}));

jobs.push(() => scene('図鑑を開いたまま # だけが変わるとき', { fonts: true, keeps: false, viewport: { width: 844, height: 390 } }, async (page, ok, open) => {
  await open('numbers/#n87');
  for (const n of [3, 95, 12]) {
    await page.evaluate((v) => (location.hash = `#n${v}`), n);
    await page.waitForFunction((v) => document.querySelector('.lead b').textContent === `${v}`, n);
    await page.waitForTimeout(700);
    ok(`${n} が開いて、画面に見える`, [await page.evaluate(seen, `#n${n}`), await page.evaluate(seen, '.lead b')], [true, true]);
  }
}));

for (const width of [320, 390, 840, 1280]) {
  jobs.push(() => scene(`図鑑の説明 (幅 ${width})`, { fonts: true, viewport: { width, height: 800 } }, async (page, ok, open) => {
    await open('numbers/');
    for (const n of [28, 59, 89, 97, 99, 100]) {
      await page.locator(`#n${n}`).click();
      ok(`${n} の図が切れず、文字が重ならない`, [await page.locator('.panel .lead b').innerText(), await page.evaluate(cut), await page.evaluate(piled)], [`${n}`, [], []]);
    }
  }));
}

jobs.push(() => scene('JavaScript が動かないとき', { javaScriptEnabled: false, viewport: { width: 320, height: 568 } }, async (page, ok) => {
  for (const [to, words] of [['', ['数の始まり', 'イシャンゴの骨', '刻み目は全部で何本ありますか。']], ['themes/tally/', ['1 対 1 の対応', 'カントール', 'バビロニアの位取り']], ['numbers/', ['2, 3, 5, 7, 11', '12 = 2 × 2 × 3']], ['readings/fibonacci/', ['377 組']]]) {
    await page.goto(base + to);
    const text = await page.locator('main').innerText();
    ok(to || 'ホーム', [words.filter((w) => !text.includes(w)), await page.evaluate(cut)], [[], []]);
  }
  await page.getByRole('link', { name: '読み物', exact: true }).click();
  ok('メニューで移れる', new URL(page.url()).pathname, '/bonacci/readings/');
}));

jobs.push(() => scene('無いページ', {}, async (page, ok, open) => {
  const res = await open('themes/nothing/here');
  ok('404 を返し、見た目も付いている', [res.status(), await page.locator('h1').innerText(), await page.evaluate(() => getComputedStyle(document.querySelector('header')).backgroundColor)], [404, 'ページが見つかりません', 'rgb(35, 64, 184)']);
  await page.getByRole('link', { name: 'ホームへ' }).click();
  ok('ホームへ戻れる', new URL(page.url()).pathname, '/bonacci/');
}));

jobs.push(() => scene('ファイルと道', {}, async (page, ok) => {
  const status = async (to) => (await page.request.get(base + to, { maxRedirects: 0 })).status();
  ok('共有の画像・印・sitemap がある', await Promise.all(['og.png', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'sitemap.xml'].map(status)), [200, 200, 200, 200, 200]);
  ok('/ の無い道は送り直し、壊れた道でも止まらない', [await status('themes/tally'), await status('%')], [301, 404]);
}));

// 3 つずつ並べて走らせる
await Promise.all(Array.from({ length: 3 }, async () => {
  while (jobs.length) await jobs.shift()();
}));
await browser.close();
close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log(`OK ${paths.length} ページ、${checks} 件`);
