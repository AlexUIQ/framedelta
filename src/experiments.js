import {metrics, quantile} from './core.js';

export const SCHEMA_VERSION=1;
export const MAX_RUNS=60;
export const MAX_PROJECTS=12;
const GROUPS=['a','b'];
const NUMERIC=['n','seconds','fps','low','p50','p95','p99','spikeRate','spikes','trimmed'];
const bounds=(v,min,max)=>typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
const label=(s,n)=>typeof s==='string' && s.trim().length>0 && s.length<=n && !/[\x00-\x1f]/.test(s);
const issue=()=>new Error('This file is not a valid FrameDelta workspace.');
const safeMarkdown=s=>String(s).replace(/[\r\n\x00-\x1f]/g,' ').replace(/[&<>|\\`*_[\]!]/g,c=>'&#'+c.charCodeAt(0)+';');

function validSummary(row) {
  return row && NUMERIC.every(k=>bounds(row[k],0,1e15)) &&
    Number.isInteger(row.n) && row.n>=1 && row.n<=500_000 &&
    Number.isInteger(row.trimmed) && row.trimmed+row.n<=500_000 &&
    row.p50>0 && row.p50<=row.p95 && row.p95<=row.p99 &&
    row.seconds>0 && row.fps>0 && row.low>0 && row.spikeRate<=100 &&
    Number.isInteger(row.spikes) && row.spikes<=row.n &&
    Math.abs(row.spikes*100/row.n-row.spikeRate)<1e-8 &&
    Math.abs(row.fps- row.n/row.seconds)<=1e-8 * Math.max(row.fps,row.n/row.seconds);
}

/** Parse and rebuild only recognized fields. Private raw frames are never serialized. */
export function readWorkspace(input) {
  if(typeof input!=='string' || input.length>2_000_000) throw issue();
  let workspace;
  try { workspace=JSON.parse(input); } catch { throw issue(); }
  if(workspace?.version!==SCHEMA_VERSION || !Array.isArray(workspace.projects) ||
      workspace.projects.length>MAX_PROJECTS)throw issue();
  const ids=new Set();
  const recordId=id=>{
    if(!label(id,100) || ids.has(id))throw issue();
    ids.add(id);return id;
  };
  return {version:SCHEMA_VERSION,projects:workspace.projects.map(p=>{
    if(!p || !label(p.name,80)|| typeof p.protocol!=='string'||p.protocol.length>1500||
       !bounds(p.cap,1,1000)||!bounds(p.trim,0,600)||!Array.isArray(p.runs)||p.runs.length>MAX_RUNS)throw issue();
    return {id:recordId(p.id),name:p.name,protocol:p.protocol,cap:p.cap,trim:p.trim,runs:p.runs.map(r=>{
      if(!r || !GROUPS.includes(r.group) || !label(r.label,120) || typeof r.demo!=='boolean'||!validSummary(r.stats))throw issue();
      return {id:recordId(r.id),group:r.group,label:r.label,demo:r.demo,
        stats:Object.fromEntries(NUMERIC.map(k=>[k,r.stats[k]]))};
    })};
  })};
}

export function withRun(workspace,{projectId,id,group,label,demo=false,stats}){
  const p=workspace.projects.find(x=>x.id===projectId);
  if(!p || p.runs.length>=MAX_RUNS)throw new Error('Experiment is missing or has reached the 60-run limit.');
  const projects=workspace.projects.map(x=>x.id===projectId?{...x,runs:[...x.runs,{
    id,group,label,demo,stats:Object.fromEntries(NUMERIC.map(k=>[k,stats[k]]))
  }]}:x);
  return readWorkspace(JSON.stringify({...workspace,projects}));
}

export function summarizeRuns(runs) {
  return Object.fromEntries(GROUPS.map(group=>{
    const values=runs.filter(r=>r.group===group);
    if(!values.length)return [group,null];
    const bands=Object.fromEntries(metrics.map(([name,key])=>{
      const sorted=values.map(x=>x.stats[key]).sort((a,b)=>a-b);
      return [key,{middle:quantile(sorted,.5),low:quantile(sorted,.25),high:quantile(sorted,.75)}];
    }));
    return [group,{count:values.length,bands}];
  }));
}

export function trialReport(p,{tr=x=>x,format=x=>x.toFixed(2)}={}){
  const {a,b}=summarizeRuns(p.runs);
  const number=format;
  const cell=(group,k,u)=>{
    if(!group)return '—';
    const {middle,low,high}=group.bands[k];
    return number(middle)+' ['+number(low)+'–'+number(high)+'] '+u;
  };
  return ['# '+safeMarkdown(p.name),'',
    '- '+tr('Setup / protocol')+': '+(p.protocol.trim()?safeMarkdown(p.protocol):tr('Not recorded')),
    '- '+tr('Frame budget')+': '+number(p.cap)+' '+tr('ms')+'; '+tr('trim')+': '+p.trim+' '+tr('s'),
    '- Trials: A = '+(a?.count??0)+'; B = '+(b?.count??0),
    ...(p.runs.some(r=>r.demo)?['- **'+tr('Contains synthetic examples. Do not treat as measured data.')+'**']:[]),
    '', tr('Median across runs [P25–P75]. Each run has equal weight; IQR is not a confidence interval.'),'',
    '| '+['Metric','Baseline A','Candidate B'].map(k=>tr(k)).join(' | ')+' |','| --- | ---: | ---: |',
    ...metrics.map(([m,k,u])=>'| '+tr(m)+' | '+cell(a,k,u)+' | '+cell(b,k,u)+' |'),
    '', '| '+['Trial','Group','Average FPS','1% low FPS','P99 ms','Over budget'].map(k=>tr(k)).join(' | ')+' |','| --- | --- | ---: | ---: | ---: | ---: |',
    ...p.runs.map(r=>'| '+safeMarkdown(r.label)+(r.demo?' '+tr('(synthetic)'):'')+' | '+r.group.toUpperCase()+' | '+['fps','low','p99','spikeRate'].map(k=>number(r.stats[k])).join(' | ')+' |'),
    '', tr('Match scenes and durations, split runs by setup, and repeat before drawing conclusions.'),''].join('\n');
}
