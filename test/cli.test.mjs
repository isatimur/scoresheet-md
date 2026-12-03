// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/scoresheet-md/scripts/scoresheet-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'scoresheet-md.mjs');
const ENGINE = path.join(root, 'skills', 'scoresheet-md', 'scripts', 'scoresheet-md.mjs');
const example = path.join(root, 'examples', 'mini-golf.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scoresheet-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { type: 'grid', title: '', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /5 problems/);
  assert.match(bad.stderr, /"players" is required/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"type":"tally","title":"T","players":2}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'card.html');
  const r = run(['render', example, '--theme', 'arcade', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /golf sheet, theme arcade, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="card theme-arcade /);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  const land = path.join(tmp, 'out', 'land.html');
  assert.equal(run(['render', example, '--orientation', 'landscape', '--copies', '2', '--out', land]).status, 0);
  assert.match(fs.readFileSync(land, 'utf8'), /@page\{size:297mm 210mm/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', { type: 'grid', title: 'T', players: 2, rounds: 2 });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'chalk,arcade', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--copies', '3']).status, 2);
  assert.equal(run(['render', example, '--orientation', 'tilted']).status, 2);
  assert.equal(run(['totals']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});

test('totals prints what the engine computed', () => {
  const r = run(['totals', path.join(root, 'examples', 'family-card-night.json')]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Nana Ruth\s+27/);
  assert.match(run(['totals', path.join(root, 'examples', 'office-ping-pong.json')]).stdout, /champion\s+Priya/);
});

test('a wrong total in the file fails validate with the real sum', () => {
  const bad = write('wrong-total.json', { type: 'grid', title: 'T', players: ['Ana'], rounds: 2, scores: [[3, 4]], totals: [8] });
  const r = run(['validate', bad]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /says 8 for Ana, but the scores add up to 7/);
});
