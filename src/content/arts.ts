/**
 * 読み物の一覧の絵は、動く図の始めの形から自動で作る (src/art.ts)。
 * 小さくすると中身が伝わらないものだけ、ここで決める。v はつまみとボタンの値、box は切り取る範囲 (左、上、幅、高さ)
 */
export const ARTS: Record<string, { v?: Record<string, number>; box?: [number, number, number, number] }> = {};
