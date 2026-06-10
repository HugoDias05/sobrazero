'use strict';

const fs = require('fs');
const path = require('path');

const reportPath = path.join(__dirname, '..', 'relatorio.json');
if (!fs.existsSync(reportPath)) {
  console.error('relatorio.json não encontrado.');
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));

const total = report.numTotalTests;
const passed = report.numPassedTests;
const failed = report.numFailedTests;
const skipped = report.numPendingTests;
const duration = (((report.testResults || []).reduce((acc, s) => acc + ((s.endTime || 0) - (s.startTime || 0)), 0)) / 1000).toFixed(2);

const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

console.log('\n' + BOLD + CYAN + '═══════════════════════════════════════════════════' + RESET);
console.log(BOLD + CYAN + '       RELATÓRIO DE TESTES — SobraZero Backend' + RESET);
console.log(BOLD + CYAN + '═══════════════════════════════════════════════════' + RESET + '\n');

(report.testResults || []).forEach(suite => {
  // Jest JSON report uses 'name' for file path and 'assertionResults' for tests
  const suiteName = path.relative(path.join(__dirname, '..'), suite.name || suite.testFilePath || '');
  const suiteOk = suite.status === 'passed';
  const icon = suiteOk ? GREEN + '✓' : RED + '✗';
  console.log(`  ${icon}${RESET} ${BOLD}${suiteName}${RESET}`);

  const tests = suite.assertionResults || suite.testResults || [];
  tests.forEach(test => {
    const testIcon = test.status === 'passed' ? GREEN + '    ✓' : RED + '    ✗';
    const ancestors = (test.ancestorTitles || []).join(' > ');
    const label = ancestors ? `${ancestors} > ${test.title}` : test.title;
    console.log(`${testIcon}${RESET} ${label}`);
  });
  console.log('');
});

console.log(BOLD + CYAN + '───────────────────────────────────────────────────' + RESET);
console.log(`  ${BOLD}Total:${RESET}   ${total} testes`);
console.log(`  ${GREEN}${BOLD}Passou:${RESET}  ${passed}`);
if (failed > 0) console.log(`  ${RED}${BOLD}Falhou:${RESET}  ${failed}`);
if (skipped > 0) console.log(`  ${YELLOW}${BOLD}Pulado:${RESET}  ${skipped}`);
console.log(`  ${BOLD}Tempo:${RESET}   ${duration}s`);
console.log(BOLD + CYAN + '═══════════════════════════════════════════════════' + RESET + '\n');

if (failed > 0) process.exit(1);
