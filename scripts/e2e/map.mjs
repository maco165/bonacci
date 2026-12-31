// つながりの地図、設定、記録、上の帯のボタン
import { readFile } from 'node:fs/promises';
import { cut, piled, seen } from './looks.mjs';
import { base, scene } from './stage.mjs';
import { FIRST, GRADES, needsOf, nextOf, OPEN, SCHOOLS, UNIT } from './units.mjs';

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('bonacci.v1')));
const hash = (page) => decodeURI(new URL(page.url()).hash);
const top = (page, id) => page.locator(`#${id}`).evaluate((e) => Math.round(e.getBoundingClientRect().top));
/** その単元が開いて、画面を送り終わるまで待つ。送るのは描き直しの次のコマなので、すぐに測ると、まだ見えていないことがある */
const opened = (page, id) => page.waitForFunction((to) => document.querySelector('.web .now')?.id === to && new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))), id);

/** 2 行になった札のうち、言葉の途中で折れたもの。折れた所は / */
const torn = () => [...document.querySelectorAll('.web-row>ul a>.ic+span')].map((name) => {
  const [walk, spot] = [document.createTreeWalker(name, NodeFilter.SHOW_TEXT), document.createRange()];
  let [text, top] = ['', Infinity];
  while (walk.nextNode()) for (let i = 0; i < walk.currentNode.length; i++) {
    spot.setStart(walk.currentNode, i);
    spot.setEnd(walk.currentNode, i + 1);
    const box = spot.getBoundingClientRect();
    if (box.top > top + 8) text += '/';
    if (box.width) top = box.top;
    text += walk.currentNode.data[i];
  }
  return text;
}).filter((text) => /[^のとをで、・– ]\//.test(text));

for (const width of [320, 390, 1280]) {
  scene(`地図をたどる (幅 ${width})`, { fonts: true, keeps: false, still: true, viewport: { width, height: 700 } }, async (page, ok, open) => {
    await open('themes/');
    const question = async () => (await page.locator('.web-panel h3').innerText()).replaceAll('\u00a0', ' ');
    const chip = (id) => page.locator(`.web #${id}`);
    const needs = needsOf(UNIT.get('area-triangle'));
    const nexts = nextOf('area-triangle').map((u) => u.id);
    ok('札の名前が、言葉の途中で折れない', await page.evaluate(torn), []);
    ok('はじめは、小学 1 年の最初の単元が開いている', [await page.locator('.web a[aria-expanded=true]').count(), await page.locator('.web .now').getAttribute('id'), UNIT.get(FIRST).grade], [1, FIRST, 'e1']);
    // 上の欄が閉じても、押した札は動かない
    await chip('area-triangle').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const before = await top(page, 'area-triangle');
    await chip('area-triangle').click();
    await opened(page, 'area-triangle');
    ok('押した札が動かない', Math.abs((await top(page, 'area-triangle')) - before) <= 1);
    ok('問いと、# の道', [await question(), hash(page)], ['三角形の面積は、なぜ 2 で割る？', '#area-triangle']);
    ok('先に要る単元へ、赤い線が付く', [await page.locator('.web li .need').evaluateAll((all) => all.map((e) => e.id).sort()), await page.locator('.web>svg .need').count()], [needs.toSorted(), needs.length]);
    ok('この先の単元へ、青い線が付く', [await page.locator('.web li .next').evaluateAll((all) => all.map((e) => e.id).sort()), await page.locator('.web>svg .next').count()], [nexts.toSorted(), nexts.length]);
    ok('線の端が、札の真ん中にある', await page.evaluate(() => {
      const base = document.querySelector('.web').getBoundingClientRect();
      const now = document.querySelector('.web .now').getBoundingClientRect();
      return [...document.querySelectorAll('.web>svg .need')].every((p) => {
        const end = p.getPointAtLength(p.getTotalLength());
        return Math.abs(end.x + base.x - (now.x + now.width / 2)) < 2 && Math.abs(end.y + base.y - now.top) < 2;
      });
    }));
    ok('図が切れず、文字が重ならない', [await page.evaluate(cut), await page.evaluate(piled)], [[], []]);
    // 使っている単元へさかのぼり、戻る
    await page.locator('.web-panel .parts a').first().click();
    await opened(page, 'area');
    ok('前の単元へ', [hash(page), await page.evaluate(seen, '.web .now')], ['#area', true]);
    await page.goBack();
    await opened(page, 'area-triangle');
    ok('ブラウザーの「戻る」のあとに、押しても変わらない「戻る」が残らない', await page.locator('.web-panel .back').count(), 0);
    await page.locator('.web-panel .parts a').first().click();
    await opened(page, 'area');
    await page.locator('.web-panel .back').click();
    await opened(page, 'area-triangle');
    ok('戻れる', [await question(), await page.locator('.web-panel .back').count()], ['三角形の面積は、なぜ 2 で割る？', 0]);
    await page.goBack();
    await opened(page, 'area');
    ok('ブラウザーの「戻る」でも戻れる', [hash(page), await page.evaluate(seen, '.web .now')], ['#area', true]);
    // キーボードでも開ける。まだ公開していない単元があれば、それを開いて「これから」と分かることも見る
    const shut = await page.evaluate(() => [...document.querySelectorAll('.web [data-unit]')].find((a) => a.getAttribute('href').startsWith('#'))?.id);
    const typed = shut ?? 'percent';
    await chip(typed).focus();
    await page.keyboard.press('Enter');
    await opened(page, typed);
    ok('キーボードで開くと、行き先か「これから」が出る', [await page.locator('.web-panel .soon').count(), (await page.locator('.web-panel .acts a').count()) > 0], shut ? [1, false] : [0, true]);
    await chip('area-triangle').click();
    await page.locator('.web-panel').getByRole('link', { name: '練習する' }).click();
    ok('練習へ行ける', new URL(page.url()).pathname, '/bonacci/practice/area-triangle/');
    await page.waitForLoadState(); // 開き終わる前に戻ると、Chromium が「戻る」を受け付けないことがある
    await page.goBack();
    await opened(page, 'area-triangle');
    ok('戻ると、同じ単元が開いている', hash(page), '#area-triangle');
  });
}

scene('地図の途中の単元を、道の # で開く', { fonts: true, keeps: false, still: true }, async (page, ok, open) => {
  for (const id of ['bar-graph', 'percent', 'fraction-times']) {
    await page.goto('about:blank'); // # だけが変わると、開き直しにならない
    await open(`themes/#${id}`);
    await opened(page, id);
    const at = await top(page, id);
    ok(`${id} の札が、画面の上の方に見える`, [await page.evaluate(seen, '.web .now'), at > 100 && at < 200], [true, true]);
  }
  // 開いた単元から「戻る」と、はじめに見えていた単元に戻る
  await page.goto('about:blank');
  await open('themes/');
  await page.locator('.web #percent').click();
  await opened(page, 'percent');
  await page.goBack();
  await opened(page, FIRST);
  ok('はじめの単元が見える', [hash(page), await page.evaluate(seen, '.web .now')], ['', true]);
});

scene('地図の札の名前を、いろいろな幅で見る', { fonts: true, still: true }, async (page, ok, open) => {
  for (const marks of ['印なし', '印あり']) {
    await open('themes/');
    await page.evaluate(() => document.fonts.ready.then(() => 0));
    ok(`${marks}: 「できた」の数`, await page.locator('.web [data-done]').count(), marks === '印あり' ? OPEN.length : 0);
    for (const width of [667, 844, 959, 960, 1024, 1180, 1279, 1280, 1902]) {
      await page.setViewportSize({ width, height: 700 });
      ok(`${marks}、幅 ${width}: 言葉の途中で折れない`, await page.evaluate(torn), []);
    }
    await page.evaluate((ids) => localStorage.setItem('bonacci.v1', JSON.stringify({ units: Object.fromEntries(ids.map((id) => [id, { best: 100, n: 1, at: '2026-12-31' }])) })), OPEN.map(({ id }) => id));
  }
});

scene('地図の全部の単元を開く', { fonts: true, still: true, viewport: { width: 320, height: 568 } }, async (page, ok, open) => {
  await open('themes/');
  await page.evaluate(() => document.fonts.ready.then(() => 0));
  ok('どれを開いても、図が切れず、文字が重ならず、はみ出さない', await page.evaluate(async () => {
    const bad = [];
    history.pushState = () => {}; // Safari は、10 秒に 100 回を超えると断る。人の速さでは起こらない
    for (const { id } of document.querySelectorAll('.web [data-unit]')) {
      document.getElementById(id).click();
      for (let i = 0; i < 200 && document.querySelector('.web .now').id !== id; i++) await new Promise((done) => setTimeout(done));
      const panel = document.querySelector('.web-panel');
      if (document.querySelector('.web .now').id !== id || !panel.querySelector('h3').innerText) bad.push(`${id}: 開かない`);
      if (look.cut(panel).length || look.piled(panel).length || document.documentElement.scrollWidth > innerWidth) bad.push(`${id}: ${look.cut(panel)} ${look.piled(panel)}`);
    }
    return bad;
  }), []);
});

scene('学年の帯で、地図を送る', { fonts: true, still: true }, async (page, ok, open) => {
  await open('themes/');
  for (const [name, id] of [['小4', 'e4'], ['中2', 'j2'], ['研究', 'r'], ['始まり', 'o']]) {
    await page.locator('.steps-nav').getByRole('link', { name, exact: true }).click();
    await page.waitForFunction((to) => { const h = document.querySelector(`#${to} h2`).getBoundingClientRect(); const bar = document.querySelector('.steps-nav').getBoundingClientRect(); return h.top >= bar.bottom - 1 && h.top < innerHeight / 2; }, id);
    ok(`${name} の見出しが、帯の下に見える`, hash(page), `#${id}`);
  }
});

const last = OPEN.at(-1);
scene('設定', {}, async (page, ok, open) => {
  await open('');
  await page.getByRole('link', { name: '設定', exact: true }).first().click();
  await page.waitForFunction(() => !document.querySelector('[data-island]:not([data-ready])'));
  ok('上の帯のボタンで開く', new URL(page.url()).pathname, '/bonacci/settings/');
  const press = (group, name) => page.getByRole('group', { name: group }).getByRole('button', { name, exact: true }).click();
  const said = () => page.locator('.toast').innerText();
  ok('はじめの値', await page.locator('.settings [aria-pressed=true]').allInnerTexts(), ['決めない', '5 問', '端末に合わせる']);

  // 学年
  const grade = GRADES.find((g) => g.id === last.grade).short;
  ok('開ける単元のある学年だけを選べる', await page.locator('.grades button').allInnerTexts(), ['決めない', ...SCHOOLS.flatMap(([school]) => GRADES.filter((g) => g.school === school && OPEN.some((u) => u.grade === g.id))).map((g) => g.short)]);
  await press('学年', grade);
  ok('学年を選ぶ', [(await said()).endsWith('から開きます。'), (await saved(page)).grade], [true, last.grade]);
  await press('1 回の問題数', '10 問');
  ok('問題数を選ぶ', [await said(), (await saved(page)).count], ['1 回に 10 問出します。', 10]);

  const first = OPEN.find((u) => u.grade === last.grade);
  await open('practice/');
  ok('練習は、選んだ学年から始まる', [await page.locator('.next-unit a').first().evaluate((a) => new URL(a.href).pathname), await page.locator('.next-unit a').first().innerText(), await page.locator('.grade[open]').evaluateAll((all) => all.map((d) => d.dataset.grade))], [`/bonacci/practice/${first.id}/`, '10 問を解く', [last.grade]]);
  await page.locator('.next-unit a').first().click();
  await page.locator('.q > small', { hasText: '10 問中 1 問目' }).waitFor();
  await open('themes/');
  await opened(page, first.id);
  ok('地図は、選んだ学年の単元が見える所から始まる', await page.evaluate(seen, `#${first.id}`));

  // 画面の色。部品が動き出す前から、選んだ色になる
  const back = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await back();
  await open('settings/');
  await press('画面の色', 'ダーク');
  const dark = await back();
  ok('ダークにすると、すぐ変わる', [dark === light, (await saved(page)).theme], [false, 'dark']);
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto(`${base}readings/`);
  ok('ほかのページでも、部品を待たずにダーク', await back(), dark);
  await page.unroute('**/assets/*.js');
  await open('settings/');
  await press('画面の色', 'ライト');
  await page.emulateMedia({ colorScheme: 'dark' });
  ok('ライトを選べば、端末が暗くても明るい', await back(), light);
  await press('画面の色', '端末に合わせる');
  ok('端末に合わせると、暗くなる', await back(), dark);
});

scene('記録の書き出しと読み込み', {}, async (page, ok, open) => {
  const units = { [last.id]: { best: 100, n: 2, at: '2026-12-30' }, [OPEN[0].id]: { best: 40, n: 1, at: '2026-12-29' } };
  await open('settings/');
  const file = page.locator('input[type=file]');
  const about = () => page.locator('.settings section').last().locator('p').innerText();
  ok('はじめは、記録が無い', [(await about()).startsWith('まだ記録がありません'), await page.getByRole('button', { name: '記録を消す' }).isDisabled()], [true, true]);

  const give = (name, data) => file.setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)) });
  /** 壊れたファイルと、ほかのアプリのファイルは読まない */
  const refuse = async (kept) => {
    for (const [name, data] of [['broken.json', '{'], ['list.json', [1, 2]], ['none.json', 'null'], ['other.json', { units: ['kg', 'cm'], theme: 'light' }]]) {
      await give(name, data);
      await page.locator('.toast', { hasText: '読み込めませんでした' }).waitFor();
      ok(`${name} では、記録が変わらない`, await saved(page), kept);
      await page.getByRole('button', { name: '書き出す' }).click(); // 知らせの文を替えておく
    }
  };
  await refuse(null);
  await give('mine.json', { app: 'bonacci', grade: 'e5', count: 20, theme: 'dark', units: { ...units, '<img>': { best: 1, n: 1, at: '2026-01-01' }, bad: { best: 900, n: 1, at: '2026-01-01' } } });
  await page.locator('.toast', { hasText: '2 単元の記録を読み込み' }).waitFor();
  ok('使える記録だけを読む', await saved(page), { grade: 'e5', count: 20, theme: 'dark', units });
  // 記録があるときに読んでも、消えない
  await refuse({ grade: 'e5', count: 20, theme: 'dark', units });
  await give('old.json', { app: 'bonacci', grade: 'e1', count: 10, theme: 'light', units: { [last.id]: { best: 20, n: 1, at: '2026-12-01' } } });
  await page.locator('.toast', { hasText: '1 単元の記録を読み込み' }).waitFor();
  ok('古い控えを読んでも、良いほうが残り、設定は変わらない', await saved(page), { grade: 'e5', count: 20, theme: 'dark', units });
  ok('数が出る', (await about()).startsWith('解いた単元は 2、そのうち「できた」(正解が 80% から上) は 1 です。'));

  const [got] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '書き出す' }).click()]);
  ok('書き出したファイル', [/^bonacci-\d{4}-\d\d-\d\d\.json$/.test(got.suggestedFilename()), JSON.parse(await readFile(await got.path(), 'utf-8'))], [true, { app: 'bonacci', grade: 'e5', count: 20, theme: 'dark', units }]);

  // 地図と一覧に「できた」が付く
  await open('themes/');
  ok('地図の印', await page.locator('.web [data-done]').evaluateAll((all) => all.map((e) => e.id)), [last.id]);
  ok('学年の見出しの数', await page.locator(`#${last.grade} h2 small`).innerText(), '1 できた');
  await open('practice/');
  ok('一覧の印', await page.locator('.grade [data-done]').evaluateAll((all) => all.map((e) => e.dataset.unit)), [last.id]);

  // 消すときは、確かめてから
  await open('settings/');
  await page.getByRole('button', { name: '記録を消す' }).focus();
  await page.keyboard.press('Enter');
  ok('キーボードの位置は、「やめる」にある', await page.evaluate(() => document.activeElement.textContent), 'やめる');
  await page.keyboard.press('Enter');
  ok('やめれば、残る', (await saved(page)).units, units);
  await page.getByRole('button', { name: '記録を消す' }).click();
  await page.getByRole('button', { name: '2 単元の記録を消す' }).click();
  ok('消える。設定は残る', [await page.locator('.toast').innerText(), await saved(page)], ['記録を消しました。', { grade: 'e5', count: 20, theme: 'dark', units: {} }]);
});

scene('前の画面がそのまま出たとき', {}, async (page, ok, open) => {
  await open('practice/');
  const then = OPEN[OPEN.findIndex((u) => u.id === FIRST) + 1].id; // 勧めている単元が「できた」になったら、次に勧める単元
  // 「戻る」で、画面を残したまま戻ると、ブラウザーはこの知らせだけを送る。検査のブラウザーは、画面を残さない設定で動くので、知らせをまねる
  await page.evaluate((id) => {
    localStorage.setItem('bonacci.v1', JSON.stringify({ theme: 'dark', units: { [id]: { best: 100, n: 1, at: '2026-12-30' } } }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  }, FIRST);
  await page.locator(`.next-unit a[href*="/${then}/"]`).first().waitFor();
  ok('「できた」の印と、色が付く', [await page.locator('.grade [data-done]').evaluateAll((all) => all.map((e) => e.dataset.unit)), await page.evaluate(() => document.documentElement.dataset.theme)], [[FIRST], 'dark']);
});

scene('記録を残せないブラウザー', {}, async (page, ok, open) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('使えない'); } }));
  await open('settings/');
  await page.getByRole('button', { name: '10 問', exact: true }).click();
  ok('残せないと言う', await page.locator('.toast').innerText(), 'このブラウザーでは、設定を残せませんでした。');
  await open(`practice/${OPEN[0].id}/`);
  ok('練習は動く', await page.locator('.q > small').first().innerText(), '5 問中 1 問目');
});

for (const width of [195, 390, 1280]) {
  scene(`GitHub のボタン (幅 ${width})`, { fonts: true, viewport: { width, height: 700 } }, async (page, ok, open) => {
    await open('');
    const link = page.locator('header a.repo');
    ok('公開リポジトリを、新しいタブで開く', [await link.getAttribute('href'), await link.getAttribute('target'), await link.getAttribute('rel')], ['https://github.com/maco165/bonacci', '_blank', 'noopener']);
    ok('画面の中に見えて、押せる大きさ', await link.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.width >= 36 && r.height >= 34 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('a') === e; }));
  });
}
