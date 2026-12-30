import { Plane, type P2 } from '../lib/charts';
import { play } from '../lib/play';
import { num } from '../lib/svg';

const three = (v: number) => num(Math.round(v * 1000) / 1000);

/** 図の中の字だけ (長さ 0 の線に、名前を付ける) */
const word = (at: P2, name: string) => ({ a: at, b: at, name });

export default play({
  sliders: [{ key: 'a', name: '底 $a$', min: 1.5, max: 4, step: 0.1, start: 2 }],
  draw: ({ a }) => (
    <Plane x={[-2, 3]} y={[0, 6]} h={230} num={1}
      curves={[{ f: (x) => a ** x, c: 'blue' }, { f: (x) => Math.log(a) * a ** x, c: 'red', dash: true }]}
      segs={[word([-1.1, 5.2], '青い線 $y = a^x$'), word([-1.1, 4.4], '赤い点線 その微分')]}
      label={`$y = ${num(a)}^x$ のグラフと、それを微分した関数のグラフ (点線)。点線の高さは、もとの約 ${three(Math.log(a))} 倍`} />
  ),
  say: ({ a }) => `$y = ${num(a)}^x$ を微分すると、どこでも、もとの高さの約 **${three(Math.log(a))} 倍** です。${a < 2.65 ? '赤い点線は、青い線より下にあります。' : a > 2.75 ? '赤い点線は、青い線より上にあります。' : 'ほとんど重なりました。2.7 と 2.8 の間に、ちょうど 1 倍になる底 $e$ があります。'}`,
});
