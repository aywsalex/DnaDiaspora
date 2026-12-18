import json, asyncio
from playwright.async_api import async_playwright
BASE='http://localhost:8765/'
import glob, os
pages=sorted(os.path.relpath(f,'preview') for f in glob.glob('preview/**/index.html',recursive=True))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        report=[]
        for w in [360,390,768,1024,1440]:
            ctx=await b.new_context(viewport={'width':w,'height':900})
            pg=await ctx.new_page(); errs=[]
            pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            for path in pages:
                await pg.goto(BASE+path)
                ov=await pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
                if ov>0: report.append(f'OVERFLOW {w}px {path}: {ov}px')
                # broken internal links
                links=await pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith('http://localhost'))")
                for l in set(links):
                    r=await ctx.request.get(l.split('#')[0].split('?')[0])
                    if r.status!=200: report.append(f'BROKEN {path} -> {l} {r.status}')
            if errs: report.append(f'CONSOLE {w}: {set(errs)}')
            for path,name in [('index.html','home'),('commercial/index.html','commercial'),('nl/contact/index.html','nl-contact')]:
                if w in (390,1440):
                    await pg.goto(BASE+path); await pg.screenshot(path=f'shots/{name}-{w}.png', full_page=True)
            await ctx.close()
        print('\n'.join(sorted(set(report))) or 'No overflow, broken links or console errors')
        await b.close()
asyncio.run(main())
