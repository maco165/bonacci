/** 文を写す。navigator.clipboard を使えないときは、隠した欄を選んで写す。どちらもだめなら false */
export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 下のやり方を試す
  }
  const back = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.style.cssText = 'position:fixed;opacity:0;font-size:16px'; // 16px より小さいと、iPhone で画面が大きくなる
  document.body.append(area);
  try {
    area.select();
    area.setSelectionRange(0, text.length); // iPhone は、select() だけでは選べないことがある
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    back?.focus({ preventScroll: true });
  }
}
