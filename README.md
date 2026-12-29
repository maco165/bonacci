<img alt="Bonacci: 数の歴史から学ぶ数学。動く図と、歴史と、問題で。数の始まりから、現在の研究まで" src="public/og.png">

**Bonacci** は、数の始まりから現在の研究までを、動く図と歴史と問題で学ぶ、無料の算数と数学のサイトです。

**サイト: https://maco165.github.io/bonacci/**

登録は要りません。解いた記録は、どこにも残しません。

## できること

- **ホーム**: 羊と刻み目を動かして、数字が無かったころの数え方を試す
- **練習**: 問題を解く、昔の数字を読み書きする、0.4 秒だけ見て何本あったかを答える
- **数の図鑑**: 1〜100 の並べ方・約数・昔の書き方を引く。素数や四角の数を表の上で光らせる
- **テーマ**: 学ぶ順番の地図。17 のテーマのうち、いま開けるのは「刻み目から数字へ」の 1 つ
- **読み物**: なぜ 4 つまでならひと目で分かるのか、時計はなぜ 60 で区切るのか、フィボナッチは何をした人か。図と出典つき

<table>
  <tr>
    <td width="33%"><img alt="ホーム: 羊 6 匹と、骨に刻んだ 6 本の刻み目" src="docs/images/home-phone.png"></td>
    <td width="33%"><img alt="数の図鑑: 三角の数を光らせ、28 の説明を開いたところ" src="docs/images/numbers-phone.png"></td>
    <td width="33%"><img alt="読み物: 長い音と短い音で 4 拍を埋める 5 通りの図" src="docs/images/reading-phone.png"></td>
  </tr>
  <tr>
    <td>ホーム</td>
    <td>数の図鑑</td>
    <td>読み物</td>
  </tr>
</table>

<img alt="PC のホーム: 左に題とボタン、右に羊と骨の図" src="docs/images/home-pc.png">

名前は、いまの数字をヨーロッパに広めたフィボナッチの家の名 (Bonacci) から取りました。

## 開発

Preact と Vite で全部のページを HTML に書き出し、GitHub Pages で配っています。

```bash
npm ci
npm run dev    # 手元で開く
npm test       # テスト
npm run build  # 組み立て
npx playwright install chromium  # 初回だけ。次の検査が使うブラウザー
npm run e2e    # 組み立てたサイトを、ブラウザーで動かして確かめる
```

くわしい作りは [docs/design.md](docs/design.md) にあります。誤りを見つけたら [Issue](https://github.com/maco165/bonacci/issues) で教えてください。

## ライセンス

MIT
