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
  // 図の字のふちどりと、字の下に敷く四角は、--face の色。図を置いた所の色とちがうと、字のまわりだけ色が変わって見える
  for (const svg of document.querySelectorAll('svg.draw')) {
    svg.style.color = 'var(--face)';
    const [face, back] = [parse(getComputedStyle(svg).color).slice(0, 3), behind(svg)];
    svg.style.color = '';
    if (`${face}` !== `${back}`) bad.add(`図の地の色 ${face}、置いた所の色 ${back}`);
  }
  return [...bad];
};

/** 書体から測った、字の大きさ */
export const sized = (el, data) => {
  const pen = (look.pen ??= document.createElement('canvas').getContext('2d'));
  const s = getComputedStyle(el);
  pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return pen.measureText(data);
};

/** 図の字の、見える所。文字の枠は見える字より大きいので、g や p のしっぽまでを測る */
export const ink = (text) => {
  const [walk, to] = [document.createTreeWalker(text, NodeFilter.SHOW_TEXT), text.getScreenCTM()];
  const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  let at = 0;
  while (walk.nextNode()) {
    const { data, parentElement } = walk.currentNode;
    const size = look.sized(parentElement, data);
    if (data.trim() && at < text.getNumberOfChars()) {
      const p = text.getStartPositionOfChar(at);
      // かたむけた字もあるので、四すみを画面の位置に直す
      for (const x of [p.x - size.actualBoundingBoxLeft, p.x + size.actualBoundingBoxRight]) for (const y of [p.y - size.actualBoundingBoxAscent, p.y + size.actualBoundingBoxDescent]) {
        const [X, Y] = [to.a * x + to.c * y + to.e, to.b * x + to.d * y + to.f];
        Object.assign(box, { left: Math.min(box.left, X), right: Math.max(box.right, X), top: Math.min(box.top, Y), bottom: Math.max(box.bottom, Y) });
      }
    }
    at += data.length;
  }
  return box;
};

/** 線や形が、図の枠 (svg の実際の大きさ) の外に出ている図と、横に切れた表。枠の外も見せる図 (overflow: visible) では、まわりの余白に収まる 8px まで許す。羊の場面は、わざと外まで描くので除く */
export const cut = (root = document) => {
  // 表は、幅 360 からは全部の列を見せる。それより狭ければ、横に送って見る。狭い画面で開いているときは、360 に広げた分のゆとりを足して比べる (広げると、まわりの余白も 4 増える)
  const spare = Math.max(0, 356 - innerWidth);
  return [
    ...[...root.querySelectorAll('.tab')].filter((t) => t.checkVisibility() && t.scrollWidth > t.clientWidth + spare + 1).map((t) => `表 ${t.innerText.replace(/\s+/g, ' ').slice(0, 30)} (${t.scrollWidth - t.clientWidth}px)`),
    ...[...root.querySelectorAll('svg:not(.defs, .scene svg)')].flatMap((svg) => {
      const box = svg.getBoundingClientRect();
      // 図のまわりに余白のある所は、少しはみ出しても見える。横に送れる入れ物の中では、上下も切れる
      const room = [svg, svg.parentElement].every((e) => getComputedStyle(e).overflowY === 'visible') ? 8 : 1;
      const out = [...svg.querySelectorAll('path, circle, ellipse, rect, line, use, text')].filter((e) => e.checkVisibility()).map((e) => {
        const r = e.getBoundingClientRect();
        const { top, bottom } = e.tagName === 'text' ? look.ink(e) : r;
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

/** くっついて、つながって見える字。図の字どうしの左右のすき間と、分数の線と分母の字のすき間を見る */
export const near = (root = document) => {
  const bad = new Set();
  for (const svg of root.querySelectorAll('svg.draw')) {
    const gap = 3 * svg.getScreenCTM().a; // 図の字とすき間は、図と一緒に縮む
    const words = [...svg.querySelectorAll('text:not(.halo)')].filter((t) => t.textContent.trim() && t.checkVisibility()).map((t) => [look.ink(t), t.textContent]);
    words.forEach(([a, s], i) => {
      for (const [b, t] of words.slice(i + 1)) {
        const level = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.35 * Math.min(a.bottom - a.top, b.bottom - b.top);
        const side = Math.max(b.left - a.right, a.left - b.right);
        // 1 つの数を 1 けたずつ描いた図では、つながって読めてよい。目もりの終わりの (回) のような単位は、かっこで分かれて見える
        if (level && side < gap && !/^[\d.…□]{2}$/.test(s + t) && ![s, t].some((w) => /^\(\D+\)$/.test(w))) bad.add(`${s}|${t} (${side.toFixed(1)}px)`);
      }
    });
  }
  for (const under of root.querySelectorAll('.fr > span + span')) {
    if (!under.checkVisibility()) continue;
    const line = under.getBoundingClientRect().top + parseFloat(getComputedStyle(under).borderTopWidth); // 上の枠が、分数の線
    const walk = document.createTreeWalker(under, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const { data, parentElement } = walk.currentNode;
      if (!data.trim() || parentElement.closest('.vh')) continue;
      const spot = document.createRange();
      spot.selectNodeContents(walk.currentNode);
      const size = look.sized(parentElement, data);
      const room = spot.getClientRects()[0].top + size.fontBoundingBoxAscent - size.actualBoundingBoxAscent - line;
      if (room < 0.9) bad.add(`分数の線|${under.textContent} の ${data} (${room.toFixed(1)}px)`);
    }
  }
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
