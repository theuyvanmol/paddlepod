import asyncio, json, sys, os
from playwright.async_api import async_playwright
from PIL import Image
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
pages=json.loads(sys.argv[2])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for tag,vp,mob in [("d",{"width":1440,"height":900},False),("m",{"width":390,"height":844},True)]:
            ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
            for path in pages:
                await pg.goto("http://localhost:8765"+path,wait_until="load"); await pg.wait_for_timeout(900)
                h=await pg.evaluate("document.body.scrollHeight")
                for y in range(0,h,700): await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(60)
                await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=f"{OUT}/{tag}_{path.strip('/').replace('/','_') or 'home'}.png",full_page=True)
            await ctx.close()
        await b.close()
    for path in pages:
        n=path.strip('/').replace('/','_') or 'home'
        d=Image.open(f"{OUT}/d_{n}.png"); m=Image.open(f"{OUT}/m_{n}.png")
        d=d.resize((720,int(d.height*720/1440)))
        # mobile split into columns of same height as desktop
        cols=max(1,-(-m.height//max(d.height,1)))
        ch=-(-m.height//cols)
        S=Image.new("RGB",(720+30+cols*(390+12),max(d.height,ch)),"white")
        S.paste(d,(0,0))
        for i in range(cols): S.paste(m.crop((0,i*ch,390,min(m.height,(i+1)*ch))),(750+i*402,0))
        S.save(f"{OUT}/S_{n}.png")
        print(n,S.size)
asyncio.run(main())
