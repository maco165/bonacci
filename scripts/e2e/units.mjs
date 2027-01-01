// 単元の練習と、読み物の動く図。どの単元も、正しい答えを入れて最後まで解き、ちがう数でも図と文字の置き方を見る
import path from 'node:path';
import { createServer } from 'vite';
import { asked, base, engine, ready, scene } from './stage.mjs';

// 正しい答えは、サイトと同じ種から作った問題から読む
const root = path.resolve(import.meta.dirname, '../..');
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { OPEN, READS } = await server.ssrLoadModule('/src/content/open.ts');
const { DRILLS } = await server.ssrLoadModule('/src/islands.ts');
const { isGraph, makeSet, seedOf } = await server.ssrLoadModule('/src/lib/drill.tsx');
const { plane } = await server.ssrLoadModule('/src/lib/charts.tsx');
const { asked: given, prompt, told } = await server.ssrLoadModule('/src/lib/ask.ts');
const { fromOf } = await server.ssrLoadModule('/src/views/Unit.tsx');
export const { GRADES, SCHOOLS } = await server.ssrLoadModule('/src/content/curriculum.ts');
const { nextUnit } = await server.ssrLoadModule('/src/content/next.ts');
const { EMPTY } = await server.ssrLoadModule('/src/lib/store.ts');
export const { needsOf, nextOf, UNIT } = await server.ssrLoadModule('/src/content/units.ts');
await server.close();

export { OPEN };
/** 学年を選んでいない人に、はじめに勧める単元 */
export const FIRST = nextUnit(EMPTY, OPEN.map((u) => u.id));
/** 初めて開いたときに出る問題 */
export const setOf = (id, count = 5) => makeSet(DRILLS[`./drills/${id}.tsx`].default, seedOf(id), count);

/** 座標平面の (x, y) を押す */
const tap = async (page, q, [x, y]) => {
  const { W, H, X, Y } = plane(q);
  const pad = page.locator('.pad svg');
  await pad.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); // 下のメニューに隠れた点を押さない
  const box = await pad.boundingBox();
  await page.mouse.click(box.x + (X(x) / W) * box.width, box.y + (Y(y) / H) * box.height);
};
/** 正解になる格子点 */
const targets = (q) => {
  const all = [];
  for (let x = Math.ceil(q.x[0]); x <= q.x[1]; x++) for (let y = Math.ceil(q.y[0]); y <= q.y[1]; y++) if (q.on(x, y)) all.push([x, y]);
  return q.need === 1 ? [all[0]] : [all[0], ...all.slice(1).slice(-(q.need - 1))];
};
/** 正しい答えを、画面から入れる */
async function solve(page, q) {
  if (q.t === 'pick') return page.locator('.opts button').nth(q.ans).click();
  if (q.t === 'look') {
    // 図の説明が、ボタンの名前として読み上げられる
    const label = await page.locator('.looks button').nth(q.ans).locator('svg').first().getAttribute('aria-label');
    return page.getByRole('button', { name: `${'①②③④⑤⑥'[q.ans]} ${label}`, exact: true }).click();
  }
  if (q.t === 'plot') for (const p of targets(q)) await tap(page, q, p);
  else if (q.t === 'rods') {
    for (const [i, v] of q.ans.entries()) {
      await page.locator('.pad [role=slider]').nth(i).focus();
      for (let k = 0; k < Math.round(v / q.step); k++) await page.keyboard.press('ArrowUp');
    }
  } else for (const [i, v] of q.ans.entries()) await page.locator('.q input').nth(i).fill(String(+v.toFixed(6)));
  await page.getByRole('button', { name: '答える', exact: true }).click();
}

/** ちがう数の問題を、当てずっぽうで解き続けて、図と文字の置き方を見る (ブラウザーの中で走る) */
async function roam(sets) {
  const bad = new Set();
  const $ = (sel) => document.querySelector(sel);
  const until = async (what, test) => {
    for (let i = 0; i < 400; i++) {
      if (test()) return true;
      await new Promise((done) => setTimeout(done));
    }
    throw new Error(`${what}を待っても変わらない: ${$('.q').innerText.slice(0, 80)}`);
  };
  const check = (when) => {
    const card = $('.q');
    const words = [
      ...look.cut(card).map((w) => `切れた図 ${w}`),
      ...look.piled(card).map((w) => `重なった字 ${w}`),
      ...look.near(card).map((w) => `くっついた字 ${w}`),
      ...(document.documentElement.scrollWidth > innerWidth ? ['はみ出し'] : []),
      ...[...card.querySelectorAll('button')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => `はみ出したボタン ${b.textContent}`),
    ];
    for (const w of words) bad.add(`${when} ${card.querySelector('h2').innerText.slice(0, 40)}: ${w}`);
  };
  for (let s = 0; s < sets; s++) {
    $('.q .go-on').click(); // ちがう数でもう一度
    await until('1 問目', () => $('.q > small')?.innerText.endsWith(' 1 問目'));
    for (let i = 1; $('.q > small'); i++) {
      check('問い');
      await look.guess();
      await until('答え合わせ', () => $('.q .go-next'));
      check('答え');
      $('.q .go-next').click();
      await until('次の問題', () => !$('.q .go-next'));
    }
    check('結果');
  }
  return [...bad];
}

/** つまみとボタンを端から端まで動かして、図と文字の置き方を見る (ブラウザーの中で走る) */
async function turn() {
  const play = document.querySelector('.play');
  const rest = () => new Promise((done) => setTimeout(done));
  const [bad, seen] = [new Set(), new Set()];
  const put = new Map(); // つまみごとの、動かした先の値
  const groups = [...play.querySelectorAll('.switch')].map((g) => [...g.querySelectorAll('button')]);
  const sliders = [...play.querySelectorAll('input')];
  const set = (el, k) => {
    const [min, max, step] = [el.min, el.max, el.step].map(Number);
    el.value = min + Math.round(((max - min) * k) / step) * step;
    put.set(el, el.value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const check = () => {
    seen.add(play.querySelector('.fig').innerHTML);
    const at = [...play.querySelectorAll('[aria-pressed=true]')].map((b) => b.textContent).concat([...play.querySelectorAll('output')].map((o) => o.textContent)).join('・');
    for (const [el, v] of put) if (el.value !== v) bad.add(`${at}: ${v} に動かしたつまみが、${el.value} のまま`);
    for (const w of look.cut(play)) bad.add(`${at}: 切れた図 ${w}`);
    for (const w of look.piled(play)) bad.add(`${at}: 重なった字 ${w}`);
    for (const w of look.near(play)) bad.add(`${at}: くっついた字 ${w}`);
    if (document.documentElement.scrollWidth > innerWidth) bad.add(`${at}: はみ出し`);
  };
  /** つまみの全部の組み合わせ */
  const slide = async (i, stops) => {
    if (i === sliders.length) return check();
    for (const k of stops) {
      set(sliders[i], k);
      await rest(); // 描き直す前に次のつまみを動かすと、いまの動きが無かったことになる
      await slide(i + 1, stops);
    }
  };
  const press = async (i) => {
    if (i < groups.length) { for (const b of groups[i]) { b.click(); await rest(); await press(i + 1); } return; }
    await slide(0, sliders.length > 1 ? [0, 0.35, 0.7, 1] : [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1]);
  };
  await press(0);
  return { bad: [...bad], moves: seen.size > 1 };
}

const PHONE = { fonts: true, still: true, viewport: { width: 320, height: 568 } };
for (const { id } of OPEN) {
  scene(`練習 ${id}`, { ...PHONE, shared: 'drills' }, async (page, ok, open) => {
    await open(`practice/${id}/`);
    for (const [i, q] of setOf(id).entries()) {
      ok(`${i + 1} 問目`, await page.locator('.q > small').first().innerText(), `5 問中 ${i + 1} 問目`);
      await solve(page, q);
      ok(`${i + 1} 問目の正しい答えが、正解になる`, await page.locator('.res b').first().innerText(), '正解です');
      await page.locator('.go-next').click();
      await asked(page);
    }
    ok('終わり', await page.locator('.q h2').innerText(), '5 問中 5 問、正解でした');
    // 残った記録の中身は「設定」と「記録」の場面で見る。ここは、並べて走る場面が同じ記録に書くので、見ない
    ok('「できた」の印が付く', (await page.locator('.q .sub').innerText()).endsWith('の印を付けました。'));
    await page.evaluate(() => document.fonts.ready.then(() => 0));
    ok('ちがう数でも、図が切れず、文字が重ならない', await page.evaluate(roam, 4), []);
  });
}
for (const to of [...READS.map((id) => `readings/${id}/`), 'themes/zero/']) {
  scene(`動く図 ${to.split('/')[1]}`, { ...PHONE, shared: 'plays' }, async (page, ok, open) => {
    await open(to);
    await page.evaluate(() => document.fonts.ready.then(() => 0));
    ok('動かすと図が変わり、どこでも切れず、文字が重ならない', await page.evaluate(turn), { bad: [], moves: true });
  });
}

/** 初めて開いたときの 5 問の中で、test に合う問題のある最初の単元と、その番号 */
const find = (test) => OPEN.flatMap(({ id }) => { const at = setOf(id).findIndex(test); return at < 0 ? [] : [{ id, at }]; })[0];
/** 見つけた問題まで、正しい答えで進む */
const reach = async (page, open, { id, at }) => {
  await open(`practice/${id}/`);
  const set = setOf(id);
  for (let i = 0; i < at; i++) { await solve(page, set[i]); await page.locator('.go-next').click(); await asked(page); }
  return set[at];
};

const drawn = find((q) => q.t === 'rods');
if (drawn) {
  scene('棒の高さを、押して合わせる', { still: true }, async (page, ok, open) => {
    const q = await reach(page, open, drawn);
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('触らずに答えると、まちがいにせずに言う', await page.locator('.res').innerText(), `${q.line ? '点' : '棒'}の高さを合わせてください。`);
    const [svg, first] = [await page.locator('.pad svg').boundingBox(), await page.locator('.pad [role=slider]').first().boundingBox()];
    // 図の高さは 226、0 の線は上から 196、棒の高さは 168 (src/islands/Drill.tsx)
    await page.mouse.click(first.x + first.width / 2, svg.y + ((196 - (q.ans[0] / q.max) * 168) / 226) * svg.height);
    ok('押した高さになる', await page.locator('.pad [role=slider]').first().getAttribute('aria-valuenow'), String(q.ans[0]));
    await page.keyboard.press('Tab');
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('ほかの棒が 0 のままなら、まちがい', (await page.locator('.res b').innerText()).startsWith('答えは'));
  });
}

const joined = find((q) => q.line);
if (joined) {
  scene('折れ線の点を合わせると、線がつながる', { still: true }, async (page, ok, open) => {
    const q = await reach(page, open, joined);
    await solve(page, q);
    // 青い線は打った点、赤い線は答え。合っていれば、同じ形になる。斜めの線 (L) は、この 2 本だけ
    const lines = await page.locator('.pad svg > path[d*=L]').evaluateAll((els) => els.map((e) => e.getAttribute('d')));
    ok('正解で、2 本の線が重なる', [await page.locator('.res b').innerText(), lines.length, lines[0] === lines[1], lines[0].split('L').length], ['正解です', 2, true, q.ans.length]);
  });
}

const dotted = find((q) => q.t === 'plot');
if (dotted) {
  scene('点を、キーボードで打つ', { still: true }, async (page, ok, open) => {
    const q = await reach(page, open, dotted);
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('点が足りないと、まちがいにせずに言う', await page.locator('.res').innerText(), `点を ${q.need} つ打ってください。`);
    await page.locator('.pad').focus();
    let at = [0, 0].map((v, i) => Math.min(Math.max(v, Math.ceil([q.x, q.y][i][0])), Math.floor([q.x, q.y][i][1])));
    for (const p of targets(q)) {
      for (const [i, [less, more]] of [['ArrowLeft', 'ArrowRight'], ['ArrowDown', 'ArrowUp']].entries()) {
        for (let k = Math.abs(p[i] - at[i]); k > 0; k--) await page.keyboard.press(p[i] < at[i] ? less : more);
      }
      at = p;
      await page.keyboard.press('Enter');
    }
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('正解になる', await page.locator('.res b').innerText(), '正解です');
  });
}

// 図の上を指でなぞって、画面を送る
for (const [what, at] of [['棒', drawn], ['点', dotted]]) {
  if (!at || engine !== 'chromium') continue; // 指でなぞる動きは、Chromium にだけ送れる
  scene(`図の上をなぞっても、${what}の答えは変わらない`, { still: true, hasTouch: true, isMobile: true }, async (page, ok, open) => {
    await reach(page, open, at);
    const pad = page.locator('.pad');
    await pad.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const answer = () => pad.evaluate((e) => [e.ariaLabel, ...[...e.querySelectorAll('[role=slider]')].map((s) => s.ariaValueNow)]);
    const [was, from] = [await answer(), await page.evaluate(() => scrollY)];
    const box = await pad.locator('svg').boundingBox();
    const [x, y] = [box.x + box.width * 0.4, box.y + box.height * 0.6];
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await touch('touchStart', [{ x, y }]);
    for (let i = 1; i <= 10; i++) await touch('touchMove', [{ x, y: y - 12 * i }]);
    // 指を止めてから離す。動かしながら離すと画面が流れ続け、次に押したときは、流れが止まるだけになる
    await page.waitForTimeout(150);
    await touch('touchMove', [{ x, y: y - 121 }]);
    await touch('touchEnd', []);
    await page.waitForFunction((y0) => scrollY > y0 + 50, from);
    await page.evaluate(() => new Promise((done) => {
      let [was, same] = [scrollY, 0];
      const look = () => { same = scrollY === was ? same + 1 : 0; was = scrollY; if (same > 5) done(); else requestAnimationFrame(look); };
      look();
    }));
    ok('画面だけが動く', await answer(), was);
    await pad.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const now = await pad.locator('svg').boundingBox();
    await page.touchscreen.tap(now.x + now.width * 0.4, now.y + now.height * 0.3);
    ok('軽く押せば、入る', JSON.stringify(await answer()) !== JSON.stringify(was));
  });
}

// 「□ x + □」の 2 つ目のように、自分の前にも後ろにも字の無い欄は、いちばん名前を付けにくい
const worded = find((q) => q.parts?.slice(1).some((words) => !words.join(''))) ?? find((q) => q.parts?.length > 1);
if (worded) {
  scene('欄の名前', {}, async (page, ok, open) => {
    await reach(page, open, worded);
    const names = await page.locator('.q input').evaluateAll((all) => all.map((e) => e.ariaLabel));
    ok('読み上げる名前から、どの欄か分かる', [new Set(names).size, names.filter((s) => !s.includes('□') || s.includes('つ目の答え'))], [names.length, []]);
  });
}

const signed = find((q) => q.neg && q.parts?.[0][0]);
if (signed) {
  scene('欄の前の字', {}, async (page, ok, open) => {
    await reach(page, open, signed);
    const input = page.locator('.q input').first();
    await input.fill('3');
    const [box, field] = [await page.locator('.part').first().boundingBox(), await page.locator('.part .field').first().boundingBox()];
    await page.mouse.click((box.x + field.x) / 2, box.y + box.height / 2);
    ok('押しても、答えの符号が変わらない', await input.inputValue(), '3');
  });
}

const boxed = find((q) => q.grid?.[1] > 1);
if (boxed) {
  scene('行列の欄', { viewport: { width: 320, height: 568 } }, async (page, ok, open) => {
    const q = await reach(page, open, boxed);
    const [fields, sign] = [page.locator('.cells input'), page.locator('.cells + .minus')];
    const values = () => fields.evaluateAll((all) => all.map((e) => e.value));
    const spots = await fields.evaluateAll((all) => all.map((e) => { const { x, y } = e.getBoundingClientRect(); return [e.ariaLabel, x, y]; }));
    const [xs, ys] = [1, 2].map((k) => [...new Set(spots.map((s) => s[k]))].sort((a, b) => a - b));
    ok('名前の行と列が、並んでいる所と合う', spots.map(([name]) => name), spots.map(([, x, y]) => `${ys.indexOf(y) + 1} 行 ${xs.indexOf(x) + 1} 列`));
    const [none, end] = [q.ans.map(() => ''), q.ans.length - 1];
    await sign.click();
    ok('打つ前の ± は、左上の欄に付く', await values(), none.with(0, '−'));
    await sign.click();
    await fields.nth(end).fill('3');
    await sign.click();
    ok('打ったあとの ± は、その欄だけに付く', await values(), none.with(end, '−3'));
    ok('± を押しても、打っていた欄に戻る', await fields.nth(end).evaluate((e) => e === document.activeElement));
    await fields.first().fill('5');
    for (let i = 1; i <= end; i++) await fields.nth(i).focus();
    await sign.press('Enter');
    ok('Tab で ± まで行くと、通った欄ではなく、打った欄に付く', await values(), none.with(0, '−5').with(end, '−3'));
    await fields.nth(1).focus();
    await sign.click();
    ok('スマホの「次へ」で移った欄から ± を押すと、その欄に付く', await values(), none.with(0, '−5').with(1, '−').with(end, '−3'));
    for (const i of [0, 1, end]) await fields.nth(i).fill(i === end ? '3' : '');
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('空の欄があれば、まちがいにせずに言う', await page.locator('.res').innerText(), '欄を全部うめてください。');
    for (const [i, v] of q.ans.entries()) await fields.nth(i).fill(String(i === end ? v + 1 : v));
    await page.getByRole('button', { name: '答える', exact: true }).click();
    ok('1 つでもちがえば、まちがい', (await page.locator('.res b').first().innerText()).startsWith('答えは'));
  });
}

/** 部品が動き出す前の、練習のページを開く。返す関数を呼ぶと、動き出す */
const early = async (page, id) => {
  let arrive;
  const late = new Promise((done) => (arrive = done));
  await page.route('**/assets/*.js', (route) => late.then(() => route.continue()));
  await page.goto(`${base}practice/${id}/`, { waitUntil: 'commit' });
  return async () => { arrive(); await page.waitForFunction(ready); };
};
const first = OPEN.find(({ id }) => setOf(id)[0].grid);
if (first) {
  scene('動き出す前に、行列の欄へ打ったとき', {}, async (page, ok) => {
    const start = await early(page, first.id);
    const field = page.locator('.cells input').nth(1);
    await field.fill('5');
    await start();
    await page.locator('.cells + .minus').click();
    ok('± は、打っていた欄に付く', await page.locator('.cells input').evaluateAll((all) => all.map((e) => e.value)), setOf(first.id)[0].ans.map((_, i) => (i === 1 ? '−5' : '')));
  });
}
const typed = OPEN.find(({ id }) => { const [q] = setOf(id); return q.t === 'num' && !q.parts; });
if (typed) {
  scene('動き出す前に答え始めたとき', {}, async (page, ok) => {
    const { id } = typed;
    // 解いたことのある単元は、開くたびに数が変わる
    await page.addInitScript((unit) => localStorage.setItem('bonacci.v1', JSON.stringify({ units: { [unit]: { best: 60, n: 1, at: '2026-12-30' } } })), id);
    const start = await early(page, id);
    const ask = () => page.locator('.q h2').innerText();
    const field = page.locator('.q input').first();
    await field.fill('123');
    const was = await ask();
    await field.press('Enter');
    ok('Enter を押しても、ページは開き直らない', [page.url(), await field.inputValue()], [`${base}practice/${id}/`, '123']);
    await start();
    await page.getByRole('button', { name: '答える', exact: true }).click();
    await page.locator('.go-next').waitFor();
    ok('打っていた問題のまま、答え合わせをする', [await ask(), await field.inputValue()], [was, '123']);
  });
}

scene('AI に聞く', {}, async (page, ok, open) => {
  // コピーの成り行きを、どのブラウザーでも同じにする
  await page.addInitScript(() => {
    window.put = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { if (window.shut) throw new Error('使えない'); window.put.push(text); } } });
  });
  const [id, from] = ['area-triangle', fromOf(UNIT.get('area-triangle'))];
  const set = setOf(id);
  const links = page.locator('.ask a');
  const words = () => links.evaluateAll((all) => all.map((a) => new URL(a.href).searchParams.get('q')));
  const both = (text) => [text, text];
  await open(`practice/${id}/`);
  await page.locator('.ask a[href]').nth(1).waitFor(); // 行き先は、画面が動き出してから入る
  ok('2 つの AI を、新しいタブで開く', await links.evaluateAll((all) => all.map((a) => [new URL(a.href).host, a.target, a.rel])), ['claude.ai', 'chatgpt.com'].map((host) => [host, '_blank', 'noopener noreferrer']));
  ok('1 問目の、答えの無い文', await words(), both(prompt(given(from, set[0]))));
  await page.locator('.q input').first().fill('0.5');
  await page.getByRole('button', { name: '答える', exact: true }).click();
  await page.locator('.go-next').waitFor();
  ok('答えたあとは、自分の答えと正しい答えが入る', await words(), both(prompt(given(from, set[0]), told(set[0], [0.5], false))));
  await page.locator('.go-next').click();
  await asked(page);
  ok('2 問目へ進むと、2 問目の文になる', await words(), both(prompt(given(from, set[1]))));

  const copy = page.getByRole('button', { name: 'プロンプトをコピー' });
  const status = page.locator('.ask [role=status]');
  await copy.click();
  await status.filter({ hasText: 'コピーしました' }).waitFor();
  ok('コピーした文は、リンクの文と同じ', await page.evaluate(() => window.put), [(await words())[0]]);
  await page.waitForFunction(() => !document.querySelector('.ask [role=status]').textContent);
  await page.evaluate(() => { window.shut = true; document.execCommand = () => false; });
  await copy.click();
  ok('コピーできなければ、文を見せる', [await page.locator('.ask textarea').inputValue(), (await status.innerText()).startsWith('コピーできませんでした')], [(await words())[0], true]);

  for (const q of set.slice(1)) { await solve(page, q); await page.locator('.go-next').click(); await asked(page); }
  ok('結果の画面には出さない', await page.locator('.ask').count(), 0);
  await page.getByRole('button', { name: 'ちがう数でもう一度' }).click();
  await page.locator('.q > small').waitFor();
  await page.evaluate(() => look.guess());
  await page.locator('.go-next').click();
  await asked(page);
  const [text] = await words();
  ok('ちがう数にすると、その図の文になる', [text.includes(await page.locator('.q .fig svg').first().getAttribute('aria-label')), text === prompt(given(from, set[1]))], [true, false]);
});

const graphed = OPEN.find(({ id }) => { const set = setOf(id); return set.some(isGraph) && !set.every(isGraph); });
if (graphed) {
  scene('グラフの問題だけを解く', {}, async (page, ok, open) => {
    await open('practice/graphs/');
    await page.locator(`.grade[open], .grade:has([data-unit=${graphed.id}])`).last().evaluate((e) => (e.open = true));
    await page.locator(`[data-unit=${graphed.id}]`).click();
    await page.locator('.q > small', { hasText: 'グラフの問題' }).waitFor();
    ok('見出し', await page.locator('.q > small').first().innerText(), 'グラフの問題 5 問中 1 問目');
    ok('図が 5 問とも出る', await page.evaluate(async () => {
      let n = 0;
      const next = (test) => new Promise((done) => { const id = setInterval(() => test() && done(clearInterval(id)), 5); });
      for (let i = 0; i < 5; i++) {
        n += document.querySelectorAll('.q .fig svg, .q .looks svg, .q .pad svg').length > 0;
        await look.guess();
        await next(() => document.querySelector('.q .go-next'));
        document.querySelector('.q .go-next').click();
        await next(() => !document.querySelector('.q .go-next'));
      }
      return n;
    }), 5);
    ok('記録は付けない', await page.evaluate(() => localStorage.getItem('bonacci.v1')), null);
    await page.getByRole('button', { name: '全部の問題を解く' }).click();
    await asked(page);
    ok('全部の問題に戻れる', await page.locator('.q > small').first().innerText(), '5 問中 1 問目');
  });
}
