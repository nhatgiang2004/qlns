import asyncio, json, os, subprocess, time
from playwright.async_api import async_playwright
STUB="window.Chart=function(){};Chart.prototype.destroy=function(){};Chart.defaults={font:{},plugins:{legend:{labels:{}}}};"
ROOT='/home/claude/qlns'
async def main():
  api=subprocess.Popen(['node','tests/mock_api.js','9100'],cwd=ROOT); web=subprocess.Popen(['python3','-m','http.server','9200','-d','web'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.5)
  cfg=open(ROOT+'/web/config.js').read()
  open(ROOT+'/web/config.js','w').write("window.HR_API_URL = '';\n")
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
      async def route(r):
        u=r.request.url
        if 'chart.js' in u: await r.fulfill(body=STUB,content_type='application/javascript')
        elif 'localhost' in u: await r.continue_()
        else: await r.fulfill(body='',status=404)
      await ctx.route('**/*',route)
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      U='http://localhost:9200/'
      await pg.goto(U); await pg.wait_for_timeout(800)
      print('1. no config -> setup screen:', await pg.locator('#sf').count()==1)
      await pg.fill('[name=url]','https://example.com/x'); await pg.click('#sf button.pri'); await pg.wait_for_timeout(300)
      print('   bad url rejected:', 'script.google.com' in await pg.inner_text('.alert'))
      await pg.screenshot(path=ROOT+'/tests/shots/web_setup.png')
      # điền link vào config.js (như quản trị sửa trên GitHub)
      open(ROOT+'/web/config.js','w').write("window.HR_API_URL = 'http://localhost:9100/exec';\n")
      await pg.reload(); await pg.wait_for_timeout(900)
      print('2. login screen:', await pg.locator('#lf').count()==1, '| server label:', (await pg.inner_text('.login-foot'))[:60].replace('\n',' '))
      await pg.fill('[name=username]','admin'); await pg.fill('[name=password]','admin123'); await pg.click('#lf button.pri'); await pg.wait_for_timeout(1200)
      print('3. logged in via fetch API, NV count:', await pg.evaluate('S.data.nhanVien.length'), '| api_version', await pg.evaluate('S.data.api_version'), '| app_version', await pg.evaluate('APP_VERSION'))
      await pg.click('#bnav a[data-r=nv]'); await pg.wait_for_timeout(500); await pg.click('#tb tr.clk >> nth=1'); await pg.wait_for_timeout(500)
      print('4. hash after nav:', pg.url.split('/')[-2:], )
      await pg.go_back(); await pg.wait_for_timeout(500); h1=await pg.locator('#view h1').first.inner_text(); print('   back ->', h1)
      await pg.go_back(); await pg.wait_for_timeout(500); print('   back ->', await pg.locator('#view h1').first.inner_text())
      # mở tab mới trực tiếp vào link
      p2=await ctx.new_page(); await p2.goto(U+'#/cham-cong'); await p2.wait_for_timeout(1200); print('5. direct link #/cham-cong ->', await p2.locator('#view h1').first.inner_text()); await p2.close()
      # dữ liệu ghi qua API
      await pg.evaluate("go('cau-hinh')"); await pg.wait_for_timeout(500); await pg.click('[data-th=la]'); await pg.click('#svc'); await pg.wait_for_timeout(900)
      print('6. config saved via API:', (await pg.evaluate("S.data.config.mau_giao_dien"))[:40])
      # phiên bản mới
      v=json.load(open(ROOT+'/web/version.json')); json.dump({'version':'2099.01.01-0000','notes':['Thêm tính năng A','Sửa lỗi B']},open(ROOT+'/web/version.json','w'))
      await pg.evaluate("checkVersion()"); await pg.wait_for_timeout(800)
      print('7. update banner:', (await pg.inner_text('#upd')).replace('\n',' | ') if await pg.locator('#upd').count() else None)
      await pg.screenshot(path=ROOT+'/tests/shots/web_update.png')
      json.dump(v,open(ROOT+'/web/version.json','w'),ensure_ascii=False,indent=2)
      # manifest & icon
      m=await pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())"); print('8. manifest:', m['name'], len(m['icons']),'icons', m['display'])
      ok=await pg.evaluate("Promise.all(['icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','sw.js'].map(u=>fetch(u).then(r=>r.status)))"); print('   assets:', ok)
      await pg.click('#bmore'); await pg.wait_for_timeout(300); print('9. install item in menu:', await pg.locator('#instB').count()==1)
      await pg.click('#instB'); await pg.wait_for_timeout(300); await pg.screenshot(path=ROOT+'/tests/shots/web_install.png'); await pg.click('.ov [data-x]')
      print('errs', errs); await b.close()
  finally:
    open(ROOT+'/web/config.js','w').write(cfg); api.kill(); web.kill()
asyncio.run(main())
