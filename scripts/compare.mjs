import {readFile,stat} from 'node:fs/promises';
import {basename} from 'node:path';
import {parseCSV,analyze,report,MAX_BYTES} from '../src/core.js';

const help='Usage: node scripts/compare.mjs BASELINE.csv [CANDIDATE.csv] [--budget MS] [--trim SECONDS]';
try {
  const paths=[];
  let cap=1000/30,trim=0;
  let args=process.argv.slice(2);
  if(args.includes('--help')) console.log(help);
  else {
    while(args.length) {
      const arg=args.shift();
      if(arg==='--budget' || arg==='--trim') {
        const value=args.shift();
        if(!value?.trim() || !Number.isFinite(Number(value)))throw Error(arg+' requires a number.');
        if(arg==='--budget')cap=Number(value);else trim=Number(value);
      } else if(arg.startsWith('-'))throw Error('Unknown option: '+arg);
      else paths.push(arg);
    }
    if(!paths.length || paths.length>2)throw Error('Provide one or two capture files.');
    const warnings=[];
    const runs=await Promise.all(paths.map(async (path,i)=>{
      const info=await stat(path);
      if(!info.isFile() || info.size>MAX_BYTES)throw Error('Use regular CSV files up to 16 MiB.');
      const {frames,skipped}=parseCSV(await readFile(path,'utf8'));
      const run=analyze(frames,cap,trim);
      const label=i===0?'Baseline':'Candidate';
      if(skipped)warnings.push(label+': '+skipped+' invalid row(s) skipped.');
      if(run.trimmed)warnings.push(label+': '+run.trimmed+' warm-up frames excluded.');
      return run;
    }));
    process.stdout.write(report({a:runs[0],b:runs[1],names:paths.map(p=>basename(p)),cap,trim,warnings}));
  }
} catch(err) {
  console.error(err.message+'\n'+help);
  process.exitCode=1;
}
