import { NumberChart } from '../islands';
import { Words } from '../lib/link';
import { KINDS } from '../lib/numbers';
import { Links, Title } from './parts';

const HUNDRED = Array.from({ length: 100 }, (_, i) => i + 1);

export function Numbers() {
  return (
    <>
      <Title name="数の図鑑"><p>1〜100 の数を押すと、並べ方や約数、昔の書き方が開きます。</p></Title>
      <section class="band near">
        <div class="in">
          <h2 class="vh">1〜100 の表</h2>
          <NumberChart />
        </div>
      </section>
      <section class="band flush">
        <div class="in">
          <h2><Words text="100 までの|仲間の一覧" /></h2>
          <dl class="kin">
            {KINDS.map((k) => (
              <div key={k.id}>
                <dt>{k.label}</dt>
                <dd><span class="num">{HUNDRED.filter(k.has).join(', ')}</span><p>{k.more}</p></dd>
              </div>
            ))}
          </dl>
          <Links to={[['readings/fibonacci/', 'フィボナッチの数は、どこから来たのか']]} />
        </div>
      </section>
    </>
  );
}
