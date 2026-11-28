#!/usr/bin/env node
/**
 * check-slop.mjs — fails the build if AI-slop copy creeps into the app.
 *
 * Rules live in ./COPY.md. Agent-facing version: .agents/skills/amal-copy/.
 * Run:  npm run check:slop         (errors fail, warnings print)
 *       node scripts/check-slop.mjs --warn-only
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const TARGETS = ['app', 'src'];
const SKIP_DIRS = new Set(['node_modules', '.expo', '.git', 'assets', 'coverage']);
const WARN_ONLY = process.argv.includes('--warn-only');

const RULES = [
  {
    label: 'hype-bn',
    severity: 'error',
    re: /সহজেই|নিমেষে|এক ক্লিকে|শক্তিশালী|অসাধারণ|অভূতপূর্ব|বিশ্বমানের|সেরা অভিজ্ঞতা|আধুনিক প্রযুক্তি|স্মার্ট সমাধান|রূপান্তর করে দিক|নতুন যাত্রা/g,
  },
  {
    label: 'hype-en',
    severity: 'error',
    re: /\b(seamless(ly)?|effortless(ly)?|game[- ]chang\w*|revolutionar\w*|world[- ]class|industry[- ]leading|next[- ]level|empower\w*|unlock\w*|delve|cutting[- ]edge)\b/gi,
  },
  {
    label: 'empty-proof',
    severity: 'error',
    re: /হাজারো ব্যবহারকারী|বিশেষজ্ঞদের মতে|trusted by thousands|industry[- ]recognized/gi,
  },
  {
    label: 'cadence',
    severity: 'error',
    re: /শুধু নয়[^।]{0,60}বরং|not just [^,.]{0,40}, but/gi,
  },
  {
    label: 'filler',
    severity: 'warn',
    re: /এটা মনে রাখা জরুরি|মূল কথা হলো|let's dive in|here's the thing/gi,
  },
  {
    label: 'emoji',
    severity: 'error',
    re: /\p{Extended_Pictographic}/gu,
  },
];

/**
 * Religious source text is governed by CONTENT-POLICY.md, not this checker:
 * a vocative "!" inside a translated dua is scripture, not hype.
 * Hype vocabulary is still policed there; punctuation rules are relaxed.
 */
const RELAXED_IN_CONTENT = new Set(['exclamation', 'em-dash']);
const isContentPath = (rel) => rel.startsWith('src/content/');

const files = [];
function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) walk(full);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(full);
  }
}
for (const t of TARGETS) walk(join(ROOT, t));

const findings = [];

for (const file of files) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    // Skip comments — this file polices product copy, not engineering notes.
    if (/^(\/\/|\/\*|\*|#)/.test(line)) return;
    // Explicit opt-out for a single line (e.g. a quoted original text).
    if (line.includes('slop-ignore')) return;

    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      const match = rule.re.exec(line);
      if (match) {
        findings.push({ rel, line: i + 1, label: rule.label, severity: rule.severity, hit: match[0] });
      }
    }

    // Exclamation marks in prose (ignore code operators like !== and !=).
    const codeStripped = line.replace(/!==|!=|!\(/g, '');
    if (/[\u0980-\u09FF]!/.test(codeStripped) || /"[^"]*[A-Za-z\u0980-\u09FF]!"/.test(codeStripped)) {
      findings.push({ rel, line: i + 1, label: 'exclamation', severity: 'warn', hit: '!' });
    }

    // Two or more em dashes in one line of copy.
    const dashes = (line.match(/—/g) || []).length;
    if (dashes >= 2 && /[\u0980-\u09FF]/.test(line)) {
      findings.push({ rel, line: i + 1, label: 'em-dash', severity: 'warn', hit: `${dashes}× —` });
    }
  });
}

const relevant = findings.filter(
  (f) => !(isContentPath(f.rel) && RELAXED_IN_CONTENT.has(f.label))
);
const relaxedCount = findings.length - relevant.length;

const errors = relevant.filter((f) => f.severity === 'error');
const warnings = relevant.filter((f) => f.severity === 'warn');

const print = (list) =>
  list.forEach((f) => console.log(`  ${f.rel}:${f.line}  [${f.label}]  "${f.hit}"`));

console.log(`\ncheck:slop — scanned ${files.length} files in app/ + src/\n`);
if (errors.length) {
  console.log(`ERRORS (${errors.length}) — fix before committing:`);
  print(errors);
}
if (warnings.length) {
  console.log(`${errors.length ? '\n' : ''}WARNINGS (${warnings.length}):`);
  print(warnings);
}
if (!relevant.length) console.log('  clean — no slop patterns found.\n');
if (relaxedCount) {
  console.log(`  ${relaxedCount} punctuation hit(s) inside src/content/ relaxed (religious source text).\n`);
}

const failed = errors.length > 0 && !WARN_ONLY;
console.log(
  failed ? '\nFAIL: slop patterns found. See amal/COPY.md §2.\n' : '\nPASS\n'
);
process.exit(failed ? 1 : 0);
