import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [directory, profile = 'actions'] = process.argv.slice(2);
const checks = new Map(Object.entries({
  actions: null, static: 'static-ci', npm: 'node-ci', pip: 'python-ci',
  maven: 'java-ci', nuget: 'dotnet-ci', gomod: 'go-ci', docker: 'docker-build'
}));
if (!directory || !checks.has(profile)) {
  throw Error('Usage: node scripts/onboard.mjs TARGET ' + [...checks.keys()].join('|'));
}
const root = fileURLToPath(new URL('../', import.meta.url));
const sha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const target = resolve(directory);
if (!existsSync(join(target, '.git'))) throw Error('Use a local Git checkout as TARGET');
const gh = join(target, '.github');
const wf = join(gh, 'workflows', 'shared-ci.yml');
const dep = join(gh, 'dependabot.yml');
if (existsSync(wf)) throw Error('shared-ci.yml exists. Review and update it manually.');
const use = name => '    uses: edcampbe/github-pipelines/.github/workflows/' + name + '.yml@' + sha + '\n';
let yaml = 'name: Shared CI\non: [push, pull_request, workflow_dispatch]\npermissions:\n  contents: read\njobs:\n  security:\n' + use('security');
if (['actions','static','docker'].includes(profile)) yaml += '    with:\n      dependencies: false\n';
if (profile === 'pip') yaml += '    with:\n      resolve-python: true\n';
if (profile === 'maven') yaml += '    with:\n      resolve-maven: true\n';
if (checks.get(profile)) yaml += '  build:\n' + use(checks.get(profile));
const template = profile === 'static' ? 'actions' : profile;
const config = readFileSync(join(root, 'templates', 'dependabot', template + '.yml'));
mkdirSync(join(gh, 'workflows'), { recursive: true });
writeFileSync(wf, yaml, {flag: 'wx'});
if (existsSync(dep)) console.log('Existing Dependabot file preserved. Merge template changes manually.');
else writeFileSync(dep, config, {flag: 'wx'});
console.log('Review the generated files in', gh, 'before committing.');
