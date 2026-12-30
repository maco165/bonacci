// 動く部品。名前は src/islands/ のファイル名と同じにする
import { island, loader } from './lib/island';
import type { Drill as Makers } from './lib/drill';
import type { Play as Moving } from './lib/play';
import AskAiPart from './islands/AskAi';
import BoardPart from './islands/Board';
import DrillPart from './islands/Drill';
import FourWaysPart from './islands/FourWays';
import GlancePart from './islands/Glance';
import NextUnitPart from './islands/NextUnit';
import NumberChartPart from './islands/NumberChart';
import PlayPart from './islands/PlayPart';
import QuizPart from './islands/Quiz';
import RewritePart from './islands/Rewrite';
import SettingsPart from './islands/Settings';
import SheepPart from './islands/Sheep';
import UnitMapPart from './islands/UnitMap';

export const DRILLS = import.meta.glob<{ default: Makers }>('./drills/*.tsx', { eager: true });
export const PLAYS = import.meta.glob<{ default: Moving }>('./plays/*.tsx', { eager: true });

export const AskAi = island('AskAi', AskAiPart);
export const Board = island('Board', BoardPart);
export const Drill = loader('Drill', DrillPart, 'drills', DRILLS);
export const FourWays = island('FourWays', FourWaysPart);
export const Glance = island('Glance', GlancePart);
export const NextUnit = island('NextUnit', NextUnitPart);
export const NumberChart = island('NumberChart', NumberChartPart);
export const Play = loader('PlayPart', PlayPart, 'plays', PLAYS);
export const Quiz = island('Quiz', QuizPart);
export const Rewrite = island('Rewrite', RewritePart);
export const Settings = island('Settings', SettingsPart);
export const Sheep = island('Sheep', SheepPart);
export const UnitMap = island('UnitMap', UnitMapPart);
