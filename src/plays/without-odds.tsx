import { play } from '../lib/play';
import { C, num, r1, Svg, tidy, Tx } from '../lib/svg';

/** いまの株価と、1 年後の 2 つの株価 (円)。110 円で買う権利の値打ちは、上がれば 20 円、下がれば 0 円。利息は無い */
const [NOW, UP, DOWN, WIN, LOSE] = [100, 130, 90, 20, 0];
/** ボタンの、上がると思う確率 (%) */
const ODDS = [20, 50, 80];
const X = (v: number) => r1(112 + v * 1.68);

/** 1 つの株価での、組の中身。上の棒が株の値段、下の棒が、それを「残り」と「借りたお金」に分けたもの。goal は、合わせたい権利の値打ち */
const Row = ({ y, name, soft, price, share, debt, goal }: { y: number; name: string; soft?: string; price: number; share: number; debt: number; goal?: number }) => {
  const [stock, rest] = [tidy(price * share), tidy(price * share - debt)];
  const [left, right] = [Math.min(rest, 0), Math.max(rest, 0)];
  const fits = goal === rest;
  return (
    <g>
      <Tx x={8} y={y} s={name} at="start" size={14} bold />
      {soft && <Tx x={8} y={y + 15.5} s={soft} at="start" size={12.5} c="soft" />}
      <Tx x={334} y={y} s={goal === undefined ? `作るお金 ${num(rest)} 円` : `残り ${num(rest)} 円`} at="end" size={14} bold c={rest < 0 ? 'red' : 'blue'} />
      {stock > 0 && <rect x={X(0)} y={y + 7} width={r1(X(stock) - X(0))} height="11" fill={C.green} />}
      {debt > 0 && <rect x={X(rest)} y={y + 20} width={r1(X(stock) - X(rest))} height="14" fill={C.gold} opacity="0.55" />}
      {right > 0 && <rect x={X(0)} y={y + 20} width={r1(X(right) - X(0))} height="14" fill={C.blue} />}
      {left < 0 && <rect x={X(left)} y={y + 20} width={r1(X(0) - X(left))} height="14" fill="none" stroke={C.red} stroke-width="2" />}
      <path d={`M${X(0)} ${y + 5}v32`} stroke={C.ink} stroke-width="1.5" />
      {goal !== undefined && <><path d={`M${X(goal)} ${y + 36}l-5 8h10z`} fill={fits ? C.blue : C.ink} /><Tx x={X(goal) + 9} y={y + 46.5} s={`権利は ${goal} 円`} at="start" size={12.5} c={fits ? 'blue' : 'ink'} bold={fits} /></>}
    </g>
  );
};

export default play({
  switches: [{ key: 'p', name: '上がると思う確率', opts: ODDS.map((v) => `${v}%`), start: 1 }],
  sliders: [
    { key: 'x', name: '持つ株の数', min: 0, max: 1, step: 0.1, start: 0.5, unit: '株' },
    { key: 'b', name: '借りるお金', min: 0, max: 60, step: 5, start: 45, unit: '円' },
  ],
  draw: ({ x, b, p }) => {
    const [up, down, cost] = [UP, DOWN, NOW].map((v) => tidy(v * x - b));
    return (
      <Svg h={226} label={`株を ${num(x)} 株持ち、${b} 円を借りた組。1 年後の株価が ${UP} 円なら、株は ${num(tidy(UP * x))} 円で、${b} 円を返すと残りは ${num(up)} 円。${DOWN} 円なら、株は ${num(tidy(DOWN * x))} 円で、残りは ${num(down)} 円。合わせたい権利の値打ちは、${WIN} 円と ${LOSE} 円。いまの株価 ${NOW} 円で、組を作るお金は ${num(cost)} 円。上がると思う確率は ${ODDS[p]}% だが、棒の長さには関係が無い`}>
        <Row y={16} name={`${UP} 円なら`} soft={`確率 ${ODDS[p]}%？`} price={UP} share={x} debt={b} goal={WIN} />
        <Row y={92} name={`${DOWN} 円なら`} soft={`確率 ${100 - ODDS[p]}%？`} price={DOWN} share={x} debt={b} goal={LOSE} />
        <path d="M8 146H332" stroke={C.line} stroke-width="1.5" />
        <Row y={168} name="いま 100 円" price={NOW} share={x} debt={b} />
        {([[8, 'green', '株の値段'], [92, 'gold', '借りたお金'], [190, 'blue', '残り']] as const).map(([at, c, s]) => <g key={s}><rect x={at} y="212" width="11" height="11" fill={C[c]} opacity={c === 'gold' ? 0.55 : 1} /><Tx x={at + 16} y={222} s={s} at="start" size={12.5} c="soft" /></g>)}
      </Svg>
    );
  },
  say: ({ x, b, p }) => {
    const [up, down, cost] = [UP, DOWN, NOW].map((v) => tidy(v * x - b));
    const now = `1 年後の残りは、上がれば ${num(up)} 円、下がれば ${num(down)} 円です。`;
    if (up === WIN && down === LOSE) {
      return p === 1 ? `${now}権利の値打ちと、ぴったり同じです。この組を作る **${num(cost)} 円** が、権利の値段です。上がる確率は、使っていません。`
        : `上がる確率を ${ODDS[p]}% と思う人には、値打ちの平均は ${tidy((ODDS[p] * WIN) / 100)} 円に見えます。それでも、同じ結果の組は **${num(cost)} 円** で作れます。値段は変わりません。`;
    }
    if (x !== 0.5) return `${now}差は ${num(tidy(up - down))} 円です。権利の値打ちの差は ${WIN - LOSE} 円なので、株が${x > 0.5 ? '多すぎます' : '足りません'}。`;
    return `${now}差の ${WIN - LOSE} 円は、権利と合っています。どちらも ${num(Math.abs(down - LOSE))} 円${down > LOSE ? '多い' : '少ない'}ので、借りるお金を${down > LOSE ? '増やす' : '減らす'}と合います。`;
  },
});
