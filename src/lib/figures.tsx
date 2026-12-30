import type { ComponentChildren } from 'preact';
import { arrange, triangleAt } from './numbers';
import { egypt, places, sixties, tally } from './notation';

/** どのページにも 1 度だけ置く、絵の部品 */
export function Symbols() {
  const line = { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round' as const };
  return (
    <svg width="0" height="0" class="defs" aria-hidden="true">
      <defs>
        <symbol id="sheep" viewBox="0 0 34 26">
          <path d="M10 17v8M22 17v8" stroke="#14172b" stroke-width="2.6" stroke-linecap="round" />
          <path d="M8 19a5 5 0 0 1-2-9 5 5 0 0 1 7-5 6 6 0 0 1 9 0 5 5 0 0 1 5 6 5 5 0 0 1-3 8z" fill="#fff" />
          <path d="M8 19a5 5 0 0 1-3-4c6 3 14 3 21-1a5 5 0 0 1-2 5z" fill="#c9d3f7" />
          <ellipse cx="28" cy="10" rx="4.6" ry="5.4" fill="#14172b" />
          <path d="M25 7l-4-2 3 5z" fill="#14172b" />
          <circle cx="29.6" cy="9" r="1" fill="#fff" />
        </symbol>
        <symbol id="eg1" viewBox="0 0 12 30"><path d="M6 4v22" stroke-width="4" {...line} /></symbol>
        <symbol id="eg10" viewBox="0 0 24 30"><path d="M5 26V13a7 7 0 0 1 14 0v13" stroke-width="4" {...line} /></symbol>
        <symbol id="eg100" viewBox="0 0 26 30"><path d="M11 13a2 2 0 0 1 4 0 4 4 0 0 1-8 0 6.500 6.500 0 0 1 14 0c0 6-4 10-10 13" stroke-width="3" {...line} /></symbol>
        <symbol id="b1" viewBox="0 0 10 24"><path d="M0 1h10L6.600 10v13H3.400V10z" fill="currentColor" /></symbol>
        <symbol id="b10" viewBox="0 0 14 24"><path d="M13 2 1 12l12 10-3-10z" fill="currentColor" /></symbol>
      </defs>
    </svg>
  );
}

const Use = ({ id, w, h }: { id: string; w: number; h: number }) => (
  <svg width={w} height={h} aria-hidden="true"><use href={`#${id}`} /></svg>
);

const times = (n: number, f: (i: number) => ComponentChildren) => Array.from({ length: n }, (_, i) => f(i));

/** 刻み目。置く所が狭いときは、線を切らずに縮める */
export function Tally({ n, width, height, grouped }: { n: number; width: number; height: number; grouped: boolean }) {
  const t = tally(n, width, height, grouped);
  return (
    <svg width={t.width} height={t.height} viewBox={`0 0 ${t.width} ${t.height}`} aria-hidden="true">
      <path d={t.d} fill="none" stroke="currentColor" stroke-width={t.stroke} stroke-linecap="round" />
    </svg>
  );
}

/** エジプトの数字。counts は [100, 10, 1] の記号の数 */
export const Signs = ({ counts, h = 34 }: { counts: number[]; h?: number }) => (
  <>{counts.map((k, i) => times(k, (j) => <Use key={`${i}-${j}`} id={['eg100', 'eg10', 'eg1'][i]} w={([26, 24, 12][i] * h) / 30} h={h} />))}</>
);
export const Egypt = ({ n, h }: { n: number; h?: number }) => <Signs counts={egypt(n)} h={h} />;

/** 溝に石を置く板。石は、下から 5 個ずつ 2 列に積む */
export const Stones = ({ counts, base = 10, h = 124 }: { counts: number[]; base?: number; h?: number }) => (
  <svg width={((counts.length * 58 + 4) * h) / 124} height={h} viewBox={`0 0 ${counts.length * 58 + 4} 124`} aria-hidden="true">
    {places(counts.length, base).map((v, i) => (
      <g key={v}>
        <text x={31 + i * 58} y="14" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">{v}</text>
        <rect x={6 + i * 58} y="22" width="50" height="98" rx="8" fill="none" stroke="currentColor" stroke-width="2.500" />
        {times(counts[i], (k) => <circle key={k} cx={20 + i * 58 + Math.floor(k / 5) * 22} cy={109 - (k % 5) * 18} r="7.500" fill="currentColor" />)}
      </g>
    ))}
  </svg>
);

/** バビロニアの数字。位ごとに枠で囲む (枠は、いまの読み手のための目印) */
export function Sixty({ n, h = 34 }: { n: number; h?: number }) {
  return (
    <>
      {sixties(n).map((v, i) => (
        <span class="place" key={i}>
          {times(Math.floor(v / 10), (j) => <Use key={`t${j}`} id="b10" w={(14 * h) / 24} h={h} />)}
          {v % 10 > 0 && (
            <span class="units" style={{ gridTemplateColumns: `repeat(${v % 10 === 4 ? 2 : Math.min(3, v % 10)},auto)` }}>
              {times(v % 10, (j) => {
                const rows = Math.ceil((v % 10) / (v % 10 === 4 ? 2 : 3));
                return <Use key={j} id="b1" w={(10 * h) / 24 / rows + 2} h={h / rows} />;
              })}
            </span>
          )}
        </span>
      ))}
    </>
  );
}

/** 羊と刻み目を 1 つずつ合わせた図。left 本の刻み目が余る */
export const Match = ({ all, left }: { all: number; left: number }) => (
  <>
    {times(all, (i) => (
      <svg key={i} width="30" height="54" viewBox="0 0 34 60" aria-hidden="true">
        <path d="M17 4v22" stroke={i < all - left ? 'currentColor' : 'var(--red2)'} stroke-width="5" stroke-linecap="round" />
        {i < all - left && <rect y="32" width="34" height="27" rx="6" fill="#2340b8" />}
        {i < all - left && <use href="#sheep" x="2" y="33" width="30" height="24" />}
      </svg>
    ))}
  </>
);

/** 数を、正方形にいちばん近い長方形に並べた点。余りは赤 */
export function Dots({ n }: { n: number }) {
  const { rows, cols, rest } = arrange(n);
  const height = rows + (rest ? 1 : 0);
  return (
    <svg class="dots" viewBox={`0 0 ${cols * 16} ${height * 16}`} style={{ maxWidth: `${Math.min(cols * 26, 420)}px` }} aria-hidden="true">
      {times(n, (i) => (
        <circle key={i} cx={(i % cols) * 16 + 8} cy={Math.floor(i / cols) * 16 + 8} r="6" fill={i < rows * cols ? 'currentColor' : 'var(--red2)'} />
      ))}
    </svg>
  );
}

/** 三角の数を、三角形に並べた点 */
export function Triangle({ n }: { n: number }) {
  const k = triangleAt(n);
  return (
    <svg class="dots" viewBox={`0 0 ${k * 16} ${k * 16}`} style={{ maxWidth: `${Math.min(k * 20, 200)}px` }} aria-hidden="true">
      {times(k, (row) => times(row + 1, (i) => <circle key={`${row}-${i}`} cx={(k - row) * 8 + i * 16} cy={row * 16 + 8} r="6" fill="currentColor" />))}
    </svg>
  );
}
