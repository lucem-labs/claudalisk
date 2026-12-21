import { spawnSync } from 'node:child_process';
import { accessSync, appendFileSync, constants, statSync } from 'node:fs';
import { dirname } from 'node:path';

export const USAGE = 'Usage: node scripts/check-scanners.mjs --tool <name>[,<name>]...';

export const SCANNERS = {
  betterleaks: { variable: 'CI_SCANNER_BETTERLEAKS', versionArgs: ['version'] },
  'osv-scanner': { variable: 'CI_SCANNER_OSV_SCANNER', versionArgs: ['--version'] },
  semgrep: { variable: 'CI_SCANNER_SEMGREP', versionArgs: ['--version'] },
  trivy: { variable: 'CI_SCANNER_TRIVY', versionArgs: ['--version'] },
  uv: { variable: 'CI_SCANNER_UV', versionArgs: ['--version'] },
  zizmor: { variable: 'CI_SCANNER_ZIZMOR', versionArgs: ['--version'] },
};

export class UsageError extends Error {
  exitCode = 2;
  constructor(message) {
    super(`${message}\n${USAGE}`);
  }
}

export function parseArgs(argv) {
  const tools = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg !== '--tool') throw new UsageError(`Unknown argument '${arg}'.`);
    const names = String(argv[++i] ?? '').split(',').map((name) => name.trim()).filter(Boolean);
    if (names.length === 0) throw new UsageError('--tool needs a tool name.');
    tools.push(...names);
  }
  if (tools.length === 0) throw new UsageError('Name at least one tool with --tool.');
  const unknown = tools.filter((name) => !Object.hasOwn(SCANNERS, name));
  if (unknown.length) throw new UsageError(`Unknown scanner '${unknown[0]}'. Known scanners: ${Object.keys(SCANNERS).join(', ')}.`);
  return { tools: [...new Set(tools)] };
}

function isExecutableFile(path) {
  try {
    accessSync(path, constants.X_OK);
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function versionOf(path, args) {
  const result = spawnSync(path, args, { encoding: 'utf8' });
  if (result.status !== 0) return { failure: (result.stderr || result.error?.message || `exit ${result.status}`).trim().split(/\r?\n/)[0] };
  return { version: result.stdout.trim().split(/\r?\n/)[0] };
}

export function findScanner(name, { env, isExecutable = isExecutableFile, version = versionOf }) {
  const { variable, versionArgs } = SCANNERS[name];
  const path = env[variable];
  if (!path) return { name, problem: `${name}: ${variable} is not set.` };
  if (!isExecutable(path)) return { name, problem: `${name}: ${variable} names ${path}, which is not an executable file.` };
  const ran = version(path, versionArgs);
  if (ran.failure !== undefined) return { name, problem: `${name}: ${path} ${versionArgs.join(' ')} failed: ${ran.failure}` };
  return { name, path, version: ran.version };
}

export function main(argv, { env = process.env, log = console.log, io = {} } = {}) {
  const { tools } = parseArgs(argv);
  const scanners = tools.map((name) => findScanner(name, { env, ...io }));
  const found = scanners.filter((scanner) => scanner.path);
  for (const { name, path, version } of found) log(`${name} at ${path}: ${version}`);
  const missing = scanners.filter((scanner) => scanner.problem);
  if (missing.length) {
    throw new Error([
      `This runner lacks ${missing.map(({ name }) => name).join(', ')}.`,
      ...missing.map(({ problem }) => `  - ${problem}`),
      'The CI runner image carries the scanners and sets each CI_SCANNER_<NAME> variable to the path of its binary (CLA-0071).',
    ].join('\n'));
  }
  const folders = [...new Set(found.map(({ path }) => dirname(path)))];
  if (env.GITHUB_PATH) appendFileSync(env.GITHUB_PATH, folders.map((folder) => `${folder}\n`).join(''));
  return found;
}

export async function checkScanners({ argv, env = process.env }) {
  main(argv, { env });
}
