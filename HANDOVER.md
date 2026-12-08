# PaddlePod project handover

Use this to pick the work up in a new chat. Repo: github.com/theuyvanmol/paddlepod (static site, no build step, Vercel output directory `.`, framework Other, Deployment Protection on).

## What is built
- Staging website (WordPress/Elementor mirror, root-relative URLs). `staging.js` adds the New system / Original switch, `fx.js/fx.css` (gentle fade-ins), `extras.js/extras.css` (brand fonts, hero, trust strip, Help me choose, testimonial placeholders, mobile Book bar, Watch the video button).
- `/book/`: website booking page (parallax design) and `pp/` booking overlay and widgets. `pp/store.js` is the browser data layer (`pp.store.v3`), reading classes from the shared timetable `account/classes.js`.
- `/account/`: the full PaddlePod booking system (same as primo-mc.com/paddlepodlogin): Parent, Super admin, Admin and Teacher views. `account/fb3.js` adds the latest feedback: teacher profiles (observations, matrix, coordinator log, training), Themes and CPD, Lesson plans linked to the rota with safety week, Retention, Waiting lists (move requests, ready to move up, demand), Class ages and the Baby and Toddler 6 month age-gap check, and the Website bookings page that receives website bookings.
- `/book/original/` original staging booking page; `/book/prototype/` earlier PRIMO Book and order prototype.

## How data connects
Website bookings, waiting lists, move requests and enquiries are saved in localStorage and read by the portal on the same browser. Portal-entered observations, log, matrix, plans and moves are saved in `pp.f3.v1`. There is no shared database, payment, email or text yet.

## Still to do
- Create the Vercel project from the repo (the Vercel connection here could not create projects). Check live, including the hero Watch the video button.
- Real testimonials (placeholders now), real prices (lesson 14.50 is a placeholder), real rota and class times, real schemes of work and resources, retention reasons captured at leaving.
- A shared database so bookings sync across devices; payments, email and text.
- Phil's open policy answers, DoDays decision and credential rotation (never use or store the DoDays login), Google Search Console.
