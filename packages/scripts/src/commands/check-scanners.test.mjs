import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SCANNERS, UsageError, checkScanners, findScanner, main, parseArgs } from './check-scanners.mjs';

function folder(t) {
  const path = mkdtempSync(join(tmpdir(), 'check-scanners-test-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

const present = { isExecutable: () => true, version: (path) => ({ version: `${path} 1.2.3` }) };

test('every scanner has its own variable, CI_SCANNER_ and its name in capitals', () => {
  const variables = Object.values(SCANNERS).map(({ variable }) => variable);
  assert.equal(new Set(variables).size, variables.length);
  for (const [name, { variable }] of Object.entries(SCANNERS)) {
    assert.equal(variable, `CI_SCANNER_${name.toUpperCase().replaceAll('-', '_')}`, name);
  }
});

test('parseArgs reads comma-separated and repeated --tool values once each', () => {
  assert.deepEqual(parseArgs(['--tool', 'betterleaks, trivy', '--tool', 'trivy,uv']), { tools: ['betterleaks', 'trivy', 'uv'] });
});

test('parseArgs refuses missing values, unknown arguments and unknown scanners, with the usage line', () => {
  for (const argv of [[], ['--tool'], ['--tool', ','], ['--destination', 'x'], ['--tool', 'nope'], ['--tool', 'constructor']]) {
    assert.throws(() => parseArgs(argv), (error) => error instanceof UsageError && /\nUsage: node scripts\/check-scanners\.mjs/.test(error.message), argv.join(' '));
  }
});

test('findScanner reports a scanner whose variable is unset or empty', () => {
  for (const env of [{}, { CI_SCANNER_TRIVY: '' }]) {
    assert.deepEqual(findScanner('trivy', { env, ...present }), { name: 'trivy', problem: 'trivy: CI_SCANNER_TRIVY is not set.' });
  }
});

test('findScanner reports a variable that names no executable file, without running anything', () => {
  let ran = false;
  const found = findScanner('zizmor', { env: { CI_SCANNER_ZIZMOR: '/opt/zizmor' }, isExecutable: () => false, version: () => { ran = true; } });
  assert.deepEqual(found, { name: 'zizmor', problem: 'zizmor: CI_SCANNER_ZIZMOR names /opt/zizmor, which is not an executable file.' });
  assert.equal(ran, false);
});

test('findScanner reports a binary whose version command fails, with each scanner asked in its own way', () => {
  const asked = [];
  const version = (path, args) => { asked.push([path, ...args]); return { failure: 'no such file or directory' }; };
  const env = { CI_SCANNER_BETTERLEAKS: '/bin/betterleaks', CI_SCANNER_OSV_SCANNER: '/bin/osv-scanner' };
  assert.equal(findScanner('betterleaks', { env, isExecutable: () => true, version }).problem, 'betterleaks: /bin/betterleaks version failed: no such file or directory');
  assert.equal(findScanner('osv-scanner', { env, isExecutable: () => true, version }).problem, 'osv-scanner: /bin/osv-scanner --version failed: no such file or directory');
  assert.deepEqual(asked, [['/bin/betterleaks', 'version'], ['/bin/osv-scanner', '--version']]);
});

test('main logs each scanner with its version and adds each folder to GITHUB_PATH once', (t) => {
  const githubPath = join(folder(t), 'github_path');
  const env = { CI_SCANNER_BETTERLEAKS: '/usr/local/bin/betterleaks', CI_SCANNER_TRIVY: '/usr/local/bin/trivy', CI_SCANNER_UV: '/opt/uv/uv', GITHUB_PATH: githubPath };
  const logs = [];
  main(['--tool', 'betterleaks,trivy,uv'], { env, log: (line) => logs.push(line), io: present });
  assert.deepEqual(logs, [
    'betterleaks at /usr/local/bin/betterleaks: /usr/local/bin/betterleaks 1.2.3',
    'trivy at /usr/local/bin/trivy: /usr/local/bin/trivy 1.2.3',
    'uv at /opt/uv/uv: /opt/uv/uv 1.2.3',
  ]);
  assert.equal(readFileSync(githubPath, 'utf8'), '/usr/local/bin\n/opt/uv\n');
});

test('main fails with a message that names every missing scanner and leaves GITHUB_PATH alone', (t) => {
  const githubPath = join(folder(t), 'github_path');
  const env = { CI_SCANNER_BETTERLEAKS: '/usr/local/bin/betterleaks', CI_SCANNER_ZIZMOR: '/gone/zizmor', GITHUB_PATH: githubPath };
  const logs = [];
  const io = { isExecutable: (path) => path !== '/gone/zizmor', version: present.version };
  assert.throws(() => main(['--tool', 'betterleaks,osv-scanner,trivy,zizmor'], { env, log: (line) => logs.push(line), io }), (error) => {
    assert.equal(error.message, [
      'This runner lacks osv-scanner, trivy, zizmor.',
      '  - osv-scanner: CI_SCANNER_OSV_SCANNER is not set.',
      '  - trivy: CI_SCANNER_TRIVY is not set.',
      '  - zizmor: CI_SCANNER_ZIZMOR names /gone/zizmor, which is not an executable file.',
      'The CI runner image carries the scanners and sets each CI_SCANNER_<NAME> variable to the path of its binary (CLA-0071).',
    ].join('\n'));
    return true;
  });
  assert.deepEqual(logs, ['betterleaks at /usr/local/bin/betterleaks: /usr/local/bin/betterleaks 1.2.3']);
  assert.equal(existsSync(githubPath), false);
});

test('main runs the real version command of a binary the variable names', () => {
  const found = main(['--tool', 'uv'], { env: { CI_SCANNER_UV: process.execPath }, log: () => {} });
  assert.deepEqual(found, [{ name: 'uv', path: process.execPath, version: process.version }]);
});

test('the command fails on a missing scanner with exit code 1 and on an unknown one with a usage error that exits 2', async () => {
  await assert.rejects(checkScanners({ argv: ['--tool', 'trivy'], env: {} }), (error) => !(error instanceof UsageError) && /This runner lacks trivy\./.test(error.message));
  await assert.rejects(checkScanners({ argv: ['--tool', 'nope'], env: {} }), (error) => error instanceof UsageError && error.exitCode === 2);
});
