import { Links, Title } from './parts';

export const NotFound = () => (
  <Title name="ページが|見つかりません">
    <p>アドレスが変わったか、まだ作っていないページです。ここには、空いた場所を示す 0 だけがあります。</p>
    <p class="num zero" aria-hidden="true">0</p>
    <Links to={[['', 'ホームへ'], ['themes/', 'テーマの一覧へ']]} />
  </Title>
);
