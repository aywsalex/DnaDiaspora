import asyncio, json, urllib.parse
from playwright.async_api import async_playwright
BASE='http://localhost:8765/'
S=[
 ('A','nl/index.html',[('tab','DnA Diaspora'),('row','Mijn woning laten beheren of verhuren')],'diaspora','manage','Jan de Vries','jan@example.nl','Tanger','','Appartement in Malabata, verhuur en beheer gewenst.'),
 ('B','index.html',[('card','diaspora'),('svc','acquire')],'diaspora','acquire','Karim B.','+31 6 1234 5678','Northern coast','€400k, within 12 months','Villa near the coast north of Tangier.'),
 ('C','index.html',[('tab','DnA Commercial'),('row','Find a showroom')],'commercial','showrooms','Sara L.','sara@example.com','Tangier','','Showroom 300–500 m² with street visibility.'),
 ('D','index.html',[('link','Warehouses near Tanger Med')],'commercial','warehouses','Logistics Co','ops@example.com','Tanger Med','Q3 2027','Warehouse 5,000 m² with loading docks.'),
 ('E','index.html',[('tab','DnA Corporate'),('row','Find accommodation for employees')],'corporate','expat-housing','HR Manager','hr@example.de','Tangier Free Zone','From March, 12 months','Furnished housing for 15 expat engineers.'),
 ('F','index.html',[('tab','DnA Corporate'),('row','Establish business operations in Morocco')],'corporate','market-entry','Foreign Co','+44 20 7946 0000','','','We plan to set up a sales office and assembly site.'),
]
async def main():
    out=[]
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for sid,page,steps,div,svc,name,contact,loc,bud,msg in S:
            pg=await b.new_page(viewport={'width':390,'height':844})
            errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            cap={}
            async def route(r):
                if 'dna_submit_enquiry' in r.request.url:
                    cap['p']=json.loads(r.request.post_data)['p']
                    await r.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'reference':'DNA-TEST-0000'}))
                else: await r.fulfill(status=204,body='')
            await pg.route('https://ziczsslkzkudxaueqizn.supabase.co/**',route)
            await pg.goto(BASE+page+'?test=1'); taps=0
            for kind,val in steps:
                if kind=='tab': await pg.get_by_role('tab',name=val).click()
                elif kind=='row': await pg.locator('[role=tabpanel]:not([hidden]) .sel-row',has_text=val).click()
                elif kind=='card': await pg.locator(f'#card-{val} .btn').click()
                elif kind=='link': await pg.get_by_role('link',name=val).click(); await pg.wait_for_load_state()
                elif kind=='svc': await pg.select_option('select[name=service]',val); taps-=0
                taps+=1
            await pg.wait_for_timeout(400)
            got=(await pg.input_value('select[name=division]'),await pg.input_value('select[name=service]'))
            wa=urllib.parse.unquote(await pg.get_attribute('.enq .btn-wa','href')).split('text=')[1]
            await pg.fill('input[name=name]',name); await pg.fill('input[name=contact]',contact)
            if loc is not None: await pg.fill('input[name=location]',loc)
            if bud: await pg.fill('input[name=budget_timeline]',bud)
            await pg.fill('textarea[name=message]',msg)
            await pg.click('button[type=submit]'); await pg.wait_for_timeout(200)
            blocked = 'p' not in cap
            await pg.check('input[name=consent]'); await pg.click('button[type=submit]')
            await pg.wait_for_selector('.enq-success',timeout=4000)
            ok = got==(div,svc) and not errs and blocked
            print(sid,'PASS' if ok else 'FAIL', got, 'taps',taps, '| consent-check blocked submit:',blocked, '| WA:',wa, errs)
            out.append(cap['p']); await pg.close()
        await b.close()
    json.dump(out,open('scen7_payloads.json','w'),ensure_ascii=False,indent=1)
asyncio.run(main())
