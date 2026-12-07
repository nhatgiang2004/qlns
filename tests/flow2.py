import asyncio
from playwright.async_api import async_playwright
STUB="window.Chart=function(){};Chart.prototype.destroy=function(){};Chart.defaults={font:{},plugins:{legend:{labels:{}}}};"
errs=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1366,'height':850},geolocation={'latitude':19.86,'longitude':105.7},permissions=['geolocation'])
    async def route(r):
      u=r.request.url
      if 'chart.js' in u: await r.fulfill(body=STUB,content_type='application/javascript')
      elif u.startswith('file:'): await r.continue_()
      else: await r.fulfill(body='',status=200)
    await ctx.route('**/*',route)
    pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    toasts=[]
    await pg.expose_function('logToast',lambda t:toasts.append(t))
    await pg.add_init_script("new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>n.className&&String(n.className).includes('toast')&&window.logToast(n.className+': '+n.textContent)))).observe(document.documentElement,{childList:true,subtree:true})")
    U='file:///home/claude/qlns/web/demo.html'
    await pg.goto(U); await pg.evaluate("localStorage.clear()"); await pg.reload()
    async def login(u,pw):
      await pg.evaluate("localStorage.removeItem('hr_token')"); await pg.goto(U+'#/'); await pg.reload(); await pg.wait_for_selector('#lf')
      await pg.fill('[name=username]',u); await pg.fill('[name=password]',pw); await pg.click('#lf button.pri'); await pg.wait_for_timeout(700)
    await login('admin','admin123')
    # ký chính thức từ cảnh báo
    await pg.evaluate("go('canh-bao')"); await pg.wait_for_timeout(500)
    await pg.click('[data-q=chinhthuc] >> nth=0'); await pg.wait_for_timeout(300)
    print('modal end:', await pg.input_value('#cf [name=ngay_kt]'), await pg.inner_text('#ce'))
    await pg.click('.ov .btn.ok'); await pg.wait_for_timeout(900)
    # duyệt phép
    await pg.evaluate("go('nghi-phep')"); await pg.wait_for_timeout(500)
    await pg.click('[data-ap] >> nth=0'); await pg.wait_for_timeout(800)
    # bảng công: tự điền
    await pg.evaluate("go('cham-cong')"); await pg.wait_for_timeout(700)
    await pg.click('#gen'); await pg.wait_for_timeout(200); await pg.click('.ov .btn.pri'); await pg.wait_for_timeout(1200)
    cells=await pg.evaluate("[...document.querySelectorAll('td.c')].filter(t=>t.textContent.trim()&&t.textContent.trim()!='·').length")
    print('filled cells', cells)
    await pg.click('[data-pen=P]'); await pg.click('tr[data-i="3"] td.c[data-d="20"]'); await pg.wait_for_timeout(100)
    print('cell now', await pg.inner_text('tr[data-i="3"] td.c[data-d="20"]'), 'sum', await pg.evaluate("[...document.querySelectorAll('tr[data-i=\"3\"] td.sum')].map(t=>t.textContent).join('|')"))
    await pg.click('#save'); await pg.wait_for_timeout(1000)
    await pg.click('#lock'); await pg.wait_for_timeout(200); await pg.click('.ov .btn.pri'); await pg.wait_for_timeout(1500)
    print('locked label', await pg.inner_text('#lock'))
    await pg.screenshot(path='/home/claude/qlns/tests/shots/flow_cc.png')
    # NV tạo đơn & chấm công
    await login('nhanvien','nhanvien1')
    await pg.evaluate("go('cham-cong')"); await pg.wait_for_timeout(600)
    await pg.click('[data-k=vao]'); await pg.wait_for_timeout(1200)
    print('after checkin:', (await pg.inner_text('.clock'))[:120].replace('\n',' '))
    await pg.evaluate("go('nghi-phep')"); await pg.wait_for_timeout(500)
    await pg.click('#nl'); await pg.wait_for_timeout(200); await pg.click('.ov .btn.pri'); await pg.wait_for_timeout(900)
    await pg.screenshot(path='/home/claude/qlns/tests/shots/flow_nv_phep.png')
    # employee cannot access other views
    await pg.evaluate("go('tai-khoan')"); await pg.wait_for_timeout(400)
    print('nv forced view:', (await pg.inner_text('#view'))[:40].replace('\n',' '))
    await login('admin','admin123')
    await pg.evaluate("go('nhap-excel')"); await pg.wait_for_timeout(300)
    await pg.screenshot(path='/home/claude/qlns/tests/shots/flow_import.png')
    print('TOASTS'); [print(' ',t) for t in toasts]
    await b.close()
asyncio.run(main()); print('ERRS',errs)
