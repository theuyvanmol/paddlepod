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
