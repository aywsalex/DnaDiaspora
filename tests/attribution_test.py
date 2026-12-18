"""Channel attribution (UTM, gclid, referrer) recorded with consent on the production build under the real hostname.
Supabase and Google are answered locally. Usage: DIR=/tmp/gatest python3 tests/attribution_test.py"""
import asyncio, json, os, mimetypes, sys
from playwright.async_api import async_playwright
DIR = os.environ.get('DIR', 'dist')
CASES = [
  ('google ads (gclid)', '?gclid=abc123', None, 'google_ads'),
  ('paid utm', '?utm_source=facebook&utm_medium=cpc&utm_campaign=winter', None, 'paid'),
  ('social referrer', '', 'https://www.facebook.com/', 'social'),
  ('organic google', '', 'https://www.google.com/', 'organic'),
  ('organic bing', '', 'https://www.bing.com/', 'organic'),
  ('newsletter utm', '?utm_source=newsletter&utm_medium=email&utm_campaign=dec', None, 'campaign'),
  ('referral', '', 'https://www.example-partner.ma/page', 'referral'),
  ('direct', '', None, 'direct'),
]
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, q, ref, expect in CASES:
            ctx = await b.new_context(); sent = []
            async def site(r):
                path = r.request.url.split('dnadiaspora.com/', 1)[1].split('?')[0] or 'index.html'
                if path.endswith('/'): path += 'index.html'
                f = os.path.join(DIR, path)
                await r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'text/html')
            async def supa(r):
                if 'dna_track' in r.request.url: sent.append(json.loads(r.request.post_data)['p'])
                await r.fulfill(status=204, body='')
            await ctx.route('https://dnadiaspora.com/**', site)
            await ctx.route('https://ziczsslkzkudxaueqizn.supabase.co/**', supa)
            await ctx.route('https://www.googletagmanager.com/**', lambda r: r.fulfill(status=200, body=''))
            await ctx.add_init_script("localStorage.setItem('dna-consent','yes')")
            pg = await ctx.new_page()
            await pg.goto('https://dnadiaspora.com/commercial/warehouses/' + q, referer=ref) if ref else await pg.goto('https://dnadiaspora.com/commercial/warehouses/' + q)
            await pg.wait_for_timeout(400)
            pv = [s for s in sent if s.get('event') == 'page_view']
            got = (pv[0].get('source') or '').split(':')[1] if pv else None  # source = landing:<channel>[:<utm_source>]
            ok = got == expect; bad += not ok
            print(('PASS' if ok else 'FAIL'), f'{name}: channel={got} expected={expect}', '| sample:', json.dumps({k: v for k, v in (pv[0] if pv else {}).items() if k in ('event','channel','source','medium','campaign','landing','page')})[:160])
            await ctx.close()
        await b.close()
    print(f'{len(CASES) - bad}/{len(CASES)} passed'); sys.exit(1 if bad else 0)
asyncio.run(main())
