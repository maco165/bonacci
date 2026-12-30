import { numbers, type Solve } from '../check';

export default [
  ({ fig }) => { const [b, h] = numbers(fig.label); return (b * h) / 2; },
  ({ fig }) => { const [b, h] = numbers(fig.label); return b * h; },
  ({ fig }) => { const [a, b, h] = numbers(fig.label); return ((a + b) * h) / 2; },
  ({ fig }) => { const [p, q] = numbers(fig.label); return (p * q) / 2; },
  ({ nums: [b, s] }) => (s * 2) / b,
] satisfies Solve[];
