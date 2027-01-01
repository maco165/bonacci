// 出典。本文では [^名前] か <Cite id="…" /> で引く。名前は全部のファイルで重ならないようにする。
// 使っていない出典があると、検査 (tests/pages.test.tsx) が落ちる
import first from './first';
import e12 from './e12';
import e3 from './e3';
import e4 from './e4';
import e5 from './e5';
import e6 from './e6';
import j1 from './j1';
import j23 from './j23';
import m1a from './m1a';
import m2b from './m2b';
import m3c from './m3c';
import zero from './zero';
import uc from './uc';
import ub from './ub';
import uw from './uw';
import ua from './ua';
import uv from './uv';
import fa from './fa';
import fb from './fb';
import up from './up';
import ut from './ut';
import fr from './fr';
import fm from './fm';
import pb from './pb';
import pm from './pm';
import po from './po';
import sn from './sn';
import sc from './sc';
import sa from './sa';
import rn from './rn';
import rc from './rc';

export const FILES = { first, e12, e3, e4, e5, e6, j1, j23, m1a, m2b, m3c, zero, uc, ub, uw, ua, uv, fa, fb, up, ut, fr, fm, pb, pm, po, sn, sc, sa, rn, rc };
export const SOURCES = { ...first, ...e12, ...e3, ...e4, ...e5, ...e6, ...j1, ...j23, ...m1a, ...m2b, ...m3c, ...zero, ...uc, ...ub, ...uw, ...ua, ...uv, ...fa, ...fb, ...up, ...ut, ...fr, ...fm, ...pb, ...pm, ...po, ...sn, ...sc, ...sa, ...rn, ...rc };
export type Source = { title: string; by: string; url: string };
export type SourceId = keyof typeof SOURCES;
