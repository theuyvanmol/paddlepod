"""End-to-end test of the live system: website + portal against the mock Supabase (real Postgres + access rules).
Needs: static server on 8765 (python3 -m http.server 8765), tests/mock_supabase.py on 8766 with database pp_live.
Run: python3 tests/live.py"""
import asyncio, json, re, sys, urllib.request
from playwright.async_api import async_playwright
BASE = "http://localhost:8765"; API = "http://127.0.0.1:8766"
CFG = "window.PP_CONFIG={url:'%s',key:'test-key'};" % API
results = []
def ok(name, cond, detail=""):
    results.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name, detail)
def api(path, body=None, method=None):
    r = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
        headers={"apikey": "test-key", "Content-Type": "application/json"}, method=method or ("POST" if body is not None else "GET"))
    return json.loads(urllib.request.urlopen(r).read() or b"null")
def db(s): return api("/test/sql", {"sql": s})["out"]

async def ctx_live(b, mob=False):
    c = await b.new_context(viewport={"width": 390, "height": 844} if mob else {"width": 1366, "height": 900}, is_mobile=mob, has_touch=mob)
    await c.route("**/pp/config.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=CFG))
    return c

async def skip_tour(pg):
    for sel in ["text=Skip", "[aria-label='Close']"]:
        if await pg.locator(sel).count():
            try: await pg.locator(sel).first.click(timeout=1000)
            except Exception: pass

async def book_lesson(pg, name, email, kid):
    await pg.goto(BASE + "/", wait_until="load"); await pg.wait_for_timeout(1500)
    await pg.locator(".ppk-c.ok:visible, .ppk-c.low:visible").first.click(); await pg.wait_for_timeout(500)
    await pg.fill("#p-n", name); await pg.fill("#p-t", "07123456789"); await pg.fill("#p-e", email)
    await pg.fill("#a-n", kid); await pg.fill("#a-d", "2021-03-01")
    await pg.locator("[data-addk]").click(); await pg.wait_for_timeout(200)
    await pg.locator("[data-go='1']").click(); await pg.wait_for_timeout(300)
    await pg.locator("[data-confirm]").click(); await pg.wait_for_timeout(2500)
    return (await pg.locator(".bk-ref").inner_text()).strip() if await pg.locator(".bk-ref").count() else ""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # ---------- guest on the website ----------
        c = await ctx_live(b); pg = await c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        ref = await book_lesson(pg, "Guest Parent", "guest@example.com", "Mia")
        ok("guest lesson booking gets a database reference", re.match(r"PP-[0-9A-F]{6}$", ref), ref)
        row = db("select row_to_json(b) from bookings b where ref = '%s'" % ref)
        row = json.loads(row) if row else {}
        ok("booking saved in the database", row.get("kind") == "lesson" and row.get("source") == "website", str(row.get("source")))
        ok("price set by the database (£14.50)", row.get("price_pence") == 1450, str(row.get("price_pence")))
        ok("guest contact saved", (row.get("contact") or {}).get("email") == "guest@example.com")
        emails = api("/test/emails")
        ok("booking email requested", any(e.get("type") == "booking" and e.get("id") == row.get("id") for e in emails))
        await pg.wait_for_timeout(500)
        taken = await pg.evaluate("k=>PP.findSession(k).taken", row["session_key"])
        ok("live place count includes the booking", taken >= 1, str(taken))
        ok("sample enrolments ignored in live mode", taken == 1, str(taken))
        # the database enforces capacity even if the page thinks there is room
        db("update session_types set capacity = 1 where kind = 'open'")
        r1 = await pg.evaluate("""async()=>{for(let i=1;i<9;i++){const d=PP.iso(PP.addDays(i));const s=PP.sessions('open','Killingworth',d)[0];if(s){
            const a=await PP.create({sessionId:s.id,swimmers:[{name:'A',age:100}],adults:0,parent:{name:'G',email:'g@example.com'}});
            const b=await PP.create({sessionId:s.id,swimmers:[{name:'B',age:100}],adults:0,parent:{name:'G',email:'g@example.com'}});
            return [a.booking&&a.booking.ref,b.error||'no error']}}}""")
        ok("first open-swim booking accepted", r1 and r1[0], str(r1))
        ok("database refuses to overbook", r1 and "Not enough places" in r1[1], str(r1))
        db("update session_types set capacity = 40 where kind = 'open'")
        await pg.evaluate("PP.addEnquiry({form:'Contact form',name:'Visitor Vee',email:'vee@example.com',fields:{Message:'Saturday lessons?'}})")
        await pg.evaluate("PP.addWait({kind:'lesson',stage:'J - Stage 3',venue:'Shiremoor',day:'weekend',parent:{name:'Wait Ing',email:'w@example.com'},swimmers:[{name:'Sam'}],type:'full',title:'Stage 3'})")
        await pg.wait_for_timeout(1200)
        ok("enquiry saved", db("select count(*) from enquiries where name = 'Visitor Vee'") == "1")
        ok("waiting list saved", db("select count(*) from waitlist where stage_key = 'J - Stage 3' and venue_id = 'shiremoor'") == "1")
        ok("no JS errors on the website", not errs, "; ".join(errs[:3]))
        await c.close()

        # ---------- parent creates an account in the portal ----------
        c = await ctx_live(b, mob=True); pg = await c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        await pg.goto(BASE + "/account/#admin-dash", wait_until="load"); await pg.wait_for_timeout(1500); await skip_tour(pg)
        ok("portal opens on the login page (even with a staff link)", await pg.locator("#lgE").count() == 1)
        ok("prototype role switcher removed", await pg.locator("#roles").count() == 0)
        ok("sample login details not pre-filled", await pg.input_value("#lgE") == "")
        await pg.fill("#lgE", "nobody@example.com"); await pg.fill("#lgP", "wrongpass1"); await pg.locator("[data-a=doLogin]").click(); await pg.wait_for_timeout(800)
        ok("wrong password gives a clear message", "do not match" in await pg.inner_text("#toast"))
        await pg.locator("[data-a=loginTab][data-t=reg]").click(); await pg.wait_for_timeout(200)
        await pg.fill("#rgF", "Sarah"); await pg.fill("#rgL", "Live"); await pg.fill("#rgE", "sarah@example.com"); await pg.fill("#rgM", "07000000000")
        await pg.fill("#rgP", "short"); await pg.check("#rgC"); await pg.locator("[data-a=doReg]").click(); await pg.wait_for_timeout(300)
        ok("short password refused", "8 characters" in await pg.inner_text("#toast"))
        await pg.fill("#rgP", "swimming-2027"); await pg.locator("[data-a=doReg]").click(); await pg.wait_for_timeout(2000); await skip_tour(pg)
        ok("account created and signed in", "Sarah" in await pg.inner_text(".demo"))
        ok("profile and family created", db("select count(*) from families f join profiles p on p.id = f.owner where p.email = 'sarah@example.com' and p.full_name = 'Sarah Live'") == "1")
        ok("parent sees an empty My bookings card", await pg.locator("#lvCard").count() == 1 and "No upcoming bookings" in await pg.inner_text("#lvCard"))
        # book on the website while signed in
        ref2 = await book_lesson(pg, "Sarah Live", "sarah@example.com", "Leo")
        ok("signed-in booking confirmed", bool(ref2), ref2)
        ok("booking linked to the family", db("select count(*) from bookings b join families f on f.id = b.family_id where b.ref = '%s' and f.email = 'sarah@example.com'" % ref2) == "1")
        ok("signed-in booking source is 'parent'", db("select source from bookings where ref = '%s'" % ref2) == "parent")
        await pg.goto(BASE + "/account/", wait_until="load"); await pg.wait_for_timeout(2000); await skip_tour(pg)
        card = await pg.inner_text("#lvCard") if await pg.locator("#lvCard").count() else ""
        ok("booking shows in My bookings", ref2 in card, card[:80].replace("\n", " "))
        ok("guest's booking not visible to this parent", ref not in card)
        pg.once("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.locator("[data-a=lvCancel]").first.click(); await pg.wait_for_timeout(1500)
        ok("parent cancels from the portal", db("select status from bookings where ref = '%s'" % ref2) == "cancelled")
        await pg.screenshot(path="/tmp/live_parent.png")
        await pg.locator(".demo [data-a=logout]").click(); await pg.wait_for_timeout(800)
        ok("log out returns to the login page", await pg.locator("#lgE").count() == 1)
        await pg.goto(BASE + "/account/#parent-home", wait_until="load"); await pg.wait_for_timeout(600)
        ok("signed-out link to a portal page shows the login page", await pg.locator("#lgE").count() == 1)
        await pg.reload(wait_until="load"); await pg.wait_for_timeout(1200)
        ok("stays logged out after reload", await pg.locator("#lgE").count() == 1)
        ok("no JS errors in the parent portal", not errs, "; ".join(errs[:3]))
        await c.close()

        # ---------- office admin ----------
        api("/auth/v1/signup", {"email": "office@example.com", "password": "office-pass-1", "data": {"full_name": "Emma Office"}})
        db("update profiles set role = 'admin' where email = 'office@example.com'")
        c = await ctx_live(b); pg = await c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        await pg.goto(BASE + "/account/", wait_until="load"); await pg.wait_for_timeout(1200)
        await pg.fill("#lgE", "office@example.com"); await pg.fill("#lgP", "office-pass-1"); await pg.locator("[data-a=doLogin]").click()
        await pg.wait_for_timeout(2500); await skip_tour(pg)
        ok("admin lands in the staff portal", "admin" in (await pg.inner_text(".demo")).lower() and await pg.locator("#lgE").count() == 0)
        card = await pg.inner_text("#lvCard") if await pg.locator("#lvCard").count() else ""
        ok("admin sees live website bookings", ref in card, card[:100].replace("\n", " "))
        ok("admin sees the new enquiry", "Visitor Vee" in card)
        ok("admin sees the waiting list", "Stage 3" in card)
        await pg.locator("[data-a=lvDone]").first.click(); await pg.wait_for_timeout(1200)
        ok("admin marks the enquiry done", db("select status from enquiries where name = 'Visitor Vee'") == "replied")
        await pg.screenshot(path="/tmp/live_admin.png", full_page=False)
        ok("no JS errors in the staff portal", not errs, "; ".join(errs[:3]))
        await c.close()
        await b.close()
    f = [n for n, r in results if not r]
    print("\n%d/%d passed" % (len(results) - len(f), len(results)))
    sys.exit(1 if f else 0)
asyncio.run(main())
