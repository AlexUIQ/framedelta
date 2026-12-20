import {readFile, mkdir, writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root),'utf8');
const [page,css,mark,core,demo,experiments,i18n,lab,app]=await Promise.all(['index.html','style.css','docs/mark.svg','src/core.js','src/demo.js','src/experiments.js','src/i18n.js','src/lab.js','src/app.js'].map(read));
const icon='data:image/svg+xml;base64,'+Buffer.from(mark).toString('base64');
const js=[core,demo,experiments,i18n,lab,app].map(s=>s.replace(/^import .+;\r?\n/gm,'').replace(/^export /gm,'')).join('\n');
if (/<\/script/i.test(js)) throw Error('Unexpected closing script tag.');
const offline=page.replaceAll('docs/mark.svg',icon)
  .replace("script-src 'self'","script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:")
  .replace('<link rel="stylesheet" href="style.css">','<style>\n'+css+'\n</style>')
  .replace('<script type="module" src="src/app.js"></script>','')
  .replace('</body>','<script>\n(()=>{\n'+js+'\n})();\n</script>\n</body>');
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/FrameDelta.html',root),offline);
