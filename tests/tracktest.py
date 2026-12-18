import asyncio, json, os, mimetypes
from playwright.async_api import async_playwright
ROOT='/tmp/gatest'
PASS=0; FAIL=0
def ok(name, cond, extra=''):
    global PASS, FAIL
    PASS+=cond; FAIL+=(not cond); print(('PASS' if cond else 'FAIL')+'  '+name+(('  · '+str(extra)) if extra else ''))
async def setup(b, host='https://dnadiaspora.com', script=None):
    ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page()
    st={'track':[], 'enq':[], 'gtm':0, 'script': list(script or [])}
    async def site(r):
        path=r.request.url.split('://',1)[1].split('/',1)[1].split('?')[0].split('#')[0] or 'index.html'
        if path.endswith('/'): path+='index.html'
        f=os.path.join(ROOT,path)
        if os.path.isfile(f): await r.fulfill(status=200, body=open(f,'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'text/html')
        else: await r.fulfill(status=404, body='nf')
    async def supa(r):
        body=json.loads(r.request.post_data or '{}').get('p',{})
        if 'dna_track' in r.request.url: st['track'].append(body); await r.fulfill(status=204, body='')
        elif 'dna_submit_enquiry' in r.request.url:
            st['enq'].append(body); act=st['script'].pop(0) if st['script'] else {'ok':True,'reference':'DNA-DIA-261217-9001'}
            if act=='abort': await r.abort(); return
            await asyncio.sleep(0.3); await r.fulfill(status=200, content_type='application/json', body=json.dumps(act))
    async def gtm(r): st['gtm']+=1; await r.fulfill(status=200, body='')
    await ctx.route(host+'/**', site)
    await ctx.route('https://ziczsslkzkudxaueqizn.supabase.co/**', supa)
    await ctx.route('https://www.googletagmanager.com/**', gtm)
    return ctx, pg, st
async def gaevents(pg):
    dl=await pg.evaluate("JSON.stringify((window.dataLayer||[]).map(a=>Array.from(a)))"); return [e[1] for e in json.loads(dl) if e and e[0]=='event'], dl
async def fill(pg):
    await pg.fill('input[name=name]','Jan Tester'); await pg.fill('input[name=contact]','jan.private@example.nl'); await pg.check('input[name=consent]')
    if not await pg.input_value('select[name=division]'): await pg.select_option('select[name=division]','diaspora')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        # A/B consent
        ctx,pg,st=await setup(b); await pg.goto('https://dnadiaspora.com/'); await pg.wait_for_timeout(400)
        ok('production, before consent: banner visible', await pg.is_visible('#consent'))
        ok('before consent: no statistics, no GA', len(st['track'])==0 and st['gtm']==0, (len(st['track']),st['gtm']))
        await pg.click('[data-consent="yes"]'); await pg.wait_for_timeout(400)
        ok('after accept: GA loaded, landing page_view recorded', st['gtm']==1 and any(t['event']=='page_view' and str(t.get('source','')).startswith('landing:') for t in st['track']), [t.get('source') for t in st['track']])
        dl=await pg.evaluate("JSON.stringify((window.dataLayer||[]).map(a=>Array.from(a)))")
        ok('consent mode: default denied, then granted', '"consent","default"' in dl and '"analytics_storage":"denied"' in dl and '"consent","update",{"analytics_storage":"granted"}' in dl)
        # C/D: new enquiry, double click
        await pg.goto('https://dnadiaspora.com/diaspora/manage/'); await pg.wait_for_timeout(300); await fill(pg)
        await pg.click('button[type=submit]', no_wait_after=True); await pg.click('button[type=submit]', force=True, no_wait_after=True)
        await pg.wait_for_selector('.enq-success'); await pg.wait_for_timeout(300)
        evs,dl=await gaevents(pg)
        ok('double click sends one enquiry', len(st['enq'])==1, len(st['enq']))
        ok('new enquiry: exactly one generate_lead and one enquiry_success', evs.count('generate_lead')==1 and sum(1 for t in st['track'] if t['event']=='enquiry_success')==1, evs)
        ok('no personal data in analytics', 'Jan Tester' not in dl+json.dumps(st['track']) and 'jan.private' not in dl+json.dumps(st['track']))
        ok('production enquiry is not marked as test', st['enq'][0]['is_test'] is False)
        # F: same reference again (duplicate) → no second conversion
        st['script']=[{'ok':True,'reference':'DNA-DIA-261217-9001','duplicate':True}]
        await pg.click('[data-act="new"]'); await pg.wait_for_timeout(200); await fill(pg); await pg.click('button[type=submit]'); await pg.wait_for_selector('.enq-success'); await pg.wait_for_timeout(300)
        evs,_=await gaevents(pg)
        ok('duplicate response for an already counted reference: no new conversion', evs.count('generate_lead')==1 and sum(1 for t in st['track'] if t['event']=='enquiry_success')==1)
        # H: refresh after success
        n_before=sum(1 for t in st['track'] if t['event']=='enquiry_success'); await pg.reload(); await pg.wait_for_timeout(500)
        evs,_=await gaevents(pg)
        ok('refresh after success: no conversion re-fired', 'generate_lead' not in evs and sum(1 for t in st['track'] if t['event']=='enquiry_success')==n_before)
        # G: failed submission
        st['script']=[{'ok':False,'error':'rate_limited'}]; await fill(pg); await pg.click('button[type=submit]'); await pg.wait_for_selector('.form-alert:not([hidden])'); await pg.wait_for_timeout(200)
        evs,_=await gaevents(pg)
        ok('failed submission: error shown, no conversion', 'generate_lead' not in evs, evs)
        # E: network interruption, retry returns duplicate of a reference never counted → counts once
        st['script']=['abort', {'ok':True,'reference':'DNA-DIA-261217-9002','duplicate':True}]
        await pg.click('button[type=submit]'); await pg.wait_for_selector('.form-alert:not([hidden])')
        ids={st['enq'][-1]['submission_id']}
        await pg.click('button[type=submit]'); await pg.wait_for_selector('.enq-success'); await pg.wait_for_timeout(300)
        ids.add(st['enq'][-1]['submission_id']); evs,_=await gaevents(pg)
        ok('network error then retry: same submission id reused', len(ids)==1)
        ok('retry answered as duplicate (lost response): counted exactly once', evs.count('generate_lead')==1, evs)
        # K: withdraw consent
        await pg.evaluate("document.cookie='_ga=GA1.1.123; path=/'; document.cookie='_ga_TEST=GS1; path=/'")
        await pg.click('[data-consent-open]'); await pg.click('[data-consent="no"]'); await pg.wait_for_load_state(); await pg.wait_for_timeout(600)
        cookies=await pg.evaluate('document.cookie')
        ok('withdraw: GA cookies deleted', '_ga' not in cookies, cookies)
        n=len(st['track']); g=st['gtm']; await pg.goto('https://dnadiaspora.com/fr/'); await pg.wait_for_timeout(400)
        ok('after withdrawal: no statistics, no GA, banner not forced', len(st['track'])==n and st['gtm']==g and not await pg.is_visible('#consent'))
        await ctx.close()
        # I: test session
        ctx,pg,st=await setup(b, script=[{'ok':True,'reference':'DNA-COM-261217-9003'}])
        await pg.goto('https://dnadiaspora.com/?test=1'); await pg.wait_for_timeout(300)
        ok('test session: banner not shown', not await pg.is_visible('#consent'))
        await pg.evaluate("localStorage.setItem('dna-consent','yes')")
        await pg.goto('https://dnadiaspora.com/commercial/showrooms/'); await pg.wait_for_timeout(300)
        await fill(pg); await pg.click('button[type=submit]'); await pg.wait_for_selector('.enq-success'); await pg.wait_for_timeout(300)
        evs,_=await gaevents(pg)
        ok('test session continues without ?test=1: enquiry marked is_test', st['enq'][0]['is_test'] is True)
        ok('test session: no statistics, no GA, no conversion', len(st['track'])==0 and st['gtm']==0 and 'generate_lead' not in evs)
        await ctx.close()
        # J: non-production host
        ctx,pg,st=await setup(b, host='https://preview.example.org', script=[{'ok':True,'reference':'DNA-COM-261217-9004'}])
        await pg.goto('https://preview.example.org/'); await pg.evaluate("localStorage.setItem('dna-consent','yes')"); await pg.goto('https://preview.example.org/contact/'); await pg.wait_for_timeout(300)
        await fill(pg); await pg.click('button[type=submit]'); await pg.wait_for_selector('.enq-success'); await pg.wait_for_timeout(300)
        ok('non-production host: enquiry is_test, no statistics, no GA', st['enq'][0]['is_test'] is True and len(st['track'])==0 and st['gtm']==0)
        await ctx.close()
        # email link uses official address and is tracked
        ctx,pg,st=await setup(b); await pg.goto('https://dnadiaspora.com/contact/'); await pg.click('[data-consent="yes"]')
        hrefs=await pg.eval_on_selector_all('a[href^="mailto:"]','els=>els.map(e=>e.getAttribute("href"))')
        await pg.evaluate("document.querySelectorAll('a[href^=\"mailto:\"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()))")
        await pg.click('a[href^="mailto:"][data-source="contact"]'); await pg.wait_for_timeout(300); evs,_=await gaevents(pg)
        ok('mailto links all Info@dnadiaspora.com', set(hrefs)=={'mailto:Info@dnadiaspora.com'}, set(hrefs))
        ok('email click tracked (not as a lead)', 'email_click' in evs and 'generate_lead' not in evs and any(t['event']=='email_click' for t in st['track']))
        await b.close()
    print(f'\n{PASS} passed, {FAIL} failed')
asyncio.run(main())
