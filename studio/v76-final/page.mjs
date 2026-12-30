import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
export async function page(w,html='w.html'){const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const g=await b.newPage({viewport:{width:w,height:w*16/9|0}});g.on('pageerror',e=>console.log('ERR',e.message));g.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text()))console.log('C',m.text().slice(0,600))});
await g.goto(`http://localhost:8123/${html}?w=${w}`);await g.waitForFunction('window.ready',null,{timeout:60000});return [b,g]}
