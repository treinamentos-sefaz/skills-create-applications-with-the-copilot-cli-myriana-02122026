#!/usr/bin/env node
/**
 * Calculadora CLI
 *
 * Operações suportadas:
 *   addition (+)       - adição
 *   subtraction (-)  - subtração
 *   multiplication (*)  - multiplicação
 *   division (/)    - divisão (divisão por zero retorna erro)
 *   modulo (%)      - resto da divisão (divisor zero retorna erro)
 *   power (^)       - exponenciação
 *   squareRoot      - raiz quadrada (número negativo retorna erro)
 *
 * Uso: node src/calculator.js <operação> <número1> <número2>
 * Ex.: node src/calculator.js addition 2 3
 */

function modulo(a, b) {
  if (b === 0) {
    throw new Error('Módulo por zero não é permitido.');
  }
  return a % b;
}

function power(base, exponent) {
  return Math.pow(base, exponent);
}

function squareRoot(n) {
  if (n < 0) {
    throw new Error('Não é possível calcular a raiz quadrada de número negativo.');
  }
  return Math.sqrt(n);
}

const operations = {
  addition: (a, b) => a + b,
  subtraction: (a, b) => a - b,
  multiplication: (a, b) => a * b,
  division: (a, b) => {
    if (b === 0) {
      throw new Error('Divisão por zero não é permitida.');
    }
    return a / b;
  },
  modulo: (a, b) => modulo(a, b),
  power: (a, b) => power(a, b),
  squareRoot: (a) => squareRoot(a),
};

// Aceita também os símbolos das operações
const aliases = { '+': 'addition', '-': 'subtraction', '*': 'multiplication', x: 'multiplication', '/': 'division', '%': 'modulo', '^': 'power', sqrt: 'squareRoot' };

const unary = new Set(['squareRoot']);

function calculate(operation, a, b) {
  const name = aliases[operation] || operation;
  const fn = operations[name];
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}". Use: addition, subtraction, multiplication, division, modulo, power, squareRoot.`);
  }
  if (!Number.isFinite(a) || (!unary.has(name) && !Number.isFinite(b))) {
    throw new Error('Os operandos devem ser números válidos.');
  }
  return fn(a, b);
}

function main(args) {
  const isUnary = unary.has(aliases[args[0]] || args[0]);
  if (args.length !== (isUnary ? 2 : 3)) {
    console.error('Uso: node src/calculator.js <addition|subtraction|multiplication|division|modulo|power> <número1> <número2>');
    console.error('     node src/calculator.js squareRoot <número>');
    process.exit(1);
  }
  const [operation, x, y] = args;
  const toNumber = (s) => (s === undefined ? 0 : s.trim() === '' ? NaN : Number(s));
  try {
    console.log(calculate(operation, toNumber(x), toNumber(y)));
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { calculate, modulo, power, squareRoot };
