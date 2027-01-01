// ブラウザーの中で走らせて、画面を見る関数。window.look にも入れておく (stage.mjs)

/** 後ろの色と見分けにくい所。文字は WCAG の 4.5 (大きい字は 3)、キーボードで選んだ所の枠は 3。押せない状態の部品は除く */
export const faint = () => {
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
    if (!walk.currentNode.data.trim() || el.closest('svg, .vh, .skip, :disabled, [aria-disabled=true]') || !el.checkVisibility()) continue;
    const s = getComputedStyle(el);
    const r = ratio(s.color, behind(el));
    const size = parseFloat(s.fontSize);
    if (r < (size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5)) bad.add(`${walk.currentNode.data.trim().slice(0, 14)} ${r.toFixed(1)}`);
  }
  for (const el of document.querySelectorAll('a[href]:not(.skip), button:enabled, input')) {
    if (!el.checkVisibility()) continue; // 閉じた一覧の中など
    el.focus({ preventScroll: true });
    const s = getComputedStyle(el);
    // 枠は、離して描くと親の色の上に、内側に描くと自分の色の上に出る
    const r = s.outlineStyle === 'none' ? 1 : ratio(s.outlineColor, behind(parseFloat(s.outlineOffset) < 0 ? el : el.parentElement));
    if (r < 3) bad.add(`枠 ${(el.innerText || el.ariaLabel || el.querySelector('[aria-label]').ariaLabel).slice(0, 14)} ${r.toFixed(1)}`);
  }
  return [...bad];
};

/** 線や形が、図の枠 (svg の実際の大きさ) の外に出ている図と、横に切れた表。枠の外も見せる図 (overflow: visible) では、まわりの余白に収まる 8px まで許す。羊の場面は、わざと外まで描くので除く */
export const cut = (root = document) => {
  const pen = document.createElement('canvas').getContext('2d');
  /** 図の字の、見える所の上と下。文字の枠は見える字より上下に大きいので、g や p のしっぽまでを測る */
  const ink = (text) => {
    const [walk, to] = [document.createTreeWalker(text, NodeFilter.SHOW_TEXT), text.getScreenCTM()];
    let [at, top, bottom] = [0, Infinity, -Infinity];
    while (walk.nextNode()) {
      const { data, parentElement } = walk.currentNode;
      const s = getComputedStyle(parentElement);
      pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const size = pen.measureText(data);
      if (data.trim() && at < text.getNumberOfChars()) {
        const { x, y } = text.getStartPositionOfChar(at);
        const line = to.b * x + to.d * y + to.f;
        [top, bottom] = [Math.min(top, line - size.actualBoundingBoxAscent * to.d), Math.max(bottom, line + size.actualBoundingBoxDescent * to.d)];
      }
      at += data.length;
    }
    return { top, bottom };
  };
  return [
    // 表は、幅 390 からは全部の列を見せる。それより狭ければ、横に送って見る
    ...[...root.querySelectorAll('.tab')].filter((t) => innerWidth >= 390 && t.checkVisibility() && t.scrollWidth > t.clientWidth + 1).map((t) => `表 ${t.innerText.replace(/\s+/g, ' ').slice(0, 30)} (${t.scrollWidth - t.clientWidth}px)`),
    ...[...root.querySelectorAll('svg:not(.defs, .scene svg)')].flatMap((svg) => {
      const box = svg.getBoundingClientRect();
      // 図のまわりに余白のある所は、少しはみ出しても見える。横に送れる入れ物の中では、上下も切れる
      const room = [svg, svg.parentElement].every((e) => getComputedStyle(e).overflowY === 'visible') ? 8 : 1;
      const out = [...svg.querySelectorAll('path, circle, ellipse, rect, line, use, text')].filter((e) => e.checkVisibility()).map((e) => {
        const r = e.getBoundingClientRect();
        const { top, bottom } = e.tagName === 'text' ? ink(e) : r;
        return [Math.round(Math.max(box.left - r.left, r.right - box.right, box.top - top, bottom - box.bottom)), e];
      }).sort((a, b) => b[0] - a[0])[0];
      return out && out[0] > room ? [`${(svg.closest('[aria-label]')?.ariaLabel ?? svg.parentElement.className).slice(0, 40)} (${out[1].tagName} ${out[1].textContent.slice(0, 10)} が ${out[0]}px)`] : [];
    }),
  ];
};

/** ほかの文字と重なっている文字。画面に固定した上の帯とメニュー、文字のふちどりは除く */
export const piled = (root = document.body) => {
  const words = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement;
    if (!walk.currentNode.data.trim() || el.closest('header, .steps-nav, .vh, .skip, .halo') || !el.checkVisibility()) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    // 文字の枠は、見える字より上下に大きい。枠の真ん中から、字の大きさの 4 割ずつを、見える字とみなす。図の中の字は、図と一緒に縮む
    const half = parseFloat(getComputedStyle(el).fontSize) * 0.4 * (el.getScreenCTM?.().a ?? 1);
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

/** いまの問題に、当てずっぽうで答える */
export const guess = async () => {
  const card = document.querySelector('.q');
  const choice = card.querySelector('.opts button, .looks button');
  if (choice) return choice.click();
  const rest = () => new Promise((done) => setTimeout(done));
  /** 図の中の (x, y) の割合の所を押す */
  const tap = async (el, x, y) => {
    const box = (el.querySelector('svg') ?? el).getBoundingClientRect();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: box.x + box.width * x, clientY: box.y + box.height * y }));
    await rest();
  };
  for (const el of card.querySelectorAll('input')) el.value = '7';
  const [pad, bar] = [card.querySelector('.pad[role=application]'), card.querySelector('.pad [role=slider]')];
  // 点を 6 つ打つ問題もある
  if (pad) for (const [x, y] of [[0.3, 0.35], [0.45, 0.6], [0.6, 0.4], [0.7, 0.7], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.5]]) await tap(pad, x, y);
  if (bar) await tap(bar, 0.5, 0.5);
  card.querySelector('form').requestSubmit();
};

/** 上の帯や下のメニューに隠れずに、全部が見えているか */
export const seen = (sel) => {
  const [box, header, nav] = [sel, 'header', 'header nav'].map((s) => document.querySelector(s).getBoundingClientRect());
  const below = getComputedStyle(document.querySelector('header nav')).position === 'fixed';
  return box.top >= (below ? 0 : header.bottom) && box.bottom <= (below ? nav.top : innerHeight);
};

/** 2 行になった名前のうち、言葉の途中で折れたもの。折れた所は / */
export const torn = (where) => [...document.querySelectorAll(where)].map((name) => {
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
