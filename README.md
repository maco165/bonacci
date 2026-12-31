<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.png">
  <img alt="Bonacci: 数の始まりから、現在の研究まで。動く図と、歴史と、問題で学ぶ、算数と数学の、無料の学習サイト" src="docs/images/banner-light.png">
</picture>

**Bonacci** は、数の始まりから現在の研究までを、動く図・歴史・問題でたどる、算数と数学の無料の学習サイトです。小学校から高校までの単元は、日本の学習指導要領に沿っています。その先に、大学で習う線形代数・微分積分・統計と、利息や値動きの計算を学ぶ「お金の数学」、素数と暗号とコンピューターの「現在の研究」が続きます。

**サイト: https://maco165.github.io/bonacci/**

登録は要りません。解いた記録は、使っているブラウザーの中だけに残ります。

## できること

- **つながりの地図**: 数の始まりから現在の研究までの単元を、学年ごとに並べた地図。1 つ押すと、もとになる単元と、この先で使う単元へ線が伸びる
- **単元の練習**: 数の始まりから現在の研究までの 210 単元で、毎回ちがう数の 5 問を解く。答えるとすぐに、解き方が出る
- **グラフの問題**: 目もりを読む、合うグラフを選ぶ、棒や点を置いて自分でかく
- **なぜの読み物**: 「分数のわり算は、なぜひっくり返す？」のような問いに、指で動かす図で答える。どの単元の練習にも、合う読み物が付いている
- **AI に聞く**: 問題や読み物から、Claude か ChatGPT を開く。問題の文と図の説明が入った形で開くので、打ち直さずにヒントを聞ける
- **数の歴史**: 羊を 1 匹ずつ骨に刻んで、数字が無かったころの数え方を試す。石を置く板では、0 を書くわけを確かめる。約 2 万年前の骨から、0 が数になるまでを、図と出典つきで読む
- **数の図鑑**: 1〜100 の並べ方・約数・昔の書き方を引く。素数やフィボナッチの数を、表の上で光らせる
- **設定**: 学年・問題の数・画面の色を選ぶ。記録はファイルに書き出して、別の端末へ移せる

<table>
  <tr>
    <td width="33%"><img alt="つながりの地図: 棒グラフを押し、もとになる単元と、この先で使う単元へ線が伸びたところ" src="docs/images/map-phone.png"></td>
    <td width="33%"><img alt="グラフの問題: 数に合わせて棒を動かし、棒グラフをかく" src="docs/images/graph-phone.png"></td>
    <td width="33%"><img alt="なぜの読み物: 三角形を 2 つ合わせて、平行四辺形にする動く図" src="docs/images/why-phone.png"></td>
  </tr>
  <tr>
    <td>つながりの地図</td>
    <td>グラフの問題</td>
    <td>なぜの読み物</td>
  </tr>
  <tr>
    <td width="33%"><img alt="ホーム: 羊 6 匹と、骨に刻んだ 6 本の刻み目" src="docs/images/home-phone.png"></td>
    <td width="33%"><img alt="数の図鑑: 三角の数を光らせ、28 の説明を開いたところ" src="docs/images/numbers-phone.png"></td>
    <td width="33%"><img alt="数字の歴史: 約 2 万年前のイシャンゴの骨と、3 列に並ぶ 168 本の刻み目の図" src="docs/images/history-phone.png"></td>
  </tr>
  <tr>
    <td>ホーム</td>
    <td>数の図鑑</td>
    <td>数字の歴史</td>
  </tr>
</table>

<img alt="PC で開いたつながりの地図: 学年ごとに並ぶ単元と、選んだ単元のもとになる単元、この先で使う単元" src="docs/images/map-pc.png">

## 開発

Preact と Vite で全部のページを HTML に書き出し、GitHub Pages で配っています。

```bash
npm ci
npm run dev    # 手元で開く (Node 22.12 以上)
npm test       # テスト
npm run build  # 組み立て
```

くわしい作りと、ブラウザーで動かす検査のしかたは [docs/design.md](docs/design.md) にあります。誤りを見つけたら [Issue](https://github.com/maco165/bonacci/issues) で教えてください。

## ライセンス

[MIT](LICENSE)。ロゴの文字は、書体 [Bodoni Moda](https://github.com/indestructible-type/Bodoni)（SIL Open Font License 1.1）の形をもとに作りました。
