import asyncio
from playwright.async_api import async_playwright
STUB="window.Chart=function(){};Chart.prototype.destroy=function(){};Chart.defaults={font:{},plugins:{legend:{labels:{}}}};"
S='/home/claude/qlns/tests/shots/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
    async def route(r):
      u=r.request.url
      if 'chart.js' in u: await r.fulfill(body=STUB,content_type='application/javascript')
      elif u.startswith('file:'): await r.continue_()
      else: await r.fulfill(body='',status=404)
    await ctx.route('**/*',route)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    U='file:///home/claude/qlns/web/demo.html'
    await pg.goto(U); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#lf')
    await pg.fill('[name=username]','admin'); await pg.fill('[name=password]','admin123'); await pg.click('#lf button.pri'); await pg.wait_for_timeout(900)
    await pg.click('#side a.it[data-r="mau-hd"]'); await pg.wait_for_timeout(600)
    print('1. templates:', await pg.locator('.mau-card').count(), '|', (await pg.inner_text('.mau-list'))[:150].replace('\n',' | '))
    await pg.screenshot(path=S+'mau_list.png')
    # gán nhân viên
    await pg.click('[data-as] >> nth=1'); await pg.wait_for_timeout(400)
    await pg.click('#asg'); n=await pg.evaluate("document.querySelectorAll('.pick input:checked').length")
    await pg.locator('.pick input').nth(0).check(); await pg.click('.ov .mf .btn.pri'); await pg.wait_for_timeout(900)
    print('2. assigned (suggested picked):', n, '| cards now:', (await pg.inner_text('.mau-list'))[:200].replace('\n',' | '))
    # in từ hồ sơ
    await pg.evaluate("go('nv')"); await pg.wait_for_timeout(400); await pg.click('#tb tr.clk >> nth=3'); await pg.wait_for_timeout(500)
    await pg.click('[data-a=inhd]'); await pg.wait_for_timeout(900)
    t=await pg.inner_text('#ppr'); name=await pg.evaluate("S.data.M.nv[S.path.split('/')[1]].ho_ten")
    print('3. print preview has name (upper):', name.upper() in t, '| Bên A:', 'Nguyễn Văn Mẫu' in t, '| blanks left:', t.count('……………………'), '| leftover {{:', '{{' in t)
    await pg.screenshot(path=S+'mau_print.png')
    async with pg.expect_download() as dl: await pg.click('.ov .mf .btn >> nth=1')
    d=await dl.value; print('4. word download:', d.suggested_filename)
    await pg.click('.ov .mf .btn.pri'); await pg.wait_for_timeout(1000); print('   print iframe created:', await pg.evaluate("[...document.querySelectorAll('iframe')].length"))
    await pg.click('.ov [data-x]')
    # sửa mẫu
    await pg.evaluate("go('mau-hd')"); await pg.wait_for_timeout(400); await pg.click('[data-ed] >> nth=0'); await pg.wait_for_timeout(700)
    await pg.click('#eed'); await pg.keyboard.press('Control+End'); await pg.select_option('#efld','luong_chu'); await pg.wait_for_timeout(200)
    print('5. field inserted:', '{{luong_chu}}' in await pg.inner_html('#eed'))
    await pg.screenshot(path=S+'mau_editor.png')
    await pg.click('.ov .mf .btn.pri'); await pg.wait_for_timeout(900)
    # in hàng loạt
    await pg.click('[data-bp] >> nth=1'); await pg.wait_for_timeout(600)
    async with pg.expect_download() as dl2: await pg.click('.ov .mf .btn >> nth=1')
    d2=await dl2.value; pth=await d2.path(); txt=open(pth,encoding='utf-8',errors='ignore').read()
    print('6. bulk word:', d2.suggested_filename, '| pages:', txt.count('page-break-before:always')+1, '| so HĐ 1/HĐ-BĐ:', '1/HĐ-BĐ' in txt)
    await pg.screenshot(path=S+'mau_bulk.png'); await pg.click('.ov [data-x]')
    await pg.set_viewport_size({'width':390,'height':844}); await pg.evaluate("go('nv')"); await pg.wait_for_timeout(300); await pg.click('#tb tr.clk >> nth=3'); await pg.wait_for_timeout(400)
    await pg.click('[data-a=inhd]'); await pg.wait_for_timeout(900); await pg.screenshot(path=S+'mau_print_m.png')
    print('errs', errs); await b.close()
asyncio.run(main())
