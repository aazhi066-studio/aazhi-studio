import {page} from './page.mjs';import {spawn} from 'child_process';
const [,,w,a,b,out,fps='30',html='k.html']=process.argv;const F=+fps;
const p=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',fps,'-i','-','-c:v','libx264','-preset','veryfast','-crf',w>900?'15':'20','-pix_fmt','yuv420p','-threads','1',out],{stdio:['pipe','inherit','inherit']});
const [br,g]=await page(+w,html);for(let i=+a;i<+b;i++){const d=await g.evaluate(`shot(${i/F})`);if(!p.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>p.stdin.once('drain',r))}
p.stdin.end();await new Promise(r=>p.on('close',r));await br.close();
