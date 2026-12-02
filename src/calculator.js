#!/usr/bin/env node
/**
 * Calculadora CLI
 *
 * Operações suportadas:
 *   addition (+)       - adição
 *   subtraction (-)  - subtração
 *   multiplication (*)  - multiplicação
 *   division (/)    - divisão (divisão por zero retorna erro)
 *   modulo (%)      - resto da divisão
 *   power (^)       - potenciação
 *   squareRoot      - raiz quadrada
 *
 * Uso: node src/calculator.js <operação> <número1> <número2>
 *      node src/calculator.js squareRoot <número>
 * Ex.: node src/calculator.js addition 2 3
 */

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
  modulo: (a, b) => {
    if (b === 0) {
      throw new Error('Divisão por zero não é permitida.');
    }
    return a % b;
  },
  power: (a, b) => {
    const result = a ** b;
    if (!Number.isFinite(result)) {
      throw new Error('Resultado da potenciação não é um número válido.');
    }
    return result;
  },
  squareRoot: (a) => {
    if (a < 0) {
      throw new Error('Raiz quadrada de número negativo não é permitida.');
    }
    return Math.sqrt(a);
  },
};

// Aceita também os símbolos das operações
const aliases = { '+': 'addition', '-': 'subtraction', '*': 'multiplication', x: 'multiplication', '/': 'division', '%': 'modulo', '^': 'power' };

function calculate(operation, a, b) {
  const name = aliases[operation] || operation;
  const fn = operations[name];
  if (!fn) {
    throw new Error(`Operação inválida: "${operation}". Use: addition, subtraction, multiplication, division, modulo, power, squareRoot.`);
  }
  if (!Number.isFinite(a) || (name !== 'squareRoot' && !Number.isFinite(b))) {
    throw new Error('Os operandos devem ser números válidos.');
  }
  return fn(a, b);
}

function main(args) {
  if (args.length !== (args[0] === 'squareRoot' ? 2 : 3)) {
    console.error('Uso: node src/calculator.js <addition|subtraction|multiplication|division|modulo|power> <número1> <número2>\n     node src/calculator.js squareRoot <número>');
    process.exit(1);
  }
  const [operation, x, y] = args;
  const toNumber = (s) => (s.trim() === '' ? NaN : Number(s));
  try {
    console.log(calculate(operation, toNumber(x), y === undefined ? undefined : toNumber(y)));
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { calculate };
