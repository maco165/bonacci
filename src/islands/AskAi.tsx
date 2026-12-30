import { useEffect, useState } from 'preact/hooks';
import { links } from '../lib/ask';
import { copy } from '../lib/copy';
import { Chat, Copy } from '../lib/icons';

/** 文を入れた Claude か ChatGPT を、新しいタブで開く。ほかの AI に貼る人のために、同じ文をコピーするボタンも置く */
export default function AskAi({ text, lead }: { text: string; lead: string }) {
  const [live, setLive] = useState(false); // 書き出した HTML には、長いリンクを入れない
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null);
  useEffect(() => setLive(true), []);
  // 「コピーしました」は 3 秒で消す。コピーできなかったときの文は、残す
  useEffect(() => {
    if (!copied?.ok) return;
    const timer = setTimeout(() => setCopied(null), 3000);
    return () => clearTimeout(timer);
  }, [copied]);
  const shown = copied?.text === text ? copied : null; // 次の問題へ進んだら、前の問題の結果は出さない
  const to = live ? links(text) : undefined;
  return (
    <div class="ask" role="group" aria-label={lead}>
      <p>{lead}</p>
      <div>
        {(['Claude', 'ChatGPT'] as const).map((name) => <a key={name} href={to?.[name]} target="_blank" rel="noopener noreferrer"><Chat />{name}<span class="vh"> (新しいタブで開く)</span></a>)}
        <button type="button" title="ほかの AI に貼れます" onClick={async () => { setCopied(null); setCopied({ text, ok: await copy(text) }); }}><Copy />プロンプトをコピー</button>
        <span role="status">{shown && (shown.ok ? 'コピーしました' : 'コピーできませんでした。下の文を選んでコピーしてください')}</span>
      </div>
      {shown?.ok === false && <textarea readOnly rows={6} value={text} aria-label={`${lead}ための文`} onFocus={(e) => e.currentTarget.select()} />}
      <small>Claude は 18 歳から、ChatGPT は 13 歳から (18 歳未満は保護者の許可が要ります)。</small>
    </div>
  );
}
