import glob, re, os, json, collections, xml.etree.ElementTree as ET
ORIGIN='https://dnadiaspora.com/'; pages={}
for f in glob.glob('preview/**/index.html',recursive=True):
    rel=os.path.relpath(os.path.dirname(f),'preview'); url=ORIGIN+('' if rel=='.' else rel+'/'); pages[url]=open(f).read()
errs=[]; alts={}
for u,h in pages.items():
    can=re.search(r'<link rel="canonical" href="([^"]+)"',h).group(1)
    if can!=u: errs.append(('canonical',u,can))
    alts[u]=dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"',h))
for u,h in pages.items():
    lang=re.search(r'<html lang="([^"]+)"',h).group(1); hl=alts[u]
    if hl.get(lang)!=u: errs.append(('self hreflang',u))
    if 'x-default' not in hl: errs.append(('x-default',u))
    if h.count('<h1')!=1: errs.append(('h1',u))
    for l,href in hl.items():
        if l=='x-default': continue
        if href not in pages: errs.append(('hreflang target missing',u,href))
        elif alts[href].get(lang)!=u: errs.append(('not reciprocal',u,l,href))
t=ET.parse('preview/sitemap.xml'); ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
locs=[e.text for e in t.findall('.//s:loc',ns)]; noindex=[u for u,h in pages.items() if 'noindex' in h]
for l in locs:
    if l not in pages: errs.append(('sitemap→missing',l))
    if l in noindex: errs.append(('noindex in sitemap',l))
    if '?' in l or 'test' in l or 'index.html' in l: errs.append(('non-canonical in sitemap',l))
missing=[u for u in pages if u not in locs and u not in noindex]
linked=set()
for f in glob.glob('preview/**/index.html',recursive=True):
    d=os.path.dirname(f)
    for href in re.findall(r'href="([^"#?]+\.html)',open(f).read()): linked.add(os.path.normpath(os.path.join(d,href)))
orph=[f for f in glob.glob('preview/**/index.html',recursive=True) if os.path.normpath(f) not in linked and f!='preview/index.html']
# anchors: every #id link must exist on target page
anch=[]
for f in glob.glob('preview/**/*.html',recursive=True):
    d=os.path.dirname(f); h=open(f).read()
    for href,frag in re.findall(r'href="([^"#]*)#([A-Za-z][\w-]*)"',h):
        tgt=f if not href else os.path.normpath(os.path.join(d,href.split('?')[0]))
        if os.path.isfile(tgt) and f'id="{frag}"' not in open(tgt).read(): anch.append((f,href,frag))
T=collections.Counter(re.search(r'<title>(.*?)</title>',h).group(1) for h in pages.values())
D=collections.Counter(re.search(r'name="description" content="(.*?)"',h).group(1) for h in pages.values())
n=0; types=collections.Counter(); emails=set()
for u,h in pages.items():
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>',h,re.S):
        o=json.loads(m); n+=1; types[o['@type']]+=1
        if o.get('email'): emails.add(o['email'])
        if o['@type'] in('Service','WebSite','Article') and o.get('provider',o.get('publisher'))!={'@id':ORIGIN+'#organization'}: errs.append(('ld org ref',u))
print('HTML pages:',len(pages)+1,'(incl. 404) | sitemap URLs:',len(locs),'| indexable not in sitemap:',missing)
print('orphans:',orph,'| broken #anchors:',anch[:5],len(anch))
print('dup titles:',[k for k,v in T.items() if v>1],'| dup desc:',[k for k,v in D.items() if v>1])
print('long titles:',[(k,len(k)) for k in T if len(k)>70],'| long desc:',[(len(k),k[:40]) for k in D if len(k)>165])
print('JSON-LD blocks:',n,dict(types),'| org email in JSON-LD:',emails)
print('ERRORS:',errs[:10] or 'none',len(errs))
