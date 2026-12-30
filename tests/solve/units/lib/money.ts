// お金の単元の解き直しで使う道具。等比数列の和などの公式は使わず、1 回ずつ順に計算する
import { must } from './calc';

/** start から始めて、1 回ごとに rate % 増やしてから add を足す (引くなら負の数)。はじめの額から、times 回あとの額までを順に並べる */
export const run = (start: number, rate: number, times: number, add = 0) => {
  const all = [start];
  for (let i = 0; i < times; i++) all.push(all[i] + (all[i] * rate) / 100 + add);
  return all;
};
/** 小数第 places 位までの概数 (四捨五入) */
export const round = (v: number, places = 0) => Math.round(v * 10 ** places) / 10 ** places;
/** 図に書いた、小数第 1 位までの値と合うか */
export const shown = (said: number, v: number) => Math.abs(said - v) <= 0.05 + 1e-9;
/** ok(x) が成り立ち始める所を、low から high のあいだで、半分ずつにせばめてさがす */
export const border = (ok: (x: number) => boolean, low: number, high: number) => {
  must(!ok(low) && ok(high), `${low} から ${high} のあいだに、境目が無い`);
  for (let i = 0; i < 60; i++) { const mid = (low + high) / 2; if (ok(mid)) high = mid; else low = mid; }
  return (low + high) / 2;
};
/** 曲線の高さを、端から端まで、同じ間をあけて取る */
export const along = (f: (x: number) => number, from: number, to: number, parts = 20) => Array.from({ length: parts + 1 }, (_, i) => f(from + ((to - from) * i) / parts));
/** 順に並んだ値の動きを、図の説明と同じ言葉にする */
export const form = (v: number[]) => {
  const step = v.slice(1).map((x, i) => x - v[i]);
  const more = step.slice(1).map((s, i) => Math.abs(s) - Math.abs(step[i]));
  const small = 1e-9 * Math.max(...v.map(Math.abs));
  if (step.every((s) => Math.abs(s) < small)) return '横にまっすぐな線。ずっと同じ高さ';
  const up = step[0] > 0;
  must(step.every((s) => s > 0 === up), `増えたり減ったりする: ${v}`);
  if (more.every((m) => Math.abs(m) < small)) return `右${up ? '上' : '下'}がりの直線。いつも同じ速さで${up ? '増える' : '減る'}`;
  const faster = more[0] > 0;
  must(more.every((m) => m > 0 === faster), `速くなったり、ゆっくりになったりする: ${v}`);
  return `右${up ? '上' : '下'}がりの曲線。${faster ? 'はじめはゆっくり' : 'はじめに速く'}${up ? '増え' : '減り'}、だんだん${faster ? '速く' : 'ゆっくりに'}なる`;
};
