-- Replace YOUR_EMAIL (2 places, lowercase), then Run once.
create table questions (id bigint generated always as identity primary key,
  name text not null, question text not null, answer text, created_at timestamptz default now());
alter table questions enable row level security;
grant select on questions to anon, authenticated;
grant insert, update, delete on questions to authenticated;
create policy "read" on questions for select using (true);
create policy "ask" on questions for insert to authenticated with check (answer is null);
create policy "teacher" on questions for all to authenticated
  using (auth.jwt()->>'email'='YOUR_EMAIL') with check (auth.jwt()->>'email'='YOUR_EMAIL');
