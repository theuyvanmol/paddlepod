"""Whiteboard: draw, notes, shapes, stamps, select/move, erase, undo/redo, pages, templates, export, save and reopen, phone layout."""
import asyncio, sys, os
from playwright.async_api import async_playwright
BASE="http://localhost:8765/account/"; OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/wbt"; os.makedirs(OUT,exist_ok=True)
R=[]
def ok(n,c,d=""): R.append(bool(c)); print(("PASS " if c else "FAIL ")+n, d)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":1440,"height":900},accept_downloads=True); pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:300]))
        await pg.goto(BASE+"#admin-class",wait_until="load"); await pg.wait_for_timeout(900)
        if await pg.get_by_text("Skip",exact=True).count(): await pg.get_by_text("Skip",exact=True).first.click()
        await pg.locator(".cr-card",has_text="All teachers").click(); await pg.locator("[data-a=crTab][data-t=boards]").click(); await pg.wait_for_timeout(400)
        await pg.locator("[data-a=crNewBoard]").click(); await pg.fill("#nbT","Test board"); await pg.locator("input[name=nbB][value=blank]").check(force=True)
        await pg.locator("[data-a=crSaveBoard]").click(); await pg.wait_for_timeout(600)
        ok("new whiteboard opens full screen", await pg.locator("#wb canvas").count()==1)
        n=lambda: pg.evaluate("document.getElementById('wb')._board.pages[document.getElementById('wb')._st.pg].items.length")
        box=await pg.locator("#wb .wb-stage canvas").bounding_box(); cx,cy=box["x"]+box["width"]/2,box["y"]+box["height"]/2
        # pen
        await pg.mouse.move(cx-300,cy-150); await pg.mouse.down()
        for i in range(25): await pg.mouse.move(cx-300+i*12,cy-150+(i%5)*6)
        await pg.mouse.up(); ok("pen draws a line", await n()==1)
        # highlighter
        await pg.locator(".wb-t[data-tool=hl]").click(); await pg.mouse.move(cx-300,cy-100); await pg.mouse.down(); await pg.mouse.move(cx,cy-100,steps=8); await pg.mouse.up()
        ok("highlighter draws", await n()==2)
        # arrow + rect + ellipse
        for t,(x1,y1,x2,y2) in [("arrow",(cx-300,cy),(cx,cy)),("rect",(cx+50,cy-150),(cx+250,cy-50)),("ell",(cx+50,cy),(cx+250,cy+80))] if False else []: pass
        await pg.locator(".wb-t[data-tool=arrow]").click(); await pg.mouse.move(cx-300,cy); await pg.mouse.down(); await pg.mouse.move(cx,cy,steps=5); await pg.mouse.up()
        await pg.locator(".wb-t[data-tool=rect]").click(); await pg.mouse.move(cx+50,cy-150); await pg.mouse.down(); await pg.mouse.move(cx+250,cy-50,steps=5); await pg.mouse.up()
        await pg.locator(".wb-t[data-tool=ell]").click(); await pg.mouse.move(cx+50,cy); await pg.mouse.down(); await pg.mouse.move(cx+250,cy+80,steps=5); await pg.mouse.up()
        ok("arrow, box and circle", await n()==5)
        # sticky note
        await pg.locator(".wb-t[data-tool=note]").click(); await pg.mouse.click(cx-150,cy+170); await pg.wait_for_timeout(100)
        await pg.keyboard.type("Push and glide x3"); await pg.mouse.click(cx+400,cy+250); await pg.wait_for_timeout(100)
        notes=await pg.evaluate("document.getElementById('wb')._board.pages[0].items.filter(i=>i.t==='note').map(i=>i.text)")
        ok("sticky note with typed text", notes==["Push and glide x3"], str(notes))
        # text
        await pg.locator(".wb-t[data-tool=text]").click(); await pg.mouse.click(cx-300,cy-250); await pg.keyboard.type("Stage 4 warm up"); await pg.locator(".wb-t[data-tool=pen]").click(); await pg.wait_for_timeout(100)
        ok("text tool", await pg.evaluate("document.getElementById('wb')._board.pages[0].items.some(i=>i.t==='text'&&i.text==='Stage 4 warm up')"))
        # stamp
        await pg.locator(".wb-t[data-tool=stamp]").click(); await pg.locator(".wb-stp[data-stamp=float]").click(); await pg.mouse.click(cx+400,cy-150)
        ok("swim stamp placed", await pg.evaluate("document.getElementById('wb')._board.pages[0].items.some(i=>i.t==='stamp'&&i.k==='float')"))
        c0=await n()
        # select + move
        await pg.locator(".wb-t[data-tool=select]").click()
        before=await pg.evaluate("JSON.stringify(document.getElementById('wb')._board.pages[0].items.find(i=>i.t==='stamp'))")
        await pg.mouse.move(cx+400,cy-150); await pg.mouse.down(); await pg.mouse.move(cx+480,cy-100,steps=5); await pg.mouse.up()
        after=await pg.evaluate("JSON.stringify(document.getElementById('wb')._board.pages[0].items.find(i=>i.t==='stamp'))")
        ok("select and drag moves an item", before!=after)
        # eraser
        await pg.locator(".wb-t[data-tool=eraser]").click(); await pg.mouse.move(cx-150,cy-160); await pg.mouse.down(); await pg.mouse.move(cx-150,cy-130,steps=4); await pg.mouse.up()
        ok("eraser removes the pen line", await n()==c0-1, f"{c0}->{await n()}")
        # undo / redo
        await pg.locator(".wb-b[data-b=undo]").click(); ok("undo brings it back", await n()==c0)
        await pg.locator(".wb-b[data-b=redo]").click(); ok("redo", await n()==c0-1)
        # pages and template
        await pg.locator(".wb-pg.add").click(); ok("add a page", await pg.evaluate("document.getElementById('wb')._board.pages.length")==2)
        await pg.select_option("select[data-b=bg]","pool25"); ok("change background to pool", await pg.evaluate("document.getElementById('wb')._board.pages[1].bg")=="pool25")
        await pg.screenshot(path=f"{OUT}/page2.png")
        await pg.locator(".wb-pg[data-pg='0']").click()
        # zoom
        await pg.locator(".wb-b[data-b=zin]").click(); z=await pg.evaluate("document.getElementById('wb')._st.view.z"); await pg.locator(".wb-b[data-b=fit]").click()
        ok("zoom in and fit", z>await pg.evaluate("document.getElementById('wb')._st.view.z"))
        await pg.screenshot(path=f"{OUT}/drawn.png")
        # export
        async with pg.expect_download() as dl: await pg.locator(".wb-b[data-b=png]").click()
        d=await dl.value; ok("download as picture", d.suggested_filename.endswith(".png"), d.suggested_filename)
        # close, saved, reopen
        await pg.locator(".wb-b[data-b=close]").click(); await pg.wait_for_timeout(500)
        ok("board saved with a thumbnail", await pg.locator(".cr-bd",has_text="Test board").locator("img").count()==1)
        await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.locator("#side button[data-v=class]").click(); await pg.wait_for_timeout(300)
        if await pg.locator("[data-a=crHome]").count(): await pg.locator("[data-a=crHome]").click(); await pg.wait_for_timeout(300)
        await pg.locator(".cr-card",has_text="All teachers").click(); await pg.locator("[data-a=crTab][data-t=boards]").click(); await pg.wait_for_timeout(300)
        await pg.locator(".cr-bd",has_text="Test board").click(); await pg.wait_for_timeout(500)
        ok("reopens after a reload with everything on it", await pg.evaluate("document.getElementById('wb')._board.pages.length")==2 and await n()==c0-1)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        # attach to classwork
        await pg.locator("[data-a=crTab][data-t=work]").click(); await pg.locator("[data-a=crNew][data-t=material]").click()
        await pg.fill("#niT","Drill for this week"); await pg.select_option("#niW",label="Test board"); await pg.locator("[data-a=crSaveNew]").click(); await pg.wait_for_timeout(300)
        await pg.locator(".cr-item",has_text="Drill for this week").click(); await pg.wait_for_timeout(300)
        ok("whiteboard attached to classwork opens from the item", await pg.locator(".cr-att .cr-bd").count()==1)
        # tablet/phone
        m=await ctx.new_page(); await m.set_viewport_size({"width":820,"height":1180}); await m.goto(BASE+"#teacher-class"); await m.wait_for_timeout(900)
        if await m.get_by_text("Skip",exact=True).count(): await m.get_by_text("Skip",exact=True).first.click(); await m.wait_for_timeout(200)
        await m.locator(".cr-card",has_text="All teachers").click(); await m.locator("[data-a=crTab][data-t=boards]").click(); await m.wait_for_timeout(300)
        await m.locator(".cr-bd",has_text="lane drill").click(); await m.wait_for_timeout(600); await m.screenshot(path=f"{OUT}/tablet.png")
        await m.set_viewport_size({"width":390,"height":844}); await m.wait_for_timeout(400); await m.screenshot(path=f"{OUT}/phone.png")
        ok("teachers can open whiteboards on tablet and phone", await m.locator("#wb canvas").count()==1)
        ok("no JavaScript errors", not errs, "; ".join(errs[:3]))
        await b.close()
    print(f"\n{sum(R)}/{len(R)} passed")
asyncio.run(main())
