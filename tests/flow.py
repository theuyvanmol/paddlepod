import asyncio, sys, re
from playwright.async_api import async_playwright
BASE="http://localhost:8765"; OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/flow"
import os; os.makedirs(OUT,exist_ok=True)
results=[]
def ok(name,cond,detail=""): results.append((name,bool(cond),detail)); print(("PASS " if cond else "FAIL ")+name,detail)
async def booking(b,mob):
    tag="m" if mob else "d"
    ctx=await b.new_context(viewport={"width":390,"height":844} if mob else {"width":1440,"height":900},is_mobile=mob,has_touch=mob)
    pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append(str(e)[:150]))
    await pg.goto(BASE+"/",wait_until="load"); await pg.wait_for_timeout(800)
    # lesson booking via widget
    await pg.locator(".ppc-s.ok:visible, .ppc-s.low:visible").first.click(); await pg.wait_for_timeout(500)
    ok(f"{tag} overlay opens on Who step", await pg.locator("#bk.on #p-n").count()==1)
    tot=await pg.locator(".bk-sum .tot").inner_text() if await pg.locator(".bk-sum .tot").count() else ""
    ok(f"{tag} summary total not 'Free' before swimmer chosen","Free" not in tot and "£" in tot, tot.replace("\n"," "))
    await pg.locator("[data-go='1']").click(); await pg.wait_for_timeout(300)
    ok(f"{tag} validation blocks empty details", await pg.locator(".bk-note.warn").count()>0)
    await pg.fill("#p-n","Test Parent"); await pg.fill("#p-t","07123456789"); await pg.fill("#p-e","test@example.co.uk")
    await pg.fill("#a-n","Mia"); await pg.fill("#a-d","2022-09-01")
    await pg.locator("[data-addk]").click(); await pg.wait_for_timeout(300)
    ok(f"{tag} swimmer added and ticked", await pg.locator(".bk-kid.on").count()>=1)
    await pg.screenshot(path=f"{OUT}/{tag}_who.png")
    await pg.locator("[data-go='1']").click(); await pg.wait_for_timeout(300)
    ok(f"{tag} reaches Check step", await pg.locator("[data-confirm]").count()==1)
    ctext=await pg.locator("[data-confirm]").inner_text()
    ok(f"{tag} confirm button shows a price", "£" in ctext, ctext)
    await pg.locator("[data-confirm]").click(); await pg.wait_for_timeout(400)
    ref=(await pg.locator(".bk-ref").inner_text()).strip() if await pg.locator(".bk-ref").count() else ""
    ok(f"{tag} booking confirmed with reference", bool(ref), ref)
    await pg.screenshot(path=f"{OUT}/{tag}_done.png")
    await pg.locator("[data-close]").first.click(); await pg.wait_for_timeout(300)
    ok(f"{tag} overlay closes", await pg.locator("#bk.on").count()==0)
    # pay-as-you-go via Book page
    await pg.goto(BASE+"/book/",wait_until="load"); await pg.wait_for_timeout(600)
    btn=pg.get_by_role("button",name=re.compile("Book a session",re.I)).or_(pg.get_by_role("link",name=re.compile("Book a session",re.I))).first
    await btn.click(); await pg.wait_for_timeout(500)
    ok(f"{tag} Book page 'Book a session' opens chooser", await pg.locator("#bk.on").count()==1)
    ses=pg.locator(".bk-ses")
    # try days until a session exists
    for d in range(1,8):
        if await ses.count(): break
        await pg.locator(f"[data-day='{d}']").click(); await pg.wait_for_timeout(200)
    ok(f"{tag} PAYG sessions listed", await ses.count()>0)
    if await ses.count():
        await ses.first.click(); await pg.locator("[data-go='1']").click(); await pg.wait_for_timeout(300)
        await pg.fill("#p-n","Test Parent"); await pg.fill("#p-e","test@example.co.uk")
        await pg.locator("[data-go='1']").click(); await pg.wait_for_timeout(300)
        await pg.locator("[data-confirm]").click(); await pg.wait_for_timeout(400)
        ref2=(await pg.locator(".bk-ref").inner_text()).strip() if await pg.locator(".bk-ref").count() else ""
        ok(f"{tag} PAYG booking confirmed", bool(ref2), ref2)
    else: ref2=""
    # staff area receives booking
    await pg.goto(BASE+"/account/#admin-web",wait_until="load"); await pg.wait_for_timeout(1500)
    for sel in ["text=Skip","[aria-label='Close']"]:
        if await pg.locator(sel).count():
            try: await pg.locator(sel).first.click(timeout=1500)
            except: pass
    body=await pg.inner_text("body")
    ok(f"{tag} staff Website bookings shows lesson ref", ref and ref in body, ref)
    ok(f"{tag} staff Website bookings shows PAYG ref", ref2 and ref2 in body, ref2)
    await pg.screenshot(path=f"{OUT}/{tag}_staff.png")
    # parent area
    await pg.goto(BASE+"/account/#parent-lessons",wait_until="load"); await pg.wait_for_timeout(1200)
    body=await pg.inner_text("body"); ok(f"{tag} parent area shows swimmer Mia", "Mia" in body)
    ok(f"{tag} no JS errors during flow", not errs, "; ".join(errs[:3]))
    await ctx.close()
async def ui(b):
    c0=await b.new_context(viewport={"width":1440,"height":900}); q=await c0.new_page()
    await q.goto(BASE+"/",wait_until="load"); await q.wait_for_timeout(800)
    ok("calendar shows 7 day columns", await q.locator(".ppw .ppc-col").count()==7)
    before=await q.locator(".ppw .ppc-h").first.inner_text()
    await q.locator("[data-wk\\+]").first.click(); await q.wait_for_timeout(200)
    ok("calendar next week changes dates", (await q.locator(".ppw .ppc-h").first.inner_text())!=before)
    await q.locator("[data-wvv=Shiremoor]").first.click(); await q.wait_for_timeout(200)
    vs=await q.locator(".ppw .ppc-grid .ppc-s .v").all_inner_texts()
    ok("calendar venue filter", len(vs)==0 or all(v=="Shiremoor" for v in vs), str(set(vs)))
    await q.locator("[data-wg=J]").first.click(); await q.wait_for_timeout(200)
    ns=await q.locator(".ppw .ppc-grid .ppc-s .n").all_inner_texts()
    ok("calendar age filter shows juniors only", ns and all(("Stage" in n or "SwimFit" in n or "Comp" in n) for n in ns), str(ns[:3]))
    await c0.close()
    ctx=await b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True); pg=await ctx.new_page()
    for path in ["/","/swim/","/book/","/venues/"]:
        await pg.goto(BASE+path,wait_until="load"); await pg.wait_for_timeout(600)
        t=pg.locator(".uicore-toggle.uicore-ham:visible, .hamb:visible")
        vis=await t.count()>0
        ok(f"mobile menu button present on {path}",vis)
        if vis:
            bb=await t.first.bounding_box(); ok(f"mobile menu button tappable size {path}", bb and bb["width"]>=40 and bb["height"]>=40, str(bb and (round(bb['width']),round(bb['height']))))
            await t.first.click(); await pg.wait_for_timeout(700)
            links=await pg.locator("#fx-mnav:visible a, .h.mopen nav a:visible").count()
            ok(f"mobile menu opens with links {path}", links>=2, str(links))
            await pg.screenshot(path=f"{OUT}/menu_{path.strip('/') or 'home'}.png")
    await ctx.close()
    ctx=await b.new_context(viewport={"width":1440,"height":900}); pg=await ctx.new_page()
    await pg.goto(BASE+"/",wait_until="load"); await pg.wait_for_timeout(500)
    await pg.get_by_text("Watch the video").first.click(); await pg.wait_for_timeout(600)
    ifr=await pg.locator("iframe[src*='youtube']").count(); ok("video modal opens with YouTube embed", ifr>0)
    await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
    # enquiry form
    await pg.goto(BASE+"/contact/",wait_until="load"); await pg.wait_for_timeout(600)
    f=pg.locator("form:visible").filter(has=pg.locator("textarea")).first
    if await f.count():
        ins=f.locator("input:visible:not([type=checkbox]):not([type=hidden]):not([type=submit])")
        for i in range(await ins.count()):
            el=ins.nth(i); ty=await el.get_attribute("type") or "text"
            await el.fill("test@example.co.uk" if ty=="email" else "07123456789" if ty=="tel" else "Test")
        for s in range(await f.locator("select").count()):
            sel=f.locator("select").nth(s); opts=await sel.locator("option").all_inner_texts()
            if len(opts)>1: await sel.select_option(index=1)
        await f.locator("textarea").fill("Testing the enquiry form")
        cbs=f.locator("input[type=checkbox]")
        if await cbs.count(): await cbs.first.check(force=True)
        await f.locator("button[type=submit], input[type=submit], button:has-text('Send')").first.click(); await pg.wait_for_timeout(1000)
        txt=await pg.inner_text("body")
        ok("contact enquiry submits with a thank-you", re.search(r"thank|received|sent|be in touch",txt,re.I) is not None)
        await pg.screenshot(path=f"{OUT}/contact_after.png",full_page=False)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        await booking(b,False); await booking(b,True); await ui(b)
        await b.close()
    f=[r for r in results if not r[1]]
    print(f"\n{len(results)-len(f)}/{len(results)} passed")
asyncio.run(main())
