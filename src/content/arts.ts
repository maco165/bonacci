/**
 * 読み物の一覧の絵は、動く図の始めの形から自動で作る (src/art.ts)。
 * 小さくすると中身が伝わらないものだけ、ここで決める。v はつまみとボタンの値、box は切り取る範囲 (左、上、幅、高さ)
 */
export const ARTS: Record<string, { v?: Record<string, number>; box?: [number, number, number, number] }> = {
  // 始めの形が、題の問いと合わない
  'closed-shape': { v: { gap: 5 } },
  tree: { v: { k: 12 } },
  // 中身が、図の一部にしかないか、片側に寄っている
  bisect: { box: [95, 9, 189, 169] },
  column: { box: [78, -2, 156, 165] },
  'complete-square': { box: [8, -7, 276, 145] },
  'divisor-pairs': { box: [72, 26, 198, 150] },
  ellipse: { box: [66, 46, 208, 140] },
  'empty-box': { box: [9, 5, 239, 154] },
  euclid: { box: [11, 11, 281, 168] },
  'even-odd': { box: [73, -4, 191, 107] },
  half: { box: [11, 3, 218, 190] },
  radian: { box: [10, 15, 278, 156] },
  'sine-word': { box: [45, 96, 218, 134] },
  'square-cube': { box: [14, 98, 206, 124] },
  'square-tiles': { box: [50, 59, 167, 166] },
  squeeze: { box: [77, 75, 189, 176] },
  stack: { box: [46, 78, 230, 142] },
  tens: { box: [4, -3, 134, 212] },
  'times-first': { box: [11, -2, 226, 160] },
  'times-turn': { box: [80, 57, 180, 112] },
  'triangle-half': { box: [4, 35, 190, 119] },
  truss: { box: [12, 13, 254, 162] },
  'two-compare': { box: [-5, 1, 262, 178] },
  'two-divisions': { box: [7, 27, 199, 113] },
  unroll: { box: [86, 17, 168, 146] },
  zeno: { box: [7, -2, 325, 143] },
};
