import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../src/core.js';
import {readWorkspace, withRun, summarizeRuns, trialReport} from '../src/experiments.js';
const project={id:'p1',name:'A/B run set',protocol:'Scene <tag>',cap:33.33,trim:0,runs:[]};
const fresh=()=>({version:1,projects:[structuredClone(project)]});
const add=(ws,id,group,frames)=>withRun(ws,{projectId:'p1',id,group,label:'run '+id,stats:analyze(frames,33.33)});
test('save only summary data and leave original workspace unchanged',()=>{
  const base=fresh();
  const next=add(base,'1','a',[10,20]);
  assert.equal(base.projects[0].runs.length,0);
  assert.equal(next.projects[0].runs[0].stats.n,2);
  assert.equal(Object.hasOwn(next.projects[0].runs[0].stats,'series'),false);
  assert.deepEqual(readWorkspace(JSON.stringify(next)),next);
});
test('reject unsupported versions and structurally inconsistent metrics',()=>{
  assert.throws(()=>readWorkspace('{"version":2,"projects":[]}'),/not a valid/);
  const x=add(fresh(),'1','a',[10,20]);x.projects[0].runs[0].stats.p99=2;
  assert.throws(()=>readWorkspace(JSON.stringify(x)),/not a valid/);
});
test('reject duplicate IDs and preserve user-provided display strings as text',()=>{
  assert.throws(()=>add(add(fresh(),'1','a',[10]),'1','b',[20]),/not a valid/);
  const x=fresh();x.projects[0].name='<img>';
  assert.equal(readWorkspace(JSON.stringify(x)).projects[0].name,'<img>');
});
test('each run has equal weight regardless of number of frames it contains',()=>{
  let w=add(fresh(),'fast','a',Array(100).fill(5));
  w=add(w,'slow','a',[20]);
  const {a,b}=summarizeRuns(w.projects[0].runs);
  assert.equal(a.count,2);assert.equal(a.bands.fps.middle,125);
  assert.equal(a.bands.fps.low,87.5);assert.equal(a.bands.fps.high,162.5);
  assert.equal(b,null);
});
test('trial Markdown reports synthetic provenance and escapes markup',()=>{
  const p=add(fresh(),'1','a',[10]).projects[0];p.runs[0].demo=true;p.runs[0].label='a|b';
  const md=trialReport(p);
  assert.match(md,/Contains synthetic examples/);assert.match(md,/a&#124;b/);
  assert.match(md,/Scene &#60;tag&#62;/);assert.match(md,/not a confidence interval/);
});
