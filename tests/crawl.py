import asyncio, json, re, sys
from urllib.parse import urljoin, urlparse
from playwright.async_api import async_playwright
BASE="http://localhost:8765"
OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/crawl.json"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        res={"pages":{},"broken":{},"external":set()}
        for vp,mob,tag in [({"width":1440,"height":900},False,"d"),({"width":390,"height":844},True,"m")]:
            ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob)
            ctx.set_default_timeout(15000)
            pg=await ctx.new_page()
            seen=set(); queue=["/"]
            errs=[]; bad=[]
            pg.on("console",lambda m: errs.append(m.text[:160]) if m.type=="error" and "TUNNEL" not in m.text and "ERR_" not in m.text else None)
            pg.on("pageerror",lambda e: errs.append("JS: "+str(e)[:160]))
            pg.on("response",lambda r: bad.append(f"{r.status} {r.url}") if r.status>=400 and r.url.startswith(BASE) else None)
            while queue:
                path=queue.pop(0)
                if path in seen: continue
                seen.add(path); errs.clear(); bad.clear()
                try: await pg.goto(BASE+path,wait_until="load")
                except Exception as e: res["pages"][tag+path]={"error":str(e)[:100]}; continue
                await pg.wait_for_timeout(700)
                info=await pg.evaluate("""()=>({
                  title:document.title,
                  sw:document.documentElement.scrollWidth, vw:innerWidth,
                  links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),
                  noalt:[...document.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')&&i.offsetWidth>40).length,
                  h1:document.querySelectorAll('h1').length,
                  placeholder:/placeholder|lorem|Replace with/i.test(document.body.innerText),
                  fee:(document.body.innerText.match(/[^.\\n]*booking fee[^.\\n]*/gi)||[]).slice(0,5)
                })""")
                for h in info.pop("links"):
                    if not h or h.startswith(("#","mailto:","tel:","javascript:")): continue
                    u=urljoin(BASE+path,h); pu=urlparse(u)
                    if pu.netloc==urlparse(BASE).netloc:
                        q=pu.path
                        if q.startswith(("/wp-content","/wp-includes")) or re.search(r"\.(pdf|jpg|png|webp|xml)$",q): continue
                        if q not in seen and q not in queue: queue.append(q)
                    else: res["external"].add(pu.netloc)
                info["errors"]=list(dict.fromkeys(errs)); info["bad"]=list(dict.fromkeys(bad))
                res["pages"][tag+path]=info
            await ctx.close()
        await b.close()
        res["external"]=sorted(res["external"])
        json.dump(res,open(OUT,"w"),indent=1)
        # summary
        for k,v in res["pages"].items():
            flags=[]
            if "error" in v: flags.append("LOADFAIL "+v["error"])
            else:
                if v["bad"]: flags.append(f"404s:{v['bad'][:4]}")
                if v["errors"]: flags.append(f"console:{v['errors'][:3]}")
                if v["sw"]>v["vw"]+2: flags.append(f"overflow {v['sw']}>{v['vw']}")
                if v["noalt"]: flags.append(f"noalt:{v['noalt']}")
                if v["h1"]!=1: flags.append(f"h1:{v['h1']}")
                if v["placeholder"]: flags.append("placeholder-text")
            print(k, "OK" if not flags else " | ".join(flags))
        print("external:",res["external"])
asyncio.run(main())
