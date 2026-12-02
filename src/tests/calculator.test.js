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
  test('resto com números positivos e negativos', () => {
    expect(calculate('modulo', 7, 3)).toBe(1);
    expect(calculate('modulo', -7, 3)).toBe(-1);
    expect(calculate('%', 6, 3)).toBe(0);
  });
  test('divisor zero lança erro', () => {
    expect(() => calculate('modulo', 5, 0)).toThrow('Divisão por zero');
  });
});

describe('power', () => {
  test('potências e símbolo ^', () => {
    expect(calculate('power', 2, 3)).toBe(8);
    expect(calculate('^', 4, -1)).toBe(0.25);
    expect(calculate('power', 3, 0)).toBe(1);
  });
  test('resultados não reais ou não finitos lançam erro', () => {
    expect(() => calculate('power', -1, 0.5)).toThrow('potenciação');
    expect(() => calculate('power', 0, -1)).toThrow('potenciação');
    expect(() => calculate('power', 1e308, 2)).toThrow('potenciação');
  });
});

describe('squareRoot', () => {
  test('raiz quadrada com um operando', () => {
    expect(calculate('squareRoot', 9)).toBe(3);
    expect(calculate('squareRoot', 0)).toBe(0);
    expect(calculate('squareRoot', 0.25)).toBe(0.5);
  });
  test('número negativo lança erro', () => {
    expect(() => calculate('squareRoot', -1)).toThrow('número negativo');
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
  test('operandos inválidos nas novas operações', () => {
    expect(() => calculate('modulo', 1, NaN)).toThrow('números válidos');
    expect(() => calculate('power', 2)).toThrow('números válidos');
    expect(() => calculate('squareRoot', Infinity)).toThrow('números válidos');
  });
});

describe('CLI', () => {
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, '../calculator.js'), ...args], { encoding: 'utf8' });

  test('executa as novas operações', () => {
    expect(run('modulo', '7', '3').stdout.trim()).toBe('1');
    expect(run('power', '2', '3').stdout.trim()).toBe('8');
    expect(run('squareRoot', '9').stdout.trim()).toBe('3');
  });
  test('informa erros e rejeita quantidade incorreta de operandos', () => {
    const negative = run('squareRoot', '-1');
    expect(negative.status).toBe(1);
    expect(negative.stderr).toContain('número negativo');
    expect(run('squareRoot', '9', '2').status).toBe(1);
    expect(run('power', '2').status).toBe(1);
  });
});
