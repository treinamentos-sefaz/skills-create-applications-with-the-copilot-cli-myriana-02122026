const { calculate } = require('../calculator');
const { spawnSync } = require('child_process');
const path = require('path');

describe('addition', () => {
  test('2 + 3 = 5', () => expect(calculate('addition', 2, 3)).toBe(5));
  test('números negativos', () => expect(calculate('addition', -2, -3)).toBe(-5));
  test('decimais', () => expect(calculate('addition', 0.5, 0.25)).toBe(0.75));
  test('zero é elemento neutro', () => expect(calculate('addition', 7, 0)).toBe(7));
  test('símbolo +', () => expect(calculate('+', 2, 3)).toBe(5));
});

describe('subtraction', () => {
  test('10 - 4 = 6', () => expect(calculate('subtraction', 10, 4)).toBe(6));
  test('resultado negativo', () => expect(calculate('subtraction', 4, 10)).toBe(-6));
  test('decimais', () => expect(calculate('subtraction', 1.5, 0.5)).toBe(1));
  test('símbolo -', () => expect(calculate('-', 10, 4)).toBe(6));
});

describe('multiplication', () => {
  test('45 * 2 = 90', () => expect(calculate('multiplication', 45, 2)).toBe(90));
  test('multiplicação por zero', () => expect(calculate('multiplication', 99, 0)).toBe(0));
  test('sinais diferentes', () => expect(calculate('multiplication', -3, 4)).toBe(-12));
  test('decimais', () => expect(calculate('multiplication', 2.5, 2)).toBe(5));
  test('símbolos * e x', () => {
    expect(calculate('*', 45, 2)).toBe(90);
    expect(calculate('x', 45, 2)).toBe(90);
  });
});

describe('division', () => {
  test('20 / 5 = 4', () => expect(calculate('division', 20, 5)).toBe(4));
  test('resultado decimal', () => expect(calculate('division', 7, 2)).toBe(3.5));
  test('zero dividido por número', () => expect(calculate('division', 0, 5)).toBe(0));
  test('sinais diferentes', () => expect(calculate('division', -10, 2)).toBe(-5));
  test('símbolo /', () => expect(calculate('/', 20, 5)).toBe(4));
  test('divisão por zero lança erro', () => {
    expect(() => calculate('division', 5, 0)).toThrow('Divisão por zero');
  });
  test('0 / 0 lança erro', () => {
    expect(() => calculate('division', 0, 0)).toThrow('Divisão por zero');
  });
});

describe('modulo', () => {
  test('resto da divisão e símbolo %', () => {
    expect(calculate('modulo', 7, 3)).toBe(1);
    expect(calculate('%', -7, 3)).toBe(-1);
  });
  test('divisor zero lança erro', () => {
    expect(() => calculate('modulo', 0, 0)).toThrow('Módulo por zero');
  });
});

describe('power', () => {
  test('potência com expoentes positivo, zero e negativo', () => {
    expect(calculate('power', 2, 3)).toBe(8);
    expect(calculate('power', 2, 0)).toBe(1);
    expect(calculate('power', 2, -2)).toBe(0.25);
  });
  test('resultado não real ou infinito lança erro', () => {
    expect(() => calculate('power', -1, 0.5)).toThrow('Potência');
    expect(() => calculate('power', 0, -1)).toThrow('Potência');
    expect(() => calculate('power', 1e308, 2)).toThrow('Potência');
  });
});

describe('squareRoot', () => {
  test('raiz de número positivo e zero', () => {
    expect(calculate('squareRoot', 9)).toBe(3);
    expect(calculate('squareRoot', 0)).toBe(0);
    expect(calculate('squareRoot', 2)).toBeCloseTo(Math.SQRT2);
  });
  test('número negativo ou inválido lança erro', () => {
    expect(() => calculate('squareRoot', -1)).toThrow('Raiz quadrada');
    expect(() => calculate('squareRoot', NaN)).toThrow('números válidos');
  });
});

describe('CLI', () => {
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, '../calculator.js'), ...args], { encoding: 'utf8' });

  test('executa as novas operações', () => {
    expect(run('modulo', '7', '3').stdout.trim()).toBe('1');
    expect(run('power', '2', '3').stdout.trim()).toBe('8');
    expect(run('squareRoot', '9').stdout.trim()).toBe('3');
  });
  test('reporta erros e argumentos incorretos', () => {
    expect(run('squareRoot', '-1').stderr).toContain('Raiz quadrada');
    expect(run('modulo', '7', '0').status).toBe(1);
    expect(run('squareRoot', '9', '2').status).toBe(1);
    expect(run('squareRoot').status).toBe(1);
    expect(run('power', '2').status).toBe(1);
  });
});

describe('entradas inválidas', () => {
  test('operação desconhecida', () => {
    expect(() => calculate('unknown', 2, 3)).toThrow('Operação inválida');
  });
  test('operando NaN', () => {
    expect(() => calculate('addition', NaN, 3)).toThrow('números válidos');
  });
  test('operando Infinity', () => {
    expect(() => calculate('addition', Infinity, 3)).toThrow('números válidos');
  });
});
