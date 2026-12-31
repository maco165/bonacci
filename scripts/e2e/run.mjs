// 組み立てたサイトを、ブラウザーで実際に動かして確かめる。先に npm run build が要る。
// npm run e2e -- 地図 のように書くと、名前に「地図」が入る場面だけを走らせる
import './first.mjs';
import './map.mjs';
import './units.mjs';
import './arts.mjs';
import './pages.mjs';
import { play } from './stage.mjs';

await play();
