/** 図の動きの間を取る。動きを減らす設定の人には、待たせずに結果を見せる */
export const wait = (ms: number) => new Promise((done) => setTimeout(done, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : ms));
