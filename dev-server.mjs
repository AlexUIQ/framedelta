import http from 'node:http';
import {readFile} from 'node:fs/promises';
const type={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',csv:'text/csv',json:'application/json',jpg:'image/jpeg'};
const allow=/^\/(?:index\.html|style\.css|src\/[a-z0-9]+\.js|examples\/[a-z0-9-]+\.(?:csv|json)|docs\/[a-z-]+\.(?:svg|jpg))$/;
http.createServer(async(req,res)=>{
  const path=(req.url?.split('?')[0]??'/').replace(/^\/$/,'/index.html');
  if (!allow.test(path) || !['GET','HEAD'].includes(req.method)) {res.writeHead(404).end();return;}
  try {
    const data=await readFile(new URL('.'+path,import.meta.url));
    res.writeHead(200,{'Content-Type':type[path.split('.').pop()],'Content-Length':data.length,'X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404).end();}
}).listen(Number(process.env.PORT??8080),'127.0.0.1',()=>console.log('FrameDelta listening at http://127.0.0.1:'+(process.env.PORT??8080)));
