// 段 (学年) と領域と、学習指導要領の内容の項目。いま使われている要領 (小・中は 2017 年、高校は 2018 年の告示) に合わせる。
// 小・中・高のほかは、このサイトで分けた段。並びは使う順で、前の段の単元だけを使う
export const GRADES = [
  { id: 'o', short: '始まり', name: '数の始まり', school: '始まりと研究' },
  { id: 'e1', short: '小1', name: '小学 1 年', school: '小学校' },
  { id: 'e2', short: '小2', name: '小学 2 年', school: '小学校' },
  { id: 'e3', short: '小3', name: '小学 3 年', school: '小学校' },
  { id: 'e4', short: '小4', name: '小学 4 年', school: '小学校' },
  { id: 'e5', short: '小5', name: '小学 5 年', school: '小学校' },
  { id: 'e6', short: '小6', name: '小学 6 年', school: '小学校' },
  { id: 'j1', short: '中1', name: '中学 1 年', school: '中学校' },
  { id: 'j2', short: '中2', name: '中学 2 年', school: '中学校' },
  { id: 'j3', short: '中3', name: '中学 3 年', school: '中学校' },
  { id: 'm1', short: '数I', name: '数学 I', school: '高校' },
  { id: 'ma', short: '数A', name: '数学 A', school: '高校' },
  { id: 'm2', short: '数II', name: '数学 II', school: '高校' },
  { id: 'mb', short: '数B', name: '数学 B', school: '高校' },
  { id: 'm3', short: '数III', name: '数学 III', school: '高校' },
  { id: 'mc', short: '数C', name: '数学 C', school: '高校' },
  { id: 'uc', short: '統計', name: '大学の確率と統計', school: '大学' },
  { id: 'ub', short: '線形', name: '大学の線形代数', school: '大学' },
  { id: 'ua', short: '微積', name: '大学の微分積分', school: '大学' },
  { id: 'ud', short: '整数', name: '整数・論理・計算', school: '大学' },
  { id: 'fa', short: 'お金', name: 'お金の計算', school: 'お金の数学' },
  { id: 'fb', short: '値動き', name: '値動きと危険', school: 'お金の数学' },
  { id: 'fc', short: '値段', name: '値段の決まり方', school: 'お金の数学' },
  { id: 'fd', short: '成績', name: '運と実力', school: 'お金の数学' },
  { id: 'r', short: '研究', name: '現在の研究', school: '始まりと研究' },
] as const;
export type GradeId = (typeof GRADES)[number]['id'];
/** 学年を選んでいない人が、始める段 */
export const START: GradeId = 'e1';
/** [学校, 一覧の中の場所の名前] */
export const SCHOOLS = [['小学校', 'elementary'], ['中学校', 'junior'], ['高校', 'high'], ['大学', 'university'], ['お金の数学', 'money'], ['始まりと研究', 'origins']] as const;

/** 領域。小・中・高で名前の変わる領域を、続けて読めるように 4 つにまとめた (まとめ方は、このサイトのもの) */
export const FIELDS = {
  n: '数と式',
  s: '図形',
  c: '量と関数',
  d: 'データと確率',
} as const;
export type FieldId = keyof typeof FIELDS;

/** 要領の内容の項目。小1A1 は、小学 1 年の「A 数と計算 (1)」。数字は、その領域の項目の数 */
const COUNTS: Partial<Record<GradeId, Record<string, number>>> = {
  e1: { A: 2, B: 1, C: 2, D: 1 },
  e2: { A: 3, B: 1, C: 2, D: 1 },
  e3: { A: 8, B: 1, C: 2, D: 1 },
  e4: { A: 8, B: 5, C: 2, D: 1 },
  e5: { A: 6, B: 4, C: 3, D: 2 },
  e6: { A: 2, B: 4, C: 2, D: 2 },
  j1: { A: 3, B: 2, C: 1, D: 2 },
  j2: { A: 2, B: 2, C: 1, D: 2 },
  j3: { A: 3, B: 3, C: 1, D: 1 },
  m1: { '': 4 },
  ma: { '': 3 },
  m2: { '': 5 },
  mb: { '': 3 },
  m3: { '': 3 },
  mc: { '': 3 },
};
export const CODES = GRADES.flatMap((g) => Object.entries(COUNTS[g.id] ?? {}).flatMap(([part, n]) => Array.from({ length: n }, (_, i) => `${g.short}${part}${i + 1}`)));
