// Inputs are presentation intervals in milliseconds, not instantaneous FPS.
export const MAX_BYTES = 16 * 1024 * 1024;
export const MAX_FRAMES = 500_000;
const aliases = ['msbetweenpresents','frametimems','frametime','framems','milliseconds'];
const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function parseCSV(source) {
  const csv = source.replace(/^\uFEFF/, '');
  const firstLine = csv.slice(0, csv.search(/[\r\n]/) < 0 ? undefined : csv.search(/[\r\n]/));
  if (!firstLine.trim()) throw new Error('Empty CSV. Start with a header row.');
  const counts = {',':0,';':0,'\t':0};
  let inside = false;
  for (const c of firstLine) {
    if (c === '"') inside = !inside;
    else if (!inside && c in counts) counts[c]++;
  }
  const delimiter = Object.keys(counts).reduce((a,b) => counts[a] >= counts[b] ? a : b);
  const frames = [];
  let header, field = '', row = [], quoted = false, closed = false, skipped = 0, index = -1;
  let ambiguous = false, captureKey = [], indexes = [], numberOfRows = 0;
  function flush() {
    row.push(field);
    field = ''; closed = false;
    if (row.some(s => s.trim())) {
      if (!header) {
        header = row.map(s => s.trim());
        const normalized = header.map(normalize);
        index = aliases.map(a => normalized.indexOf(a)).find(i => i >= 0) ?? -1;
        if (index < 0) throw new Error('Missing frame-time column. Use MsBetweenPresents or frametime_ms.');
        indexes = ['application','processid','swapchainaddress'].map(x => normalized.indexOf(x)).filter(x => x >= 0);
      } else {
        if (++numberOfRows > MAX_FRAMES) throw new Error('CSV exceeds 500,000 input rows.');
        const str = row[index]?.trim() ?? '';
        const value = Number(delimiter !== ',' ? str.replace(',', '.') : str);
        if (row.length === header.length && /^\+?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(str)
            && value >= 0.000001 && value <= 3600000) {
          const key = indexes.map(i => row[i].trim());
          if (!frames.length) captureKey = key;
          else if (key.some((value, i) => value !== captureKey[i])) ambiguous = true;
          frames.push(value);
        } else skipped++;
      }
    }
    row = [];
  }
  for (let i=0; i<csv.length; i++) {
    const c = csv[i];
    if (quoted) {
      if (c === '"' && csv[i+1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === delimiter) {
      row.push(field); field = ''; closed = false;
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && csv[i+1] === '\n') i++;
      flush();
    } else if (c === '"' && !field && !closed) {
      quoted = true;
    } else if (c === '"' || (closed && c !== ' ')) {
      throw new Error('Malformed quoted CSV field.');
    } else if (!closed) field += c;
  }
  if (quoted) throw new Error('CSV has an unclosed quoted field.');
  if (row.length || field || closed) flush();
  if (ambiguous) throw new Error('Several applications or swap chains detected. Filter to a single game process and swap chain before import.');
  if (!frames.length) throw new Error('No valid frame times. Values must be positive milliseconds.');
  return {frames, skipped, column:header[index]};
}

export function quantile(sorted, q) {
  const i = (sorted.length - 1) * q;
  return sorted[Math.floor(i)] + (sorted[Math.ceil(i)]-sorted[Math.floor(i)]) *(i-Math.floor(i));
}

export function analyze(frames, cap = 33.3333333333, trim = 0) {
  if (!Number.isFinite(cap) || cap <= 0 || !Number.isFinite(trim) || trim < 0) throw new Error('Invalid settings.');
  let start=0, dropped=0;
  while (start < frames.length && dropped < trim * 1000) dropped += frames[start++];
  if (start >= frames.length) throw new Error('Warm-up trim removes all data. Reduce the trim.');
  const series = frames.slice(start);
  const sorted = [...series].sort((a,b)=>a-b);
  const total = series.reduce((a,b)=>a+b,0);
  const n = Math.max(1,Math.ceil(series.length*.01));
  const tail = sorted.slice(-n).reduce((a,b)=>a+b,0);
  const spikes = series.filter(x=>x>cap).length;
  return {series, n:series.length, trimmed:start, seconds:total/1000, fps:1000*series.length/total,
    low:1000*n/tail, p50:quantile(sorted,.5), p95:quantile(sorted,.95), p99:quantile(sorted,.99),
    spikes, spikeRate:100*spikes/series.length };
}

// Downsample by retaining the peak in each equal-frame-count bucket; preserve its elapsed time.
export function peakSeries(series, limit=500) {
  const points=[];
  let elapsed=0, peak = [-1,-1], size=Math.ceil(series.length/limit);
  for (let i=0;i<series.length;i++) {
    elapsed+=series[i]/1000;
    if (series[i]>peak[1]) peak=[elapsed,series[i]];
    if ((i+1)%size===0 || i===series.length-1) { points.push(peak); peak=[-1,-1]; }
  }
  return points;
}

export const metrics = [
  ['Average FPS','fps','fps',1], ['1% low','low','fps',1],
  ['Median frame','p50','ms',-1], ['P95 frame','p95','ms',-1], ['P99 frame','p99','ms',-1],
  ['Frames over budget','spikeRate','%',-1]
];
export function report({a,b,names,cap,trim,notes='',warnings=[],tr=x=>x,format=x=>x.toFixed(2)}) {
  const safe = s => String(s).replace(/[\r\n\x00-\x1f]/g,' ').replace(/[&<>|\\`*_[\]!]/g,c=>'&#'+c.charCodeAt(0)+';');
  const cell = (x,u) => Number.isFinite(x) ? format(x)+' '+tr(u) : '—';
  const line = (k,x,y,u) => '| '+tr(k)+' | '+cell(x,u)+' | '+cell(y,u)+' |';
  return ['# '+tr('FrameDelta benchmark'),'', ...(a?['- '+tr('Baseline')+': '+safe(names[0])]:[]), ...(b?['- '+tr('Candidate')+': '+safe(names[1])]:[]),
    '- '+tr('Frame budget')+': '+format(cap)+' '+tr('ms'), '- '+tr('Trim')+': '+trim+' '+tr('seconds from the start'),
    ...(notes.trim()?['- '+tr('Setup')+': '+safe(notes.trim())]:[]), ...warnings.map(w=>'- '+safe(w)), '',
    '| '+['Metric','Baseline','Candidate'].map(k=>tr(k)).join(' | ')+' |','| --- | ---: | ---: |',
    ...metrics.map(([k,m,u])=>line(k,a?.[m],b?.[m],u)),line('Frame count',a?.n,b?.n,'frames'),line('Duration',a?.seconds,b?.seconds,'s'),
    line('Frames over budget (count)',a?.spikes,b?.spikes,'frames'),'',
    tr('1% low = 1000 ÷ mean of the slowest ceil(1% × frame count) frame times. Percentiles use linear interpolation.'),
    tr('Compare equivalent scenes and repeat runs. One pair is not proof of a performance change.'),''].join('\n');
}
