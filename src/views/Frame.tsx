import type { ComponentChildren } from 'preact';
import { Sources } from '../lib/cite';
import { Symbols, Tally } from '../lib/figures';
import { Code, Out, Sliders } from '../lib/icons';
import { A } from '../lib/link';
import { Logo } from '../lib/logo';
import { MENU, SITE } from '../site';

/** どのページにもある枠。メニューは、スマホでは画面の下に固定する (site.css) */
export function Frame({ menu, children }: { menu?: string; children: ComponentChildren }) {
  return (
    <>
      <a class="skip" href="#main">本文へ移動</a>
      <Symbols />
      <header>
        <A to="" class="logo"><Logo /></A>
        <nav aria-label="メニュー">
          {MENU.map(([to, name], i) => (
            <A key={to} to={to} aria-current={menu === to ? 'page' : undefined}><Tally n={i + 1} width={i === 4 ? 24 : 6 * i + 6} height={20} grouped={i === 4} />{name}</A>
          ))}
        </nav>
        <div class="tools">
          <A to="settings/" aria-label="設定"><Sliders /></A>
          <a class="repo" href={SITE.repo} target="_blank" rel="noopener" aria-label="GitHub リポジトリを開く (新しいタブ)"><Code /><span>GitHub</span><Out /></a>
        </div>
      </header>
      <main id="main">
        {children}
        <Sources />
      </main>
      <footer class="band">
        <div class="in">
          <p><b>{SITE.name}</b> は、数の始まりから現在の研究までを、動く図と歴史と問題で学ぶサイトです。名前は、いまの数字をヨーロッパに広めた<A to="readings/fibonacci/">フィボナッチ</A>の家の名から取りました。ロゴの B は、1 と 3 でできています。<A to="numbers/#n13">13</A> は、フィボナッチの数の 1 つです。</p>
          <p>解いた記録は、このブラウザーの中にだけ残ります。消すのは、<A to="settings/">設定</A>からできます。まちがいを見つけたら、<a href={`${SITE.repo}/issues`}>GitHub</a> で知らせてください。</p>
        </div>
      </footer>
    </>
  );
}
