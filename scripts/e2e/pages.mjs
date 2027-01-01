// 全部のページの見た目。1 ページを 1 回だけ開き、幅と色を変えながら見る
import { cut, faint, near, piled } from './looks.mjs';
import { paths, scene } from './stage.mjs';

// 195 は、スマホで 200% に拡大したときの幅。280 は、折りたたみのスマホの外側の画面。844×390 は、横向きのスマホ
const SIZES = [[195, 350], [280, 653], [320, 568], [390, 700], [768, 1024], [844, 390], [1280, 800]];
const settle = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

const layout = () => {
  const nav = document.querySelector('header nav');
  const box = nav.getBoundingClientRect();
  scrollTo({ top: 1e6, behavior: 'instant' });
  const last = [...document.querySelectorAll('footer p')].at(-1).getBoundingClientRect().bottom;
  const fixed = getComputedStyle(nav).position === 'fixed';
  // リンクの枠は、中のロゴや印より小さく縮むことがある。見える形どうしで比べる
  const parts = [...document.querySelectorAll('.logo svg, header nav, .tools a')].map((e) => e.getBoundingClientRect());
  return {
    over: document.documentElement.scrollWidth - innerWidth,
    bottom: fixed && Math.round(box.bottom) === innerHeight,
    inside: parts.every((r) => r.left >= 0 && r.right <= innerWidth + 0.5),
    piled: parts.some((a, i) => parts.slice(i + 1).some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)),
    squashed: [...document.querySelectorAll('.tools svg')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width < e.getAttribute('width') - 1).length,
    hidden: fixed && last > nav.getBoundingClientRect().top,
    clipped: [...document.querySelectorAll('header nav a, .tabs a, button, .button')].filter((a) => a.scrollWidth > a.clientWidth + 1).map((a) => a.textContent),
    tight: [...document.querySelectorAll('.tabs a')].filter((a) => { // 字が、枠に触れそうなほど近い
      const text = document.createRange();
      text.selectNodeContents(a);
      const [inner, frame] = [text.getBoundingClientRect(), a.getBoundingClientRect()];
      return Math.min(inner.left - frame.left, frame.right - inner.right) < 5;
    }).map((a) => a.textContent),
    torn: look.torn('.tabs a'),
    small: [...document.querySelectorAll('button, .button, nav a, .links a, .unit')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 38).map((e) => e.textContent),
  };
};

for (const to of paths) {
  scene(`ページ ${to || '(ホーム)'}`, { fonts: true, still: true, shared: 'pages' }, async (page, ok, open) => {
    await open(to);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.evaluate(settle);
      await page.evaluate(() => document.fonts.ready.then(() => 0));
      ok(`幅 ${width}`, await page.evaluate(layout), { over: 0, bottom: width < 840, inside: true, piled: false, squashed: 0, hidden: false, clipped: [], tight: [], torn: [], small: [] });
      ok(`幅 ${width} で、図が切れず、文字が重ならず、くっつかない`, [await page.evaluate(cut), await page.evaluate(piled), await page.evaluate(near)], [[], [], []]);
    }
    await page.keyboard.press('Tab'); // キーボードを使うと、枠が出るようになる
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 700 });
        await page.evaluate(settle);
        ok(`文字と枠の濃さ (${colorScheme}、幅 ${width})`, await page.evaluate(faint), []);
      }
    }
  });
}
