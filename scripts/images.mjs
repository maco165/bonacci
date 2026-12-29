// 共有用の画像 (public/og.png) と、README の画像 (docs/images/) を、組み立てたサイトから撮る。先に npm run build が要る
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = path.resolve(import.meta.dirname, '..');
const { base, close } = await serve();
const browser = await chromium.launch();

async function shot(file, to, width, height, scale, prepare = async () => {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(base + to, { waitUntil: 'networkidle' });
  await prepare(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, file) });
  await page.close();
  console.log(file);
}
const sheep = async (page, n) => {
  for (let i = 0; i < n; i++) await page.getByRole('button', { name: '羊を 1 匹出す' }).click();
};

await Promise.all([
  shot('public/og.png', '', 1200, 630, 1, async (page) => {
    await sheep(page, 8);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('header nav, .ctl, .say, .hero .go')) el.remove();
      document.querySelector('.hero h1').innerHTML = '数の歴史から<br>学ぶ数学';
      document.querySelector('.hero p').textContent = '動く図と、歴史と、問題で。数の始まりから、現在の研究まで。';
      document.head.insertAdjacentHTML('beforeend', '<style>header{height:96px}.logo{font-size:58px}.hero{height:534px;padding-top:34px}.hero h1{font-size:60px;margin-bottom:12px}.hero p{font-size:23px}</style>');
    });
  }),
  shot('docs/images/home-pc.png', '', 1280, 760, 2, (page) => sheep(page, 6)),
  shot('docs/images/home-phone.png', '', 390, 700, 2, (page) => sheep(page, 6)),
  shot('docs/images/numbers-phone.png', 'numbers/', 390, 700, 2, async (page) => {
    await page.getByRole('button', { name: '三角の数', exact: true }).click();
    await page.locator('#n28').click();
    await page.evaluate(() => scrollTo({ top: document.querySelector('.chart').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }));
  }),
  shot('docs/images/reading-phone.png', 'readings/fibonacci/', 390, 700, 2, (page) => page.evaluate(() => {
    const fig = document.querySelector('.beats').closest('figure');
    scrollTo({ top: fig.getBoundingClientRect().top + scrollY - 210, behavior: 'instant' });
  })),
]);
await browser.close();
close();
