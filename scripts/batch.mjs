import {readFile, realpath, stat} from 'node:fs/promises';
import {basename, dirname, isAbsolute, relative, resolve, sep} from 'node:path';
import {randomUUID} from 'node:crypto';
import {analyze, MAX_BYTES, parseCSV} from '../src/core.js';
import {MAX_RUNS, readWorkspace, SCHEMA_VERSION, trialReport} from '../src/experiments.js';

const help = 'Usage: node scripts/batch.mjs MANIFEST.json [--format markdown|json]';
const bad = message => new Error(message);
const allowed = (value, fields) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).every(key => fields.includes(key));
const text = (value, max) => typeof value === 'string' && value === value.trim() &&
  value.length > 0 && value.length <= max && !/[\x00-\x1f]/.test(value);
const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;

async function bounded(path, limit) {
  const size = await stat(path);
  if (!size.isFile() || size.size > limit) throw bad('Expected a regular file of at most ' + limit + ' bytes: ' + basename(path));
  const content = await readFile(path);
  if (content.length > limit) throw bad('File grew above size limit while being read.');
  return {content: new TextDecoder('utf-8', {fatal:true}).decode(content), key: size.dev + ':' + size.ino};
}

async function batch(path) {
  const canonical = await realpath(path);
  let manifest;
  const {content} = await bounded(canonical, 65536);
  try { manifest = JSON.parse(content); }
  catch { throw bad('Manifest must be valid JSON.'); }

  if (!allowed(manifest, ['version','name','protocol','budget_ms','trim_s','synthetic','trials']) ||
      manifest.version !== 1 || !text(manifest.name,80) ||
      (manifest.protocol !== undefined && (typeof manifest.protocol !== 'string' || manifest.protocol.length > 1500)) ||
      !number(manifest.budget_ms, 1, 1000) || !number(manifest.trim_s, 0, 600) ||
      (manifest.synthetic !== undefined && typeof manifest.synthetic !== 'boolean') ||
      !Array.isArray(manifest.trials) || manifest.trials.length < 2 || manifest.trials.length > MAX_RUNS) {
    throw bad('Invalid manifest: use version 1, name, budget_ms, trim_s, and 2–60 trials.');
  }
  const seenPaths = new Set(), labels = new Set(), trialPaths = new Set(), files = new Set();
  for (const trial of manifest.trials) {
    if (!allowed(trial, ['group','label','file']) || !['a','b'].includes(trial.group) ||
        !text(trial.label,120) || !text(trial.file,512) || !/\.csv$/i.test(trial.file) ||
        isAbsolute(trial.file) || /[\\:]/.test(trial.file) ||
        trial.file.split('/').some(part => !part || part === '..' || part === '.')) {
      throw bad('Invalid trial: use group a or b, a label, and a relative .csv path below the manifest folder.');
    }
    const identity = trial.group + ':' + trial.label;
    if (labels.has(identity) || trialPaths.has(trial.file)) throw bad('Duplicate trial label or file: ' + trial.file);
    labels.add(identity);trialPaths.add(trial.file);
  }
  if (!['a','b'].every(g => manifest.trials.some(t => t.group === g))) {
    throw bad('At least one A trial and one B trial are required.');
  }

  const root = dirname(canonical), runs = [], warnings = [];
  for (const trial of manifest.trials) {
    try {
      const file = await realpath(resolve(root, trial.file));
      const fromRoot = relative(root, file);
      if (!fromRoot || fromRoot === '..' || fromRoot.startsWith('..' + sep) || isAbsolute(fromRoot)) {
        throw bad('File must be inside the manifest folder, including symbolic links.');
      }
      if (seenPaths.has(file)) throw bad('The same capture must not be used twice.');
      seenPaths.add(file);
      const {content, key} = await bounded(file, MAX_BYTES);
      if (files.has(key)) throw bad('The same capture must not be used twice.');
      files.add(key);
      const {frames, skipped} = parseCSV(content);
      const {series, ...stats} = analyze(frames, manifest.budget_ms, manifest.trim_s);
      const prefix = 'Trial ' + trial.group.toUpperCase() + ' / ' + trial.label + ': ';
      if (skipped) warnings.push(prefix + skipped + ' invalid row(s) skipped.');
      if (stats.n < 100) warnings.push(prefix + 'fewer than 100 frames; tail estimates are unstable.');
      runs.push({id:randomUUID(), group:trial.group, label:trial.label, demo:manifest.synthetic ?? false, stats});
    } catch (error) {
      // Do not leak absolute filesystem paths from I/O errors in reports.
      throw bad(trial.file + ': ' + (error.code ? 'cannot read the capture (' + error.code + ').' : error.message));
    }
  }
  const project = {id:randomUUID(), name:manifest.name, protocol:manifest.protocol ?? '',
    cap:manifest.budget_ms, trim:manifest.trim_s, runs};
  const workspace = readWorkspace(JSON.stringify({version:SCHEMA_VERSION, projects:[project]}));
  if (['a','b'].some(g => runs.filter(r=>r.group===g).length<3)) warnings.push('Use at least three comparable trials per variant.');
  const seconds = runs.map(run => run.stats.seconds);
  if (Math.min(...seconds) / Math.max(...seconds) < .8) warnings.push('Trial durations differ by over 20%; compare matched scenes.');
  return {workspace, warnings};
}

const args = process.argv.slice(2);
try {
  if (args.length === 1 && args[0] === '--help') console.log(help);
  else {
    if (![1,3].includes(args.length) || !args[0] || args[0].startsWith('-') ||
        (args.length===3 && (args[1]!=='--format' || !['markdown','json'].includes(args[2])))) {
      throw bad('Invalid command line.');
    }
    const {workspace,warnings} = await batch(args[0]);
    for (const warning of warnings) console.error('Warning: '+warning);
    const output = args[2]==='json' ? JSON.stringify(workspace,null,2)+'\n' : trialReport(workspace.projects[0]);
    process.stdout.write(output);
  }
} catch (error) {
  console.error((error.code ? 'Cannot read manifest (' + error.code + ').' : error.message) + '\n' + help);
  process.exitCode = 1;
}
