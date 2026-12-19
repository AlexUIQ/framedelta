import {analyze,metrics} from './core.js';
import {demo} from './demo.js';
import {parseCSV} from './core.js';
import {readWorkspace, withRun, summarizeRuns, trialReport, MAX_PROJECTS, MAX_RUNS, SCHEMA_VERSION} from './experiments.js';

export function initLab(getCapture) {
  const $ = id=>document.getElementById(id);
  const key='framedelta-workspace-v1';
  const empty=()=>({version:SCHEMA_VERSION,projects:[]});
  let workspace=empty(),active='',deleteArmed=false;
  const message=text=>{$('lab-status').textContent=text;};
  const id=()=>crypto.randomUUID?.()??'fd-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-');
  const get=()=>workspace.projects.find(p=>p.id===active);
  const er=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
  const num=n=>n.toFixed(2);
  try{
    const previous=localStorage.getItem(key);
    if(previous)workspace=readWorkspace(previous);
  }catch{message('Could not load browser storage. Import a JSON backup to recover saved experiments.');}
  function persist(text) {
    try{localStorage.setItem(key,JSON.stringify(workspace));message(text);}
    catch{message(text+' Browser storage unavailable; download a JSON backup before closing.');}
    paint();
  }
  function download(name,source,mime){
    const href=URL.createObjectURL(new Blob([source],{type:mime}));
    const a=er('a','');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),2000);
  }
  function refresh(){
    const p=get();
    for(const g of ['a','b']) $('save-'+g).disabled=!p || !getCapture(g) || p.runs.length>=MAX_RUNS;
  }
  function paint(){
    const select=$('projects');
    const options=workspace.projects.map(p=>{const o=er('option',p.name);o.value=p.id;return o;});
    if(!options.length)options.push(er('option','No experiments yet'));
    select.replaceChildren(...options);
    if(!get())active=workspace.projects[0]?.id??'';
    select.value=active;select.disabled=!active;
    $('backup').disabled=!workspace.projects.length;
    const p=get();$('project').hidden=!p;
    if(!p)return;
    $('project-title').textContent=p.name;
    $('project-protocol').textContent=p.protocol || 'No capture protocol recorded.';
    $('project-settings').textContent='Budget '+num(p.cap)+' ms · trim '+p.trim+' s · '+p.runs.length+'/'+MAX_RUNS+' trials';
    const {a,b}=summarizeRuns(p.runs);
    $('project-metrics').replaceChildren(...metrics.map(([label,k,unit])=>{
      const row=er('tr','');
      const h=er('th',label);h.scope='row';row.append(h);
      for(const r of [a,b]) {
        const d=r?.bands[k];
        row.append(er('td',d ? num(d.middle)+' ['+num(d.low)+'–'+num(d.high)+'] '+unit:'—'));
      }
      return row;
    }));
    const caution=['A: '+(a?.count??0)+' trial(s); B: '+(b?.count??0)+'.'];
    if(Math.min(a?.count??0,b?.count??0)<3)caution.push('Aim for at least 3 comparable trials per variant.');
    if(p.runs.some(r=>r.demo))caution.push('Contains synthetic data. Keep real experiments separate.');
    caution.push('IQR is between-run spread, not a confidence interval.');
    $('project-caution').textContent=caution.join(' ');
    $('trial-list').replaceChildren(...p.runs.map(r=>{
      const li=er('li','');
      const title=er('span',r.group.toUpperCase()+' · '+r.label+(r.demo?' (synthetic)':'')+' · '+num(r.stats.p99)+' ms P99');
      const remove=er('button','Remove');remove.type='button';remove.setAttribute('aria-label','Remove '+r.label);
      remove.addEventListener('click',()=>{p.runs=p.runs.filter(x=>x.id!==r.id);persist('Trial removed.');});
      li.append(title,remove);return li;
    }));
    $('delete-project').textContent=deleteArmed?'Confirm delete experiment':'Delete experiment';
    $('project-report').disabled=!p.runs.length;
    refresh();
  }
  function add(name,protocol,cap,trim, runs=[]){
    if(workspace.projects.length>=MAX_PROJECTS)throw Error('Limit reached: '+MAX_PROJECTS+' experiments. Back up or delete an old one.');
    const project={id:id(),name,protocol,cap,trim,runs};
    workspace=readWorkspace(JSON.stringify({...workspace,projects:[...workspace.projects,project]}));
    active=project.id;deleteArmed=false;persist('Experiment created.');
  }
  $('project-form').addEventListener('submit',e=>{
    e.preventDefault();
    const name=$('project-name').value.trim();
    if(!name)return message('Enter an experiment name.');
    if(!$('trim').validity.valid)return message('Set a valid warm-up trim above.');
    try{
      add(name,$('protocol').value,Number($('budget').value),Number($('trim').value));
      e.target.reset();
    }catch(err){message(err.message);}
  });
  $('sample-project').addEventListener('click',()=>{
    try {
      const match=workspace.projects.find(p=>p.name==='Sample · graphics preset'&&p.runs.length&&p.runs.every(r=>r.demo));
      if(match){active=match.id;deleteArmed=false;paint();message('Opened the saved sample experiment.');return;}
      const cap=1000/30,trim=1,runs=[];
      for(const group of ['a','b'])for(let i=0;i<4;i++){
        const frames=parseCSV(demo(group==='b',i)).frames;
        const {series,...stats}=analyze(frames,cap,trim);
        runs.push({id:id(),group,label:'Synthetic trial '+(i+1),demo:true,stats});
      }
      add('Sample · graphics preset','Synthetic sample data. Demonstrates group medians and IQR. Not measured on any hardware.',cap,trim,runs);
    }catch(err){message(err.message);}
  });
  $('projects').addEventListener('change',e=>{active=e.target.value;deleteArmed=false;paint();});
  for(const g of ['a','b']) $('save-'+g).addEventListener('click',()=>{
    const p=get(),c=getCapture(g);if(!p||!c)return;
    try{
      if(p.runs.length&&p.runs.some(r=>r.demo!==Boolean(c.synthetic)))return message('Keep synthetic and real runs in separate experiments.');
      const stats=analyze(c.frames,p.cap,p.trim);
      const label=c.name.replace(/[\x00-\x1f]/g,' ').slice(0,120).trim()||'Capture';
      if(p.runs.some(r=>r.group===g&&r.label===label&&r.stats.n===stats.n&&r.stats.seconds===stats.seconds&&r.stats.p99===stats.p99))return message('That capture appears to be saved already. Import another run.');
      workspace=withRun(workspace,{projectId:p.id,id:id(),group:g,label,stats,demo:Boolean(c.synthetic)});
      persist('Saved trial '+g.toUpperCase()+' using this experiment’s settings.');
    }catch(err){message(err.message);}
  });
  $('backup').addEventListener('click',()=>download('framedelta-workspace.json',JSON.stringify(workspace,null,2),'application/json'));
  $('project-report').addEventListener('click',()=>{const p=get();if(p)download('framedelta-trials.md',trialReport(p),'text/markdown;charset=utf-8');});
  $('restore').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{
      if(f.size>2_000_000) throw Error('Use a backup no larger than 2 MB.');
      const imported=readWorkspace(await f.text());
      if(imported.projects.length+workspace.projects.length>MAX_PROJECTS)throw Error('Import would exceed the 12-experiment limit.');
      const clones=imported.projects.map(p=>({...p,id:id(),runs:p.runs.map(r=>({...r,id:id()}))}));
      if(!clones.length)return message('No experiments in that backup.');
      workspace=readWorkspace(JSON.stringify({...workspace,projects:[...workspace.projects,...clones]}));
      active=clones[0].id;deleteArmed=false;persist('Imported '+clones.length+' experiment(s). Existing data was kept.');
    }catch(err){message(err.message);}
  });
  $('delete-project').addEventListener('click',()=>{
    const p=get();if(!p)return;
    if(!deleteArmed){deleteArmed=true;paint();return;}
    workspace.projects=workspace.projects.filter(x=>x.id!==p.id);
    deleteArmed=false;persist('Experiment deleted.');
  });
  paint();
  return refresh;
}
