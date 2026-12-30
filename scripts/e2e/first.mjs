// 前からあるページの場面: ホーム・刻み目のテーマ・数の始まりの問題・図鑑・昔の数字・読み物
import { cut, piled, seen } from './looks.mjs';
import { asked, base, ready, scene } from './stage.mjs';

scene('ホームの最初の画面と羊', { fonts: true }, async (page, ok, open) => {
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
});

for (const [width, height] of [[320, 568], [667, 375], [844, 390], [840, 700], [768, 1024], [1920, 1080]]) {
  scene(`ホームの最初の画面 (${width}×${height})`, { fonts: true, viewport: { width, height } }, async (page, ok, open) => {
    await open('');
    ok('羊の図とボタンが見える', [await page.evaluate(seen, '.scene svg'), await page.evaluate(seen, '.ctl')], [true, true]);
    ok('2 つの丘が、帯の両端まで届く', await page.evaluate(() => {
      const band = document.querySelector('.hero').getBoundingClientRect();
      return [...document.querySelectorAll('.scene svg > path')].slice(0, 2).map((e) => e.getBoundingClientRect()).every((r) => r.left <= band.left && r.right >= band.right);
    }));
  });
}

scene('4 つの書き方', {}, async (page, ok, open) => {
  await open('themes/tally/');
  const counts = () => page.locator('.cnt .num').allInnerTexts();
  await page.getByRole('button', { name: '999', exact: true }).click();
  ok('999', await counts(), ['999', '200', '27', '3']);
  await page.getByRole('button', { name: '7', exact: true }).click();
  ok('7', await counts(), ['7', '2', '7', '1']);
  await page.getByLabel('書き表す数').fill('132');
  ok('つまみで 132', [await counts(), await page.locator('.pick output').innerText()], [['132', '27', '6', '3'], '132']);
});

for (const [width, height] of [[390, 700], [320, 568], [667, 375], [844, 390], [1280, 800]]) {
  scene(`0 と位取りの最初の画面 (${width}×${height})`, { fonts: true, viewport: { width, height } }, async (page, ok, open) => {
    await open('themes/zero/');
    const parts = async (list) => Promise.all(list.map((s) => page.evaluate(seen, s)));
    // 背の低い画面では、題や一言は送って読む。図とボタンは、いつも見える
    const tall = height >= 700;
    ok('板の図とボタンが見える', await parts(tall ? ['h1', '.scene svg', '.ctl', '.say'] : ['.scene svg', '.ctl']), tall ? [true, true, true, true] : [true, true]);
    const before = await page.locator('.hero .say').innerText();
    await page.getByRole('button', { name: '羊を 1 匹通す' }).click();
    ok('押すと一言が変わり、図は見えたまま', [(await page.locator('.hero .say').innerText()) !== before, ...await parts(tall ? ['.scene svg', '.say'] : ['.scene svg'])], tall ? [true, true, true] : [true, true]);
  });
}

scene('羊と板: 通す、写す、0 を書く', { still: true }, async (page, ok, open) => {
  await open('themes/zero/');
  const pass = page.getByRole('button', { name: '羊を 1 匹通す' });
  const press = (name) => page.getByRole('button', { name, exact: true }).click();
  const label = () => page.locator('.scene svg').getAttribute('aria-label');
  /** 石を替え終わるまで待つ */
  const until = (words) => page.waitForFunction((s) => document.querySelector('.scene svg').getAttribute('aria-label').includes(s), words);
  ok('98 匹から始まる', await label(), '羊が門を通る図と、石を置く板。100 の溝に 0 個、10 の溝に 9 個、1 の溝に 8 個');
  await press('紙に写す');
  ok('98 は、写しても 98', [await label(), await page.getByRole('button', { name: '0 を書く' }).count()], ['紙に 98 と書いてある図', 0]);
  await press('板に戻る');
  await pass.click();
  await pass.click();
  await until('100 の溝に 1 個、10 の溝に 0 個、1 の溝に 0 個');
  await page.waitForTimeout(700);
  for (const n of [101, 102, 103]) { await pass.click(); await until(`1 の溝に ${n - 100} 個`); }
  await press('紙に写す');
  ok('103 は、写すと 13', [await label(), /103 匹が 13 匹に読めます/.test(await page.locator('.hero .say').innerText())], ['紙に 13 と書いてある図', true]);
  await pass.click({ force: true });
  ok('写している間は、羊が通らない', await label(), '紙に 13 と書いてある図');
  await press('0 を書く');
  ok('0 を書くと 103', await label(), '紙に 103 と書いてある図');
  await press('板に戻る');
  for (let n = 104; n < 110; n++) { await pass.click(); await until(`1 の溝に ${n - 100} 個`); }
  await pass.click();
  await until('100 の溝に 1 個、10 の溝に 1 個、1 の溝に 0 個');
  await page.waitForTimeout(700);
  await pass.click({ force: true });
  ok('110 匹で止まる', await page.locator('.hero .say').innerText().then((s) => s.includes('110 匹で、羊は全部です')));
  await press('紙に写す');
  await press('0 を書く');
  await press('最初から');
  ok('最初に戻る', await label(), '羊が門を通る図と、石を置く板。100 の溝に 0 個、10 の溝に 9 個、1 の溝に 8 個');
});

scene('0 と位取りの問題', {}, async (page, ok, open) => {
  await open('practice/zero/');
  const next = async () => {
    await page.waitForFunction(() => document.activeElement.matches('.next'));
    await page.locator('.next').click();
    await asked(page);
  };
  const right = async (what) => { ok(what, await page.locator('.res b').innerText(), '正解です'); await next(); };
  await page.getByLabel('答え').fill('305');
  await page.keyboard.press('Enter');
  await right('305 を読む');
  for (const [value, times] of [[100, 2], [1, 8]]) for (let i = 0; i < times; i++) await page.getByRole('button', { name: `${value} を 1 つ足す` }).click();
  ok('置いた石を読み上げる', await page.locator('.q .fig').getAttribute('aria-label'), 'いま石を置いた板: 100 の溝に 2 個、10 の溝に 0 個、1 の溝に 8 個');
  await page.getByRole('button', { name: '答える', exact: true }).click();
  await right('208 を置く');
  await page.getByRole('button', { name: '47', exact: true }).click();
  await right('0 を書かないと 47');
  await page.getByLabel('答え').fill('203');
  await page.keyboard.press('Enter');
  ok('10 ずつで読むと、ちがう', await page.locator('.res b').innerText(), '答えは 53 です');
  await next();
  await page.getByRole('button', { name: /12 に戻る数/ }).click();
  await right('0 で割れないわけ');
  await page.getByRole('button', { name: /終わりの空いた位/ }).click();
  await right('昔の 0');
  ok('終わり', await page.locator('.q h3').innerText(), '6 問中 5 問、正解でした');
});

scene('問題', {}, async (page, ok, open) => {
  await open('practice/tally/');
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
  ok('1 問目に戻る', await page.locator('.q > small').innerText(), '6 問中 1 問目');
});

scene('JavaScript が遅れて届くとき', {}, async (page, ok) => {
  let arrive;
  const late = new Promise((done) => (arrive = done));
  await page.route('**/assets/*.js', (route) => late.then(() => route.continue()));
  await page.goto(base + 'practice/tally/', { waitUntil: 'commit' });
  await page.getByLabel('答え').fill('17');
  arrive();
  await page.waitForFunction(ready);
  await page.getByRole('button', { name: '答える' }).click();
  ok('届く前に打った答えも読む', await page.locator('.res').innerText().then((t) => t.split('\n')[0]), '正解です');
});

/** 時計を止めて開く。ここからは、進めた分だけ時間がたつ (検査が遅れても、見せている図が消えない) */
const freeze = async (page, open, to) => {
  await page.clock.install({ time: 0 });
  await open(to);
  await page.clock.pauseAt(60000);
};
/** 図の線の数を数えて答える */
const lines = (page) => page.evaluate(() => (document.querySelector('.stage path')?.getAttribute('d').match(/M/g) ?? []).length);

scene('ひと目で (4 回)', {}, async (page, ok, open) => {
  await freeze(page, open, 'readings/why-four/');
  for (const n of [3, 8, 4, 8]) {
    await page.locator('.flash button').click();
    ok('見せる本数', await lines(page), n);
    await page.clock.runFor(500);
    await page.getByRole('button', { name: '5', exact: true }).click();
  }
  ok('結果', await page.locator('.flash li').allInnerTexts(), ['3 本: 5 本と答えました', '8 本: 5 本と答えました', '4 本: 5 本と答えました', '8 本 (5 本の束つき): 5 本と答えました']);
});

scene('ひと目で (見せる長さ)', {}, async (page, ok, open) => {
  await freeze(page, open, 'practice/glance/');
  await page.getByRole('button', { name: '0.4 秒だけ見る' }).click();
  ok('押したら見える', (await lines(page)) > 0);
  await page.clock.runFor(380);
  ok('0.38 秒ではまだ見える', (await lines(page)) > 0);
  await page.clock.runFor(80);
  ok('0.46 秒では消えている', [await lines(page), await page.locator('.stage').innerText()], [0, '何本ありましたか']);
});

scene('ひと目で (16 回)', {}, async (page, ok, open) => {
  await freeze(page, open, 'practice/glance/');
  for (let i = 0; i < 16; i++) {
    await page.locator('.flash button').click();
    const n = await lines(page);
    await page.clock.runFor(500);
    await page.getByRole('button', { name: `${n > 5 ? n - 1 : n}`, exact: true }).click();
  }
  ok('5 本まで当たった', await page.locator('.stage').innerText(), '5 本までは、全部当たりました');
  ok('本数ごとの当たり', await page.locator('.hits .hit').count(), 10);
});

scene('書きかえ', {}, async (page, ok, open) => {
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
});

scene('数の図鑑', { fonts: true }, async (page, ok, open) => {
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
});

scene('数の図鑑で、上の説明が閉じるとき', { fonts: true, keeps: false }, async (page, ok, open) => {
  await open('numbers/');
  // 閉じた分だけ戻せるように、先に下へ送っておく (ページの先頭では、戻す余地が無い)
  await page.locator('#n45').evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const top = () => page.locator('#n45').evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const before = await top();
  await page.locator('#n45').click();
  ok('押した 45 の場所が動かない', [await page.locator('.panel .lead b').innerText(), Math.abs((await top()) - before) <= 1], ['45', true]);
});

scene('図鑑の 60 へのリンク', { fonts: true, keeps: false }, async (page, ok, open) => {
  await open('readings/clock-60/');
  await page.getByRole('link', { name: '60 を図鑑で引く' }).click();
  await page.waitForFunction(() => document.querySelector('.lead b')?.textContent === '60');
  await page.waitForTimeout(700);
  ok('60 が開いて、画面に見える', [await page.evaluate(seen, '#n60'), await page.evaluate(seen, '.lead b')], [true, true]);
});

scene('図鑑を開いたまま # だけが変わるとき', { fonts: true, keeps: false, viewport: { width: 844, height: 390 } }, async (page, ok, open) => {
  await open('numbers/#n87');
  for (const n of [3, 95, 12]) {
    await page.evaluate((v) => (location.hash = `#n${v}`), n);
    await page.waitForFunction((v) => document.querySelector('.lead b').textContent === `${v}`, n);
    await page.waitForTimeout(700);
    ok(`${n} が開いて、画面に見える`, [await page.evaluate(seen, `#n${n}`), await page.evaluate(seen, '.lead b')], [true, true]);
  }
});

for (const width of [320, 390, 840, 1280]) {
  scene(`図鑑の説明 (幅 ${width})`, { fonts: true, viewport: { width, height: 800 } }, async (page, ok, open) => {
    await open('numbers/');
    for (const n of [28, 59, 89, 97, 99, 100]) {
      await page.locator(`#n${n}`).click();
      ok(`${n} の図が切れず、文字が重ならない`, [await page.locator('.panel .lead b').innerText(), await page.evaluate(cut), await page.evaluate(piled)], [`${n}`, [], []]);
    }
  });
}

scene('JavaScript が動かないとき', { javaScriptEnabled: false, viewport: { width: 320, height: 568 } }, async (page, ok) => {
  for (const [to, words] of [['', ['数の始まり', 'イシャンゴの骨', '刻み目は全部で何本ありますか。']], ['themes/tally/', ['1 対 1 の対応', 'カントール', 'バビロニアの位取り']], ['themes/zero/', ['98 匹が通ったところです', 'ブラーマグプタ', '103 = 1 × 100 + 3']], ['numbers/', ['2, 3, 5, 7, 11', '12 = 2 × 2 × 3']], ['readings/fibonacci/', ['377 組']]]) {
    await page.goto(base + to);
    const text = await page.locator('main').innerText();
    ok(to || 'ホーム', [words.filter((w) => !text.includes(w)), await page.evaluate(cut)], [[], []]);
  }
  await page.getByRole('link', { name: '読み物', exact: true }).click();
  ok('メニューで移れる', new URL(page.url()).pathname, '/bonacci/readings/');
});

scene('無いページ', {}, async (page, ok, open) => {
  const res = await open('themes/nothing/here');
  ok('404 を返し、見た目も付いている', [res.status(), await page.locator('h1').innerText(), await page.evaluate(() => getComputedStyle(document.querySelector('header')).backgroundColor)], [404, 'ページが見つかりません', 'rgb(35, 64, 184)']);
  await page.getByRole('link', { name: 'ホームへ' }).click();
  ok('ホームへ戻れる', new URL(page.url()).pathname, '/bonacci/');
});

scene('ファイルと道', {}, async (page, ok) => {
  const status = async (to) => (await page.request.get(base + to, { maxRedirects: 0 })).status();
  ok('共有の画像・印・sitemap がある', await Promise.all(['og.png', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'sitemap.xml'].map(status)), [200, 200, 200, 200, 200]);
  ok('/ の無い道は送り直し、壊れた道でも止まらない', [await status('themes/tally'), await status('%')], [301, 404]);
});
