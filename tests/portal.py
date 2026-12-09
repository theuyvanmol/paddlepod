"""Staff portal: the five real jobs, the grouped menu, the coordinator view and phone layout."""
import asyncio, sys, re, os
from playwright.async_api import async_playwright
BASE="http://localhost:8765/account/"; OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/portal"; os.makedirs(OUT,exist_ok=True)
R=[]
def ok(n,c,d=""): R.append((n,bool(c))); print(("PASS " if c else "FAIL ")+n, d)
async def skip(pg):
    await pg.wait_for_timeout(900)
    if await pg.get_by_text("Skip",exact=True).count():
        try: await pg.get_by_text("Skip",exact=True).first.click(timeout=1500)
        except: pass
    await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1440,"height":1000}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await pg.goto(BASE+"#admin-dash",wait_until="load"); await skip(pg)
        side=await pg.locator("#side button[data-v]").all_inner_texts()
        ok("admin menu is short (12 items or fewer)", len(side)<=12, str(len(side)))
        ok("menu has the five area headings", await pg.locator("#side .sb-sec").count()==5)
        ok("home leads with a to-do list", await pg.locator(".todo .todo-i").count()>=3)
        # job 1: book a child in
        await pg.locator("#side button[data-v=timetable]").click(); await pg.wait_for_timeout(600)
        await pg.locator("[data-a=ttBook]").first.click(); await pg.wait_for_timeout(500)
        ok("job 1: Timetable > Book a swimmer opens the booking form", await pg.locator("#bkN, #bkC").count()>=1)
        await pg.fill("#bkN","Test Swimmer"); await pg.locator("[data-a=ttBookGo]").first.click(); await pg.wait_for_timeout(400)
        ok("job 1: swimmer booked", "booked" in (await pg.inner_text("body")).lower())
        if await pg.locator(".drw-s").count(): await pg.locator(".drw-s").first.click(force=True); await pg.wait_for_timeout(300)
        # job 2: offer a waiting-list space from Home
        await pg.locator("#side button[data-v=dash]").click(); await pg.wait_for_timeout(500)
        await pg.locator(".todo-i[data-v=waitlist]").click(); await pg.wait_for_timeout(600)
        ok("job 2: to-do opens Waiting lists inside Bookings", await pg.locator(".hubtabs button.on",has_text="Waiting lists").count()==1)
        offer=pg.get_by_role("button",name=re.compile("Offer space",re.I)).first
        ok("job 2: an Offer space button is there", await offer.count()==1)
        if await offer.count(): await offer.click(); await pg.wait_for_timeout(400)
        # job 3: log feedback for Amy
        await pg.locator("#side button[data-v=dash]").click(); await pg.wait_for_timeout(400)
        await pg.locator("[data-a=qlOpen]").first.click(); await pg.wait_for_timeout(300)
        await pg.select_option("#qlT","Amy Brown"); await pg.select_option("#qlA","Lesson plan on poolside")
        await pg.fill("#qlN","Lesson plan not on poolside for the 17:15 class."); await pg.fill("#qlF","Check at next shift")
        await pg.locator("[data-a=qlSave]").click(); await pg.wait_for_timeout(400)
        await pg.locator("#side button[data-v=people]").click(); await pg.wait_for_timeout(500)
        await pg.locator("[data-a=fbPerson][data-n='Amy Brown']").click(); await pg.wait_for_timeout(500)
        await pg.locator("main .utabs button",has_text="Coordinator log").click(); await pg.wait_for_timeout(400)
        ok("job 3: feedback logged from Home shows on Amy's profile", "Lesson plan not on poolside" in await pg.inner_text("main"))
        # job 4: cover for Stage 8 on Saturday
        await pg.locator("#side button[data-v=cover]").click(); await pg.wait_for_timeout(500)
        t=await pg.inner_text("main")
        ok("job 4: Cover is one click from the menu and lists free teachers", "Pick a teacher" in t and "Free" in t)
        # job 5: who is due an observation
        await pg.locator("#side button[data-v=people]").click(); await pg.wait_for_timeout(400)
        await pg.locator(".hubtabs button",has_text="Observation tracker").click(); await pg.wait_for_timeout(500)
        if await pg.locator("[data-a=f3Ex]").count(): await pg.locator("[data-a=f3Ex]").first.click(); await pg.wait_for_timeout(500)
        t=await pg.inner_text("main")
        ok("job 5: Team > Observation tracker shows who is overdue or due soon", "Overdue" in t and "Due soon" in t)
        # every hub tab opens without errors
        for v in ["planner","sow","web","progress","skillsrep","movers","classages","inbox","email","sms","mkt","obstrack","themes","staff","retention","cafe","settings","brand"]:
            await pg.goto(BASE+"#admin-"+v); await pg.wait_for_timeout(350)
        ok("all admin areas open without errors", not errs, "; ".join(errs[:2]))
        await pg.goto(BASE+"#super-pay"); await pg.wait_for_timeout(500)
        ok("super admin has Money and reports", await pg.locator(".hubtabs button",has_text="Accounts").count()==1)
        # coordinator
        await pg.goto(BASE+"#coord-dash"); await skip(pg)
        side=await pg.locator("#side button[data-v]").all_inner_texts()
        ok("coordinator menu is short", len(side)<=6, str([s.split("\n")[0] for s in side]))
        ok("coordinator has no payments or approvals", "Waiting for approval" not in await pg.inner_text("main") and not any("Money" in s for s in side))
        await pg.screenshot(path=f"{OUT}/coord.png")
        # guide shows once
        await pg.goto(BASE+"#admin-dash"); await pg.wait_for_timeout(1500)
        ok("guide does not reappear after Skip", await pg.get_by_text("Start at Home").count()==0)
        # phone
        m=await b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True); m.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await m.goto(BASE+"#admin-dash",wait_until="load"); await skip(m)
        await m.screenshot(path=f"{OUT}/phone_home.png")
        await m.locator("#tabbar button",has_text=re.compile("More")).first.click(); await m.wait_for_timeout(400)
        ok("phone: All sections sheet is grouped by area", await m.locator("#modal .more-h").count()==5)
        await m.screenshot(path=f"{OUT}/phone_more.png")
        ok("no JavaScript errors", not errs, "; ".join(errs[:3]))
        await b.close()
    print(f"\n{sum(1 for r in R if r[1])}/{len(R)} passed")
asyncio.run(main())
