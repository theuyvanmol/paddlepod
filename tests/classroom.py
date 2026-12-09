"""Classroom: manager and teacher journeys."""
import asyncio, sys, os, re
from playwright.async_api import async_playwright
BASE="http://localhost:8765/account/"; OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/cr"; os.makedirs(OUT,exist_ok=True)
R=[]
def ok(n,c,d=""): R.append(bool(c)); print(("PASS " if c else "FAIL ")+n, d)
async def skip(pg):
    await pg.wait_for_timeout(900)
    if await pg.get_by_text("Skip",exact=True).count():
        try: await pg.get_by_text("Skip",exact=True).first.click(timeout=1500)
        except: pass
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":1440,"height":1000}); pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await pg.goto(BASE+"#admin-class",wait_until="load"); await skip(pg)
        ok("Classroom is in the admin menu", await pg.locator("#side button[data-v=class]").count()==1)
        ok("spaces show as cards", await pg.locator(".cr-card").count()>=5)
        await pg.locator(".cr-card",has_text="All teachers").click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{OUT}/stream.png")
        await pg.fill("#crPost","Reminder: new lane ropes at Killingworth on Monday."); await pg.locator("[data-a=crPost]").click(); await pg.wait_for_timeout(300)
        ok("manager can post to the stream", "new lane ropes" in await pg.inner_text("main"))
        await pg.locator("[data-a=crTab][data-t=work]").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{OUT}/classwork.png")
        await pg.locator(".cr-item",has_text="Reflection after your observation").click(); await pg.wait_for_timeout(300)
        n=await pg.locator("[data-a=crMark][data-v=done]").count()
        ok("manager sees work handed in to review", n>=1, str(n))
        await pg.screenshot(path=f"{OUT}/review.png")
        if n:
            who=await pg.locator("[data-a=crMark][data-v=done]").first.get_attribute("data-n")
            await pg.locator("[data-a=crMark][data-v=done]").first.click(); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=crBack]").click(); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=crNew][data-t=quiz]").click(); await pg.wait_for_timeout(300)
        await pg.fill("#niT","Pool safety basics"); await pg.fill("#niTp","CPD"); await pg.fill("#niD","2026-11-30")
        await pg.fill("#niQ","Overall rating if Safety is 1? | 1 | The average\nNext observation after overall 2? | 6 weeks | 2 weeks | 6 months")
        await pg.locator("[data-a=crSaveNew]").click(); await pg.wait_for_timeout(300)
        ok("manager can create a quiz", "Pool safety basics" in await pg.inner_text("main"))
        await pg.locator("[data-a=crTab][data-t=people]").click(); await pg.wait_for_timeout(300)
        ok("progress grid shows teachers against tasks", await pg.locator("table.otk tbody tr").count()>=5)
        await pg.screenshot(path=f"{OUT}/progress.png")
        # home to-do
        await pg.locator("#side button[data-v=dash]").click(); await pg.wait_for_timeout(400)
        ok("Home to-do includes Classroom work to review", await pg.locator(".todo-i[data-v=class]").count()==1)
        # teacher
        await pg.goto(BASE+"#teacher-today"); await skip(pg)
        ok("teacher Today shows Classroom to-do", "Classroom" in await pg.inner_text("main"))
        await pg.locator("#side button[data-v=class]").click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{OUT}/teacher_home.png")
        await pg.locator(".cr-item",has_text="BLABT refresher").first.click(); await pg.wait_for_timeout(300)
        for i,a in enumerate([0,1,1,0,1]): await pg.locator(f"input[name=q{i}][value='{a}']").check()
        await pg.screenshot(path=f"{OUT}/quiz.png",full_page=True)
        await pg.locator("[data-a=crQuiz]").click(); await pg.wait_for_timeout(300)
        ok("teacher passes the quiz", "Done: 5 of 5" in await pg.inner_text("main"))
        await pg.locator("[data-a=crBack]").click(); await pg.wait_for_timeout(300)
        await pg.locator(".cr-item",has_text="Reflection after your observation").click(); await pg.wait_for_timeout(300)
        await pg.fill("#crAns","Clear warm up; working on shorter instructions."); await pg.locator("[data-a=crHand]").click(); await pg.wait_for_timeout(300)
        ok("teacher hands in written work", "Handed in" in await pg.inner_text("main"))
        await pg.locator("[data-a=crBack]").click(); await pg.wait_for_timeout(300)
        await pg.locator(".cr-item",has_text="Safety week pack").click(); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=crAck]").click(); await pg.wait_for_timeout(300)
        ok("teacher confirms a read-and-confirm task", "Added to your training record" in await pg.inner_text("main"))
        # profile picks up CPD
        await pg.goto(BASE+"#admin-people"); await pg.wait_for_timeout(800)
        if await pg.locator("[data-a=fbPerson][data-n='Jake Robson']").count()==0 and await pg.get_by_text("All staff").count(): await pg.get_by_text("All staff").first.click(); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=fbPerson][data-n='Jake Robson']").click(); await pg.wait_for_timeout(400)
        await pg.locator("main .utabs button",has_text="Training and goals").click(); await pg.wait_for_timeout(300)
        t=await pg.inner_text("main")
        ok("finished Classroom CPD shows on the teacher profile", "Classroom: BLABT refresher (5/5)" in t and "Classroom: Safety week pack" in t)
        # phone
        m=await ctx.new_page(); await m.set_viewport_size({"width":390,"height":844})
        await m.goto(BASE+"#teacher-class"); await m.wait_for_timeout(900)
        await m.screenshot(path=f"{OUT}/phone.png")
        ok("no JavaScript errors", not errs, "; ".join(errs[:3]))
        await b.close()
    print(f"\n{sum(R)}/{len(R)} passed")
asyncio.run(main())
