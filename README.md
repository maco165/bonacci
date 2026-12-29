<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.png">
  <img alt="Bonacci: 数の始まりから、現在の研究まで。動く図と、歴史と、問題で学ぶ、算数と数学の、無料の学習サイト" src="docs/images/banner-light.png">
</picture>

**Bonacci** は、数の始まりから現在の研究までを、動く図・歴史・問題でたどる、算数と数学の無料の学習サイトです。

**サイト: https://maco165.github.io/bonacci/**

登録は要りません。解いた記録は、どこにも残しません。

## できること

- **数の始まり**: 羊を 1 匹ずつ出して骨に刻み、数字が無かったころの数え方を試す
- **書き方を比べる**: 1〜999 の好きな数を、刻み目・5 本の束・エジプトの数字・0〜9 で並べ、読むのに目で追う数を比べる
- **数字の歴史**: 約 2 万年前の骨から、粘土の駒、エジプト、バビロニア、0 まで。何に困って、何を考えたのかを、図と出典つきで読む
- **練習**: テーマの問題を解く。昔の数字を読み書きする。刻み目を 0.4 秒だけ見て、ひと目で分かる本数を確かめる
- **数の図鑑**: 1〜100 の並べ方・約数・昔の書き方を引く。素数やフィボナッチの数を、表の上で光らせる
- **読み物**: なぜ 4 つまでなら、ひと目で分かるのか。時計は、なぜ 60 で区切るのか。フィボナッチは何をした人か
- **テーマの地図**: 数の始まりから、算数、数の意味、現在の研究へ続く 17 のテーマ。いま開けるのは「刻み目から数字へ」で、これから 1 つずつ増やす

<table>
  <tr>
    <td width="33%"><img alt="ホーム: 羊 6 匹と、骨に刻んだ 6 本の刻み目" src="docs/images/home-phone.png"></td>
    <td width="33%"><img alt="書き方の比較: 276 を、276 本の刻み目、56 組の束、15 個のエジプトの記号で並べている" src="docs/images/ways-phone.png"></td>
    <td width="33%"><img alt="数の図鑑: 三角の数を光らせ、28 の説明を開いたところ" src="docs/images/numbers-phone.png"></td>
  </tr>
  <tr>
    <td>ホーム</td>
    <td>4 つの書き方を比べる</td>
    <td>数の図鑑</td>
  </tr>
  <tr>
    <td width="33%"><img alt="昔の数字の読み書き: くさび形の記号を見て、いくつかを答える" src="docs/images/rewrite-phone.png"></td>
    <td width="33%"><img alt="数字の歴史: 約 2 万年前のイシャンゴの骨と、3 列に並ぶ 168 本の刻み目の図" src="docs/images/history-phone.png"></td>
    <td width="33%"><img alt="読み物: 長い音と短い音で 4 拍を埋める 5 通りの図" src="docs/images/reading-phone.png"></td>
  </tr>
  <tr>
    <td>昔の数字の読み書き</td>
    <td>数字の歴史</td>
    <td>フィボナッチの読み物</td>
  </tr>
</table>

<img alt="PC で開いたホーム: 左に題とボタン、右に羊と骨の図" src="docs/images/home-pc.png">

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
