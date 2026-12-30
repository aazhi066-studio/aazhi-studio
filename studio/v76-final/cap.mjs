import {page} from './page.mjs';import fs from 'fs';
const [,,w,ts,html]=process.argv;const [b,g]=await page(+w,html);let i=0;
for(const t of ts.split(',')){const a=Date.now();const d=await g.evaluate(`shot(${t})`);fs.writeFileSync(`f/${String(i++).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(i<6)console.log(t,Date.now()-a,'ms')}
await b.close();
