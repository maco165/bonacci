// 読み物の一覧の絵 (src/art.ts)
import { scene } from './stage.mjs';

/** 絵ごとの、中身の範囲 (左、上、右、下)。どれも、絵の幅と高さを 1 とした割合 */
const spread = async (files) => {
  const all = [];
  for (const file of files) {
    const host = document.createElement('div');
    host.innerHTML = await (await fetch(`../${file}`)).text();
    const svg = host.firstElementChild;
    const [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
    svg.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`;
    document.body.append(svg);
    const at = svg.getBoundingClientRect();
    const shapes = [...svg.querySelectorAll('rect,circle,ellipse,path,text')].filter((e) => { const { fill, stroke } = getComputedStyle(e); return fill !== 'none' || stroke !== 'none'; }).map((e) => e.getBoundingClientRect());
    all.push({ file, w, h, left: Math.min(...shapes.map((r) => r.left)) - at.left, top: Math.min(...shapes.map((r) => r.top)) - at.top, right: Math.max(...shapes.map((r) => r.right)) - at.left, bottom: Math.max(...shapes.map((r) => r.bottom)) - at.top });
    svg.remove();
  }
  return all;
};

for (const [device, theme] of [['light', 'system'], ['dark', 'system'], ['light', 'dark'], ['dark', 'light']]) {
  const dark = (theme === 'system' ? device : theme) === 'dark';
  scene(`読み物の一覧の絵 (端末は ${device}、設定は ${theme})`, { still: true, colorScheme: device, viewport: { width: 1280, height: 800 } }, async (page, ok, open) => {
    await page.addInitScript((theme) => localStorage.setItem('bonacci.v1', JSON.stringify({ theme })), theme);
    const got = new Set();
    page.on('request', (r) => { const file = /\/(art\/.+)$/.exec(r.url())?.[1]; if (file) got.add(file); });
    await open('readings/');
    const images = page.locator('.art img');
    const files = await images.evaluateAll((all) => all.filter((e) => e.checkVisibility()).map((e) => e.getAttribute('src').slice(3)));
    ok('見えるのは、読み物ごとに 1 枚', [files.length * 2, new Set(files).size], [await images.count(), files.length]);
    ok('開いてすぐは、遠い所の絵を読まない', got.size < files.length / 2);
    for (let i = 0; i < files.length; i += 8) await images.nth(i * 2 + Number(dark)).evaluate((e) => { e.scrollIntoView({ block: 'center' }); return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); });
    await images.last().evaluate((e) => e.closest('li').scrollIntoView());
    await page.waitForFunction(() => [...document.querySelectorAll('.art img')].every((e) => !e.checkVisibility() || e.complete));
    ok('全部の絵が読める', await images.evaluateAll((all) => all.filter((e) => e.checkVisibility() && !e.naturalWidth).map((e) => e.src)), []);
    ok('画面の色に合うほうだけを読む', [...got].filter((file) => file.endsWith('-dark.svg') !== dark), []);
    ok('1 枚も飛ばさない', got.size, files.length);
  });
}

scene('読めなかった絵を、1 度だけ取り直す', { still: true, viewport: { width: 1280, height: 800 } }, async (page, ok, open) => {
  // どの絵も、1 回目は読めない。1 枚は、何度取っても読めない
  const [tries, never] = [{}, 'slope.svg'];
  await page.route('**/art/*.svg', (route) => {
    const file = route.request().url().split('/').at(-1);
    tries[file] = (tries[file] ?? 0) + 1;
    return tries[file] === 1 || file === never ? route.fulfill({ status: 404, body: '' }) : route.continue();
  });
  await open('readings/');
  const images = page.locator('.art .day');
  const count = await images.count();
  // 取り直した絵も、近くを見ているときだけ読まれる。3 回見て回り、3 回目には、もう取りに行かないことも確かめる
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < count; i += 8) await images.nth(i).evaluate((e) => { e.scrollIntoView({ block: 'center' }); return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); });
    await page.waitForTimeout(1200);
  }
  ok('読めないままなのは、何度取っても読めない 1 枚だけ', await images.evaluateAll((all) => all.filter((e) => !e.naturalWidth).map((e) => e.src.split('/').at(-1))), [never]);
  ok('取り直すのは 1 度だけ', [Object.keys(tries).length, [...new Set(Object.values(tries))]], [count, [2]]);
});

scene('読み物の一覧の絵の大きさ', { viewport: { width: 1280, height: 800 } }, async (page, ok, open) => {
  await open('readings/');
  const files = await page.locator('.art .day').evaluateAll((all) => all.map((e) => e.getAttribute('src').slice(3)));
  for (const { file, w, h, left, top, right, bottom } of await page.evaluate(spread, files)) {
    // 札の形 (16:10) に収めたときの、中身の大きさと、真ん中からのずれ
    const [wide, tall] = [w * Math.max(1, (h / w) * 1.6), h * Math.max(1, w / h / 1.6)];
    const near = [left, top, right, bottom].map(Math.round);
    ok(`${file} が切れていない (中身 ${near}、絵 ${w}×${h})`, left > -1 && top > -1 && right < w + 1 && bottom < h + 1);
    ok(`${file} が小さすぎず、片寄らない。src/content/arts.ts の box で、中身 (${near}) のまわりを切り取る`, Math.max((right - left) / wide, (bottom - top) / tall) >= 0.55 && Math.abs((left + right - w) / 2 / wide) <= 0.15 && Math.abs((top + bottom - h) / 2 / tall) <= 0.15);
  }
});
