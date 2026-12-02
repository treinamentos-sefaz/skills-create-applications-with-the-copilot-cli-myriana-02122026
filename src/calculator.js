#!/usr/bin/env node
/**
 * Calculadora CLI
 *
 * Operações suportadas:
 *   add (+)       - adição
 *   subtract (-)  - subtração
 *   multiply (*)  - multiplicação
 *   divide (/)    - divisão (divisão por zero retorna erro)
 *
 * Uso: node src/calculator.js <operação> <número1> <número2>
 * Ex.: node src/calculator.js add 2 3
 */

const operations = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => {
    if (b === 0) {
      throw new Error('Divisão por zero não é permitida.');
    }
    return a / b;
  },
};

// Aceita também os símbolos das operações
const aliases = { '+': 'add', '-': 'subtract', '*': 'multiply', x: 'multiply', '/': 'divide' };

function calculate(operation, a, b) {
  const name = aliases[operation] || operation;
  const fn = operations[name];
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}". Use: add, subtract, multiply, divide.`);
  }
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Os operandos devem ser números válidos.');
  }
  return fn(a, b);
}

function main(args) {
  if (args.length !== 3) {
    console.error('Uso: node src/calculator.js <add|subtract|multiply|divide> <número1> <número2>');
    process.exit(1);
  }
  const [operation, x, y] = args;
  const toNumber = (s) => (s.trim() === '' ? NaN : Number(s));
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

module.exports = { calculate };
