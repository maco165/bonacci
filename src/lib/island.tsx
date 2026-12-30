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

/** 中身 (問題や動く図) のファイルが、ページごとにちがう部品。files は「src/ からの道 → 中身」 */
export const loader = <D, P extends { data: D }>(name: string, Part: ComponentType<P>, dir: string, files: Record<string, { default: D }>) =>
  ({ file, ...props }: Omit<P, 'data'> & { file: string }) => {
    const mod = files[`./${dir}/${file}.tsx`];
    if (!mod) throw new Error(`無いファイル: src/${dir}/${file}.tsx`);
    return (
      <div data-island={name} data-load={`${dir}/${file}`} data-props={JSON.stringify(props)}>
        <Part {...(props as unknown as P)} data={mod.default} />
      </div>
    );
  };
