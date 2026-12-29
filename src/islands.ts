// 動く部品。名前は src/islands/ のファイル名と同じにする
import { island } from './lib/island';
import FourWaysPart from './islands/FourWays';
import GlancePart from './islands/Glance';
import NumberChartPart from './islands/NumberChart';
import QuizPart from './islands/Quiz';
import RewritePart from './islands/Rewrite';
import SheepPart from './islands/Sheep';

export const FourWays = island('FourWays', FourWaysPart);
export const Glance = island('Glance', GlancePart);
export const NumberChart = island('NumberChart', NumberChartPart);
export const Quiz = island('Quiz', QuizPart);
export const Rewrite = island('Rewrite', RewritePart);
export const Sheep = island('Sheep', SheepPart);
