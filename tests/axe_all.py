"""WCAG 2.2 AA automated check (axe-core) on every page of a build served at BASE, mobile and desktop.
axe is injected with bypass_csp because the site's CSP (correctly) blocks injected scripts.
Usage: BASE=http://localhost:8765/ DIR=/tmp/t/staging AXE=/path/axe.min.js python3 tests/axe_all.py"""
import asyncio, glob, os, sys
from playwright.async_api import async_playwright
BASE = os.environ.get('BASE', 'http://localhost:8765/'); DIR = os.environ.get('DIR', 'dist')
AXE = open(os.environ.get('AXE', '/home/claude/dna/tools/node_modules/axe-core/axe.min.js')).read()
pages = sorted(os.path.relpath(f, DIR) for f in glob.glob(f'{DIR}/**/index.html', recursive=True)) + ['404.html']
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (390, 1440):
            ctx = await b.new_context(bypass_csp=True, viewport={'width': w, 'height': 900}); pg = await ctx.new_page(); clean = 0
            for path in pages:
                await pg.goto(BASE + path + '?test=1'); await pg.add_script_tag(content=AXE)
                r = await pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes[0].target))")
                if r: bad += 1; print(w, path, r)
                else: clean += 1
            print(f'{w}px: {clean}/{len(pages)} pages with no WCAG 2.2 A/AA violations'); await ctx.close()
        await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
