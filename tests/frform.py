import asyncio, json, urllib.parse
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); cap={}; errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        async def route(r):
            if 'dna_submit_enquiry' in r.request.url:
                cap['p']=json.loads(r.request.post_data)['p']; await r.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'reference':'DNA-COM-TEST'}))
            else: await r.fulfill(status=204,body='')
        await pg.route('https://ziczsslkzkudxaueqizn.supabase.co/**',route)
        await pg.goto('http://localhost:8765/fr/commercial/warehouses/index.html?test=1')
        print('preset:',await pg.input_value('select[name=division]'),await pg.input_value('select[name=service]'))
        wa=urllib.parse.unquote(await pg.get_attribute('.enq .btn-wa','href')).split('text=')[1]; print('WhatsApp:',wa)
        await pg.click('button[type=submit]'); await pg.wait_for_timeout(200)
        print('errors shown:', await pg.locator('.field-err').all_inner_texts())
        await pg.fill('input[name=name]','Société Test SARL'); await pg.fill('input[name=contact]','+212 600 000 000')
        await pg.fill('input[name=location]','Tanger Med'); await pg.fill('textarea[name=message]','Entrepôt 3 000 m², 3 quais, hauteur 10 m.')
        await pg.check('input[name=consent]'); await pg.click('button[type=submit]'); await pg.wait_for_selector('.enq-success')
        print('success:', (await pg.inner_text('.enq-success')).replace('\n',' | ')[:200])
        print('payload lang/division/service:',cap['p']['lang'],cap['p']['division'],cap['p']['service'],'| js errors:',errs)
        json.dump(cap['p'],open('fr_payload.json','w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
