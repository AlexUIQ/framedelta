import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,mkdirSync,symlinkSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readWorkspace} from '../src/experiments.js';
const cli = fileURLToPath(new URL('../scripts/batch.mjs',import.meta.url));
const reference = fileURLToPath(new URL('../examples/trials.json',import.meta.url));
const run = (...args) => spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});

test('batch stdout stays valid workspace JSON and preserves provenance',()=>{
  const result=run(reference,'--format','json');
  assert.equal(result.status,0,result.stderr);
  const workspace=readWorkspace(result.stdout);
  const p=workspace.projects[0];
  assert.ok(p.runs.length>=2);
  assert.equal(p.runs.every(r=>r.demo),true);
  assert.equal(p.trim,1);
  assert.equal(p.runs[0].stats.series,undefined);
  assert.equal(p.runs[0].file,undefined);
  assert.equal(p.runs[0].group,'a');
});
test('batch Markdown reports per-run spread and example status',()=>{
  const result=run(reference,'--format','markdown');
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/synthetic examples/);
  assert.match(result.stdout,/IQR is not a confidence interval/);
});
test('rejects duplicate paths, absolute paths and invalid manifest types',t=>{
  const dir=mkdtempSync(join(tmpdir(),'framedelta-test-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const manifest=join(dir,'trials.json');
  const spec={version:1,name:'Test benchmark',budget_ms:10,trim_s:0,
    trials:[{group:'a',label:'A',file:'one.csv'},{group:'b',label:'B',file:'one.csv'}]};
  const check=(pattern)=>{
    writeFileSync(manifest,JSON.stringify(spec));
    const result=run(manifest,'--format','json');
    assert.equal(result.status,1);
    assert.equal(result.stdout,'');
    assert.match(result.stderr,pattern);
  };
  check(/Duplicate/);
  spec.trials[1].file='/two.csv';check(/relative/);
  spec.trials[1].file='../two.csv';check(/relative/);
  spec.trials[1].file='subdir\\two.csv';check(/relative/);
  spec.trials[1].file='two.csv';spec.budget_ms='33';check(/Invalid manifest/);
  spec.budget_ms=33;spec.trials[1].group='a';check(/one A trial and one B trial/);
});
test('rejects an outward symlink and does not include host paths', {skip: process.platform==='win32'},t=>{
  const dir=mkdtempSync(join(tmpdir(),'framedelta-test-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const home=join(dir,'intended');mkdirSync(home);
  const outside=join(dir,'outside.csv');writeFileSync(outside,'frametime_ms\n8');
  writeFileSync(join(home,'a.csv'),'frametime_ms\n10');
  symlinkSync(outside,join(home,'b.csv'));
  const manifest=join(home,'trials.json');
  writeFileSync(manifest,JSON.stringify({version:1,name:'Test',budget_ms:20,trim_s:0,
    trials:[{group:'a',label:'A',file:'a.csv'},{group:'b',label:'B',file:'b.csv'}]}));
  const result=run(manifest);
  assert.equal(result.status,1);assert.match(result.stderr,/must be inside/);assert.ok(!result.stderr.includes(dir));
});
