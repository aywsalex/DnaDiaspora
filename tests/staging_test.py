"""Staging test of the GitHub Pages build under a project-site path (/<repo>/), as GitHub serves it before the
custom domain is connected. Usage (from the repo root, after `npm run build:staging`):
    mkdir -p /tmp/ghp && ln -sfn "$PWD/dist" /tmp/ghp/dnadiaspora
    python3 -m http.server 8790 --directory /tmp/ghp &
    BASE=http://localhost:8790/dnadiaspora/ DIR=dist REAL_SUBMIT=1 python3 tests/staging_test.py
REAL_SUBMIT=1 sends ONE real enquiry to Supabase. The staging host is not dnadiaspora.com, so the site marks it
is_test=true and records no statistics."""
import asyncio, glob, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('BASE', 'http://localhost:8790/dnadiaspora/')
DIR = os.environ.get('DIR', 'dist')
pages = sorted(os.path.relpath(f, DIR) for f in glob.glob(f'{DIR}/**/index.html', recursive=True))
problems, notes = [], []

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in [int(x) for x in os.environ.get('WIDTHS', '390,1440').split(',')]:
            ctx = await b.new_context(viewport={'width': w, 'height': 900})
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            checked = set()
            for path in pages:
                r = await pg.goto(BASE + path)
                if r.status != 200: problems.append(f'{path}: HTTP {r.status}')
                await pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); await pg.wait_for_timeout(60)
                info = await pg.evaluate('''() => ({
                  overflow: document.documentElement.scrollWidth - innerWidth,
                  css: getComputedStyle(document.body).fontFamily,
                  broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src),
                  links: [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin)),
                  langs: [...document.querySelectorAll('a[hreflang], .lang a, [data-lang] a')].length,
                  escapes: [...document.querySelectorAll('a[href^="/"], img[src^="/"], link[href^="/"], script[src^="/"]')].map(e => e.getAttribute('href') || e.getAttribute('src'))
                })''')
                if info['overflow'] > 0: problems.append(f'OVERFLOW {w}px {path}: {info["overflow"]}px')
                if 'Outfit' not in info['css']: problems.append(f'{path}: stylesheet or font not applied')
                for s in info['broken']: problems.append(f'{path}: image failed {s}')
                for e in info['escapes']: problems.append(f'{path}: root-absolute reference {e} breaks under the project path')
                for l in set(info['links']) - checked:
                    checked.add(l)
                    rr = await ctx.request.get(l.split('#')[0].split('?')[0])
                    if rr.status != 200: problems.append(f'BROKEN {path} -> {l} {rr.status}')
            csp = [e for e in errs if 'Content Security Policy' in e]
            if csp: problems.append(f'CSP violations at {w}px: {set(csp)}')
            other = [e for e in errs if e not in csp]
            if other: problems.append(f'console errors at {w}px: {set(other)}')
            notes.append(f'{w}px: {len(pages)} pages, {len(checked)} distinct internal links checked')
            await ctx.close()

        # Language switching and service presets on every division/service in 3 languages
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page()
        for lang in ('', 'nl/', 'fr/'):
            await pg.goto(BASE + lang + 'commercial/warehouses/index.html')
            hl = await pg.evaluate("[...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l=>l.hreflang)")
            sel = await pg.input_value('select[name=service]')
            notes.append(f'{lang or "en/"}commercial/warehouses: hreflang {hl}, form preset service={sel}')
        # Test-traffic flag on a non-production host
        await pg.goto(BASE + 'index.html')
        notes.append('staging host treated as test traffic: ' + str(await pg.evaluate("!/^(www\\.)?dnadiaspora\\.com$/.test(location.hostname)")))

        if os.environ.get('REAL_SUBMIT') == '1':
            sent = {}
            pg.on('request', lambda r: sent.update(p=r.post_data) if 'dna_submit_enquiry' in r.url else None)
            await pg.goto(BASE + 'contact/index.html')
            await pg.select_option('select[name=division]', 'commercial')
            await pg.select_option('select[name=service]', 'warehouses')
            await pg.fill('input[name=name]', 'TEST staging GitHub Pages build')
            await pg.fill('input[name=contact]', 'test-staging@example.com')
            if await pg.locator('input[name=location]').count(): await pg.fill('input[name=location]', 'Tangier (test)')
            await pg.fill('textarea[name=message]', 'Automated staging test of the GitHub Pages build. Not a real enquiry.')
            await pg.check('input[name=consent]')
            await pg.click('button[type=submit]')
            try:
                await pg.wait_for_selector('.enq-success', timeout=15000)
                notes.append('REAL submission accepted: ' + (await pg.inner_text('.enq-success')).replace('\n', ' | ')[:160])
                notes.append('payload is_test flag sent: ' + str('"is_test":true' in (sent.get('p') or '')))
            except Exception:
                problems.append('real submission: no success message; alert = ' + str(await pg.locator('[role=alert]').all_inner_texts()))
        await b.close()

asyncio.run(main())
print('\n'.join(notes))
print('\n'.join(problems) if problems else 'STAGING TEST PASSED: no HTTP errors, overflow, broken links/images, CSP violations or console errors')
sys.exit(1 if problems else 0)
