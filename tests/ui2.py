import asyncio, sys
from playwright.async_api import async_playwright
STUB_CHART = "window.Chart=function(c,cfg){this.cfg=cfg;window.__charts=(window.__charts||0)+1};Chart.prototype.destroy=function(){};Chart.defaults={font:{},plugins:{legend:{labels:{}}}};"
STUB_XLSX = "window.XLSX={utils:{json_to_sheet:()=>({}),book_new:()=>({}),book_append_sheet:()=>{},aoa_to_sheet:()=>({}),sheet_to_json:()=>[]},writeFile:(wb,n)=>{window.__xlsx=n}};"
errors=[]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vp in [(1366,850),(390,844)]:
            ctx = await b.new_context(viewport={'width':vp[0],'height':vp[1]})
            async def route(r):
                u=r.request.url
                if 'chart.js' in u: await r.fulfill(body=STUB_CHART, content_type='application/javascript')
                elif 'xlsx' in u: await r.fulfill(body=STUB_XLSX, content_type='application/javascript')
                elif u.startswith('file:'): await r.continue_()
                else: await r.fulfill(body='', status=200)
            await ctx.route('**/*', route)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errors.append(('pageerror', str(e))))
            pg.on('console', lambda m: m.type=='error' and errors.append(('console', m.text)))
            await pg.goto('file:///home/claude/qlns/web/demo.html')
            print('vp',vp,flush=True)
            try:
                await pg.wait_for_selector('#lf', timeout=8000)
            except Exception as e:
                print('FAIL load', errors, await pg.evaluate("document.body.innerHTML.slice(0,300)")); raise
            for acc,user,pw,views in [('admin','admin','admin123',['dashboard','canh-bao','nv','so-do','dinh-bien','cham-cong','nghi-phep','ktkl','bao-cao','nhap-excel','danh-muc','danh-muc/ChucDanh','danh-muc/LoaiHopDong','tai-khoan','cau-hinh','toi']),
                                      ('nv','nhanvien','nhanvien1',['toi','cham-cong','nghi-phep','dashboard']),
                                      ('xem','xem','xem1234',['dashboard','nv','bao-cao','cham-cong','nghi-phep'])]:
                await pg.evaluate("localStorage.removeItem('hr_token')")
                await pg.goto('file:///home/claude/qlns/web/demo.html#/'); await pg.reload()
                await pg.wait_for_selector('#lf')
                await pg.fill('[name=username]',user); await pg.fill('[name=password]',pw)
                await pg.click('#lf button.pri'); await pg.wait_for_selector('#view', timeout=5000); await pg.wait_for_timeout(400)
                print(' login',acc,flush=True)
                for v in views:
                    await pg.evaluate(f"go('{v}')"); await pg.wait_for_timeout(450)
                    txt = await pg.inner_text('#view')
                    if len(txt)<30: errors.append(('empty view',acc,v,txt))
                    if vp[0]>1000 or v in ('dashboard','nv','cham-cong'):
                        await pg.screenshot(path=f'/home/claude/qlns/tests/shots/{vp[0]}_{acc}_{v.replace("/","_")}.png', full_page=False)
                # bao cao tabs
                if acc=='admin':
                    for t in ['tuoi','luong','co']:
                        await pg.evaluate("go('bao-cao')"); await pg.wait_for_timeout(200)
                        await pg.click(f'[data-tab={t}]'); await pg.wait_for_timeout(300)
                    # detail of first NV + tabs + actions
                    await pg.evaluate("go('nv')"); await pg.wait_for_timeout(300)
                    await pg.click('#tb tr.clk >> nth=0'); await pg.wait_for_timeout(400)
                    for t in ['hd','ls','phep','cc','kt','tl']:
                        await pg.click(f'.tabs a[href$="/{t}"]'); await pg.wait_for_timeout(450)
                        if vp[0]>1000 and t in ('ls','cc'): await pg.screenshot(path=f'/home/claude/qlns/tests/shots/{vp[0]}_detail_{t}.png')
                    for a in ['kyhd','chuyen','luong','sua','nghi']:
                        await pg.evaluate("go('nv')"); await pg.wait_for_timeout(200); await pg.click('#tb tr.clk >> nth=2'); await pg.wait_for_timeout(300)
                        await pg.click(f'[data-a={a}]'); await pg.wait_for_timeout(250)
                        if vp[0]>1000 and a in ('kyhd','sua'): await pg.screenshot(path=f'/home/claude/qlns/tests/shots/modal_{a}.png')
                        await pg.click('.ov [data-x]')
                    await pg.evaluate("ORG.mode='dv';go('so-do')"); await pg.wait_for_timeout(300)
                    await pg.evaluate("go('nv')"); await pg.wait_for_timeout(300)
            await ctx.close()
        await b.close()
import os; os.makedirs('/home/claude/qlns/tests/shots',exist_ok=True)
asyncio.run(main())
print('ERRORS:',len(errors))
for e in errors[:30]: print(e)
