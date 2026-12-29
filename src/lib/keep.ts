/**
 * 上で開いていた欄が閉じても、押した物を画面の同じ高さ (was) に残す。開いた欄が画面の下に隠れるときだけ、続けて送る。
 * 見ている所を保つ働きが無いブラウザーでも、押した物が動かないようにする
 */
export function keep(pressed: Element, was: number, panel: Element) {
  scrollBy({ top: pressed.getBoundingClientRect().top - was, behavior: 'instant' });
  const under = panel.getBoundingClientRect().top + 190 - innerHeight;
  if (under > 0) scrollBy({ top: under });
}
