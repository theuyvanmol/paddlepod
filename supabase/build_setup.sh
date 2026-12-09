#!/bin/sh
# Joins the migration and starting data into one file to paste into the Supabase SQL Editor.
cd "$(dirname "$0")"
{ echo "-- PaddlePod: complete database setup. Paste all of this into Supabase > SQL Editor > New query, then Run."; echo "-- Generated from migrations/ and seed.sql by build_setup.sh. Run it once on a new project."; echo; cat migrations/*.sql; echo; cat seed.sql; } > setup.sql
