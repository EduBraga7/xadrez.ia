import { TIME_CONTROLS, addIncrement, findTimeControl, formatClock, initialClocks, tick, timeoutResult } from './clock';

test('relógio inicial, desconto, incremento e piso em zero', () => {
  const tc = findTimeControl('5+3')!;
  let c = initialClocks(tc);
  expect(c).toEqual({ w: 300000, b: 300000 });
  c = tick(c, 'w', 1500);
  expect(c).toEqual({ w: 298500, b: 300000 });
  c = addIncrement(c, 'w', tc);
  expect(c.w).toBe(301500);
  expect(tick(c, 'b', 999999999).b).toBe(0);
  expect(tick(c, 'b', -50)).toEqual(c);
});

test('formatClock', () => {
  expect(formatClock(185000)).toBe('3:05');
  expect(formatClock(600000)).toBe('10:00');
  expect(formatClock(9999)).toBe('0:09.9');
  expect(formatClock(7400)).toBe('0:07.4');
  expect(formatClock(0)).toBe('0:00.0');
  expect(formatClock(-5)).toBe('0:00.0');
  expect(formatClock(10000)).toBe('0:10');
});

test('controles de tempo: "sem relógio" vira null; ids únicos', () => {
  expect(findTimeControl('none')).toBeNull();
  expect(findTimeControl(undefined)).toBeNull();
  expect(findTimeControl('x')).toBeNull();
  expect(new Set(TIME_CONTROLS.map((t) => t.id)).size).toBe(TIME_CONTROLS.length);
});

test('resultado por tempo esgotado', () => {
  expect(timeoutResult('w')).toBe('0-1');
  expect(timeoutResult('b')).toBe('1-0');
});
