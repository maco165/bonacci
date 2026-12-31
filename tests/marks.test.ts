import { expect, it } from 'vitest';
import { messy, told } from './marks';

it.each(['48.00000000000001 cm', '平均は 2.1500000000000004、', '差は 1e-7', '差は 1e−7', '1e+21 通り', told('<text><tspan>x</tspan><tspan> = 1</tspan><tspan>e</tspan><tspan>-7</tspan></text>'), told('<svg aria-label="高さは 0.30000000000000004"></svg>')])('計算の誤差が出た数を見つける: %s', (s) => {
  expect(messy(s)).not.toBeNull();
});
it.each(['3.14', '0.142857142857…', '0.123456789', '$y = 2e^{−2x}$', told('<text><tspan>2</tspan><tspan>e</tspan><tspan>−2</tspan></text>'), '2e − 1'])('正しい書き方は通す: %s', (s) => {
  expect(messy(s)).toBeNull();
});
