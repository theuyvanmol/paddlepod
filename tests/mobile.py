"""Mobile checks: no sideways scrolling, header always fits, parent login reachable. Run with the static server on 8765."""
import asyncio, sys
from playwright.async_api import async_playwright
BASE="http://localhost:8765"; res=[]
def ok(n,c,d=""): res.append(c); print(("PASS " if c else "FAIL ")+n,d)
PAGES=["/","/swim/","/learn-swim/","/venues/","/play/","/eat/","/contact/","/customer-zone/","/book/","/nemo-swimming-journey/baby-swimming/"]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for w in [320,360,390,820,1440]:
      c=await b.new_context(viewport={"width":w,"height":800},is_mobile=w<1024,has_touch=w<1024); pg=await c.new_page()
      bad=[];cut=[];nolog=[]
      for path in PAGES:
        await pg.goto(BASE+path,wait_until="load"); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>{const vw=innerWidth;const t=[...document.querySelectorAll('.uicore-toggle.uicore-ham,.hamb')].find(x=>x.offsetParent);
          const login=[...document.querySelectorAll('a[href*="parent-login"]')].some(a=>{const r=a.getBoundingClientRect();return a.offsetParent&&r.top<90&&r.right<=vw});
          return {sw:document.documentElement.scrollWidth,vw,ham:t?Math.round(t.getBoundingClientRect().right):0,login}}""")
        if r["sw"]>r["vw"]+1: bad.append(path)
        if w<1024 and r["ham"]>w: cut.append(path)
        if w>=370 and not r["login"] and path!="/book/" : nolog.append(path)
      ok(f"{w}px no sideways scroll",not bad,str(bad)); 
      if w<1024: ok(f"{w}px menu button fits",not cut,str(cut))
      if w>=370: ok(f"{w}px parent login in the header",not nolog,str(nolog))
      await pg.goto(BASE+"/",wait_until="load"); await pg.wait_for_timeout(2500)
      n=await pg.locator(".fx-acct a[href*='/account/']").count()
      ok(f"{w}px home parent account section with login and sign-up",n==2,str(n))
      await c.close()
  print(f"\n{sum(res)}/{len(res)} passed"); sys.exit(0 if all(res) else 1)
asyncio.run(main())
