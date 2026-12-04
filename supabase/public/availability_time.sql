-- Optional available hours on caterer profile & per-date available time on the calendar.
-- Run once in the Supabase SQL editor (safe to run again).
alter table caterer_profiles add column if not exists available_hours text;
alter table caterer_day_notes add column if not exists available_time text;

notify pgrst, 'reload schema';
