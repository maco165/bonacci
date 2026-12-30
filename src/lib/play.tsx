// 指で動かす図。読み物ごとに src/plays/<読み物>.tsx に書く
import type { VNode } from 'preact';

export type Slider<K extends string = string> = { key: K; name: string; min: number; max: number; step?: number; start: number; unit?: string; fmt?: (v: number) => string };
/** ボタンで切りかえる。値は、opts の何番目か */
export type Switch<K extends string = string> = { key: K; name: string; opts: string[]; start?: number };
export type Play = { sliders?: Slider[]; switches?: Switch[]; draw: (v: Record<string, number>) => VNode; say: (v: Record<string, number>) => string };
/** draw は図、say は図から分かることの 1〜2 文 ($…$ と **…** を書ける) */
export const play = <K extends string>(p: { sliders?: Slider<K>[]; switches?: Switch<K>[]; draw: (v: Record<K, number>) => VNode; say: (v: Record<K, number>) => string }) => p as unknown as Play;
export const startOf = (p: Play) => Object.fromEntries([...(p.sliders ?? []).map((s) => [s.key, s.start]), ...(p.switches ?? []).map((s) => [s.key, s.start ?? 0])]) as Record<string, number>;
