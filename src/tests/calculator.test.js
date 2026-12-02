const { calculate } = require('../calculator');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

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
  test('resto da divisão', () => expect(calculate('modulo', 10, 3)).toBe(1));
  test('divisão exata', () => expect(calculate('modulo', 10, 5)).toBe(0));
  test('número negativo', () => expect(calculate('modulo', -10, 3)).toBe(-1));
  test('decimais', () => expect(calculate('modulo', 5.5, 2)).toBe(1.5));
  test('símbolo %', () => expect(calculate('%', 10, 3)).toBe(1));
  test.each([0, -0])('módulo por %s lança erro', (divisor) => {
    expect(() => calculate('modulo', 5, divisor)).toThrow('Módulo por zero');
  });
});

describe('exponentiation', () => {
  test('2 elevado a 3', () => expect(calculate('exponentiation', 2, 3)).toBe(8));
  test('expoente zero', () => expect(calculate('exponentiation', 5, 0)).toBe(1));
  test('expoente negativo', () => expect(calculate('exponentiation', 2, -2)).toBe(0.25));
  test('expoente fracionário', () => expect(calculate('exponentiation', 9, 0.5)).toBe(3));
  test('base negativa', () => expect(calculate('exponentiation', -2, 3)).toBe(-8));
  test.each(['**', '^'])('símbolo %s', (operation) => {
    expect(calculate(operation, 2, 3)).toBe(8);
  });
  test.each([[0, -1], [10, 1000], [-4, 0.5]])('resultado inválido para %s elevado a %s', (a, b) => {
    expect(() => calculate('exponentiation', a, b)).toThrow('número real finito');
  });
});

describe('squareRoot', () => {
  test('raiz de quadrado perfeito', () => expect(calculate('squareRoot', 9)).toBe(3));
  test('raiz de zero', () => expect(calculate('squareRoot', 0)).toBe(0));
  test('raiz decimal', () => expect(calculate('squareRoot', 0.25)).toBe(0.5));
  test('raiz irracional', () => expect(calculate('squareRoot', 2)).toBeCloseTo(Math.SQRT2));
  test.each(['sqrt', '√'])('alias %s', (operation) => {
    expect(calculate(operation, 9)).toBe(3);
  });
  test('número negativo lança erro', () => {
    expect(() => calculate('squareRoot', -1)).toThrow('número negativo');
  });
});

describe('CLI', () => {
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, '../calculator.js'), ...args], { encoding: 'utf8' });

  test.each([
    ['modulo', '10', '3', '1'],
    ['exponentiation', '2', '3', '8'],
    ['squareRoot', '9', '3'],
    ['sqrt', '9', '3'],
    ['√', '9', '3'],
  ])('executa %s', (...args) => {
    const expected = args.pop();
    const result = run(...args);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test.each([
    ['modulo', '5', '0'],
    ['exponentiation', '0', '-1'],
    ['sqrt', '-1'],
    ['sqrt', 'abc'],
    ['sqrt', ''],
    ['sqrt', 'Infinity'],
  ])('reporta erro para %s %s %s', (...args) => {
    const result = run(...args);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Erro:');
    expect(result.stdout).toBe('');
  });

  test.each([[], ['sqrt'], ['sqrt', '9', '2'], ['modulo', '10'], ['exponentiation', '2']])('valida quantidade de argumentos: %j', (...args) => {
    const result = run(...args);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Uso:');
  });
});

describe('entradas inválidas', () => {
  test.each(['modulo', 'exponentiation', 'squareRoot'])('valida primeiro operando de %s', (operation) => {
    for (const value of [NaN, Infinity, -Infinity, '9', undefined]) {
      expect(() => calculate(operation, value, 2)).toThrow('números válidos');
    }
  });
  test.each(['modulo', 'exponentiation'])('valida segundo operando de %s', (operation) => {
    for (const value of [NaN, Infinity, -Infinity, '2', undefined]) {
      expect(() => calculate(operation, 9, value)).toThrow('números válidos');
    }
  });
  test('operação desconhecida', () => {
    expect(() => calculate('power', 2, 3)).toThrow('Operação inválida');
  });
  test('operando NaN', () => {
    expect(() => calculate('addition', NaN, 3)).toThrow('números válidos');
  });
  test('operando Infinity', () => {
    expect(() => calculate('addition', Infinity, 3)).toThrow('números válidos');
  });
});
