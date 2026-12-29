import type { ComponentType } from 'preact';

/**
 * ブラウザーで動く部品の置き場所。HTML にも同じ中身を書き出しておき、src/client.ts が動きを付ける。
 * 部品のファイルは、置いたページだけが読む
 */
export const island = <P extends object>(name: string, Part: ComponentType<P>) => (props: P) => (
  <div data-island={name} data-props={JSON.stringify(props)}>
    <Part {...props} />
  </div>
);
