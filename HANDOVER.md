# PaddlePod project handover

Use this to pick the work up in a new chat. Repo: github.com/theuyvanmol/paddlepod (static site, no build step, Vercel output directory `.`, framework Other, Deployment Protection on).

## What is built
- Staging website (WordPress/Elementor mirror, root-relative URLs). `staging.js` adds the New system / Original switch, `fx.js/fx.css` (gentle fade-ins), `extras.js/extras.css` (brand fonts, hero, trust strip, Help me choose, testimonial placeholders, mobile Book bar, Watch the video button).
- `/book/`: website booking page (parallax design) and `pp/` booking overlay and widgets. `pp/store.js` is the browser data layer (`pp.store.v3`), reading classes from the shared timetable `account/classes.js`.
- `/account/`: the full PaddlePod booking system (same as primo-mc.com/paddlepodlogin): Parent, Super admin, Admin and Teacher views. `account/fb3.js` adds the latest feedback: teacher profiles (observations, matrix, coordinator log, training), Themes and CPD, Lesson plans linked to the rota with safety week, Retention, Waiting lists (move requests, ready to move up, demand), Class ages and the Baby and Toddler 6 month age-gap check, and the Website bookings page that receives website bookings.
- `/book/original/` original staging booking page; `/book/prototype/` earlier PRIMO Book and order prototype.

## How data connects
Website bookings, waiting lists, move requests and enquiries are saved in localStorage and read by the portal on the same browser. Portal-entered observations, log, matrix, plans and moves are saved in `pp.f3.v1`. There is no shared database, payment, email or text yet.

## Polish pass (8 Dec 2026)
- Mobile menu fixed: the theme's own menu script is not in the static mirror, so `extras.js` builds the menu panel from the site menu; `/book/` has its own menu button (`pp/page.js`).
- `/book/` now has the full site menu and a proper footer, a different photo on the pay-as-you-go card, and no overlaps on mobile.
- Booking fee wording is now "No booking fee" everywhere (was 4% plus 20p on Home, Swim and Play). Needs Phil to confirm.
- Booking summary shows "£14.50 per swimmer" instead of "Free" before a swimmer is chosen.
- Live places cards show classes with places first; 2 cards on mobile.
- Home: the duplicate "Fancy a splash today?" is now "Next open swims"; the long enquiry form is hidden (Help me choose replaces it; Contact keeps the form); placeholder testimonials are hidden until `window.PP_TESTIMONIALS` is set (preview with `?testimonials=1`).
- Venue widgets say which venue; staging switch is a small collapsible "Staging" pill; `/staff/` link fixed.
- `tests/crawl.py` (every page: 404s, JS errors, overflow) and `tests/flow.py` (booking end to end, staff and parent areas, menus, video, contact form). Run with a local server on port 8765: `python3 -m http.server 8765`, then `python3 tests/flow.py`.


## Observation tracker and forms (9 Dec 2026)
- Admin > Observation tracker (`account/fb3.js`, `A.obstrack`) rebuilds Paige's Observations Tracker workbook: Teacher overview (total, completed, last observed, next due, days since, status Overdue / Due soon (28 days) / Up to date / Not yet observed, average, last, B&T/PS/J/J+), Focus areas, Observer dashboard (Jul 2026 to Jun 2027) and Master log.
- Rules copied from the workbook: overall rating = 1 if Safety is 1, otherwise the rounded average; next review = 14 days (overall 1), 42 days (2) or 182 days (3 or 4) unless a date is entered.
- Observation form matches PaddlePod_Observation_Form.xlsx (lesson time, status Planned/Completed/Follow Up Needed/Rescheduled/Cancelled, rating labels). New teacher type uses the 9 areas and labels from new_teacher_matrix.xlsx plus the pathway (Continue supported, Developing independence, Ready for standard observation).
- The stage-by-stage Teacher matrix (shadowed, supported, signed off) stays on each profile; the new-teacher matrix file is a rating guide, used by the New teacher observation type.


## Staff portal simplification (9 Dec 2026)
- `account/simple.js` (loaded last) groups the staff menu into five areas: Today (Home, Tasks and notes, Cover), Classes and bookings (Timetable, Bookings, Progress), Customers (Customers, Messages), Team, Business (Money and reports, Settings). Related pages are tabs inside each area; no page was removed.
- Home leads with a "To do today" list built from live counts; the duplicate next-classes card, attention tiles and AI brief list are gone, the announcement form is folded away.
- New Coordinator role (top bar): Home, Tasks, Cover, Timetable (with lesson plans), Team. Its Home shows follow-ups, observations due and cover.
- "Log feedback" on Home saves straight to the teacher's coordinator log.
- The how-it-works guide shows once per browser (localStorage), not every visit.
- `tests/portal.py` runs the five real jobs (book a swimmer, offer a waiting-list space, log feedback, find cover, see who is due an observation) plus menu, coordinator and phone checks.


## Classroom (9 Dec 2026)
- `account/classroom.js`: PaddlePod's own Google Classroom, in Team > Classroom for admins and coordinators and in the teacher menu.
- Spaces (All teachers, New teacher induction, Baby and Toddler, Stages 8 to 10 and SwimFit, SEND) each have a Stream (posts and comments), Classwork grouped by topic, and a Progress grid.
- Classwork types: Material, Task (written answer and link, or read and confirm), Quiz (auto-marked, pass mark). Managers review handed-in work: Mark done or Return with feedback.
- Work marked "Counts as CPD" is added to the teacher's profile (Training and goals) when done. Home to-do shows work to review; teacher Today shows their Classroom to-do.
- Saved in this browser (`pp.class.v1`) until the database. File uploads need storage; for now work and materials take links.
- `tests/classroom.py` covers the manager and teacher journeys.


## Whiteboards (9 Dec 2026)
- `account/board.js`: full-screen interactive whiteboard opened from Classroom > a space > Whiteboards (and from classwork that has a board attached).
- Tools: select/move (marquee, duplicate, bring to front, delete), hand/pan, pen, highlighter, eraser, text, sticky notes (5 colours, double-tap to edit), line (solid or dashed), arrow, box, circle, swim stamps (swimmer, teacher, float, noodle, ring, cone, numbered swimmers 1 to 6).
- Backgrounds: blank, grid, 25m pool (6 lanes), 15m teaching pool (steps, shallow/deeper end), lesson plan (warm up, main skill, contrast, game, cool down), weekly planner (both venues).
- Pages, undo/redo (Ctrl+Z / Ctrl+Y), zoom (buttons, pinch, Ctrl+scroll), pan (two fingers, hand tool, space+drag), full screen, download page as PNG. Touch, pen and mouse via pointer events.
- Saved with the Classroom data in this browser (thumbnails included). Three sample boards: Stage 3 lane drill, Nemo Toddlers session plan, Safety week stations.
- Not yet: live multi-person drawing at the same time (needs the database's realtime channel), image upload onto boards.
- `tests/board.py` covers every tool, pages, export, save and reopen, tablet and phone.

## Go-live checklist (blockers first)
1. Shared database + staff logins (bookings only live in one browser today; /account/ is open to anyone with the link).
2. Payments (Stripe), confirmation emails and texts.
3. Booking terms page (footer "Booking terms" points to /book/), gift vouchers (now point to Contact).
4. Real prices, timetable, testimonials; Phil's policy answers; booking fee confirmed.
5. Blog posts link to paddlepod.co.uk; migrate them before the domain moves.
6. Remove `noindex` (vercel.json and page meta), staging switch and staging notes; Google Search Console.

## Still to do
- Create the Vercel project from the repo (the Vercel connection here could not create projects). Check live, including the hero Watch the video button.
- Real testimonials (placeholders now), real prices (lesson 14.50 is a placeholder), real rota and class times, real schemes of work and resources, retention reasons captured at leaving.
- A shared database so bookings sync across devices; payments, email and text.
- Phil's open policy answers, DoDays decision and credential rotation (never use or store the DoDays login), Google Search Console.
