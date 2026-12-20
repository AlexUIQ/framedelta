import {analyze, MAX_BYTES, metrics, parseCSV, peakSeries, report} from './core.js';
import {demo} from './demo.js';
import {initLab} from './lab.js';
import {bindLanguage,numericLocale,translate} from './i18n.js';

const $ = id => document.getElementById(id);
const slots={a:null,b:null};
const tokens={a:0,b:0};
const format=(n,d=2)=>n.toLocaleString(numericLocale(language),{maximumFractionDigits:d,minimumFractionDigits:d});
const el=(tag,text,klass)=>{const e=document.createElement(tag); if (text!==undefined) e.textContent=text; if (klass) e.className=klass; return e;};
const svg=(tag,attr,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag); for(const k in attr)e.setAttribute(k,attr[k]); if(text!==undefined)e.textContent=text;return e;};
let latest;
const issues={a:null,b:null};
let language=bindLanguage(document,()=>localStorage,navigator.language,lang=>{
  language=lang;
  for(const key of ['a','b'])updateSlot(key);
  lab.repaint();
  render();
});
const tr=(key,values)=>translate(language,key,values);
const lab=initLab(key=>slots[key],tr,format);
const slotName=(key,item)=>item?(item.synthetic?tr(item.name):item.name):tr(key==='a'?'Original settings':'Changed settings');
const presentIssue=key=>{
  const issue=issues[key];
  $('error-'+key).textContent=issue?tr(issue.key)+(issue.keep?' '+tr('Previous capture kept.'):''):'';
};

function updateSlot(key){
  const item=slots[key];
  $('file-'+key).textContent=slotName(key,item);
  presentIssue(key);
  $('remove-'+key).disabled=!item && !$('import-'+key).value;
}
function entry(key, data, name, synthetic=false) {
  slots[key]={...parseCSV(data),name,synthetic};
  issues[key]=null;
  updateSlot(key);
}

for(const key of ['a','b']) {
  $('import-'+key).addEventListener('change',async e=>{
    const f=e.target.files[0];
    if(!f)return;
    const token=++tokens[key];
    issues[key]={key:'Reading CSV…'};presentIssue(key);
    try {
      if(f.size>MAX_BYTES)throw Error('Use a CSV of 16 MiB or less.');
      const source=await f.text();
      if(token!==tokens[key])return;
      entry(key,source,f.name);
    } catch(err) {
      if(token!==tokens[key])return;
      issues[key]={key:err.message,keep:!!slots[key]};
      e.target.value='';
      updateSlot(key);
    }
    render();
  });
  $('remove-'+key).addEventListener('click',()=>{
    tokens[key]++;
    slots[key]=null;
    $('import-'+key).value='';
    issues[key]=null;
    updateSlot(key);
    render();
  });
}
$('demo').addEventListener('click',()=>{
  for(const [key,candidate] of [['a',false],['b',true]]) {
    tokens[key]++;
    $('import-'+key).value='';
    entry(key,demo(candidate),candidate?'Example B · fewer hitches':'Example A · original',true);
  }
  render();
});
$('budget').addEventListener('change',render);
$('trim').addEventListener('input',render);
$('export').addEventListener('click',()=>{
  if (!latest) return;
  const url=URL.createObjectURL(new Blob([report({...latest,notes:$('notes').value,tr,format})],{type:'text/markdown;charset=utf-8'}));
  const link=el('a'); link.href=url; link.download='framedelta-report.md'; document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});

function lineChart(pairs,cap) {
  const chart=$('chart'); chart.replaceChildren();
  const options=pairs.map(([run,key])=>[peakSeries(run.series),key]);
  const maxTime=Math.max(...pairs.map(([r])=>r.seconds));
  const maxY=Math.max(16,cap,...options.flatMap(([p])=>p.map(x=>x[1])))*1.06;
  const x=t=>57+681*t/maxTime;
  const y=v=>234-204*v/maxY;
  for(let i=0;i<=4;i++) {
    const v=maxY*i/4, t=maxTime*i/4;
    chart.append(svg('line',{x1:57,x2:738,y1:y(v),y2:y(v),class:'gridline'}));
    chart.append(svg('text',{x:50,y:y(v)+4,'text-anchor':'end',class:'axis'},format(v,maxY<40?1:0)));
    chart.append(svg('text',{x:x(t),y:256,'text-anchor':i===4?'end':'middle',class:'axis'},format(t,maxTime<10?2:1)+ ' '+tr('s')));
  }
  chart.append(svg('text',{x:57,y:19,class:'axis'},tr('Frame time (ms)')));
  chart.append(svg('line',{x1:57,x2:738,y1:y(cap),y2:y(cap),class:'budgetline'}));
  for (const [points,key] of options) {
    chart.append(svg('polyline',{points:points.map(p=>x(p[0])+','+y(p[1])).join(' '),class:'line-'+key}));
    if(points.length===1)chart.append(svg('circle',{cx:x(points[0][0]),cy:y(points[0][1]),r:3,class:'line-'+key}));
  }
}
function histogram(pairs){
  const h=$('histogram');h.replaceChildren();
  const upper=[5,8,12,16,24,33,50,Infinity];
  const hist=pairs.map(([r,key])=>{
    const count=upper.map(()=>0);
    for(const f of r.series) count[upper.findIndex(x=>f<=x)]++;
    return [count.map(c=>100*c/r.n),key];
  });
  upper.forEach((v,i)=>{
    const label=(v===Infinity?'>50':i?(upper[i-1]+'–'+v):'≤5')+' '+tr('ms');
    const row=el('div',undefined,'bin');
    const stack=el('div',undefined,'bin-bars');
    row.append(el('span',label),stack);
    for(const [percent,key] of hist) {
      const track=el('div',undefined,'bin-track v-'+key);
      const p=el('progress');
      p.max=100;p.value=percent[i];p.setAttribute('aria-label',key.toUpperCase()+' '+label);
      track.append(p,el('span',format(percent[i],1)+'%'));
      stack.append(track);
    }
    h.append(row);
  });
}
function render(){
  lab.refresh();
  latest=null;
  $('results').hidden=true;$('export').disabled=true;
  const cap=Number($('budget').value), trim=Number($('trim').value);
  if (!slots.a && !slots.b) {
    $('status').textContent=tr('Load a CSV in either slot or try the synthetic example.');
    return;
  }
  if (!$('trim').validity.valid) {
    $('status').textContent=tr('Enter a trim between 0 and 600 seconds in 0.5-second steps.');
    return;
  }
  const runs={}, pairs=[], warnings=[];
  for(const key of ['a','b']){
    if(!slots[key])continue;
    try {
      const {frames,skipped,synthetic}=slots[key];
      const run=analyze(frames,cap,trim);
      runs[key]=run;pairs.push([run,key]);
      const extras=[synthetic?tr('synthetic sample'):'',skipped?tr('{n} invalid row(s) skipped',{n:format(skipped,0)}):'',run.trimmed?tr('{n} warm-up frames excluded',{n:format(run.trimmed,0)}):''].filter(Boolean);
      warnings.push(key.toUpperCase()+': '+format(run.n,0)+' '+tr('frames')+', '+format(run.seconds,1)+' '+tr('s')+(extras.length?' ('+extras.join('; ')+')':''));
    } catch(err) { warnings.push(key.toUpperCase()+': '+tr(err.message)); }
  }
  const {a,b}=runs;
  if(a && b && Math.min(a.seconds,b.seconds)/Math.max(a.seconds,b.seconds)<.8)warnings.push(tr('Durations differ by over 20%; compare matched scenes.'));
  if(pairs.some(([r])=>r.n<100))warnings.push(tr('Fewer than 100 frames in a capture; tail metrics are unstable.'));
  $('status').textContent=warnings.join(' · ');
  if(!pairs.length)return;
  const table=$('metrics'); table.replaceChildren();
  for(const [label,k,unit,direction] of metrics){
    const row=el('tr'), head=el('th',tr(label));head.scope='row';row.append(head);
    for(const value of [a?.[k],b?.[k]])row.append(el('td',value===undefined?'—':format(value)+(unit==='%'?'%':' '+tr(unit))));
    let delta='—',style='';
    if(a && b){
      const diff=unit==='%'?b[k]-a[k]:(b[k]-a[k])*100/a[k];
      const rounded=Math.round(diff*100)/100;
      delta=(rounded>0?'+':'')+format(rounded)+(unit==='%'?' '+tr('pp'):'%');
      style=rounded*direction>0?'good':rounded*direction<0?'bad':'';
      if(style)delta+=' '+tr(style==='good'?'better':'worse');
    }
    row.append(el('td',delta,style));table.append(row);
  }
  lineChart(pairs,cap); histogram(pairs);
  $('results').hidden=false;
  latest={a,b,names:[slotName('a',slots.a),slotName('b',slots.b)],cap,trim,warnings};
  $('export').disabled=false;
}
for(const key of ['a','b'])updateSlot(key);
render();
