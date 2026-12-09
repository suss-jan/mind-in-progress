import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {build} from 'esbuild';
const result=await build({entryPoints:['dist/app.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2022',legalComments:'inline'});
let html=await readFile('dist/index.html','utf8');
for(const name of ['styles.css','spatial/spatial.css'])html=html.replace(`<link rel="stylesheet" href="${name}">`,`<style>${await readFile('dist/'+name,'utf8')}</style>`);
for(const match of [...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)]){
 const file=match[1],mime=file.endsWith('.svg')?'image/svg+xml':'image/webp';
 html=html.replaceAll(file,`data:${mime};base64,${(await readFile('dist/'+file)).toString('base64')}`);
}
html=html.replace('<script type="module" src="app.js"></script>','');
html=html.replace('</body>',`<script>${result.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body>`);
await mkdir('review',{recursive:true});await writeFile('review/architectural-mind-experiment.html',html);
console.log('Standalone review created. Open in a WebGL-enabled browser; no server is required.');
