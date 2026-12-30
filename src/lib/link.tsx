import { createContext, type ComponentChildren } from 'preact';
import { useContext } from 'preact/hooks';

/** いまのページから見た、サイトの先頭への道 (ホームは ./、themes/tally/ は ../../)。どこに置いても動くように相対にする */
export const Root = createContext('./');

export function useHref() {
  const root = useContext(Root);
  return (to: string) => root + to;
}

/** サイトの中へのリンク。to はサイトの先頭からの道 */
export function A({ to, children, ...rest }: { to: string; children: ComponentChildren; class?: string; 'aria-current'?: 'page' | undefined; 'aria-label'?: string; 'data-unit'?: string }) {
  return <a href={useHref()(to)} {...rest}>{children}</a>;
}

/** 題の中の改行してよい所を | で書く。ほかの所 (空白も) では折らない */
export function Words({ text }: { text: string }) {
  return <>{text.replaceAll(' ', '\u00a0').split('|').map((part, i) => (i ? [<wbr />, part] : part))}</>;
}
