import { formatScore, whitePercent } from './eval';

test('whitePercent', () => {
  expect(whitePercent(null)).toBe(50);
  expect(whitePercent({ cp: 0 })).toBeCloseTo(50);
  expect(whitePercent({ cp: 300 })).toBeGreaterThan(65);
  expect(whitePercent({ cp: -300 })).toBeLessThan(35);
  expect(whitePercent({ mate: 2 })).toBe(100);
  expect(whitePercent({ mate: -2 })).toBe(0);
});

test('formatScore', () => {
  expect(formatScore({ cp: 130 })).toBe('+1.3');
  expect(formatScore({ cp: -40 })).toBe('-0.4');
  expect(formatScore({ mate: 3 })).toBe('M3');
  expect(formatScore({ mate: -2 })).toBe('-M2');
});
