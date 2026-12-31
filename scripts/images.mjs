// 印・共有用の画像・README の看板と写真を、組み立てたサイトから作る。先に npm run build が要る
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = path.resolve(import.meta.dirname, '..');
const { base, close } = await serve();
const browser = await chromium.launch();

/** 書体が届いて、画面が動かなくなるまで待つ。欄を開くと新しい字の書体が届き、札の折れ方が変わる */
async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

async function shot(file, to, width, height, scale, prepare = async () => {}, colorScheme = 'light') {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme, reducedMotion: 'reduce' });
  await page.addInitScript(() => { Math.random = () => 0.3; }); // 撮り直しても、同じ問題が出る
  await page.goto(base + to, { waitUntil: 'networkidle' });
  await prepare(page);
  await settle(page);
  await page.screenshot({ path: path.join(root, file) });
  await page.close();
  console.log(file);
}

/** タブの印と、スマホのホーム画面の印。形は、上の帯のロゴの最初の 2 つ (1 と 3) */
async function icons() {
  const page = await browser.newPage();
  await page.goto(base);
  const [one, three] = await page.locator('.logo path').evaluateAll((els) => els.map((e) => e.getAttribute('d')));
  const icon = (height, corner) => {
    const scale = height / 300;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${corner}" fill="#2340b8"/><g transform="translate(${((64 - 233 * scale) / 2).toFixed(2)} ${(64 - height) / 2}) scale(${scale.toFixed(4)})"><path fill="#ff5a3c" d="${one}"/><path fill="#fff" d="${three}"/></g></svg>`;
  };
  await writeFile(path.join(root, 'public/favicon.svg'), `${icon(48, 12)}\n`);
  // ホーム画面の印は、端末が角を丸く切るので、四角いまま小さめに置く
  for (const [file, size, svg] of [['favicon-32.png', 32, icon(48, 12)], ['apple-touch-icon.png', 180, icon(40, 0)]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
    await page.screenshot({ path: path.join(root, 'public', file), omitBackground: true });
  }
  await page.close();
  console.log('public/favicon.svg・favicon-32.png・apple-touch-icon.png');
}

const sheep = async (page, n) => {
  for (let i = 0; i < n; i++) await page.getByRole('button', { name: '羊を 1 匹出す' }).click();
};
/** sel の上の端が、画面の上から top の高さに来るように送る */
const scrollTo = async (page, sel, top) => {
  await settle(page);
  await page.evaluate(([sel, top]) => window.scrollTo({ top: document.querySelector(sel).getBoundingClientRect().top + scrollY - top, behavior: 'instant' }), [sel, top]);
};

/** 地図で、その単元の札が開くのを待ってから、画面の中ほどへ送る */
const centre = async (page, unit) => {
  const card = page.locator(`[data-unit="${unit}"][aria-expanded="true"]`);
  await card.waitFor();
  await settle(page); // 地図も、開いた札の所へ自分で送る。それが済んでから
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
};
/** 問題に何か答えて、次の問題へ進む */
const skip = async (page) => {
  const choice = page.locator('.opts button, .looks button').first();
  if (await choice.count()) await choice.click();
  else {
    for (const el of await page.locator('.q input').all()) await el.fill('1');
    await page.getByRole('button', { name: '答える' }).click();
  }
  await page.locator('.go-next').click();
};

/** README の看板。左にロゴ、右に数の図鑑の 13 */
const banner = async (page) => {
  await page.locator('#panel[aria-label^="13 "]').waitFor(); // 書き出した HTML は 12 を開いている。13 に替わるのを待つ
  await page.evaluate(() => {
    const [symbols, logo, lead, ways] = ['.defs', '.logo svg', '.panel .lead', '.panel .ways'].map((s) => document.querySelector(s));
    lead.querySelector('p').remove();
    document.body.innerHTML = '<div class="banner"><div><p>算数と数学の、無料の学習サイト</p><p class="what">数の始まりから、現在の研究まで。<br>動く図と、歴史と、問題で学びます。</p></div><div class="panel"></div></div>';
    document.body.append(symbols);
    document.querySelector('.banner p').after(logo);
    document.querySelector('.panel').append(lead, ways);
    document.head.insertAdjacentHTML('beforeend', `<style>
      body{padding:0}
      .banner{display:grid;grid-template-columns:1fr 420px;gap:40px;align-items:center;height:360px;padding:0 64px;background:light-dark(#fbf7ed,#11131f)}
      .banner>div>p{color:var(--soft);font-size:18px}
      .banner>div>svg{height:84px;margin:14px 0 20px 1px;color:light-dark(#2340b8,#fff)}
      .banner .what{color:var(--ink);font-size:22px;font-weight:700;line-height:1.7}
      .banner .panel{grid-column:auto;margin:0;padding:22px 28px;border:2px solid var(--line)}
      .banner .ways{margin-top:14px;padding-top:16px;border-top:1px solid var(--line)}
    </style>`);
    window.scrollTo(0, 0);
  });
};

await icons();
await Promise.all([
  shot('public/og.png', '', 1200, 630, 1, async (page) => {
    await sheep(page, 8);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('header nav, .ctl, .say, .hero .go')) el.remove();
      document.querySelector('.hero h1').innerHTML = '数の歴史から<br>学ぶ数学';
      document.querySelector('.hero p').textContent = '動く図と、歴史と、問題で。数の始まりから、現在の研究まで。';
      document.head.insertAdjacentHTML('beforeend', '<style>header,.logo{height:96px}.logo svg{height:46px}.hero{height:534px;padding-top:34px}.hero h1{font-size:60px;margin-bottom:12px}.hero p{font-size:23px}</style>');
    });
  }),
  shot('docs/images/banner-light.png', 'numbers/#n13', 1280, 360, 2, banner),
  shot('docs/images/banner-dark.png', 'numbers/#n13', 1280, 360, 2, banner, 'dark'),
  shot('docs/images/map-phone.png', 'themes/#bar-graph', 390, 700, 2, (page) => centre(page, 'bar-graph')),
  shot('docs/images/graph-phone.png', 'practice/bar-graph/#graph', 390, 700, 2, async (page) => {
    while (!(await page.locator('.pad [role=slider]').count())) await skip(page);
    for (const [i, times] of [5, 7].entries()) {
      await page.locator('.pad [role=slider]').nth(i).focus();
      for (let k = 0; k < times; k++) await page.keyboard.press('ArrowUp');
    }
    await page.evaluate(() => document.activeElement.blur());
    await scrollTo(page, '.q', 70);
  }),
  shot('docs/images/why-phone.png', 'readings/triangle-half/', 390, 700, 2),
  shot('docs/images/home-phone.png', '', 390, 700, 2, (page) => sheep(page, 6)),
  shot('docs/images/numbers-phone.png', 'numbers/', 390, 700, 2, async (page) => {
    await page.getByRole('button', { name: '三角の数', exact: true }).click();
    await page.locator('#n28').click();
    await scrollTo(page, '.chart', 60);
  }),
  shot('docs/images/history-phone.png', 'themes/tally/', 390, 700, 2, (page) => scrollTo(page, '#era-bone', 24)),
  shot('docs/images/map-pc.png', 'themes/#percent', 1280, 760, 2, (page) => centre(page, 'percent')),
]);
await browser.close();
close();
