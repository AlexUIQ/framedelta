import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCSV,analyze,quantile,peakSeries,report} from '../src/core.js';
import {demo} from '../src/demo.js';

test('reads BOM, CRLF, alternate column order and escaped quotes',()=>{
  const x=parseCSV('\uFEFFApplication,ProcessID,"MsBetweenPresents"\r\n"demo,""nice""",1,10.2\r\n"demo,""nice""",1,20\r\n');
  assert.deepEqual(x,{frames:[10.2,20],skipped:0,column:'MsBetweenPresents'});
});
test('reads semicolon-separated decimal commas and tab-separated exports',()=>{
  assert.deepEqual(parseCSV('note;frametime_ms\r"";1,25\r"";2,50').frames,[1.25,2.5]);
  assert.deepEqual(parseCSV('note\tframetime_ms\n"hi\nthere"\t2').frames,[2]);
});
test('excludes missing, negative, zero, nonfinite and ragged rows',()=>{
  const x=parseCSV('frametime_ms,tag\n,ok\n-1,no\n0,no\nInfinity,no\n4,yes\n40\n\n');
  assert.equal(x.skipped,5);assert.deepEqual(x.frames,[4]);
});
test('does not trust an ambiguous or unsupported field',()=>{
  assert.throws(()=>parseCSV('fps\n200'),/Missing/);
  assert.throws(()=>parseCSV('frametime_ms\n"4'),/unclosed/);
  assert.throws(()=>parseCSV('frametime_ms\n"4"x'),/Malformed/);
  assert.throws(()=>parseCSV('frametime_ms\n0'),/No valid/);
});
test('rejects interleaved processes and swap chains',()=>{
  const columns='MsBetweenPresents,Application,ProcessID,SwapChainAddress\n';
  assert.throws(()=>parseCSV(columns+'7,game,42,0x1\n2,game,42,0x2'),/Several/);
  assert.throws(()=>parseCSV(columns+'7,game,42,0x1\n2,game,51,0x1'),/Several/);
});
test('row limit includes invalid rows',()=>{
  assert.throws(()=>parseCSV('frametime_ms\n'+'none\n'.repeat(500001)),/500,000/);
});
test('100 constant 10 ms frames give 100 FPS and no stutter at 10 ms',()=>{
  const r=analyze(Array(100).fill(10),10);
  assert.equal(r.fps,100);assert.equal(r.low,100);assert.equal(r.p99,10);assert.equal(r.seconds,1);assert.equal(r.spikes,0);
});
test('tail mean uses ceil and does not average instantaneous FPS',()=>{
  const r=analyze([...Array(99).fill(10),20,60],33);
  assert.equal(r.low,25);assert.equal(r.spikes,1);assert.ok(Math.abs(r.fps-101000/1070)<1e-10);
});
test('quantiles use linear interpolation',()=>{
  assert.equal(quantile([1,3],.95),2.9);assert.equal(quantile([7],.99),7);
});
test('trim drops the whole frame that crosses the boundary',()=>{
  assert.deepEqual(analyze([800,300,12,16],30,1).series,[12,16]);
  assert.throws(()=>analyze([10],30,1),/removes all/);
});
test('peak downsampling keeps a hitch with its timestamp',()=>{
  const frames=[10,20,90,10,10,33];
  assert.deepEqual(peakSeries(frames,2).map(p=>p[1]),[90,33]);
  assert.ok(Math.abs(peakSeries(frames,2)[0][0]-.12)<1e-12);
});
test('demo reproducible: candidate reduces the slow share without invented measured gains',()=>{
  const a=analyze(parseCSV(demo(false)).frames), b=analyze(parseCSV(demo(true)).frames);
  assert.equal(a.n,2200); assert.equal(demo(false),demo(false));assert.ok(b.spikeRate<a.spikeRate);assert.ok(b.low>a.low);
});
test('exports candidate-only results without relabeling or injecting markup',()=>{
  const md=report({b:analyze([10]),names:[null,'evil|name\n<svg>'],cap:33,trim:0,notes:'<img>'});
  assert.match(md,/- Candidate: evil&#124;name &#60;svg&#62;/); assert.match(md,/Average FPS \| — \| 100\.00 fps/);assert.doesNotMatch(md,/<img>|<svg>/);
});
