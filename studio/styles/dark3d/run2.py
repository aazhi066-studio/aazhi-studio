import sys,base64,subprocess,cap2 as cap
from playwright.sync_api import sync_playwright
s,w,a,n,o='v',int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];cap.EX=''
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
with sync_playwright() as q:
    g=cap.page(q,w)
    for i in range(a,n):p.stdin.write(base64.b64decode(g.evaluate(f'shot({i/24})').split(',')[1]))
p.stdin.close();p.wait()
