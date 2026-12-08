// Runs the browser tests split over a few processes at once (each has its own server and browser), so they finish sooner.
//   node run-parallel.mjs [selection] [-j N]
// selection is the same as for ocr-test.mjs: fast (default), slow, all, core, or test names joined with commas.
// Each group's output is printed when the group finishes; the failed checks are listed again at the end.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const jAt = args.indexOf('-j');
const jobs = jAt >= 0 ? Math.max(1, +args[jAt + 1] || 1) : Math.min(4, Math.max(1, os.cpus().length - 1));
const selection = args.filter((a, i) => i !== jAt && i !== jAt + 1)[0] || 'fast';

// the test names, the slow ones and the core ones, read from ocr-test.mjs so there is only one list
const src = fs.readFileSync(path.join(here, 'ocr-test.mjs'), 'utf8');
const names = [...src.match(/const TESTS = \{(.*)\};/)[1].matchAll(/(\w+):/g)].map(m => m[1]);
const setOf = v => new Set([...src.match(new RegExp(`const ${v} = new Set\\(\\[(.*?)\\]\\)`))[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
const SLOW = setOf('SLOW'), CORE = setOf('CORE');
const picks = selection.split(',').map(s => s.trim()).filter(Boolean);
const chosen = names.filter(n => picks.some(p => p === 'all' || p === n || (p === 'fast' && !SLOW.has(n)) || (p === 'slow' && SLOW.has(n)) || (p === 'core' && CORE.has(n))));
const unknown = picks.filter(p => !['all', 'fast', 'slow', 'core'].includes(p) && !names.includes(p));
if (unknown.length || !chosen.length) { console.error(`Unknown or empty selection: ${unknown.join(', ') || selection} (known: ${names.join(', ')})`); process.exit(2); }

// seconds each test took on the computer (2026-11-29), to split them into groups of about the same length
const SECS = { fire: 18, random: 3, layout: 6, back: 4, tabs: 4, streak: 12, pairs: 400, list: 200, translation: 10, practice: 7, chooser: 3, learn: 17, purple: 8, shop: 12, box: 11, phoneback: 8, avatar: 17, celebrate: 26, boxextra: 6, wand: 3, pictures: 9, name: 11, top: 4, history: 4, listlearn: 5, games: 26, shapes: 3, split: 6, ice: 7, games2: 29, update: 12, house: 10, battle: 42, gear: 12, pets: 24, duel: 50, group: 40 };
const groups = Array.from({ length: Math.min(jobs, chosen.length) }, () => ({ names: [], secs: 0 }));
for (const n of [...chosen].sort((a, b) => (SECS[b] || 3) - (SECS[a] || 3))) {
  const g = groups.reduce((a, b) => (b.secs < a.secs ? b : a));
  g.names.push(n); g.secs += SECS[n] || 3;
}
// run each group in the same order as the full suite
for (const g of groups) g.names.sort((a, b) => names.indexOf(a) - names.indexOf(b));

const t0 = Date.now();
console.log(`${chosen.length} tests in ${groups.length} groups: ${groups.map(g => g.names.join(',')).join('  |  ')}\n`);
const results = await Promise.all(groups.map((g, i) => new Promise(resolve => {
  const p = spawn(process.execPath, ['ocr-test.mjs', g.names.join(',')], { cwd: here, env: process.env });
  let out = '';
  p.stdout.on('data', d => { out += d; });
  p.stderr.on('data', d => { out += d; });
  p.on('close', code => {
    console.log(`===== group ${i + 1} (${g.names.join(', ')}) - ${Math.round((Date.now() - t0) / 1000)}s, exit ${code} =====\n${out}`);
    resolve({ code, fails: out.split('\n').filter(l => /^\s*FAIL\b/.test(l)) });
  });
})));
const fails = results.flatMap(r => r.fails);
const bad = results.filter(r => r.code !== 0).length;
console.log(`\nTook ${Math.round((Date.now() - t0) / 1000)}s.`);
if (fails.length) console.log(`Failed checks:\n${fails.join('\n')}`);
console.log(bad ? `\n${bad} group(s) FAILED` : '\nAll checks passed');
process.exit(bad ? 1 : 0);
