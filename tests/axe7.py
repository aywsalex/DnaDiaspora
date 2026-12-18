import asyncio, json
from playwright.async_api import async_playwright
AXE=open('/home/claude/dna/tools/node_modules/axe-core/axe.min.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for path in ['fr/diaspora/index.html','fr/diaspora/manage/index.html','fr/corporate/relocation/index.html','fr/corporate/corporate-leases/index.html','fr/cookies/index.html','index.html','nl/diaspora/manage/index.html']:
            for w in [390,1440]:
                pg=await b.new_page(viewport={'width':w,'height':900})
                await pg.goto('http://localhost:8765/'+path+'?test=1'); await pg.add_script_tag(content=AXE)
                r=await pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes[0].target))")
                print(path,w,r or 'clean'); await pg.close()
        await b.close()
asyncio.run(main())
