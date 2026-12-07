import asyncio
from playwright.async_api import async_playwright
STUB="window.Chart=function(){};Chart.prototype.destroy=function(){};Chart.defaults={font:{},plugins:{legend:{labels:{}}}};"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for vp in [(1366,850),(390,844)]:
      ctx=await b.new_context(viewport={'width':vp[0],'height':vp[1]})
      async def route(r):
        u=r.request.url
        if 'chart.js' in u: await r.fulfill(body=STUB,content_type='application/javascript')
        elif u.startswith('file:'): await r.continue_()
        else: await r.fulfill(body='',status=200)
      await ctx.route('**/*',route)
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/qlns/tests/outer.html'); await pg.wait_for_timeout(800)
      fr=pg.frame_locator('#f'); frame=pg.frames[1]
      frame.on if False else None
      await fr.locator('[name=password]').fill('admin123'); await fr.locator('[name=username]').fill('admin')
      t0=await fr.locator('[name=password]').get_attribute('type')
      await fr.locator('.pw .eye').click(); t1=await fr.locator('[name=password]').get_attribute('type')
      await fr.locator('.pw .eye').click(); t2=await fr.locator('[name=password]').get_attribute('type')
      rem=await fr.locator('[name=remember]').is_checked()
      print(vp[0],'eye:',t0,t1,t2,'remember default:',rem)
      if vp[0]==1366: await pg.screenshot(path='/home/claude/qlns/tests/shots/login.png',clip={'x':433,'y':120,'width':500,'height':620})
      await fr.locator('#lf button.pri').click(); await pg.wait_for_timeout(900)
      outer_url=pg.url
      res=[]
      for r in ['canh-bao','nv','so-do','dinh-bien','cham-cong','nghi-phep','ktkl','bao-cao','nhap-excel','danh-muc','tai-khoan','cau-hinh','dashboard']:
        if vp[0]<860: await fr.locator('#hb').click(); await pg.wait_for_timeout(250)
        await fr.locator(f'#side a.it[data-r="{r}"]').click(); await pg.wait_for_timeout(450)
        on=await fr.locator('#side a.it.on').get_attribute('data-r'); h1=(await fr.locator('#view h1').first.inner_text()) if await fr.locator('#view h1').count() else ''
        res.append(f'{r}->{on}:{h1}')
      print(' '.join(res)); print('outer url unchanged:', pg.url==outer_url, 'errs',errs)
      # row click -> detail -> tab link
      await fr.locator('#side a.it[data-r="nv"]').click() if vp[0]>860 else None
      await ctx.close()
    # remember-me: reload page keeps login
    ctx=await b.new_context(); 
    async def route2(r):
      u=r.request.url
      if 'chart.js' in u: await r.fulfill(body=STUB,content_type='application/javascript')
      elif u.startswith('file:'): await r.continue_()
      else: await r.fulfill(body='',status=200)
    await ctx.route('**/*',route2)
    for remember in [True,False]:
      pg=await ctx.new_page(); await pg.goto('file:///home/claude/qlns/web/demo.html'); await pg.evaluate("localStorage.removeItem('hr_token');sessionStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#lf')
      await pg.fill('[name=username]','admin'); await pg.fill('[name=password]','admin123')
      if not remember: await pg.click('label.chk')
      await pg.click('#lf button.pri'); await pg.wait_for_timeout(700); await pg.close()
      pg=await ctx.new_page(); await pg.goto('file:///home/claude/qlns/web/demo.html'); await pg.wait_for_timeout(900)
      print('remember',remember,'-> new tab logged in:', await pg.locator('#side').count()>0); await pg.close()
    await b.close()
asyncio.run(main())
