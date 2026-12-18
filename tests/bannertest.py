import asyncio, os, mimetypes
from playwright.async_api import async_playwright
ROOT='/tmp/gatest'; AXE=open('/home/claude/dna/tools/node_modules/axe-core/axe.min.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for lang,w in [('',390),('fr/',390),('nl/',1440)]:
            ctx=await b.new_context(bypass_csp=True, viewport={'width':w,'height':844}); pg=await ctx.new_page()
            async def site(r):
                path=r.request.url.split('dnadiaspora.com/',1)[1].split('?')[0] or 'index.html'
                if path.endswith('/'): path+='index.html'
                f=os.path.join(ROOT,path)
                await r.fulfill(status=200 if os.path.isfile(f) else 404, body=open(f,'rb').read() if os.path.isfile(f) else b'', content_type=mimetypes.guess_type(f)[0] or 'text/html')
            await ctx.route('https://dnadiaspora.com/**', site); await ctx.route('https://ziczsslkzkudxaueqizn.supabase.co/**', lambda r: r.fulfill(status=204, body=''))
            await pg.goto(f'https://dnadiaspora.com/{lang}'); await pg.wait_for_timeout(400)
            await pg.add_script_tag(content=AXE)
            v=await pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length))")
            print(lang or 'en', w, 'banner visible:', await pg.is_visible('#consent'), '| axe:', v or 'clean')
            await pg.screenshot(path=f'banner-{lang.strip("/") or "en"}.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
