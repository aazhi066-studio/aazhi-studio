import sys,base64,time
from playwright.sync_api import sync_playwright
def page(p,w):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':w,'height':w*16//9});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    g.goto(f'http://localhost:8123/w.html?w={w}');g.wait_for_function('window.ready',timeout=60000);return g
if __name__=='__main__':
    w=int(sys.argv[1]);ts=[float(a) for a in sys.argv[2].split(',')]
    with sync_playwright() as p:
        g=page(p,w)
        for i,t in enumerate(ts):
            a=time.time();d=g.evaluate(f'shot({t})');open(f'f/{i:03d}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
            if i in(0,1,2,5):print(t,round(time.time()-a,2),'s')
