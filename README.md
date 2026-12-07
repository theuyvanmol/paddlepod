# PaddlePod staging with the new booking system

Static site (no build step). Output directory `.`, framework "Other". Deployment Protection should stay on.

## Where things are
- `/` and every other page: the PaddlePod staging website. A pill at the bottom left switches **New system / Original** for the booking links until go-live.
- `/book/`: the new website booking page (parallax design) and the booking overlay used on every page. It uses the same timetable as the portal, so places, waiting lists and age checks match. `/book/original/`: the original staging booking page. `/book/prototype/`: the earlier PRIMO 'Book and order' prototype.
- Website bookings appear in the portal: Admin > Website bookings (with age-gap checks), the class register and timetable, Waiting lists, Tasks, and Parent > Lessons. Cancelling in the portal frees the place on the website. Same browser only for now.
- `/account/`: the PaddlePod booking system (the same one at primo-mc.com/paddlepodlogin). Switch between Parent, Super admin, Admin and Teacher at the top. Direct links: `/account/#admin-dash`, `#parent-home`, `#teacher-today`.

## New in this version (from the latest feedback)
Staff details > pick a teacher gives one profile with: Observations (the PaddlePod observation form and scores), Teacher matrix (shadowed, taught with support, signed off, for every stage incl. SwimFit and SEND), Coordinator log (concerns and praise, follow-ups flagged to the next coordinator, teacher can respond), Training and goals, Certificates.
- Themes and CPD: common themes from observations and the log, group CPD ideas, one-to-one support, good practice to share.
- Lesson plans: schemes of work linked to every class on the rota, a safety week switch, plan versions, resources library. Teachers see the plan for their classes.
- Retention: stay, move or leave by teacher, age group and stage, with reasons (sample figures for now).
- Waiting lists: Move requests (current swimmers wanting another day, time or venue), Ready to move up (passed their stage), Demand by stage, day and venue.
- Class ages: how old each Baby and Toddler class will be next term, Mark as moving up, and a booking checker that flags an age gap over 6 months or a child too young for the next class.

## Testing notes
Observations, coordinator log, matrix, plans, move requests and class settings you enter are saved in your own browser (not shared between devices). The rest of the prototype is sample data and resets on reload. "Load example data" on Staff details fills in sample observations and log entries, and "Remove example data" clears them. No payments, emails or texts are sent.
