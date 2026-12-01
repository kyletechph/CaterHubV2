-- Calendar notes are shown to customers on the caterer's public calendar.
-- Run once in the Supabase SQL editor (safe to run again).
create table if not exists caterer_day_notes (
  caterer_id bigint not null references caterer_profiles(caterer_id) on delete cascade,
  day        date not null,
  note       text not null,
  updated_at timestamptz not null default now(),
  primary key (caterer_id, day)
);
alter table caterer_day_notes enable row level security;
drop policy if exists day_notes_owner on caterer_day_notes;
create policy day_notes_owner on caterer_day_notes for all
  using (caterer_id = my_caterer_id()) with check (caterer_id = my_caterer_id());
grant select, insert, update, delete on caterer_day_notes to authenticated;

-- customers and visitors can READ the notes of Published caterers
drop policy if exists day_notes_public_read on caterer_day_notes;
create policy day_notes_public_read on caterer_day_notes for select
  using (caterer_id in (select caterer_id from caterer_profiles where status = 'Published'));
grant select on caterer_day_notes to anon, authenticated;

notify pgrst, 'reload schema';
