"""Production build under the real hostname (dnadiaspora.com mapped to a local HTTPS server) with a test GA4 ID.
Checks that the Content-Security-Policy meta does not block the site, Supabase statistics or Google Analytics,
and that consent still gates both. Third-party hosts are answered locally (no data leaves the machine). The site itself is served from DIR the way
GitHub Pages serves it: directory -> index.html, unknown path -> 404.html with status 404.
Usage: DIR=/tmp/prodga python3 tests/prod_csp_test.py  (build with GA4_ID=G-TEST123456 node source/build.mjs /tmp/prodga prod)"""
import asyncio, sys, os, mimetypes, pathlib
DIR = pathlib.Path(os.environ.get('DIR', 'dist'))
from playwright.async_api import async_playwright
URL = 'https://dnadiaspora.com/'
import glob
PAGES_ALL = sorted(os.path.relpath(os.path.dirname(f), str(DIR)).replace('.', '', 1) if os.path.dirname(f) == str(DIR) else os.path.relpath(os.path.dirname(f), str(DIR)) + '/' for f in glob.glob(f'{DIR}/**/index.html', recursive=True))
PAGES = ['', 'nl/', 'fr/diaspora/manage/', 'commercial/warehouses/', 'contact/', 'guides/warehouse-near-tanger-med/', '404-test-missing/']
async def main():
    out, bad = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(ignore_https_errors=True, viewport={'width': 390, 'height': 844})
        hits = {'gtm': 0, 'ga': 0, 'track': 0}; errs = []
        async def tp(route):
            u = route.request.url
            if 'googletagmanager.com/gtag/js' in u:
                hits['gtm'] += 1; await route.fulfill(status=200, content_type='text/javascript', body='window.__gtagLoaded=true;')
            elif 'google-analytics.com' in u: hits['ga'] += 1; await route.fulfill(status=204, body='')
            elif 'dna_track' in u: hits['track'] += 1; await route.fulfill(status=200, content_type='application/json', body='null')
            else: await route.fulfill(status=204, body='')
        async def site(route):
            path = route.request.url.split('dnadiaspora.com/', 1)[1].split('?')[0].split('#')[0]
            f = DIR / path
            if path == '' or path.endswith('/'): f = f / 'index.html'
            if f.is_file(): await route.fulfill(status=200, body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
            else: await route.fulfill(status=404, body=(DIR / '404.html').read_bytes(), content_type='text/html')
        await ctx.route('https://dnadiaspora.com/**', site)
        await ctx.route('https://www.googletagmanager.com/**', tp)
        await ctx.route('https://*.google-analytics.com/**', tp)
        await ctx.route('https://ziczsslkzkudxaueqizn.supabase.co/**', tp)
        pg = await ctx.new_page()
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL)
        out.append(f'before consent: banner visible={await pg.is_visible("#consent")}, gtag loaded={hits["gtm"]}, stats sent={hits["track"]}')
        if hits['gtm'] or hits['track']: bad.append('tracking before consent')
        await pg.click('#consent [data-consent="yes"]'); await pg.wait_for_timeout(500)
        out.append(f'after consent: gtag script requested={hits["gtm"]}, gtag executed={await pg.evaluate("!!window.__gtagLoaded")}, stats sent={hits["track"]}')
        if not hits['gtm'] or not await pg.evaluate('!!window.__gtagLoaded'): bad.append('GA script blocked after consent')
        if not hits['track']: bad.append('Supabase statistics blocked after consent')
        for path in PAGES:
            r = await pg.goto(URL + path); await pg.wait_for_timeout(150)
            ok = await pg.evaluate("getComputedStyle(document.body).fontFamily.includes('Outfit') && [...document.images].every(i=>!i.complete||i.naturalWidth>0)")
            out.append(f'/{path}: HTTP {r.status}, styles+images ok={ok}')
            if not ok: bad.append(f'/{path} rendering')
        # Every production page at mobile, tablet and desktop width (consent given, GA active)
        for w in (390, 768, 1440):
            await pg.set_viewport_size({'width': w, 'height': 900}); n = 0
            for path in PAGES_ALL:
                r = await pg.goto(URL + path)
                await pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); await pg.wait_for_timeout(40)
                st = await pg.evaluate("({o: document.documentElement.scrollWidth - innerWidth, f: getComputedStyle(document.body).fontFamily.includes('Outfit'), b: [...document.images].filter(i=>i.complete&&i.naturalWidth===0).length})")
                if r.status != 200 or st['o'] > 0 or not st['f'] or st['b']: bad.append(f'{w}px /{path}: HTTP {r.status} {st}')
                n += 1
            out.append(f'{w}px: {n} production pages loaded (HTTP 200, no overflow, styles and images OK)' if not [x for x in bad if x.startswith(f'{w}px')] else f'{w}px: problems')
        csp = [e for e in errs if 'Content Security Policy' in e]
        out.append(f'CSP violations: {len(csp)}; other console errors: {len([e for e in errs if e not in csp and "404" not in e])}')
        if csp: bad.append(f'CSP: {set(csp)}')
        await b.close()
    print('\n'.join(out)); print('PROD CSP TEST ' + ('FAILED: ' + '; '.join(bad) if bad else 'PASSED')); sys.exit(1 if bad else 0)
asyncio.run(main())
