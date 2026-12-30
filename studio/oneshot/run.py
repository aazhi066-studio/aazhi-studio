import sys,base64,subprocess
from cap import page
from playwright.sync_api import sync_playwright
w,a,b,o,fps=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],30
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
with sync_playwright() as q:
    g=page(q,w)
    for i in range(a,b):p.stdin.write(base64.b64decode(g.evaluate(f'shot({i/fps})').split(',')[1]))
p.stdin.close();p.wait()
