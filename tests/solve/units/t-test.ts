import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { normal } from './lib/chance';
import { mean, tLine } from './lib/spread';

const num = (s: string) => Number(s.replace('−', '-'));
/** n − 1 で割る標準偏差。2 個ずつの組の、差の 2 乗から出す (平均を使わない道) */
const sample = (v: number[]) => { let s = 0; v.forEach((a, i) => v.slice(0, i).forEach((b) => { s += (a - b) ** 2; })); return Math.sqrt(s / (v.length * (v.length - 1))); };
/** 平均が m、n − 1 で割る標準偏差が s の、n 個のデータ */
const data = (n: number, m: number, s: number) => { const raw = Array.from({ length: n }, (_, i) => i * i); const [mid, wide] = [mean(raw), sample(raw)]; return raw.map((v) => m + (s * (v - mid)) / wide); };
/** データから、仮説の平均とのずれを、平均の揺れで割った値 */
const tOf = (v: number[], guess: number) => (mean(v) - guess) / (sample(v) / Math.sqrt(v.length));
/** 問いの線の値が、数値積分した値を、その桁で丸めたものか */
const lineOf = (df: number, said: string) => { const digits = said.split('.')[1].length; must(tLine(df).toFixed(digits) === said, `自由度 ${df} の線は ${tLine(df)} なのに ${said}`); return Number(said); };
/** 数直線の読み上げ「55 から右へ 4 目もり の塗った丸から、60 の塗った丸まで」から、区間の両はし */
const ends = (fig: Asked['fig']) => {
  const [, gap, parts] = /(\d+)ごとに数字があって、その間は (\d+) 目もり/.exec(fig.label)!.map(Number);
  const step = gap / parts;
  const side = [...fig.label.split('。').at(-1)!.matchAll(/(\d+)(?: から右へ (\d+) 目もり)? の塗った丸/g)].map((m) => Number(m[1]) + Number(m[2] ?? 0) * step);
  must(step === 1 && side.length === 2 && side[0] < side[1] && JSON.stringify([side]) === JSON.stringify(fig.spans), fig.label);
  return side;
};
/** 0 か 1 が半分ずつ出るもとから n 個取る取り方を全部作り、差の 2 乗の和の平均を、もとの分散で割る */
const share = (n: number, from: (v: number[]) => number) => {
  let total = 0;
  for (let k = 0; k < 2 ** n; k++) { const v = Array.from({ length: n }, (_, i) => (k >> i) & 1); const c = from(v); total += v.reduce((s, x) => s + (x - c) ** 2, 0); }
  return total / 2 ** n / 0.25;
};

export default [
  // 「24mm が 1 個」を、もとの数の並びに戻す
  ({ ask, fig }) => {
    const [, n] = /^図は、.+? (\d+) [本個枚]の(?:長さ|重さ)です。平均との差の 2 乗の和を n − 1 で割る標準偏差は？ n は、データの個数です。$/.exec(ask)!.map(Number);
    const all = [...fig.label.matchAll(/(\d+)(?:mm|cm|g) が (\d+) 個/g)].flatMap((m) => Array<number>(Number(m[2])).fill(Number(m[1])));
    must(all.length === n && [...fig.values].sort((a, b) => a - b).join() === all.join(), fig.label);
    return sample(all);
  },
  // 問いのとおりのデータを作って、t を出す
  ({ ask }) => {
    const [, guess, unit, n, m, , s, , again] = /^([\d.]+) (\S+) のはずの.+?を (\d+) [個本]はかりました。平均は ([\d.]+) (\S+)、標準偏差は ([\d.]+) (\S+) \(n − 1 で割る方\) です。([\d.]+) \S+ とのちがいを調べる t の値と、自由度は？$/.exec(ask)!;
    must(guess === again && ask.split(` ${unit}`).length === 5, ask);
    const v = data(Number(n), Number(m), Number(s));
    must(near(mean(v), Number(m)) && near(sample(v), Number(s)), ask);
    return [tOf(v, Number(guess)), v.length - 1];
  },
  // 区間の中にあるか、|t| が線を越えるか。線の値は積分して確かめる
  ({ ask, fig, opts }) => {
    const guess = /「本当の平均は (\d+)」という仮説を、両側 5% で/.exec(ask)![1];
    const range = /^青い範囲は、(\d+) 個のデータから作った、本当の平均の 95% 信頼区間です。/.exec(ask);
    let far: boolean;
    if (range) {
      const [low, high] = ends(fig);
      must(low !== Number(guess) && high !== Number(guess), `${ask} 区間のはしと同じ`);
      far = Number(guess) < low || Number(guess) > high;
      // その区間になるデータを作り、t で調べても同じ判断になるか見る
      const n = Number(range[1]);
      must(Math.abs(tOf(data(n, (low + high) / 2, ((high - low) / 2 / tLine(n - 1)) * Math.sqrt(n)), Number(guess))) > tLine(n - 1) === far, ask);
    } else {
      const [, n, t] = /^(\d+) 個のデータから t = (−?[\d.]+) が出ました。/.exec(ask)!.map(num);
      const rows = fig.rows as [number, string][];
      must(fig.head.join() === '自由度,両側 5% の線', '表の見出し');
      rows.forEach(([df, line]) => lineOf(df, line));
      const line = Number(rows.filter(([df]) => df === n - 1)[0][1]);
      must(Math.abs(Math.abs(t) - line) > 0.001, `${ask} 線とちょうど同じ`);
      far = Math.abs(t) > line;
    }
    return only(opts.map((o) => o === (far ? `${guess} とちがうと判断する` : `${guess} とちがうとは言えない`)));
  },
  // 平均の揺れの、線の倍だけ左右に広げる
  ({ ask }) => {
    const [, n, m, , s, df, line] = /^.+? (\d+) [個本]の平均は ([\d.]+) (\S+)、標準偏差は ([\d.]+) \3 \(n − 1 で割る方\) です。本当の平均の 95% 信頼区間は？ 自由度 (\d+) の線は ([\d.]+) とします。$/.exec(ask)!;
    must(Number(df) === Number(n) - 1, ask);
    const wide = (lineOf(Number(df), line) * Number(s)) / Math.sqrt(Number(n));
    // 区間のはしを仮説にすると、t がちょうど線の値になる
    const v = data(Number(n), Number(m), Number(s));
    must(near(tOf(v, Number(m) - wide), Number(line)) && near(tOf(v, Number(m) + wide), -Number(line)), ask);
    return [Number(m) - wide, Number(m) + wide];
  },
  ({ ask, opts }) => {
    // 本当の平均から測った和は分散の n 倍、データの平均から測った和は n − 1 倍になる
    const divide = /^データ (\d+) 個から標準偏差を推すとき、差の 2 乗の和を (\d+) ではなく (\d+) で割ります。なぜ？$/.exec(ask);
    if (divide) {
      const [n, all, less] = divide.slice(1).map(Number);
      must(n === all && less === n - 1 && near(share(n, () => 0.5), n) && near(share(n, mean), n - 1), ask);
      return '差を、本当の平均ではなく、データの平均から測るから';
    }
    const strict = /^データが (\d+) 個のときは、線を 1.96 ではなく ([\d.]+) にします。きびしくするのは、なぜ？$/.exec(ask);
    if (strict) { must(lineOf(Number(strict[1]) - 1, strict[2]) > 1.96 && Math.abs(normal(-1.96, 1.96) - 0.95) < 0.0001, ask); return `${strict[1]} 個から出した標準偏差は、本当の値から外れやすいから`; }
    const wider = /^標準偏差が同じなら、個数を (\d+) 個から (\d+) 個に増やすと、95% 信頼区間の幅は？ 線は ([\d.]+) から ([\d.]+) に変わります。$/.exec(ask);
    if (wider) {
      const [a, b] = [Number(wider[1]), Number(wider[2])];
      const ratio = (lineOf(b - 1, wider[4]) / Math.sqrt(b)) / (lineOf(a - 1, wider[3]) / Math.sqrt(a));
      const TRUE: Record<string, boolean> = { '変わらない': near(ratio, 1), 'ちょうど半分になる': near(ratio, 0.5), '4 分の 1 になる': near(ratio, 0.25), '半分より小さくなる': ratio < 0.5 && !near(ratio, 0.25) };
      return only(opts.map((o) => TRUE[o]));
    }
    must(/^無作為に選んだ \d+ 個のデータで t 検定をします。表の線がそのまま使えるのは、どんなとき？$/.test(ask), ask);
    return 'もとの分布が、正規分布に近いとき';
  },
] satisfies Solve[];
