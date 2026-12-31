// 単元。地図・練習・読み物・前後のつながりは、全部ここから作る
import type { FieldId, GradeId } from './curriculum';

/** 例の部品: [式か言葉, 何をしているか, それを学んだ単元] */
export type Part = [text: string, note: string, from?: string];
export type Unit = {
  id: string;
  grade: GradeId;
  field: FieldId;
  name: string;
  ask: string;
  /** 要領の内容の項目 (curriculum.ts の CODES) */
  code: string[];
  /** 対応する読み物。先頭が、いちばん合うもの */
  read: string[];
  ex: Part[];
  /** 例には出ないが、先に分かっていると楽な単元 */
  more?: string[];
  /** 練習の代わりに開くページ。単元の形にそろえる前からある、テーマと読み物のページだけに付ける */
  path?: string;
  /** path のある単元の、問題のページ。練習の一覧から開く */
  quiz?: string;
  /** お金の数学ではないが、例に売買や投資が出てくる。ページの終わりに「投資をすすめるものではない」の一言を付ける */
  money?: true;
};

type Row = Omit<Unit, 'grade' | 'code'> & { code?: string };
const of = (grade: Unit['grade'], short: string, rows: Row[]): Unit[] => rows.map(({ code = '', ...u }) => ({ ...u, grade, code: code ? code.split(' ').map((c) => (/^\D*[A-D]?\d$/.test(c) && !/[小中数]/.test(c) ? short + c : c)) : [] }));

export const UNITS: Unit[] = [
  ...of('o', '', [
    { id: 'tally', field: 'n', name: '刻み目から数字へ', ask: '数字が無かったころ、どうやって数えた？', read: [], ex: [['5 本の束', 'ひと目で分かる形にまとめる'], ['束が 3 つと、2 本', '17']], path: 'themes/tally/', quiz: 'practice/tally/' },
    { id: 'zero', field: 'n', name: '0 と位取り', ask: '何も無いことを、なぜ書く必要があった？', read: [], ex: [['26 と 206', '空いた場所を示す印が要る', 'tally']], path: 'themes/zero/', quiz: 'practice/zero/' },
    { id: 'number-words', field: 'n', name: '数の言葉', ask: 'いち、に、さん。数の名前は、どう付いた？', read: ['twelve-and-twenty'], ex: [['十', '10 をひとまとめにして、名前を付ける', 'tally'], ['二十', '十の前に付けると、掛ける。$2 × 10$'], ['十二', '十の後ろに付けると、足す。$10 + 2$'], ['三百二十四', '$3 × 100 + 2 × 10 + 4$。1〜9 と、十と百の 11 個の言葉で、999 まで言える']] },
  ]),

  ...of('e1', '小1', [
    { id: 'count-to-100', field: 'n', name: '100 までの数', ask: '10 ずつまとめると、なぜ数えやすい？', code: 'A1', read: ['tens'], ex: [['10 が 3 つ', '10 ずつの束で 30', 'tally'], ['1 が 4 つ', '束にならない残り'], ['34', '十の位に 3、一の位に 4']] },
    { id: 'add-sub-1', field: 'n', name: 'たし算とひき算', ask: '8 + 5 で、なぜ 10 を作る？', code: 'A2', read: ['make-ten'], ex: [['$8 + 5$', '8 に 5 を足す'], ['$8 + 2 = 10$', '5 を 2 と 3 に分けて、先に 10 を作る', 'count-to-100'], ['$10 + 3 = 13$', '10 と 3 で 13', 'count-to-100']] },
    { id: 'shapes-around', field: 's', name: 'いろいろな形', ask: '箱と筒とボール、転がるのはどれ？', code: 'B1', read: ['rolling'], ex: [['箱の形', '平らな所だけ'], ['筒の形', '平らな所と、曲がった所'], ['ボールの形', 'どこも曲がっている']] },
    { id: 'compare-size', field: 'c', name: '長さ・広さ・かさくらべ', ask: '動かせない物の長さは、どう比べる？', code: 'C1', read: ['compare'], ex: [['机の横', '消しゴム 8 個分', 'count-to-100'], ['机のたて', '消しゴム 5 個分', 'count-to-100'], ['$8 − 5 = 3$', '横が 3 個分長い', 'add-sub-1']] },
    { id: 'clock-1', field: 'c', name: '時計の読み方', ask: '長い針が 6 を指すと、なぜ 30 分？', code: 'C2', read: ['clock-hands'], ex: [['短い針が 2 と 3 の間', '2 時台'], ['長い針が 6', '5 とびで数えて 30 分', 'count-to-100'], ['2 時 30 分', '2 つの針を合わせて読む']] },
    { id: 'picture-graph', field: 'd', name: '絵で数をくらべる', ask: 'そろえて並べると、なぜ数えなくても分かる？', code: 'D1', read: ['line-up'], ex: [['りんご 5 個', '下から 1 つずつ並べる', 'count-to-100'], ['みかん 3 個', '同じ大きさの絵でそろえる'], ['りんごが 2 個多い', '高さの差を読む', 'add-sub-1']] },
  ]),

  ...of('e2', '小2', [
    { id: 'numbers-10000', field: 'n', name: '10000 までの数', ask: '305 の 0 は、何のためにある？', code: 'A1', read: ['zero-place'], ex: [['3', '百の位。100 が 3 つ', 'count-to-100'], ['0', '十の位。10 は 1 つも無い', 'zero'], ['5', '一の位。1 が 5 つ', 'count-to-100']] },
    { id: 'times-table', field: 'n', name: 'かけ算の九九', ask: '$3 × 4$ と $4 × 3$ は、なぜ同じ？', code: 'A3', read: ['times-turn'], ex: [['$3 + 3 + 3 + 3$', '3 を 4 回足す', 'add-sub-1'], ['$3 × 4$', '「3 の 4 つ分」を、短く書く'], ['$= 12$', '九九で覚える']] },
    { id: 'fraction-half', field: 'n', name: 'はじめての分数', ask: '大きさのちがう半分も、同じ ${1|2}$？', code: 'A1', read: ['half'], ex: [['12 個', 'もとの数', 'count-to-100'], ['${1|3}$', '同じ数ずつ 3 つに分けた、1 つ分'], ['4 個', '3 つ集めると、12 個に戻る', 'times-table']] },
    { id: 'column-add', field: 'n', name: 'たし算・ひき算の筆算', ask: '筆算は、なぜ右の位から計算する？', code: 'A2', read: ['column'], ex: [['$7 + 5 = 12$', '一の位。10 を、となりの位へ送る', 'add-sub-1'], ['$3 + 2 + 1 = 6$', '十の位。くり上がりの 1 も足す', 'numbers-10000'], ['$37 + 25 = 62$', '位を並べて読む']] },
    { id: 'triangle-square', field: 's', name: '三角形と四角形', ask: '線が少し開いていたら、三角形と呼べる？', code: 'B1', read: ['closed-shape'], ex: [['直線が 3 本', '曲がった線は使わない', 'shapes-around'], ['頂点が 3 つ', '線の端が、全部つながっている'], ['三角形', '3 本の直線で囲まれた形']] },
    { id: 'boxes', field: 's', name: '箱の形', ask: '箱の面は、なぜ 2 つずつ同じ？', code: 'B1', read: ['cube-nets'], ex: [['面が 6 つ', '長方形か正方形', 'triangle-square'], ['同じ形が 2 つずつ', '向かい合う面どうし', 'shapes-around'], ['辺が 12、頂点が 8', '面と面、辺と辺の出会う所']] },
    { id: 'length-volume', field: 'c', name: '長さとかさの単位', ask: 'cm があるのに、なぜ mm が要る？', code: 'C1', read: ['units'], ex: [['5 cm', '1 cm が 5 つ分', 'compare-size'], ['8 mm', '1 cm に足りない分を、細かく測る'], ['58 mm', '1 cm = 10 mm でそろえる', 'numbers-10000']] },
    { id: 'time-span', field: 'c', name: '時刻と時間', ask: '1 日は、なぜ 24 時間？', code: 'C2', read: ['clock-60'], ex: [['午前 9 時 40 分', '始まりの時刻', 'clock-1'], ['20 分', '10 時までの時間', 'clock-1'], ['$20 + 15 = 35$ 分', '10 時 15 分までの時間', 'column-add']] },
    { id: 'tables-graphs', field: 'd', name: '表とグラフ', ask: '同じ中身を、なぜ表とグラフの両方で書く？', code: 'D1', read: ['line-up'], ex: [['「正」の字で数える', '5 ずつのまとまり', 'tally'], ['表', '数が正確に分かる', 'picture-graph'], ['○ のグラフ', '多い少ないが、ひと目で分かる', 'picture-graph']] },
  ]),

  ...of('e3', '小3', [
    { id: 'big-numbers', field: 'n', name: '1 万より大きい数', ask: '10 倍すると、なぜ右に 0 が付く？', code: 'A1', read: ['times-ten'], ex: [['$25 × 10$', '25 が 10 個', 'times-table'], ['どの位も 1 つ左へ', '10 個集まると、次の位になる', 'numbers-10000'], ['$250$', '空いた一の位に、0 を書く', 'numbers-10000']] },
    { id: 'column-add-3', field: 'n', name: '3 けた・4 けたの筆算', ask: '1000 − 1 のくり下がりは、どこまで続く？', code: 'A2', read: ['column'], ex: [['$3 − 8$', '引けないので、上の位から借りる', 'column-add'], ['十の位が 0', '百の位から、順に借りる', 'numbers-10000'], ['$403 − 128 = 275$', '借りたあとは、位ごとに引く', 'column-add']] },
    { id: 'column-times', field: 'n', name: 'かけ算の筆算', ask: '$23 × 14$ の筆算は、なぜ 2 段になる？', code: 'A3', read: ['two-rows'], ex: [['$23 × 4 = 92$', '一の位を掛ける', 'times-table'], ['$23 × 10 = 230$', '十の位を掛ける。10 倍なので 1 つ左', 'big-numbers'], ['$92 + 230 = 322$', '2 段を足す', 'column-add-3']] },
    { id: 'division', field: 'n', name: 'わり算とあまり', ask: '$12 ÷ 3$ には、なぜ 2 つの意味がある？', code: 'A4', read: ['two-divisions', 'by-zero'], ex: [['$14 ÷ 4$', '14 の中に、4 はいくつある？'], ['$4 × 3 = 12$', '九九で、14 を超えない所をさがす', 'times-table'], ['3 あまり 2', '$14 − 12 = 2$', 'column-add']] },
    { id: 'decimals', field: 'n', name: '小数', ask: '1 より小さい数を、なぜ点で書く？', code: 'A5', read: ['decimal-point'], ex: [['$2$', '1 が 2 つ'], ['$0.3$', '1 を 10 に等しく分けた 3 つ分', 'length-volume'], ['$2.3$', '位の並び方は、整数と同じ', 'big-numbers']] },
    { id: 'fractions', field: 'n', name: '分数', ask: '${1|3}$ は ${1|2}$ より、なぜ小さい？', code: 'A6', read: ['denominator'], ex: [['${1|5}$', '1 を 5 つに等しく分けた、1 つ分', 'fraction-half'], ['3 つ分', '${1|5}$ を 3 つ集める', 'times-table'], ['${3|5}$', '下は分けた数、上は集めた数']], more: ['division'] },
    { id: 'unknown-box', field: 'n', name: '□ を使った式', ask: '分からない数を、先に □ と書くと、何が便利？', code: 'A7', read: ['empty-box'], ex: [['$□ + 8 = 21$', 'お話の順に、式にする', 'add-sub-1'], ['$□ = 21 − 8$', 'たし算の逆は、ひき算', 'column-add'], ['$□ = 13$', 'もとの式に入れて確かめる']], more: ['division'] },
    { id: 'abacus', field: 'n', name: 'そろばん', ask: '五玉は、なぜ 1 つだけ？', code: 'A8 小4A8', read: ['abacus'], ex: [['五玉が 1 つ', '5 のまとまり', 'tally'], ['一玉が 2 つ', '1 が 2 つ', 'count-to-100'], ['7', 'けたごとに、0〜9 を表す', 'numbers-10000']], more: ['column-add'] },
    { id: 'circle-sphere', field: 's', name: '円と球', ask: 'マンホールのふたは、なぜ丸い？', code: 'B1', read: ['manhole'], ex: [['中心', 'コンパスの針を置く所', 'shapes-around'], ['半径 4 cm', '中心から円まで。どこでも同じ', 'length-volume'], ['直径 8 cm', '半径の 2 倍', 'times-table']] },
    { id: 'isosceles', field: 's', name: '二等辺三角形と正三角形', ask: 'コンパスで、なぜ正三角形がかける？', code: 'B1', read: ['compass-triangle'], ex: [['5 cm の辺', '三角形の 1 つの辺', 'triangle-square'], ['半径 5 cm の円を 2 つ', '両端から同じ長さの点をさがす', 'circle-sphere'], ['正三角形', '3 つの辺も、3 つの角も同じ']] },
    { id: 'weight-distance', field: 'c', name: '長さと重さ (km・kg)', ask: 'k が付くと、なぜ 1000 倍？', code: 'C1', read: ['kilo'], ex: [['1 kg 200 g', '大きい単位と、小さい単位', 'length-volume'], ['1 kg = 1000 g', '単位を g にそろえる', 'big-numbers'], ['$1000 + 200 = 1200$ g', 'そろえば、足せる', 'column-add-3']] },
    { id: 'time-seconds', field: 'c', name: '時間の計算と秒', ask: '時間のたし算は、なぜ 60 でくり上がる？', code: 'C2', read: ['clock-60'], ex: [['50 分 + 30 分', '分どうしを足す', 'column-add'], ['80 分', '60 分を超えた', 'time-span'], ['1 時間 20 分', '60 分を、1 時間にくり上げる', 'time-span']] },
    { id: 'bar-graph', field: 'd', name: '棒グラフ', ask: '1 目もりの大きさを変えると、見え方はどう変わる？', code: 'D1', read: ['bar-trick'], ex: [['5 目もりで 10 人', '1 目もりは $10 ÷ 5 = 2$ 人', 'division'], ['棒の先は 7 目もり', '高さを読む', 'tables-graphs'], ['$2 × 7 = 14$ 人', '1 目もり × 目もりの数', 'times-table']] },
  ]),

  ...of('e4', '小4', [
    { id: 'oku-cho', field: 'n', name: '億と兆', ask: '大きな数は、なぜ 4 けたで区切る？', code: 'A1', read: ['four-digits'], ex: [['3 億', '1 万が 1 万個で、1 億', 'big-numbers'], ['2500 万', '4 けたごとに、名前が変わる', 'numbers-10000'], ['325000000', '下から 4 けたずつ区切って読む']], more: ['number-words'] },
    { id: 'rounding', field: 'n', name: 'がい数', ask: '5 は、なぜ切り上げる？', code: 'A2', read: ['round-five'], ex: [['3472', '百の位までの数にしたい', 'big-numbers'], ['十の位は 7', '5 以上なので、切り上げる'], ['約 3500', '3400 より、3500 のほうが近い', 'column-add-3']] },
    { id: 'long-division', field: 'n', name: 'わり算の筆算', ask: 'わり算の筆算だけ、なぜ左から計算する？', code: 'A3', read: ['divide-left'], ex: [['十の位の 7 を 3 で割る', '2 あまり 1', 'division'], ['1 と 2 で 12', '余りの 10 を、次の位と合わせる', 'numbers-10000'], ['$12 ÷ 3 = 4$', '一の位の答え', 'division'], ['$72 ÷ 3 = 24$', '$3 × 24 = 72$ で確かめる', 'column-times']] },
    { id: 'decimal-calc', field: 'n', name: '小数の計算', ask: '小数の筆算は、なぜ点をそろえる？', code: 'A4', read: ['decimal-point'], ex: [['1.2 は、0.1 が 12 個', '0.1 をもとに見る', 'decimals'], ['$12 × 4 = 48$', '整数のかけ算', 'column-times'], ['$1.2 × 4 = 4.8$', '0.1 が 48 個', 'decimals']], more: ['long-division'] },
    { id: 'fraction-same', field: 'n', name: '分母が同じ分数の計算', ask: '${2|7} + {3|7}$ は、なぜ ${5|14}$ ではない？', code: 'A5', read: ['denominator'], ex: [['${2|7}$', '${1|7}$ が 2 つ', 'fractions'], ['${3|7}$', '${1|7}$ が 3 つ', 'fractions'], ['${5|7}$', '合わせて 5 つ', 'add-sub-1']] },
    { id: 'order-of-ops', field: 'n', name: '式と計算の順序', ask: 'かけ算は、なぜ先に計算する？', code: 'A6 A7', read: ['times-first'], ex: [['$500 − 80 × 4$', '500 円で、80 円の物を 4 つ買う', 'unknown-box'], ['$80 × 4 = 320$', 'ひとまとまりを、先に 1 つの数にする', 'times-table'], ['$500 − 320 = 180$', 'おつり', 'column-add-3']], more: ['division'] },
    { id: 'angle', field: 's', name: '角の大きさ', ask: '1 周は、なぜ 360 度？', code: 'B5', read: ['degree-360'], ex: [['直角は 90°', '長方形の角', 'isosceles'], ['直角 4 つで 1 周', '$90 × 4 = 360$', 'column-times'], ['1°', '1 周を 360 に分けた 1 つ分', 'circle-sphere']] },
    { id: 'parallel-quads', field: 's', name: '垂直・平行と四角形', ask: '正方形は、長方形の仲間？', code: 'B1', read: ['quad-family'], ex: [['1 本の直線に、どちらも垂直', 'だから、2 本は平行', 'angle'], ['向かい合う辺が、2 組とも平行', '平行四辺形', 'triangle-square'], ['4 つの辺が、全部同じ長さ', 'ひし形', 'isosceles']] },
    { id: 'cuboid', field: 's', name: '直方体と立方体', ask: '立方体の展開図は、なぜ 11 種類？', code: 'B2', read: ['cube-nets'], ex: [['面が 6 つ', '切り開くと、展開図になる', 'boxes'], ['向かい合う面は平行', 'となりの面とは垂直', 'parallel-quads'], ['1 つの頂点に、3 つの辺', 'たて・横・高さ', 'boxes']] },
    { id: 'position', field: 's', name: '位置の表し方', ask: '平面の場所は、なぜ 2 つの数で決まる？', code: 'B3', read: ['two-numbers'], ex: [['横に 3 m', 'もとの点から、右へ', 'length-volume'], ['たてに 2 m', '横とは垂直の向き', 'parallel-quads'], ['(横 3 m, たて 2 m)', '2 つの数の組で、1 か所に決まる']], more: ['cuboid'] },
    { id: 'area', field: 's', name: '面積', ask: '長方形の面積は、なぜ たて × 横？', code: 'B4', read: ['area-count'], ex: [['1 cm² の正方形', '広さの単位', 'length-volume'], ['たてに 3 つ、横に 5 つ', '並んだ数は、かけ算で数える', 'times-table'], ['$3 × 5 = 15$ cm²', 'たて × 横', 'triangle-square']] },
    { id: 'line-graph', field: 'c', name: '折れ線グラフと変わり方', ask: '棒ではなく、なぜ線で結ぶ？', code: 'C1 D1', read: ['why-line'], ex: [['9 時に 14 度', '点を打つ', 'bar-graph'], ['12 時に 20 度', '次の点と、線で結ぶ', 'bar-graph'], ['線の傾きが急', '変わり方が大きい所']] },
    { id: 'times-as-much', field: 'c', name: '何倍かで比べる', ask: '差で比べるのと、倍で比べるのは、どうちがう？', code: 'C2', read: ['two-compare'], ex: [['10 cm が 30 cm に伸びた', 'もとの 10 cm を 1 と見る', 'length-volume'], ['$30 ÷ 10 = 3$', '3 倍。何倍かは、わり算', 'division'], ['20 cm が 40 cm', '差は同じ 20 cm でも、2 倍']], more: ['decimals'] },
    { id: 'two-way-table', field: 'd', name: '2 つの見方で整理する表', ask: '1 つの表で、なぜ 2 つのことが分かる？', code: 'D1', read: ['cross-table'], ex: [['犬が好きか', '1 つ目の見方', 'tables-graphs'], ['猫が好きか', '2 つ目の見方', 'tables-graphs'], ['どちらも好き 6 人', 'たてと横の、交わる所']], more: ['bar-graph'] },
  ]),

  ...of('e5', '小5', [
    { id: 'divisors', field: 'n', name: '約数と倍数', ask: '約数は、なぜ 2 つずつ組になる？', code: 'A1', read: ['divisor-pairs'], ex: [['$12 = 3 × 4$', '掛けて 12 になる組', 'times-table'], ['$12 ÷ 3 = 4$', '割り切れる数が、約数', 'division'], ['1, 2, 3, 4, 6, 12', '組にすると、もれが無い']] },
    { id: 'decimal-shift', field: 'n', name: '10 倍と 10 分の 1', ask: '10 倍すると、動くのは小数点？ 数字？', code: 'A2', read: ['times-ten'], ex: [['$2.35 × 10$', 'どの位も 10 倍', 'decimals'], ['$23.5$', '数字が 1 つずつ、左の位へ動く', 'big-numbers'], ['$2.35 ÷ 10 = 0.235$', '割ると、右の位へ動く', 'decimals']] },
    { id: 'decimal-times', field: 'n', name: '小数のかけ算・わり算', ask: '0.8 を掛けると、なぜ小さくなる？', code: 'A3', read: ['smaller-times'], ex: [['$2.4 × 3.5$', '2.4 の 3.5 倍', 'times-as-much'], ['$24 × 35 = 840$', '整数にして計算する', 'column-times'], ['$8.4$', '10 倍を 2 回したので、100 で割る', 'decimal-shift']], more: ['decimal-calc'] },
    { id: 'fraction-equal', field: 'n', name: '約分と通分', ask: '${1|2}$ と ${2|4}$ は、なぜ同じ大きさ？', code: 'A4', read: ['same-fraction'], ex: [['${6|8}$', '${1|8}$ が 6 つ', 'fraction-same'], ['6 と 8 の最大公約数は 2', '分母と分子を、同じ数で割る', 'divisors'], ['${3|4} = 0.75$', '$3 ÷ 4$ の答えでもある', 'decimal-calc']] },
    { id: 'fraction-add', field: 'n', name: '分母のちがう分数の計算', ask: '${1|2} + {1|3}$ は、なぜそのまま足せない？', code: 'A5', read: ['common-size'], ex: [['${1|2} = {3|6}$', '分母を 6 にそろえる', 'fraction-equal'], ['6 は、2 と 3 の最小公倍数', 'どちらの分母も、6 に直せる', 'divisors'], ['${3|6} + {2|6} = {5|6}$', 'そろえば、足せる', 'fraction-same']] },
    { id: 'congruent', field: 's', name: '合同な図形', ask: '三角形は、なぜ 3 つの長さで決まる？', code: 'B1', read: ['truss'], ex: [['3 cm, 4 cm, 5 cm', '3 つの辺の長さ', 'isosceles'], ['コンパスで、頂点が決まる', '円と円の交わる所', 'circle-sphere'], ['ぴったり重なる', '対応する角の大きさも同じ', 'angle']] },
    { id: 'polygon-angles', field: 's', name: '多角形の角', ask: '三角形の角を足すと、なぜ 180 度？', code: 'B1', read: ['angle-180'], ex: [['三角形の角の和は 180°', '3 つの角を並べると、一直線', 'angle'], ['四角形は、三角形 2 つ', '対角線で分ける', 'parallel-quads'], ['$180 × 2 = 360$', '四角形の角の和', 'column-times']] },
    { id: 'pi', field: 's', name: '正多角形と円周率', ask: '円周率は、どうやって求めた？', code: 'B1', read: ['pi-polygon'], ex: [['直径 10 cm の円', '円周は、直径の何倍？', 'circle-sphere'], ['正六角形のまわりは、直径の 3 倍', '円周は、それより少し長い', 'polygon-angles'], ['$10 × 3.14 = 31.4$ cm', '直径 × 円周率', 'decimal-calc']] },
    { id: 'prism', field: 's', name: '角柱と円柱', ask: '円柱の横を切り開くと、なぜ長方形？', code: 'B2', read: ['unroll'], ex: [['底面が 2 つ', '合同で、平行', 'congruent'], ['側面は長方形', '角柱の、横の面', 'cuboid'], ['円柱の側面の、横の長さ', '底面の円周と同じ', 'pi']] },
    { id: 'area-triangle', field: 's', name: '三角形と四角形の面積', ask: '三角形の面積は、なぜ 2 で割る？', code: 'B3', read: ['triangle-half'], ex: [['$6 × 4$', '底辺 × 高さ。平行四辺形の面積', 'area'], ['$÷ 2$', '平行四辺形は、合同な三角形 2 つ分', 'congruent'], ['$= 12$ cm²', '三角形の面積']], more: ['parallel-quads'] },
    { id: 'volume', field: 's', name: '直方体の体積', ask: '体積は、なぜ 3 つの長さを掛ける？', code: 'B4', read: ['stack'], ex: [['$3 × 4 = 12$', '1 段に並ぶ、1 cm³ の立方体の数', 'area'], ['5 段', '高さの分だけ積む', 'cuboid'], ['$12 × 5 = 60$ cm³', 'たて × 横 × 高さ', 'column-times']] },
    { id: 'proportion-first', field: 'c', name: '比例のはじめ', ask: 'いっしょに 2 倍、3 倍になるのは、どんなとき？', code: 'C1 A6', read: ['through-zero'], ex: [['1 m で 80 円', '長さと代金の組', 'line-graph'], ['長さが 3 倍', '代金も 3 倍', 'times-as-much'], ['$80 × 3 = 240$ 円', '代金 = 80 × 長さ', 'order-of-ops']] },
    { id: 'per-unit', field: 'c', name: '速さと、単位量あたり', ask: '速さは、なぜ「道のり ÷ 時間」？', code: 'C2', read: ['speed'], ex: [['180 km', '進んだ道のり', 'weight-distance'], ['3 時間', 'かかった時間', 'time-seconds'], ['$180 ÷ 3 = 60$', '1 時間あたり 60 km。時速 60 km', 'long-division']], more: ['proportion-first'] },
    { id: 'percent', field: 'c', name: '割合と百分率', ask: '3 割引と 30% 引きは、なぜ同じ？', code: 'C3', read: ['percent'], ex: [['25 本のうち、20 本が成功', '25 本を 1 と見る', 'times-as-much'], ['$20 ÷ 25 = 0.8$', '割合', 'decimal-calc'], ['80%', '1 を 100 と見直す', 'decimal-shift']], more: ['decimal-times'] },
    { id: 'average', field: 'd', name: '平均', ask: '平均は、なぜ「ならす」こと？', code: 'D2', read: ['level-out'], ex: [['$7 + 4 + 10 = 21$', '全部を合わせる', 'column-add'], ['$21 ÷ 3$', '同じ数ずつに分け直す', 'division'], ['$= 7$', '小数になることもある', 'decimal-calc']] },
    { id: 'pie-band', field: 'd', name: '円グラフと帯グラフ', ask: '割合を比べるとき、帯と円の、どちらを使う？', code: 'D1', read: ['pie-or-band'], ex: [['全体は 100%', '円なら 1 周、帯なら全体の長さ', 'percent'], ['25%', '円の 4 分の 1。角度は 90°', 'angle'], ['年ごとに、帯を並べる', '割合の変化が見える', 'bar-graph']] },
  ]),

  ...of('e6', '小6', [
    { id: 'fraction-times', field: 'n', name: '分数のかけ算・わり算', ask: '分数で割るとき、なぜひっくり返して掛ける？', code: 'A1', read: ['flip'], ex: [['${2|3} ÷ {4|5}$', '割る数を、1 にしたい', 'decimal-times'], ['${2|3} × {5|4}$', '両方に ${5|4}$ を掛けると、割る数が 1 になる', 'fraction-equal'], ['${10|12} = {5|6}$', '最後に約分', 'fraction-equal']] },
    { id: 'letters', field: 'n', name: '文字と式', ask: '□ の代わりに、なぜ $x$ を使う？', code: 'A2', read: ['letter-x'], ex: [['$x × 4$', '1 辺 $x$ cm の正方形のまわり', 'unknown-box'], ['$x = 5$ のとき', '文字に、数を入れる', 'order-of-ops'], ['$5 × 4 = 20$ cm', '式の値']] },
    { id: 'symmetry', field: 's', name: '対称な図形', ask: '折って重なる形と、回して重なる形は、どうちがう？', code: 'B1', read: ['fold-turn'], ex: [['折ると、ぴったり重なる', '線対称。折り目が、対称の軸', 'congruent'], ['対応する点を結ぶ線', '対称の軸と、垂直に交わる', 'parallel-quads'], ['180° 回すと、重なる', '点対称', 'angle']] },
    { id: 'ratio', field: 'c', name: '比', ask: '$2 : 3$ と $4 : 6$ は、なぜ同じ？', code: 'C2', read: ['same-ratio'], ex: [['$2 : 3$', '酢 2 杯と、油 3 杯'], ['$4 : 6$', '両方を 2 倍しても、味は同じ', 'fraction-equal'], ['比の値 ${2|3}$', '酢は、油の ${2|3}$', 'percent']] },
    { id: 'scale-drawing', field: 's', name: '拡大図と縮図', ask: '木の高さを、登らずに測るには？', code: 'B1', read: ['thales-shadow'], ex: [['角の大きさは同じ', '形が変わらない', 'congruent'], ['辺は、どれも 3 倍', '対応する辺の比が等しい', 'ratio'], ['1 cm が 5 m', '500 分の 1 の縮図', 'weight-distance']] },
    { id: 'area-circle', field: 's', name: '円の面積', ask: '円の面積は、なぜ 半径 × 半径 × 円周率？', code: 'B3', read: ['circle-slices'], ex: [['細く切って、並べかえる', '平行四辺形に近い形になる', 'area-triangle'], ['横の長さは、円周の半分', '半径 × 3.14', 'pi'], ['$5 × 5 × 3.14 = 78.5$ cm²', '半径 × 半径 × 円周率', 'decimal-calc']] },
    { id: 'rough-area', field: 's', name: 'およその面積', ask: '葉っぱの面積は、どう測る？', code: 'B2', read: ['leaf-area'], ex: [['全部入るますが 12 個', '1 cm² が 12 個分', 'area'], ['一部が入るますが 10 個', '半分の 5 個分と数える', 'rounding'], ['約 17 cm²', '知っている形に見立ててもよい', 'area-triangle']] },
    { id: 'volume-prism', field: 's', name: '角柱と円柱の体積', ask: '底面積 × 高さは、なぜどの柱にも使える？', code: 'B4', read: ['stack'], ex: [['$3 × 3 × 3.14 = 28.26$', '底面の円の面積', 'area-circle'], ['$28.26 × 10$', '高さの分だけ、同じ面が積み重なる', 'volume'], ['$282.6$ cm³', '円柱の体積', 'prism']] },
    { id: 'proportion', field: 'c', name: '比例と反比例', ask: '比例のグラフは、なぜ 0 を通る直線？', code: 'C1', read: ['through-zero'], ex: [['$y = 3 × x$', '$y$ は、いつも $x$ の 3 倍', 'letters'], ['$x$ が 2 倍なら、$y$ も 2 倍', '比例', 'proportion-first'], ['$x = 2$ のとき $y = 6$', '横 2、たて 6 の所に点を打つ', 'position']], more: ['per-unit'] },
    { id: 'data-spread', field: 'd', name: '代表値と、ちらばり', ask: '平均が同じなら、中身も同じ？', code: 'D1', read: ['same-average'], ex: [['2, 3, 3, 4, 8', '小さい順に並べる', 'tables-graphs'], ['平均値は 4', '$20 ÷ 5$', 'average'], ['中央値は 3、最頻値も 3', '真ん中の値と、いちばん多い値', 'bar-graph']] },
    { id: 'arrangements', field: 'd', name: '並べ方と組み合わせ', ask: 'もれなく数えるには、どう書く？', code: 'D2', read: ['tree'], ex: [['1 番目は 4 通り', '枝分かれの図をかく', 'two-way-table'], ['2 番目は、残りの 3 通り', 'どの枝からも、3 本ずつ'], ['$4 × 3 = 12$ 通り', '枝の数は、かけ算で数える', 'times-table']] },
  ]),

  ...of('j1', '中1', [
    { id: 'negative', field: 'n', name: '正の数と負の数', ask: 'マイナス × マイナスは、なぜプラス？', code: 'A1', read: ['minus-times'], ex: [['$(−3) × 2 = −6$', '−3 が 2 つ', 'times-table'], ['掛ける数を 1 ずつ減らす', '答えは 3 ずつ増える', 'order-of-ops'], ['$(−3) × (−2) = 6$', '0 を通り越して、プラスになる']], more: ['fraction-times'] },
    { id: 'primes', field: 'n', name: '素数と素因数分解', ask: '1 は、なぜ素数に入れない？', code: 'A1', read: ['one-not-prime'], ex: [['$60 = 6 × 10$', 'かけ算に分ける', 'divisors'], ['$2 × 3 × 2 × 5$', 'それ以上分けられない数まで', 'divisors'], ['$2^2 × 3 × 5$', 'だれが分けても、同じ答えになる']] },
    { id: 'expressions', field: 'n', name: '文字を使った式', ask: '$3 × a$ を、なぜ $3a$ と書く？', code: 'A2', read: ['drop-times'], ex: [['$3a + 5a$', '$a$ が 3 つと 5 つ', 'letters'], ['$= 8a$', 'まとめて 8 つ', 'order-of-ops'], ['$8a − 2$', '負の数も、そのまま式に入る', 'negative']] },
    { id: 'linear-equation', field: 'n', name: '一次方程式', ask: '移項すると、なぜ符号が変わる？', code: 'A3', read: ['balance'], ex: [['$3x + 4 = 19$', '分からない数を $x$ と置く', 'unknown-box'], ['$3x = 19 − 4$', '両辺から 4 を引く。これが移項', 'expressions'], ['$x = 5$', '両辺を 3 で割る', 'negative']] },
    { id: 'construction', field: 's', name: '作図と図形の移動', ask: '定規とコンパスだけで、なぜ角を半分にできる？', code: 'B1', read: ['bisect'], ex: [['同じ半径の円をかく', '等しい長さを写し取る', 'isosceles'], ['線対称な形ができる', '折り目が、二等分線', 'symmetry'], ['角の二等分線', 'どちらの辺からも、同じ距離', 'angle']] },
    { id: 'solids', field: 's', name: '空間図形', ask: '円すいの体積は、なぜ円柱の 3 分の 1？', code: 'B2', read: ['cone-third'], ex: [['$π × 3^2 = 9π$', '底面の円の面積。円周率を π と書く', 'area-circle'], ['$9π × 10 = 90π$', '円柱の体積', 'volume-prism'], ['$90π × {1|3} = 30π$', '円すいは、その 3 分の 1', 'fraction-times']], more: ['expressions'] },
    { id: 'proportion-graph', field: 'c', name: '座標と、比例・反比例', ask: '反比例のグラフは、なぜ軸にくっつかない？', code: 'C1', read: ['hyperbola'], ex: [['$y = −2x$', '比例定数は、負の数でもよい', 'negative'], ['$x = 3$ のとき $y = −6$', '文字に数を入れる', 'expressions'], ['点 $(3, −6)$', '右へ 3、下へ 6', 'proportion']] },
    { id: 'histogram', field: 'd', name: '度数分布とヒストグラム', ask: '人数のちがう 2 つのクラスを、どう比べる？', code: 'D1', read: ['relative'], ex: [['10 分以上 20 分未満が 6 人', '区切りごとに数える', 'data-spread'], ['$6 ÷ 40 = 0.15$', '相対度数。全体を 1 と見る', 'percent'], ['0.15 と 0.20', '人数がちがっても、比べられる']] },
    { id: 'frequency-probability', field: 'd', name: '起こりやすさ', ask: '何回も投げると、なぜ割合が落ち着く？', code: 'D2', read: ['many-throws'], ex: [['1000 回投げて、620 回', '画びょうが、上を向いた回数'], ['$620 ÷ 1000 = 0.62$', '相対度数', 'histogram'], ['起こりやすさは、約 0.62', '回数を増やすと、ある値に近づく', 'percent']] },
  ]),

  ...of('j2', '中2', [
    { id: 'monomials', field: 'n', name: '式の計算', ask: '偶数と奇数を足すと、なぜいつも奇数？', code: 'A1', read: ['even-odd'], ex: [['$2m + (2n + 1)$', '偶数と奇数を、文字で書く', 'divisors'], ['$2m + 2n + 1$', 'かっこを外して、まとめる', 'expressions'], ['$2(m + n) + 1$', '2 × 整数 + 1 は、奇数', 'expressions']] },
    { id: 'simultaneous', field: 'n', name: '連立方程式', ask: '式が 2 つあると、なぜ答えが 1 つに決まる？', code: 'A2', read: ['crane-turtle'], ex: [['$x + y = 7$', 'つると亀の、頭の数', 'linear-equation'], ['$2x + 4y = 20$', '足の数', 'expressions'], ['$2y = 6$', '上の式を 2 倍して引き、文字を 1 つ消す', 'monomials'], ['$y = 3$, $x = 4$', '残った式を解く', 'linear-equation']] },
    { id: 'parallel-angles', field: 's', name: '平行線と角', ask: '影の角度から、なぜ地球の大きさが分かった？', code: 'B1', read: ['earth-size'], ex: [['同位角は等しい', '平行な 2 本の直線', 'parallel-quads'], ['$180° × (n − 2)$', '$n$ 角形の、内角の和', 'polygon-angles'], ['五角形なら 540°', '三角形 3 つ分', 'letters']] },
    { id: 'congruence-proof', field: 's', name: '合同と証明', ask: '見れば分かることを、なぜ証明する？', code: 'B2', read: ['why-prove'], ex: [['$AB ∥ DC$', '仮定。分かっていること'], ['$∠BAC = ∠DCA$', '平行線の錯角', 'parallel-angles'], ['$△ABC ≡ △CDA$', '1 組の辺と、その両端の角が等しい', 'congruent']], more: ['construction'] },
    { id: 'linear-function', field: 'c', name: '一次関数', ask: '傾きは、グラフのどこに見える？', code: 'C1', read: ['slope'], ex: [['$y = 2x + 3$', '比例に、3 を足した形', 'proportion-graph'], ['傾き 2', '$x$ が 1 増えると、$y$ は 2 増える', 'per-unit'], ['切片 3', '$x = 0$ のときの $y$', 'expressions']], more: ['simultaneous'] },
    { id: 'box-plot', field: 'd', name: '四分位範囲と箱ひげ図', ask: '箱の中に、なぜ約半分のデータが入る？', code: 'D1', read: ['half-box'], ex: [['小さい順に並べる', '11 人の記録', 'data-spread'], ['中央値は 24', '真ん中の値', 'data-spread'], ['四分位範囲 $30 − 18 = 12$', '真ん中の約半分が入る幅', 'histogram']] },
    { id: 'probability', field: 'd', name: '確率', ask: '2 つのさいころで、7 がいちばん出やすいのは、なぜ？', code: 'D2', read: ['two-dice'], ex: [['$6 × 6 = 36$ 通り', '2 つのさいころの、目の出方', 'arrangements'], ['合計 7 は 6 通り', '表にして数える', 'two-way-table'], ['${6|36} = {1|6}$', 'どの目も、同じように出るとき', 'fraction-equal']], more: ['frequency-probability'] },
  ]),

  ...of('j3', '中3', [
    { id: 'square-root', field: 'n', name: '平方根', ask: '$√2$ は、なぜ分数で書けない？', code: 'A1', read: ['root-two'], ex: [['面積 2 の正方形の 1 辺', '2 乗すると 2 になる数', 'area'], ['$√2 = 1.414…$', '終わらない小数', 'decimal-times'], ['$√12 = 2√3$', '$12 = 2^2 × 3$', 'primes']], more: ['negative'] },
    { id: 'expand-factor', field: 'n', name: '展開と因数分解', ask: '$(a + b)^2$ は、なぜ $a^2 + b^2$ ではない？', code: 'A2', read: ['square-tiles'], ex: [['$(x + 2)(x + 3)$', 'たてと横の長さ', 'area'], ['$x^2 + 5x + 6$', '4 つの長方形の和', 'monomials'], ['足して 5、掛けて 6', '2 と 3 が見つかれば、元に戻せる', 'divisors']] },
    { id: 'quadratic-equation', field: 'n', name: '二次方程式', ask: '解の公式は、どこから来た？', code: 'A3', read: ['complete-square'], ex: [['$x^2 + 5x + 6 = 0$', '右辺を 0 にする', 'linear-equation'], ['$(x + 2)(x + 3) = 0$', '因数分解', 'expand-factor'], ['$x = −2$, $x = −3$', 'どちらかが 0 なら、積は 0', 'negative']], more: ['square-root'] },
    { id: 'similar', field: 's', name: '相似な図形', ask: '長さが 2 倍だと、なぜ面積は 4 倍？', code: 'B1', read: ['square-cube'], ex: [['相似比 $2 : 3$', '対応する辺の比', 'scale-drawing'], ['面積の比 $4 : 9$', 'たても横も変わる', 'area-triangle'], ['体積の比 $8 : 27$', '高さも変わる', 'volume-prism']], more: ['congruence-proof'] },
    { id: 'inscribed-angle', field: 's', name: '円周角', ask: '円周のどこから見ても、なぜ角度が同じ？', code: 'B2', read: ['best-seat'], ex: [['中心角 100°', '弧の両端と、円の中心', 'circle-sphere'], ['二等辺三角形が 2 つ', '半径は、どれも同じ長さ', 'isosceles'], ['円周角 50°', '外角の性質で、中心角の半分', 'parallel-angles']], more: ['congruence-proof'] },
    { id: 'pythagoras', field: 's', name: '三平方の定理', ask: '$a^2 + b^2 = c^2$ は、なぜ成り立つ？', code: 'B3', read: ['pythagoras'], ex: [['$3^2 + 4^2 = 25$', '直角をはさむ 2 辺の上の、正方形', 'area'], ['$c^2 = 25$', '斜辺の上の、正方形', 'expand-factor'], ['$c = 5$', '2 乗して 25 になる、正の数', 'square-root']], more: ['congruence-proof'] },
    { id: 'square-function', field: 'c', name: '関数 $y = ax^2$', ask: '坂を転がる球は、なぜだんだん速くなる？', code: 'C1', read: ['falling'], ex: [['$y = 2x^2$', '$x$ の 2 乗に比例', 'proportion-graph'], ['$x$ が 3 倍なら、$y$ は 9 倍', '$3^2 = 9$'], ['変化の割合は、場所で変わる', '一次関数とのちがい', 'linear-function']] },
    { id: 'sampling', field: 'd', name: '標本調査', ask: 'スープの味見は、なぜ一さじで足りる？', code: 'D1', read: ['soup'], ex: [['200 匹に印を付けて放す', '印のある魚の割合を作る'], ['次に取った 50 匹のうち、4 匹に印', '標本での割合', 'frequency-probability'], ['$200 × 50 ÷ 4 = 2500$ 匹', '比で、全体を見積もる', 'ratio']], more: ['probability'] },
  ]),

  ...of('m1', '数I', [
    { id: 'real-numbers', field: 'n', name: '実数と式の計算', ask: '数直線は、数ですき間なくうまる？', code: '1', read: ['gapless'], ex: [['${1|√3 − √2}$', '分母に根号がある', 'square-root'], ['$(√3 − √2)(√3 + √2) = 1$', '和と差の積の公式', 'expand-factor'], ['$= √3 + √2$', '分母の有理化', 'fraction-equal']] },
    { id: 'sets-logic', field: 'n', name: '集合と命題', ask: '「逆」は、なぜ正しいとは限らない？', code: '1', read: ['converse'], ex: [['6 の倍数の集まり $A$', '集まりに名前を付ける', 'divisors'], ['$A ⊂ B$ ($B$ は 3 の倍数)', '6 の倍数なら、3 の倍数', 'congruence-proof'], ['逆は正しくない', '反例は 9', 'congruence-proof']] },
    { id: 'inequality', field: 'n', name: '一次不等式', ask: 'マイナスを掛けると、なぜ不等号の向きが変わる？', code: '1', read: ['flip-sign'], ex: [['$−2x + 3 > 7$', '等号の代わりに、不等号', 'linear-equation'], ['$−2x > 4$', '両辺から 3 を引く', 'linear-equation'], ['$x < −2$', '負の数で割ると、大小が入れかわる', 'negative']] },
    { id: 'trig-ratio', field: 's', name: '三角比', ask: '三角形の大きさが変わっても、sin はなぜ同じ？', code: '2', read: ['sine-word'], ex: [['$sin 30° = {1|2}$', '高さ ÷ 斜辺', 'similar'], ['$20 × {1|2} = 10$ m', '20 m の坂を上ったときの高さ', 'fraction-times'], ['$sin^2 θ + cos^2 θ = 1$', '三平方の定理', 'pythagoras']] },
    { id: 'sine-cosine-rule', field: 's', name: '正弦定理と余弦定理', ask: '直角が無い三角形では、三平方の定理はどう変わる？', code: '2', read: ['cosine-rule'], ex: [['$a^2 = b^2 + c^2$', '直角三角形なら、ここまで', 'pythagoras'], ['$− 2bc cos A$', '直角からのずれを直す', 'trig-ratio'], ['$a = √7$', '$b = 3$, $c = 2$, $A = 60°$ のとき', 'square-root']], more: ['inscribed-angle'] },
    { id: 'quadratic-graph', field: 'c', name: '二次関数のグラフ', ask: '平方完成すると、なぜ頂点が分かる？', code: '3', read: ['vertex'], ex: [['$y = x^2 − 4x + 7$', 'もとの式', 'square-function'], ['$y = (x − 2)^2 + 3$', '平方完成', 'quadratic-equation'], ['頂点 $(2, 3)$、最小値 3', '2 乗は、0 より小さくならない', 'expand-factor']] },
    { id: 'quadratic-inequality', field: 'c', name: 'グラフと二次不等式', ask: 'グラフを見ると、なぜ不等式が解ける？', code: '3', read: ['above-below'], ex: [['$x^2 − 5x + 6 < 0$', 'グラフが $x$ 軸より下', 'quadratic-graph'], ['$x = 2, 3$', '$x$ 軸との交点', 'quadratic-equation'], ['$2 < x < 3$', '2 つの交点の間', 'inequality']] },
    { id: 'variance-correlation', field: 'd', name: '分散と相関', ask: 'ちらばりは、なぜ 2 乗して平均する？', code: '4', read: ['why-square'], ex: [['2, 4, 6 の平均は 4', 'まず、平均を出す', 'average'], ['$(4 + 0 + 4) ÷ 3 = {8|3}$', '差の 2 乗を平均する。分散', 'box-plot'], ['標準偏差 $√{{8|3}}$', 'もとの単位に戻す', 'square-root']] },
    { id: 'hypothesis-first', field: 'd', name: '仮説検定の考え方', ask: '偶然かどうかを、どうやって決める？', code: '4', read: ['tea-lady'], ex: [['10 回中 9 回、表', 'このコインは、かたよっている？'], ['公平なら、9 回以上は約 1%', '公平だと仮定して、確率を出す', 'probability'], ['めったに起きない', '仮定を疑う', 'sampling']] },
  ]),

  ...of('ma', '数A', [
    { id: 'figure-properties', field: 's', name: '三角形と円の性質', ask: '重心は、なぜ $2 : 1$ の所にある？', code: '1', read: ['centroid'], ex: [['中線が 1 点で交わる', 'その点が重心', 'congruence-proof'], ['$AG : GM = 2 : 1$', '小さい三角形との相似', 'similar'], ['$PA × PB = PC × PD$', '円の 2 本の弦。これも相似から', 'inscribed-angle']] },
    { id: 'permutations', field: 'd', name: '順列と組合せ', ask: '選ぶだけなら、なぜ並べ方で割る？', code: '2', read: ['divide-order'], ex: [['$5 × 4 × 3 = 60$', '5 人から 3 人を並べる', 'arrangements'], ['$3 × 2 × 1 = 6$', '同じ 3 人の、並べ方', 'arrangements'], ['$60 ÷ 6 = 10$', '選び方は 10 通り', 'division']], more: ['sets-logic'] },
    { id: 'probability-laws', field: 'd', name: '確率と期待値', ask: '検査で陽性でも、病気とは限らないのは、なぜ？', code: '2', read: ['bayes'], ex: [['${3|10} × {2|9}$', '1 本目も 2 本目も当たり', 'probability'], ['$= {1|15}$', '続けて起こる確率は、掛ける', 'fraction-times'], ['$100 × {3|10} = 30$ 円', '当たりが 100 円のくじの、期待値', 'average']], more: ['permutations'] },
    { id: 'euclid-base', field: 'n', name: '互除法と 2 進法', ask: 'わり算をくり返すと、なぜ最大公約数が出る？', code: '3', read: ['euclid'], ex: [['$84 ÷ 36 = 2$ あまり 12', '大きい数を、小さい数で割る', 'division'], ['$36 ÷ 12 = 3$ あまり 0', '割った数を、余りで割る', 'division'], ['最大公約数は 12', '余りが 0 になったときの、割る数', 'divisors']], more: ['primes'] },
  ]),

  ...of('m2', '数II', [
    { id: 'polynomials', field: 'n', name: '二項定理と式のわり算', ask: '$(a + b)^3$ の 1・3・3・1 は、どこから来る？', code: '1', read: ['pascal'], ex: [['$(a + b)^3$', '3 つのかっこから、1 つずつ選ぶ', 'expand-factor'], ['$_3C_1 = 3$', '$b$ を 1 回選ぶ、選び方', 'permutations'], ['$a^3 + 3a^2b + 3ab^2 + b^3$', '係数は、選び方の数', 'real-numbers']] },
    { id: 'complex-numbers', field: 'n', name: '複素数と方程式', ask: '2 乗して −1 になる数は、なぜ要る？', code: '1', read: ['imaginary'], ex: [['$x^2 + 2x + 5 = 0$', '解の公式を使う', 'quadratic-equation'], ['$√{−16} = 4i$', '$i^2 = −1$ と決める', 'square-root'], ['$x = −1 ± 2i$', '実数ではない、2 つの解', 'real-numbers']], more: ['polynomials'] },
    { id: 'line-circle', field: 's', name: '直線と円の方程式', ask: '円を、なぜ式で書ける？', code: '2', read: ['descartes'], ex: [['$(x − 2)^2 + (y − 1)^2$', '点 $(2, 1)$ からの距離の 2 乗', 'pythagoras'], ['$= 9$', '距離が、いつも 3', 'circle-sphere'], ['直線 $y = x$ との交点', '連立方程式を解く', 'linear-function']] },
    { id: 'locus-region', field: 's', name: '軌跡と領域', ask: '2 点から同じ距離の点を集めると、何になる？', code: '2', read: ['locus'], ex: [['$PA = PB$', '条件を、式にする', 'line-circle'], ['垂直二等分線', '条件に合う点の集まり', 'construction'], ['$y > x + 1$', '直線の上側の領域', 'inequality']] },
    { id: 'exponential', field: 'c', name: '指数関数', ask: '2 の 0 乗は、なぜ 1？', code: '3', read: ['power-zero'], ex: [['$2^3 = 8$, $2^2 = 4$, $2^1 = 2$', '1 つ減るごとに、半分', 'primes'], ['$2^0 = 1$, $2^{−1} = {1|2}$', '同じ決まりを続ける', 'fraction-times'], ['$y = 2^x$ のグラフ', '右へ 1 進むごとに 2 倍', 'square-function']], more: ['square-root'] },
    { id: 'logarithm', field: 'c', name: '対数関数', ask: '対数は、何のために作られた？', code: '3', read: ['napier'], ex: [['$2^5 = 32$', '2 を何乗すると 32？', 'exponential'], ['$log_2 32 = 5$', 'その「何乗」が、対数'], ['$log_2 (4 × 8) = 2 + 3$', 'かけ算が、たし算になる', 'exponential']] },
    { id: 'trig-functions', field: 'c', name: '三角関数', ask: '角度を、なぜ π で表す？', code: '4', read: ['radian'], ex: [['$60° = {π|3}$', '半径 1 の円の、弧の長さ', 'pi'], ['$sin {π|3} = {√3|2}$', '円の上の点の、高さ', 'trig-ratio'], ['$y = sin x$ のグラフ', '$2π$ ごとに、同じ形をくり返す', 'quadratic-graph']] },
    { id: 'addition-theorem', field: 'c', name: '加法定理と合成', ask: '三角比の表は、計算機の無い時代にどう作った？', code: '4', read: ['chord-table'], ex: [['$sin 75° = sin(45° + 30°)$', '知っている角に分ける', 'trig-ratio'], ['$sin 45° cos 30° + cos 45° sin 30°$', '加法定理', 'trig-functions'], ['${√6 + √2|4}$', '根号の計算', 'real-numbers']] },
    { id: 'derivative-first', field: 'c', name: '微分の考え', ask: '一瞬の速さは、どう測る？', code: '5', read: ['instant-speed'], ex: [['${f(x + h) − f(x)|h}$', '平均の変化の割合', 'linear-function'], ['$h → 0$', '区間を、限りなく短くする', 'per-unit'], ['$(x^3)′ = 3x^2$', '接線の傾き', 'polynomials']], more: ['quadratic-graph'] },
    { id: 'integral-first', field: 'c', name: '積分の考え', ask: '微分の逆で、なぜ面積が出る？', code: '5', read: ['area-grows'], ex: [['$(x^3)′ = 3x^2$', '微分を、逆にたどる', 'derivative-first'], ['$∫_0^2 3x^2 dx$', '細い長方形を、全部足した面積', 'rough-area'], ['$2^3 − 0^3 = 8$', '端の値の差', 'derivative-first']] },
  ]),

  ...of('mb', '数B', [
    { id: 'sequences', field: 'n', name: '等差数列と等比数列', ask: '1 から 100 までを、なぜすぐに足せる？', code: '1', read: ['gauss-sum'], ex: [['2, 5, 8, 11, …', '3 ずつ増える', 'linear-function'], ['$a_n = 2 + 3(n − 1)$', '$n$ 番目を、式にする', 'expressions'], ['10 番目までの和は 155', '両端を足して、半分。台形の面積と同じ形', 'area-triangle']], more: ['exponential'] },
    { id: 'recurrence-induction', field: 'n', name: '漸化式と数学的帰納法', ask: 'ドミノ倒しで、なぜ全部が証明できる？', code: '1', read: ['domino', 'fibonacci'], ex: [['$a_1 = 1$', '最初の値', 'sequences'], ['$a_{n+1} = 2a_n + 1$', '前の数から、次を決める', 'linear-function'], ['$a_n = 2^n − 1$', '1, 3, 7, 15, …', 'exponential']] },
    { id: 'distributions', field: 'd', name: '確率分布と正規分布', ask: 'ばらばらに落ちた玉が、なぜ釣り鐘の形に積もる？', code: '2', read: ['bell'], ex: [['$_{10}C_5 ({1|2})^{10}$', '10 回中 5 回、表が出る確率', 'probability-laws'], ['平均 5、標準偏差は約 1.58', '$√{10 × {1|2} × {1|2}}$', 'variance-correlation'], ['正規分布に近づく', '回数を増やすと、釣り鐘の形', 'histogram']], more: ['polynomials'] },
    { id: 'inference', field: 'd', name: '推定と仮説検定', ask: '1000 人に聞くだけで、なぜ全体が分かる？', code: '2', read: ['margin'], ex: [['400 人中 240 人', '標本では 0.6', 'sampling'], ['$1.96 × √{{0.6 × 0.4|400}}$', '正規分布で、95% が入る幅', 'distributions'], ['0.552 以上 0.648 以下', '95% の信頼区間', 'hypothesis-first']] },
    { id: 'math-society', field: 'c', name: '数学と社会生活', ask: '複利は、なぜ急に増える？', code: '3', read: ['compound'], ex: [['100 万円 × 1.05', '1 年後は 105 万円', 'percent'], ['$× 1.05^{14}$', '14 年続けて掛ける', 'sequences'], ['約 198 万円', 'およそ 2 倍。$72 ÷ 5 = 14.4$', 'logarithm']] },
  ]),

  ...of('m3', '数III', [
    { id: 'limits', field: 'c', name: '数列の極限と無限級数', ask: '$0.999…$ は、なぜ 1？', code: '1', read: ['zeno'], ex: [['$0.9 + 0.09 + 0.009 + …$', '等比数列を、限りなく足す', 'sequences'], ['$({1|10})^n → 0$', '掛けるたびに、0 に近づく', 'exponential'], ['${0.9|1 − 0.1} = 1$', '無限等比級数の和', 'fraction-times']] },
    { id: 'function-limits', field: 'c', name: '関数の極限と逆関数', ask: '${sin x|x}$ は、$x$ が 0 に近いと、なぜ 1？', code: '1', read: ['squeeze'], ex: [['$lim_{x→0} {sin 3x|x}$', '0 ÷ 0 の形', 'trig-functions'], ['$3 × {sin 3x|3x}$', '知っている形を作る', 'limits'], ['$= 3$', '${sin θ|θ}$ は 1 に近づく']], more: ['proportion-graph', 'logarithm'] },
    { id: 'derivatives', field: 'c', name: 'いろいろな関数の微分', ask: '$e^x$ は、なぜ微分しても変わらない？', code: '2', read: ['number-e', 'curve-bend'], ex: [['$(x^2 sin x)′$', '2 つの関数の積', 'derivative-first'], ['$2x sin x + x^2 cos x$', '片方ずつ微分して、足す', 'function-limits'], ['$(e^x)′ = e^x$', '接線の傾きが、いつも自分の高さ', 'exponential']], more: ['addition-theorem'] },
    { id: 'derivative-use', field: 'c', name: 'グラフの形と微分', ask: 'カーブの曲がり方が変わる所は、どう見つける？', code: '2', read: ['curve-bend'], ex: [['$f′(x) = 0$', '山か谷の、候補', 'derivatives'], ['$f″(x) = 0$', '曲がり方が変わる所の、候補', 'derivatives'], ['増減表', '符号から、グラフの形が分かる', 'quadratic-inequality']] },
    { id: 'integrals', field: 'c', name: 'いろいろな積分', ask: '置きかえると、なぜ積分が解ける？', code: '3', read: ['substitution'], ex: [['$∫_0^1 2x(x^2 + 1)^3 dx$', '合成関数の形', 'integral-first'], ['$t = x^2 + 1$, $dt = 2x dx$', 'ひとかたまりを $t$ と置く', 'derivatives'], ['$∫_1^2 t^3 dt = {15|4}$', '範囲も $t$ に直す', 'integral-first']] },
    { id: 'integral-use', field: 's', name: '面積・体積・長さ', ask: '球の体積は、なぜ ${4|3}πr^3$？', code: '3', read: ['sphere'], ex: [['$π(r^2 − x^2)$', '高さ $x$ で切った、円の面積', 'pythagoras'], ['$∫_{−r}^r π(r^2 − x^2) dx$', 'うすい円板を、全部足す', 'integrals'], ['${4|3}πr^3$', '球の体積', 'solids']] },
  ]),

  ...of('mc', '数C', [
    { id: 'vectors', field: 's', name: '平面のベクトル', ask: '矢印を、なぜたし算できる？', code: '1', read: ['arrows'], ex: [['$~a = (3, 1)$', '右へ 3、上へ 1', 'position'], ['$~a + ~b = (4, 3)$', '$~b = (1, 2)$。成分ごとに足す', 'negative'], ['$|~a + ~b| = 5$', '矢印の長さ', 'pythagoras']], more: ['line-circle'] },
    { id: 'dot-product', field: 's', name: '内積と空間のベクトル', ask: '内積が 0 なら、なぜ垂直？', code: '1', read: ['dot'], ex: [['$2 × 3 + 1 × (−6) = 0$', '$~a = (2, 1)$ と $~b = (3, −6)$ の内積', 'vectors'], ['$|~a||~b| cos θ$', '長さと、間の角で書いた内積', 'sine-cosine-rule'], ['垂直', '$cos θ = 0$ になるのは、90° のとき', 'trig-ratio']] },
    { id: 'conics', field: 's', name: '放物線・楕円・双曲線', ask: '惑星の道は、なぜ円ではなく楕円？', code: '2', read: ['ellipse'], ex: [['$PF + PF′ = 10$', '2 点からの距離の和が、一定', 'locus-region'], ['${x^2|25} + {y^2|9} = 1$', '式にした楕円', 'line-circle'], ['焦点 $(±4, 0)$', '$25 − 9 = 16$', 'pythagoras']] },
    { id: 'parametric-polar', field: 's', name: '媒介変数と極座標', ask: '車輪の 1 点は、どんな線をかく？', code: '2', read: ['cycloid'], ex: [['$x = θ − sin θ$', '車輪が進んだ長さから、ずれを引く', 'trig-functions'], ['$y = 1 − cos θ$', '地面からの高さ', 'trig-functions'], ['サイクロイド', '$θ$ を動かすと、曲線になる']], more: ['conics'] },
    { id: 'complex-plane', field: 'n', name: '複素数平面', ask: '$i$ を掛けると、なぜ 90 度回る？', code: '2', read: ['turn-90'], ex: [['$3 + 2i$', '点 $(3, 2)$ として置く', 'complex-numbers'], ['$i(3 + 2i) = −2 + 3i$', '掛けると、90° 回った点になる', 'vectors'], ['$(cos θ + i sin θ)^n$', '$n$ 倍の角になる。ド・モアブルの定理', 'addition-theorem']] },
    { id: 'matrix-graph', field: 'n', name: '行列とグラフ', ask: '全部の橋を 1 回ずつ渡る道は、なぜ無い？', code: '3', read: ['bridges'], ex: [['駅を点、線路を線にする', 'つながりだけを残す', 'arrangements'], ['つながれば 1、無ければ 0', '数を、表の形に並べる', 'two-way-table'], ['掛けると、2 回で行ける道の数', '行と列の、内積', 'dot-product']] },
  ]),

  ...of('uc', '', [
    { id: 'covariance', field: 'd', name: '共分散と和の分散', ask: '2 つを足したときの揺れは、なぜたし算にならない？', read: ['adding-spread'], ex: [['標準偏差が 3 と 4', '足す前の、それぞれの散らばり', 'variance-correlation'], ['$3^2 + 4^2 + 2s_{xy}$', '和の分散。$s_{xy}$ は共分散で、一緒に動く度合い'], ['$s_{xy} = 0$ なら $√{25} = 5$', '関係が無ければ、7 より小さい 5 になる', 'distributions']] },
    { id: 'clt', field: 'd', name: '大数の法則と中心極限定理', ask: '平均を集めると、なぜいつも釣り鐘の形になる？', read: ['averages-bell'], ex: [['さいころ 1 個の目', '1 から 6 まで、同じ高さの平らな分布', 'distributions'], ['さいころ 10 個の平均', '3.5 の近くに集まり、釣り鐘の形に近づく'], ['$1.71 ÷ √{10} ≒ 0.54$', '平均の揺れは、個数の平方根で割った大きさ', 'inference']] },
    { id: 't-test', field: 'd', name: 't 分布と t 検定', ask: 'データが 5 個しか無いとき、どこまで言える？', read: ['small-sample'], ex: [['5 個の平均 52、標準偏差 3', '手もとのデータだけから出した値'], ['${52 − 50|3 ÷ √5} ≒ 1.49$', '50 からのずれを、平均の揺れで割る', 'clt'], ['2.78 より小さい', '5 個のときの線は、正規分布の 1.96 よりきびしい']] },
    { id: 'p-value', field: 'd', name: 'p 値と 2 種類のまちがい', ask: '「p 値が 0.03」は、何が 3% という意味？', read: ['p-meaning'], ex: [['公平なコインだと仮定する', '「かたよりは無い」から始める', 'hypothesis-first'], ['10 回中 9 回が表で、$p = {22|1024}$', '仮定が正しいとき、同じか、それよりかたよった結果が出る確率'], ['$0.021 < 0.05$', '有意水準と比べて、判断する', 'inference']] },
    { id: 'multiple-testing', money: true, field: 'd', name: '多重検定', ask: '20 個の決まりを試すと、なぜ 1 つは「当たり」が出る？', read: ['twenty-tries'], ex: [['1 つにつき 5%', '効き目が無くても「有意」になる割合', 'p-value'], ['$0.95^{20} ≒ 0.36$', '結果がたがいに関係しないとき、20 個ともまちがえない確率', 'probability-laws'], ['$1 − 0.36 = 0.64$', 'どれか 1 つは「当たり」に見える確率']] },
    { id: 'regression', field: 'd', name: '回帰直線', ask: '点の並びに、いちばん合う直線は、どう決める？', read: ['best-line'], ex: [['$(1, 2)$, $(2, 3)$, $(3, 7)$', '1 本の直線には並ばない 3 点', 'variance-correlation'], ['$0.5^2 + 1^2 + 0.5^2 = 1.5$', '直線からのたてのずれの 2 乗の和。これをいちばん小さくする'], ['$y = 2.5x − 1$', '回帰直線。平均の点 $(2, 4)$ を通る', 'linear-function']] },
    { id: 'bayes-update', field: 'd', name: 'ベイズ推定', ask: '証拠が 1 つ増えるたびに、確からしさはどう変わる？', read: ['belief-update'], ex: [['袋 A は赤 3 個と白 1 個、袋 B は赤 1 個と白 3 個', 'どちらの袋か分からないので、はじめは ${1|2}$ ずつ'], ['赤が出た。A の確率は ${3|4}$', '条件付き確率', 'probability-laws'], ['戻してもう 1 回、赤。A の確率は ${9|10}$', '${3|4}$ を次の始まりにして、同じ計算をする']] },
    { id: 'poisson', field: 'd', name: 'ポアソン分布と指数分布', ask: 'めったに起きないことの回数を、どう見積もる？', read: ['rare-events'], ex: [['1 時間に、平均 2 件の電話', 'いつ来るかは分からず、たがいに関係が無い'], ['1 時間を $n$ 等分し、1 区切りで来る確率を ${2|n}$ とする', '細かく分けると、1 区切りに 2 件入ることは、ほとんど無い。二項分布で数えられる', 'distributions'], ['$(1 − {2|n})^n → e^{−2} ≒ 0.135$', '1 件も来ない確率。区切りを、限りなく細かくした値', 'limits'], ['1 時間より長く待つ確率も、約 0.135', '次の 1 件までの待ち時間は、指数分布になる']] },
    { id: 'chi-square', field: 'd', name: 'カイ二乗検定', ask: 'さいころの目のかたよりは、どこまでなら偶然？', read: ['fair-dice'], ex: [['60 回振って、4, 8, 9, 11, 12, 16 回', '公平なさいころなら、どの目も 10 回が目安'], ['${6^2 + 2^2 + 1^2 + 1^2 + 2^2 + 6^2|10} = 8.2$', '目安とのずれを 2 乗し、目安で割って足す。カイ二乗の値'], ['8.2 は、11.07 より小さい', '公平でも、5% は 11.07 を超える。8.2 は、偶然でも出る大きさ', 'p-value']] },
    { id: 'mle', field: 'd', name: '最尤推定', ask: 'データにいちばん合う数を、どう選ぶ？', read: ['most-likely'], ex: [['10 回投げて、表が 7 回', '表の出る確率 $p$ は、分からない'], ['$L(p) = p^7 (1 − p)^3$', '出たとおりの順番になる確率を、$p$ の関数と見る。尤度 (ゆうど)', 'distributions'], ['$p = 0.7$ で、いちばん大きい', '微分して 0 になる所。データにいちばん合う値として選ぶ', 'derivative-use']] },
    { id: 'bootstrap', field: 'd', name: 'ブートストラップとモンテカルロ法', ask: '1 組のデータだけで、なぜ誤差まで分かる？', read: ['draw-again'], ex: [['5 個のデータ 8, 10, 12, 15, 25', '平均は 14。取り直したら、どれくらい変わる？'], ['5 個から、戻しながら 5 個を引き直す', 'データを、もとの集まりの代わりに使う', 'sampling'], ['引き直すたびに、平均を出す', 'たくさん集めた平均の標準偏差は、約 2.7。これが誤差の見積もり', 'clt']] },
    { id: 'multiple-regression', field: 'd', name: '重回帰', ask: '2 つの原因が混ざっているとき、どう分けて測る？', read: ['two-causes'], ex: [['平日は 20 度で 40 個、22 度で 44 個', '売れた数。1 度で 2 個ずつ増える', 'regression'], ['休日は 28 度で 76 個、30 度で 80 個', '休日だけを見ても、1 度で 2 個ずつ'], ['$y = 2x_1 + 20x_2$', '$x_1$ は気温、$x_2$ は休日なら 1、平日なら 0。係数は、連立方程式で決まる', 'simultaneous'], ['気温だけで直線を引くと、傾きは約 4.4', '休日の分が、気温の分に混ざる']] },
    { id: 'causality', field: 'd', name: '相関と因果', ask: 'どの組でも勝つのに、合わせると負けるのは、なぜ？', read: ['lose-in-total'], ex: [['やさしい問題の正答率は、A さん 90%、B さん 80%', 'A さんは 20 問中 18 問、B さんは 80 問中 64 問', 'percent'], ['難しい問題は、A さん 30%、B さん 20%', 'A さんは 80 問中 24 問、B さんは 20 問中 4 問', 'two-way-table'], ['合わせると、A さん 42%、B さん 68%', 'A さんは、難しい問題を多く解いている'], ['難しさが、どちらにも関わっている', '差が出ても、それだけでは原因は決められない', 'variance-correlation']] },
  ]),

  ...of('ub', '', [
    { id: 'matrix-map', field: 'n', name: '行列と線形変換', ask: '行列を掛けると、図形はどう動く？', read: ['grid-moves'], ex: [['$[2 1; 0 1][1; 0] = [2; 0]$', '行と列を順に掛けて足す。$(1, 0)$ は $(2, 0)$ へ動く', 'matrix-graph'], ['$[2 1; 0 1][0; 1] = [1; 1]$', '$(0, 1)$ は $(1, 1)$ へ動く。矢印の行き先は、行列の列に並んでいる', 'vectors'], ['正方形は、平行四辺形になる', 'ほかの点の行き先も、この 2 つの矢印から決まる']] },
    { id: 'determinant', field: 'n', name: '行列式', ask: '行列式は、なぜ面積の倍率になる？', read: ['area-scale'], ex: [['$A = [3 1; 1 2]$', '$(1, 0)$ は $(3, 1)$ へ、$(0, 1)$ は $(1, 2)$ へ動く', 'matrix-map'], ['$det A = 3 × 2 − 1 × 1 = 5$', '行列式。ななめに掛けて、引く'], ['面積 1 の正方形が、面積 5 になる', 'どの図形も、面積は 5 倍']] },
    { id: 'elimination', field: 'n', name: '掃き出し法', ask: '文字が 10 個ある連立方程式を、どう解く？', read: ['ten-unknowns'], ex: [['$x + 2y = 5$ と $3x + 4y = 11$', '文字が 2 つの連立方程式', 'simultaneous'], ['$[1 2 5; 3 4 11]$', '係数と右辺の数だけを、行列に並べる', 'matrix-graph'], ['$[1 2 5; 0 −2 −4]$', '2 行目から 1 行目の 3 倍を引くと、$x$ が消える'], ['$y = 2$、$x = 1$', '下の行から順に、答えが決まる']] },
    { id: 'inverse-matrix', field: 'n', name: '逆行列', ask: '元に戻せない行列があるのは、なぜ？', read: ['no-way-back'], ex: [['$[2 1; 1 1][x; y] = [5; 3]$', '連立方程式は、1 つの行列の式で書ける', 'elimination'], ['$[x; y] = [1 −1; −1 2][5; 3] = [2; 1]$', '逆行列を掛けると、元の $x$ と $y$ に戻る'], ['$[2 4; 1 2]$ の行列式は 0', '面積が 0 につぶれるので、元に戻せない。逆行列は無い', 'determinant']] },
    { id: 'independence', field: 's', name: '一次独立と次元', ask: '矢印が 3 本あっても、平面から出られないのは、なぜ？', read: ['three-arrows'], ex: [['$~a = (1, 0, 1)$ と $~b = (0, 1, 1)$', '向きのちがう 2 本の矢印。1 つの平面を作る', 'dot-product'], ['$~c = 2~a − ~b = (2, −1, 1)$', 'ほかの 2 本から作れる矢印は、同じ平面から出られない'], ['3 本を並べて掃き出すと、1 行が 0 になる', '残るのは 2 行。次元は 2', 'elimination']] },
    { id: 'eigen', field: 'n', name: '固有値と固有ベクトル', ask: '何度掛けても、向きの変わらない矢印があるのは、なぜ？', read: ['same-direction'], ex: [['$[2 1; 1 2][1; 1] = 3[1; 1]$', '$(1, 1)$ は、向きを変えずに 3 倍になる。3 が固有値'], ['$(2 − λ)^2 − 1 = 0$', '固有値 $λ$ は、行列式が 0 になる条件から求める', 'determinant'], ['$λ = 1, 3$', '向きの変わらない矢印は、2 つの方向にある']] },
    { id: 'projection', field: 's', name: '射影と最小二乗法', ask: 'いちばん近い点を探すと、なぜ直角が出る？', read: ['right-angle'], ex: [['点 $(3, 1)$ から、原点を通る向き $(1, 1)$ の直線へ', 'いちばん近い点を探す'], ['${3 × 1 + 1 × 1|1^2 + 1^2} = 2$', '内積で、直線の上をどこまで進むかが決まる', 'dot-product'], ['近い点は $(2, 2)$、残りは $(1, −1)$', '残りの矢印は、直線と直角'], ['回帰直線も、同じ直角から決まる', '直角の条件は、連立方程式になる', 'regression']], more: ['inverse-matrix'] },
    { id: 'pca', field: 'd', name: '主成分分析', ask: 'たくさんの数字を、なぜ 1 本の軸にまとめられる？', read: ['one-new-axis'], ex: [['数学と理科の点。分散はどちらも 5、共分散は 4', '片方が高い人は、もう片方も高いことが多い', 'covariance'], ['$[5 4; 4 5][1; 1] = 9[1; 1]$', '$(1, 1)$ の向きの分散が、いちばん大きい 9', 'eigen'], ['$9 ÷ (9 + 1) = 0.9$', '散らばりの 90% が、1 本の軸に残る']], more: ['projection'] },
    { id: 'markov', field: 'd', name: 'マルコフ連鎖', ask: '明日が今日だけで決まるなら、ずっと先はどうなる？', read: ['weather-tomorrow'], ex: [['晴れの次の日は 80%、雨の次の日は 40% で晴れ', '明日の確率は、今日の天気だけで決まるとする', 'probability-laws'], ['$[0.8 0.4; 0.2 0.6][1; 0] = [0.8; 0.2]$', '今日が晴れなら、明日は晴れ 0.8、雨 0.2', 'matrix-map'], ['1 → 0.8 → 0.72 → 0.688 → …', '何日も先の、晴れの確率。今日が雨でも、同じ ${2|3}$ に近づく'], ['$[0.8 0.4; 0.2 0.6][2; 1] = [2; 1]$', '掛けても変わらない割合。固有値 1 の矢印', 'eigen']], more: ['recurrence-induction'] },
    { id: 'linear-programming', field: 'c', name: '線形計画法', ask: 'いちばん得な組み合わせは、なぜ角にある？', read: ['corner-wins'], ex: [['粉は 14 kg まで、作業は 18 時間まで', '$x + 2y ≤ 14$, $3x + 2y ≤ 18$, $x ≥ 0$, $y ≥ 0$ の範囲で選ぶ', 'locus-region'], ['$3x + 4y = k$ の直線を、右上へずらす', 'もうけ $k$ が同じ点は、1 本の直線に並ぶ'], ['最後に触れるのは、角 $(2, 6)$', '$3 × 2 + 4 × 6 = 30$。いちばん大きい', 'simultaneous']] },
  ]),

  ...of('ua', '', [
    { id: 'taylor', field: 'c', name: 'テイラー展開', ask: '電卓は、sin をどうやって計算する？', read: ['sin-by-adding'], ex: [['$sin x ≒ x$', '0 の近くでは、接線とほとんど重なる', 'derivatives'], ['$sin x ≒ x − {x^3|6} + {x^5|120}$', '何度も微分した値まで合わせると、遠くまで重なる'], ['$0.5 − {0.5^3|6} + {0.5^5|120} ≒ 0.4794$', 'たし算とかけ算だけで出る。電卓の方法は、機種でちがう'], ['項を増やすと、ずれは 0 に近づく', '限りなく足した和が、$sin x$ と等しくなる', 'limits']] },
    { id: 'epsilon', field: 'c', name: 'ε-δ 論法', ask: '「限りなく近づく」を、どう言えば証明に使える？', read: ['how-close'], ex: [['$lim_{x→2} 3x = 6$', '$x$ が 2 に近づくと、$3x$ は 6 に近づく', 'function-limits'], ['6 とのずれを、0.03 より小さくしたい', '$x$ と 2 の差を、0.01 より小さくすればよい'], ['どんな $ε$ にも、$δ = {ε|3}$ と答える', '「どんな $ε$ にも、合う $δ$ がある」と言えれば、証明になる', 'sets-logic']] },
    { id: 'improper', field: 'c', name: '広義積分', ask: 'どこまでも続く図形の面積が、なぜ有限になる？', read: ['endless-area'], ex: [['$∫_1^b {1|x^2} dx = 1 − {1|b}$', '1 から $b$ までの面積', 'integrals'], ['$b → ∞$ で、面積は 1 に近づく', '図形は終わらないのに、面積は 1 を超えない', 'limits'], ['$∫_1^b {1|x} dx = log_e b$', 'こちらは限りなく増える。減る速さで、結果が分かれる']] },
    { id: 'ode', field: 'c', name: '微分方程式', ask: '冷めていくお茶の温度は、なぜ式で予想できる？', read: ['cooling-tea'], ex: [['部屋より 60 度高いお茶', '部屋との差が大きいほど、速く冷める'], ['$y′ = −0.1y$', '差 $y$ の減る速さは、差に比例する。微分の入った方程式', 'derivative-use'], ['$y = 60e^{−0.1t}$', '積分して、もとの関数を求める', 'integrals'], ['$60 × e^{−1} ≒ 22$', '10 分後の差は、約 22 度']] },
    { id: 'partial', field: 'c', name: '偏微分', ask: '山の斜面の傾きは、なぜ 1 つに決まらない？', read: ['hill-slope'], ex: [['$f = x^2 + 3xy$', '場所 $(x, y)$ ごとに、高さが決まる'], ['${∂f|∂x} = 2x + 3y$', '$y$ を止めて、$x$ だけで微分する', 'derivative-use'], ['${∂f|∂y} = 3x$', '$x$ を止めて、$y$ だけで微分する'], ['$(1, 1)$ での勾配は $(5, 3)$', '2 つを並べた矢印。いちばん急に上がる向き', 'dot-product']] },
    { id: 'gradient', field: 'c', name: '勾配降下法', ask: 'AI は、まちがいの少ないほうへ、どう進む？', read: ['downhill'], ex: [['$5 − 0.1 × 10 = 4$', '$f = x^2$ の $x = 5$ での傾きは 10。下がる向きへ、傾きの 0.1 倍だけ進む', 'partial'], ['5 → 4 → 3.2 → 2.56', '坂がゆるくなると、進む幅も小さくなる'], ['ずれの 2 乗の和を、小さくする', '回帰直線も、この方法で求められる', 'regression']] },
    { id: 'lagrange', field: 'c', name: 'ラグランジュの未定乗数法', ask: '使える量が決まっているとき、いちばん良い分け方は？', read: ['best-share'], ex: [['$x + 2y = 20$', '使える量の決まり。この直線の上だけで選ぶ', 'locus-region'], ['$xy$ を、いちばん大きくしたい', '直線が $xy$ の等高線に、ちょうど触れる所を探す'], ['$(y, x) = λ(1, 2)$', '触れる所では、2 つの勾配が同じ向きになる', 'gradient'], ['$x = 10$、$y = 5$', '$xy$ は、いちばん大きくて 50']] },
    { id: 'double-integral', field: 'c', name: '重積分', ask: '釣り鐘の曲線の式に、なぜ π が出る？', read: ['hidden-pi'], ex: [['$I = ∫_{−∞}^∞ e^{−x^2} dx$', '左右にどこまでも続く、釣り鐘の曲線の面積', 'improper'], ['$I^2 = ∬ e^{−x^2−y^2} dx dy$', '2 つ掛けると、山の体積になる', 'distributions'], ['$∫_0^∞ 2πr e^{−r^2} dr = π$', '山を、中心からの距離 $r$ ごとの筒に分けて足す', 'parametric-polar'], ['$I = √π$', '筒のまわりの長さ $2πr$ から、$π$ が出た']] },
    { id: 'newton', field: 'c', name: 'ニュートン法', ask: '$√2$ の小数は、どうすれば速く求められる？', read: ['tangent-steps'], ex: [['$x^2 − 2 = 0$ の、正の解が $√2$', '曲線 $y = x^2 − 2$ が、$x$ 軸を切る所', 'square-root'], ['$2 − {2|4} = 1.5$', '$x = 2$ での接線が、$x$ 軸を切る所。$x − {f(x)|f′(x)}$', 'derivative-use'], ['2 → 1.5 → 1.4167 → 1.41422', '近くまで来ると、合うけたの数が 1 回ごとに約 2 倍になる']] },
    { id: 'euler-formula', field: 'n', name: 'オイラーの公式', ask: '$e^{iπ} = −1$ は、どこから来る？', read: ['e-to-i-pi'], ex: [['$e^x = 1 + x + {x^2|2} + {x^3|6} + …$', '何度微分しても変わらない関数の、展開', 'taylor'], ['$e^{iθ} = 1 + iθ − {θ^2|2} − {iθ^3|6} + …$', '$x$ に $iθ$ を入れたものを、$e^{iθ}$ と決める。$i^2 = −1$ でまとめる', 'complex-plane'], ['$e^{iθ} = cos θ + i sin θ$', '$i$ の無い項は cos、付く項は sin の展開になる'], ['$θ = π$ で、$e^{iπ} = −1$', '半径 1 の円を、半周した所', 'trig-functions']] },
    { id: 'fourier', field: 'c', name: 'フーリエ級数', ask: 'かくかくした波を、なぜなめらかな波のたし算で書ける？', read: ['square-from-sines'], ex: [['$sin x + {1|3} sin 3x + {1|5} sin 5x + …$', '足すほど、段のある波に近づく。段のすぐ横だけは、はみ出しが残る', 'trig-functions'], ['$∫_0^{2π} sin x sin 3x dx = 0$', 'ちがう波を掛けて積分すると 0。直角の矢印の内積と同じ', 'integrals'], ['波を 1 つ掛けて積分すると、その波の大きさが出る', 'ほかの波は 0 になって消える。射影と同じ計算', 'projection']] },
  ]),

  ...of('ud', '', [
    { id: 'modular', field: 'n', name: '合同式', ask: '100 日後の曜日は、なぜ余りだけで分かる？', read: ['hundred-days'], ex: [['$100 = 7 × 14 + 2$', '14 週と 2 日', 'euclid-base'], ['$100 ≡ 2 (mod 7)$', '7 で割った余りが同じ、という記号'], ['$100 × 100 ≡ 2 × 2 = 4 (mod 7)$', '掛けるときも、先に余りに置きかえてよい'], ['$3 × 5 ≡ 1 (mod 7)$', '3 で割る代わりに、5 を掛ける']] },
    { id: 'fermat-little', field: 'n', name: 'フェルマーの小定理', ask: '大きな累乗の余りが、なぜすぐ分かる？', read: ['huge-powers'], ex: [['3, 2, 6, 4, 5, 1', '3 を 1 回、2 回、… と掛けて、7 で割った余り。6 回目で 1 に戻る', 'modular'], ['$3^6 ≡ 1 (mod 7)$', '7 が素数で、3 が 7 の倍数でないから', 'primes'], ['$3^{100} = (3^6)^{16} × 3^4$', '$100 = 6 × 16 + 4$'], ['$3^{100} ≡ 3^4 ≡ 4 (mod 7)$', '48 けたの数を書かずに、余りが出た']] },
    { id: 'groups', field: 's', name: '対称性と群', ask: '正三角形の動かし方は、何回続けても、なぜ 6 通りのまま？', read: ['six-moves'], ex: [['回転が 3 つ、裏返しが 3 つ', '正三角形が、もとの形にぴったり重なる動かし方', 'symmetry'], ['頂点 A、B、C の並べかえと同じ、$3 × 2 × 1 = 6$ 通り', '頂点の行き先が決まれば、動かし方も決まる', 'permutations'], ['2 つ続けて動かしても、6 通りのどれかになる', '何もしない動きと、もとに戻す動きも入っている。このような集まりを、群という'], ['順番を変えると、ちがう結果になることがある', '回してから裏返すのと、裏返してから回すのは、ちがう']], more: ['modular'] },
    { id: 'countable', field: 'n', name: '無限の大きさ', ask: '無限にも、大きさのちがいがある？', read: ['bigger-infinity'], ex: [['1, 2, 3, … と 2, 4, 6, …', '$n$ と $2n$ を組にすると、どちらも余らない。同じ大きさと決める', 'sets-logic'], ['整数も分数も、1 番目、2 番目、… と並べられる', '並べられれば、1, 2, 3, … と同じ大きさ'], ['0 と 1 の間の小数は、並べられない', 'どんな並べ方にも、もれる数が作れる。対角線論法', 'real-numbers']] },
    { id: 'big-o', field: 'c', name: '計算量', ask: 'データが 10 倍になると、待ち時間は何倍？', read: ['ten-times-data'], ex: [['1000 人の名簿を、先頭から順に見る', '多くて 1000 回。人数に比例し、$O(n)$ と書く'], ['名前の順なら、半分ずつにしぼって、多くて 10 回', '$2^{10} = 1024$。$O(log n)$', 'logarithm'], ['${1000 × 999|2} = 499500$ 回', '全員どうしを 1 組ずつ比べる。$O(n^2)$。人数が 10 倍だと、約 100 倍', 'sequences']] },
    { id: 'shortest-path', field: 'c', name: '最短経路', ask: '乗りかえ案内は、全部の道を調べている？', read: ['no-need-to-try-all'], ex: [['駅を点、乗る時間を線の数字にする', 'S 駅から A 駅へ 4 分、S 駅から B 駅へ 2 分、B 駅から A 駅へ 1 分', 'matrix-graph'], ['近い駅から順に、時間を決める', 'B は 2 分。A は B を通って $2 + 1 = 3$ 分。4 分より短い'], ['10 × 10 のます目を、遠回りせずに進む道は 184756 通り', '全部は調べない。交差点を 1 つずつ決めていけば済む', 'big-o']] },
    { id: 'entropy', field: 'd', name: '情報量とエントロピー', ask: 'めずらしい知らせほど、なぜ情報が多い？', read: ['rare-news'], ex: [['$log_2 8 = 3$', '8 つの中の 1 つを当てる、「はい・いいえ」の質問は 3 回。3 ビット', 'logarithm'], ['確率 ${1|8}$ の知らせは 3 ビット、${1|2}$ なら 1 ビット', '$−log_2 p$。めずらしいほど大きい'], ['${1|2} × 1 + {1|4} × 2 + {1|8} × 3 + {1|8} × 3 = 1.75$', '情報量の平均がエントロピー', 'probability-laws']] },
    { id: 'euler-characteristic', field: 's', name: 'オイラー標数と位相', ask: 'ドーナツとマグカップは、なぜ同じ形と言える？', read: ['donut-mug'], ex: [['$8 − 12 + 6 = 2$', '立方体の、頂点 − 辺 + 面。球は、つながった線で区切れば、いつも 2', 'solids'], ['$16 − 32 + 16 = 0$', '穴が 1 つの額ぶち。ドーナツも、どの面も穴の無い 1 枚に区切れば、いつも 0'], ['のばしたり縮めたりしても、この数は変わらない', '切らず、貼らずに変えられる形を、同じ形とみなす。マグカップの穴は、取っ手', 'matrix-graph']] },
  ]),

  ...of('fa', '', [
    { id: 'interest-rates', field: 'c', name: '実効年利と連続複利', ask: '月 1% の利息は、なぜ年 12% ではない？', read: ['monthly-interest'], ex: [['月 1% の利息', '1 か月で 1.01 倍', 'math-society'], ['$1.01^{12} ≒ 1.127$', '12 か月分を掛ける', 'exponential'], ['年 12.7%', '1 年で見た本当の率。実効年利']] },
    { id: 'present-value', field: 'c', name: '現在価値', ask: '1 年後の 100 万円は、いまのいくら？', read: ['future-money'], ex: [['1 年後の 105 万円', '年 5% なら、いまの 100 万円が増えた額', 'interest-rates'], ['$105 ÷ 1.05 = 100$', '先の額を、いまの額に直す。割り引く'], ['${10|1.05} + {10|1.05^2} + {10|1.05^3} ≒ 27.2$', '毎年 10 万円を 3 年もらう約束の、いまの額。等比数列の和', 'sequences']] },
    { id: 'savings-plan', field: 'c', name: '積立と取りくずし', ask: '毎月同じ額を積むと、なぜ後のほうで急に増える？', read: ['snowball'], ex: [['毎年の終わりに 10 万円、年 5%', '短く計算するため、1 年ごとに積む例で見る'], ['$10 × 1.05^2 + 10 × 1.05 + 10$', '3 回積んだときの合計。早く積んだ分ほど、長く増える', 'present-value'], ['20 年目に付く分は、約 15.3 万円', '合計が大きくなり、付く分が、積む 10 万円を超える']] },
    { id: 'loan', field: 'c', name: 'ローンの返済', ask: '返し始めのころは、なぜ利息ばかり払う？', read: ['loan-interest'], ex: [['100 万円を、年 5% で借りる', '残っている額に、利息が付く', 'savings-plan'], ['$a_{n+1} = 1.05a_n − 7$', '毎年 7 万円返すときの、残りの額', 'recurrence-induction'], ['1 年目は、7 万円のうち 5 万円が利息', '元の額は 2 万円しか減らず、次の年の利息も 4.9 万円']] },
    { id: 'inflation', field: 'c', name: 'インフレと実質利回り', ask: '貯金の額は同じなのに、なぜ減ったと言える？', read: ['what-money-buys'], ex: [['100 円のパンが、1 年後に 104 円', '物の値段が、年 4% 上がった', 'percent'], ['100 万円は、年 1% で 101 万円', '額は増えている', 'interest-rates'], ['$1.01 ÷ 1.04 ≒ 0.971$', '買えるパンの数は、約 2.9% 減る。実質の利回りは、約 −2.9%'], ['$1 − 4 = −3$', 'ひき算でも、近い値は出る。率が小さいときだけ']] },
    { id: 'fees', field: 'c', name: '手数料の重なり', ask: '毎年 1% の手数料で、30 年後の額はどれだけ変わる？', read: ['one-percent'], ex: [['100 万円を、年 5% で 30 年', '$1.05^{30} ≒ 4.32$ で、約 432 万円', 'interest-rates'], ['$1.05 × 0.99 = 1.0395$', '毎年の終わりに、残高の 1% を手数料として引く'], ['$1.0395^{30} ≒ 3.20$', '約 320 万円。手数料が無いときより、約 26% 少ない'], ['毎年の終わりに、手数料を引いたあとで 10 万円ずつ積むなら、約 16% 少ない', '約 664 万円が、約 556 万円。あとから積んだ分は、引かれる回数が少ない', 'savings-plan']] },
    { id: 'npv-irr', field: 'c', name: 'NPV と IRR', ask: '出入りの時期がちがうとき、どう比べる？', read: ['in-and-out'], ex: [['いま 100 万円を出し、1 年後に 55 万円、2 年後に 60.5 万円が入る', '時期がちがう額は、そのまま足せない', 'present-value'], ['$−100 + {55|1.05} + {60.5|1.05^2} ≒ 7.3$', '全部を、いまの額に直して足す。年 5% で割り引いた NPV'], ['$100x^2 − 55x − 60.5 = 0$', 'NPV が 0 になる、1 年の倍率 $x$ を求める', 'quadratic-equation'], ['$x = 1.1$', '年 10%。この率を、IRR という']] },
  ]),

  ...of('fb', '', [
    { id: 'returns', field: 'c', name: '収益率と幾何平均', ask: '50% 上がって 50% 下がると、なぜ元に戻らない？', read: ['up-down'], ex: [['100 → 150 → 75', '50% 増えて、50% 減る', 'percent'], ['$1.5 × 0.5 = 0.75$', '率は足さずに、倍率を掛ける'], ['$√{0.75} ≒ 0.866$', '1 回あたり約 13.4% の減り。幾何平均', 'exponential']] },
    { id: 'log-returns', field: 'c', name: '対数収益率', ask: '値動きを対数で測ると、なぜたし算で済む？', read: ['log-adds'], ex: [['1.5 倍のあと 0.5 倍', '続けると、かけ算', 'returns'], ['$log_e 1.5 + log_e 0.5$', '対数にすると、たし算', 'logarithm'], ['$0.405 − 0.693 = −0.288$', '対数収益率。$e^{−0.288} ≒ 0.75$ で、倍率に戻る']] },
    { id: 'volatility', field: 'd', name: 'ボラティリティ', ask: '1 日の揺れを 1 年の揺れに直すと、なぜ √ が出る？', read: ['root-time'], ex: [['1 日の揺れが 1%', '毎日の対数収益率の、標準偏差', 'log-returns'], ['分散は、日数に比例する', '日ごとの動きに関係が無ければ、分散はたし算', 'covariance'], ['$1 × √{250} ≒ 15.8$', '1 年を 250 日とすると、約 15.8%']] },
    { id: 'drawdown', field: 'c', name: '最大ドローダウン', ask: '30% 減ったら、何 % 増えれば元に戻る？', read: ['way-back'], ex: [['80 → 120 → 84', 'グラフの、山と谷を読む', 'line-graph'], ['$1 − 84 ÷ 120 = 0.3$', 'それまでのいちばん高い所から、30% の下げ'], ['$1 ÷ 0.7 ≒ 1.43$', '元に戻すには、約 43% 増やす', 'returns']] },
    { id: 'diversification', field: 'd', name: '分散投資と相関', ask: '揺れるものどうしを混ぜて、なぜ揺れが減る？', read: ['mixing'], ex: [['揺れが 20% の A と B', '同じ大きさで揺れる 2 つ', 'volatility'], ['$400w^2 + 400(1 − w)^2$', 'A を $w$ の割合で混ぜたときの分散。相関は 0', 'covariance'], ['$w = {1|2}$ で、いちばん小さい', '二次関数の頂点', 'quadratic-graph'], ['揺れは約 14.1%', 'どちらか 1 つだけのときより、小さくなる']] },
    { id: 'random-walk', field: 'd', name: 'ランダムウォーク', ask: '次の一歩は分からないのに、なぜ広がり方は分かる？', read: ['next-step'], ex: [['コインを投げて、右か左へ 1 歩', '次の一歩は、五分五分で分からない'], ['$(4^2 + 2^2) ÷ 2 = 3^2 + 1$', '3 にいるとき、次は 4 か 2。出発点からの距離の 2 乗は、平均で 1 増える'], ['$n$ 歩のあとの標準偏差は $√n$', '100 歩なら 10', 'volatility'], ['100 歩のあとの場所は、釣り鐘の形に近い', 'たがいに関係の無い一歩を、たくさん足すから', 'clt']] },
    { id: 'var-tail', field: 'd', name: 'VaR と太い裾', ask: '「100 日に 1 回の損」が、なぜもっと多く起きる？', read: ['fat-tail'], ex: [['揺れが 1% の正規分布', '2.33% を超える損は、100 日に 1 回。この線が、99% の VaR', 'volatility'], ['5 日のうち 4 日は揺れ 0.5%、1 日は 2%', '分散は $0.8 × 0.5^2 + 0.2 × 2^2 = 1$。全体の揺れは、同じ 1%'], ['2.33% を超える損は、100 日に約 2.4 回', '静かな日と荒れた日が混ざると、端の大きな動きが増える。太い裾']], more: ['distributions'] },
    { id: 'sharpe', field: 'd', name: 'シャープレシオ', ask: '増えた額だけでは、なぜ成績を比べられない？', read: ['gain-per-swing'], ex: [['年 10% 増えて、揺れは 20%', '揺れの無いもので増える率は、年 2% とする', 'volatility'], ['$(10 − 2) ÷ 20 = 0.4$', 'シャープレシオ。余分に増えた分を、揺れで割る'], ['2 倍の額を動かしても、$16 ÷ 40 = 0.4$', '余分に増えた分も、揺れも 2 倍。比は変わらない'], ['$0.4 × √4 = 0.8$', '4 年分の成績の、$t$ の値。2 に届かず、偶然でも出る大きさ', 't-test']] },
    { id: 'beta', field: 'd', name: 'ベータと CAPM', ask: '市場が 1% 動くと、この株は何 % 動く？', read: ['with-market'], ex: [['市場の収益率を横、株の収益率を縦に取る', '月ごとに点を打ち、回帰直線を引く', 'regression'], ['$β = 6 ÷ 4 = 1.5$', '共分散 6 を、市場の分散 4 で割った傾き。市場が 1% 動くと、平均で 1.5% 動く'], ['直線からのずれは、混ぜると打ち消し合う', '市場といっしょに動く分だけが残る', 'diversification'], ['$2 + 1.5 × (6 − 2) = 8$', 'CAPM の式。揺れの無い率 2%、市場の平均 6% なら、見合う収益率は 8%']] },
    { id: 'frontier', field: 'd', name: '効率的フロンティア', ask: '揺れが同じなら、どの混ぜ方がいちばん増える？', read: ['best-mix'], ex: [['A は揺れ 10% で平均 4%、B は揺れ 20% で平均 8%', '相関は 0 とする', 'diversification'], ['A を 60%、B を 40%', '揺れは $√{6^2 + 8^2} = 10$%。A だけのときと同じ'], ['$0.6 × 4 + 0.4 × 8 = 5.6$', '収益率の平均は 5.6%。A だけの 4% より高い'], ['収益率の平均を決めて、分散をいちばん小さくする', 'いくつ混ぜるときも、条件のある最小の問題になる', 'lagrange']] },
  ]),

  ...of('fc', '', [
    { id: 'bond', field: 'c', name: '債券の値段と利回り', ask: '金利が上がると、債券の値段はなぜ下がる？', read: ['rates-up'], ex: [['1 年ごとに 3 万円を 3 回、3 年後には 100 万円も受け取る', '受け取る額は、はじめの約束で決まっている'], ['${3|1.03} + {3|1.03^2} + {103|1.03^3} = 100$', '年 3% で割り引いた、いまの値段', 'present-value'], ['年 4% で割り引くと、約 97.2 万円', '割り引く率が上がると、値段は下がる'], ['約 97.2 万円で買うと、利回りは年 4%', '値段から、逆に求めた率']] },
    { id: 'duration', field: 'c', name: 'デュレーション', ask: '満期の長い債券ほど、なぜ大きく値が動く？', read: ['long-bond'], ex: [['割り引く率が年 3% から 4% になると、1 年後の 100 万円は、約 1% 減る', 'いまの額で比べる。$1.03 ÷ 1.04 ≒ 0.990$', 'bond'], ['10 年後の 100 万円は、約 9.2% 減る', '10 回割り引くので、ちがいも 10 回重なる'], ['1 年ごとに 3 万円、3 年後に 100 万円も受け取るなら、約 2.91 年', '受け取るまでの年数を、いまの額の重みで平均する。デュレーション'], ['$2.91 ÷ 1.03 ≒ 2.83$', '率が 1 ポイント上がると、値段は約 2.8% 下がる。接線で見た、近い値', 'taylor']] },
    { id: 'perpetuity', field: 'c', name: 'ずっと続く配当の値段', ask: '永遠に続く受け取りに、なぜ値段が付く？', read: ['forever-pay'], ex: [['毎年の終わりに 5 万円を、いつまでも受け取る', '先の分ほど、いまの額は小さい', 'present-value'], ['${5|1.05} + {5|1.05^2} + {5|1.05^3} + …$', '年 5% で割り引いて足す。無限等比級数', 'limits'], ['$5 ÷ 0.05 = 100$', 'いくら足しても、100 万円を超えない'], ['毎年 2% ずつ増えるなら、$5 ÷ (0.05 − 0.02) ≒ 167$', '増える率が、割り引く率より小さいときだけの式']] },
    { id: 'forward-parity', field: 'c', name: '先渡しと金利平価', ask: '1 年後に交換する値段を、なぜ、いま決められる？', read: ['two-roads'], ex: [['いま 1 ドル 100 円。1 年の利息は、円が 1%、ドルが 5% とする', '100 円を 1 年預ける道が、2 つある', 'interest-rates'], ['円のまま預けて、101 円', '1 つ目の道'], ['1 ドルに替えて預けて、1.05 ドル', '2 つ目の道。1 年後に円へ戻す値段を、いま約束しておく'], ['$101 ÷ 1.05 ≒ 96.2$', '2 つの道が同じ額になる値段。1 ドル 96.2 円']] },
    { id: 'option-payoff', field: 'c', name: 'オプションの損益', ask: '損の上限だけを、先に決められるのは、なぜ？', read: ['right-to-buy'], ex: [['1 年後に株を 100 円で買う権利を、8 円で買う', '使うかどうかは、1 年後の株価を見て決める'], ['130 円なら、$130 − 100 − 8 = 22$', '使って、22 円の得。株価が 1 円上がるごとに、得も 1 円増える', 'linear-function'], ['70 円なら使わず、損は 8 円', '権利を売った側は、この逆。株価が上がるほど損が増え、上限が無い'], ['買う約束なら、$70 − 100 = −30$', '権利とちがい、やめられない。30 円の損', 'forward-parity']] },
    { id: 'binomial-model', field: 'd', name: '二項モデル', ask: '上がる確率を使わずに、なぜ値段が決まる？', read: ['without-odds'], ex: [['いま 100 円の株が、1 年後に 130 円か 90 円になる', '110 円で買う権利の値打ちは、20 円か 0 円', 'option-payoff'], ['$130x + y = 20$, $90x + y = 0$', '株 $x$ 株とお金 $y$ 円で、同じ値打ちを作る', 'simultaneous'], ['$x = {1|2}$, $y = −45$', '株を半分持ち、45 円を借りる。利息は無いとする'], ['$100 × {1|2} − 45 = 5$', '権利の、いまの値段は 5 円。上がる確率は、使っていない']] },
    { id: 'black-scholes', field: 'd', name: 'ブラック–ショールズの式', ask: 'オプションの値段に、なぜ釣り鐘の曲線が出る？', read: ['bell-price'], ex: [['1 年を細かく分けて、二項モデルをつなぐ', '上がるか下がるかを、何回もくり返す', 'binomial-model'], ['株価の対数は、釣り鐘の形に近づく', '小さな動きを、たくさん足すから', 'random-walk'], ['$S N(d_1) − K N(d_2)$', '買う権利の値段。$N(d)$ は、釣り鐘の曲線で $d$ より左の面積。利息は無いとする', 'distributions'], ['$100 × 0.540 − 100 × 0.460 = 8.0$', 'いまの株価も、買う値段も 100 円。1 年の揺れが 20% のとき']] },
    { id: 'delta', field: 'c', name: 'デルタとヘッジ', ask: 'オプションの値動きを消すには、もとの株を何株持つ？', read: ['how-many-shares'], ex: [['買う権利の値段は、株価 99 円で約 7.44 円、101 円で約 8.52 円', '100 円で買う権利。満期まで 1 年、1 年の揺れは 20%、利息は無いとする', 'black-scholes'], ['$(8.52 − 7.44) ÷ 2 = 0.54$', '株価だけを動かした傾き。これがデルタ', 'partial'], ['権利を 100 個売ったら、株を 54 株持つ', '株価が 1 円動いたときの、得と損がほとんど消し合う'], ['株価が 110 円になると、デルタは約 0.72', '傾きが変わる。大きく動くと、消し合わない']] },
  ]),

  ...of('fd', '', [
    { id: 'edge', field: 'd', name: '期待値と損益比', ask: '勝つ回数のほうが多いのに、なぜ損をする？', read: ['win-rate'], ex: [['10 回に 7 回は +1、3 回は −3', '勝率は 70%'], ['$0.7 × 1 − 0.3 × 3 = −0.2$', '期待値。1 回につき、平均で 0.2 ずつ減る', 'probability-laws'], ['$3 ÷ (1 + 3) = 0.75$', '損も得もしない勝率は 75%']] },
    { id: 'kelly', field: 'c', name: 'ケリー基準', ask: '有利な賭けでも、毎回全部賭けると、なぜ無くなる？', read: ['bet-size'], ex: [['勝率 60% で、賭けた分だけ増えるか減る', '期待値はプラスの、有利な賭け', 'edge'], ['$0.6 log_e (1 + f) + 0.4 log_e (1 − f)$', '割合 $f$ を賭け続けるときの、1 回あたりの増え方', 'log-returns'], ['$f = 0.2$ で、いちばん速い', '微分して 0 になる所', 'derivative-use'], ['$f = 1$ だと、1 回の負けで 0', '大きく賭けるほど速い、ではない']] },
    { id: 'ruin', field: 'd', name: '破産の確率', ask: '元手が少ないと、なぜ不利になる？', read: ['small-stake'], ex: [['勝率 60% で、1 回に 1 点ずつ増えるか減る', '期待値はプラスの、有利な勝負', 'edge'], ['$q_n = 0.6q_{n+1} + 0.4q_{n−1}$', '$n$ 点から始めて、いつか 0 点になる確率。次の 1 回で、場合を分ける', 'recurrence-induction'], ['$q_n = ({2|3})^n$', 'ずっと続けるとき、1 点からなら約 67%、10 点からなら約 1.7%']] },
    { id: 'sample-size', field: 'd', name: '検出力と必要な回数', ask: '何回試せば、実力だと言える？', read: ['how-many-tries'], ex: [['本当の勝率が 60%', '偶然の 50% と、見分けたい', 'edge'], ['100 回では、約半分を見のがす', '実力があっても、5% の線を超えないことがある', 'p-value'], ['$(1.96 + 0.84) × {0.5|√n} = 0.1$', '線までの幅に、見のがしを 2 割にする分を足して、差の 0.1 に合わせる'], ['$n = 14^2 = 196$', '本当の勝率が 55% なら、差は半分。回数は 4 倍の 784 回']] },
    { id: 'overfitting', field: 'd', name: '過剰適合', ask: '過去にぴったり合う決まりは、なぜ未来で外れる？', read: ['too-good-fit'], ex: [['5 つの点を全部通る、4 次の曲線', 'ずれは 0。直線より、ぴったり合う', 'regression'], ['次に来る点では、直線より大きく外れやすい', '点ごとの偶然の揺れまで、形に取りこんだから'], ['100 個の決まりから、いちばん良い 1 つを選ぶ', '選んだ成績には、運の良さも入っている', 'multiple-testing'], ['選ぶのに使わなかったデータで、もう一度試す', '選んだときの運は続かない。平均では、本当の力に戻る']] },
    { id: 'permutation-test', field: 'd', name: '並べかえ検定', ask: 'その成績が偶然かを、並べかえでどう確かめる？', read: ['shuffle-labels'], ex: [['A の 4 回は 8, 9, 10, 13、B の 4 回は 4, 5, 6, 7', '平均の差は 4.5'], ['差が無いなら、A と B の名札を入れかえてもよい', 'この仮定から始める', 'p-value'], ['8 つを 4 つずつに分ける、70 通りの差を並べる', '手もとのデータだけで、偶然の差の分布を作る', 'bootstrap'], ['4.5 以上は 1 通りだけ。$p = {1|70} ≒ 0.014$', 'A が大きいほうだけを見る、片側の検定']] },
  ]),

  ...of('r', '', [
    { id: 'prime-gaps', field: 'n', name: '素数の並び', ask: '素数の出方に、決まりはある？', read: ['prime-stairs'], ex: [['2, 3, 5, 7, 11, 13, …', '次の素数がいくつ先かは、ばらばら', 'primes'], ['1000 までに 168 個', '${1000|log_e 1000} ≒ 145$。$x$ を大きくすると、個数と ${x|log_e x}$ の比は 1 に近づく。素数定理', 'logarithm'], ['$100! + 2$ から $100! + 100$ まで', '続けて 99 個、素数が無い。順に 2, 3, …, 100 で割り切れる', 'permutations'], ['3 と 5、5 と 7、11 と 13、…', '差が 2 の組が無限にあるかは、まだ証明されていない']] },
    { id: 'crypto', field: 'n', name: '暗号', ask: '暗号のかけ方を見せても、なぜ読まれない？', read: ['two-keys'], ex: [['$5 × 11 = 55$', '2 つの素数を掛けた 55 と、閉める鍵の 3 は、だれに見せてもよい', 'primes'], ['$4^3 = 64 ≡ 9 (mod 55)$', '4 を送る人は、3 乗して、余りの 9 を送る', 'modular'], ['$9^7 ≡ 4 (mod 55)$', '受け取る人は、7 乗して 4 に戻す。開ける鍵の 7 は、5 と 11 から作る'], ['$4^{3 × 7} = 4^{21} ≡ 4 (mod 55)$', '21 は、$5 − 1$ で割っても $11 − 1$ で割っても 1 余る。だから戻る', 'fermat-little']], more: ['big-o'] },
    { id: 'brain', field: 'n', name: '脳と数', ask: '数は、脳のどこで分かる？', read: [], ex: [['4 個まで', 'ひと目で分かる', 'count-to-100']], path: 'readings/why-four/', quiz: 'practice/glance/' },
    { id: 'proof-machine', field: 'n', name: '証明とコンピューター', ask: '証明の正しさを、機械は確かめられる？', read: ['line-by-line'], ex: [['1 から 5 を、青と赤に塗り分ける', '$a + b = c$ の 3 つの数が、全部同じ色になってはいけない'], ['1 が青なら、2 は赤、4 は青、3 は赤', '$1 + 1 = 2$、$2 + 2 = 4$、$1 + 3 = 4$ から、1 行に 1 つずつ決まる', 'congruence-proof'], ['5 は、青でも赤でもだめ', '$1 + 4 = 5$ と $2 + 3 = 5$。どの行も決まりどおりかを見るだけなら、機械にもできる', 'sets-logic'], ['どんなプログラムでも、止まるかどうかを言い当てる機械は、作れない', '対角線論法で示せる', 'countable']] },
  ]),
];

export const UNIT = new Map(UNITS.map((u) => [u.id, u]));
/** 例に出る前の単元。初めに出た順で、重なりを除く */
export const usedIn = (u: Unit) => [...new Set(u.ex.flatMap(([, , from]) => (from ? [from] : [])))];
/** 先に分かっていると楽な単元 (例に出るもの + more) */
export const needsOf = (u: Unit) => [...new Set([...usedIn(u), ...(u.more ?? [])])];
/** この単元を使う、先の単元 */
export const nextOf = (id: string) => UNITS.filter((u) => needsOf(u).includes(id));
