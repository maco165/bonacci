import { play } from '../lib/play';
import { Geo, poly, seg, txt } from '../lib/shapes';

export default play({
  switches: [{ key: 'two', name: '見せ方', opts: ['三角形だけ', '2 つ合わせる'], start: 1 }],
  sliders: [
    { key: 'top', name: '頂点を左右に', min: 0, max: 11, start: 2, fmt: () => '' },
    { key: 'h', name: '高さ', min: 2, max: 6, start: 4, unit: 'cm' },
  ],
  draw: ({ two, top, h }) => (
    <Geo box={[0, 0, 19, 6]} label={`底辺 8 cm、高さ ${h} cm の三角形${two ? 'を 2 つ合わせた、平行四辺形' : ''}`} items={[
      two === 1 && poly([[8, 0], [8 + top, h], [top, h]], { c: 'red', fill: 'red', dash: true }),
      poly([[0, 0], [8, 0], [top, h]], { c: 'blue', fill: 'blue' }),
      top > 8 && seg([8, 0], [top, 0], { dash: true, w: 1.500 }),
      seg([top, h], [top, 0], { dash: true, w: 1.500 }),
      // 高さの線をよけて、広い側に置く
      txt([(top > 8 ? 8 + top : top < 4 ? 8 + 2 * top : 2 * top) / 3, h / 3], `${(8 * h) / 2} cm²`, { bold: true }),
      seg([0, 0], [8, 0], { c: 'blue', name: '8 cm' }),
    ]} />
  ),
  say: ({ two, h }) => (two ? `同じ三角形を 180 度回して付けると、底辺 8 cm、高さ ${h} cm の平行四辺形です。面積は $8 × ${h} = ${8 * h}$ cm²。三角形は、その半分です。` : `頂点を左右に動かしても、底辺と高さは同じなので、面積は $${(8 * h) / 2}$ cm² のままです。`),
});
