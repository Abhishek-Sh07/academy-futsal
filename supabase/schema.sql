create table if not exists public.academy_students (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  batch text not null,
  fee numeric(10, 2) not null default 0,
  paid numeric(10, 2) not null default 0,
  fee_status text not null default 'Pending'
    check (fee_status in ('Paid', 'Pending', 'Partial')),
  attendance text not null default 'Present'
    check (attendance in ('Present', 'Absent', 'Late')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.academy_students
add column if not exists is_active boolean not null default true;

alter table public.academy_students enable row level security;

drop policy if exists "academy_students_select_demo" on public.academy_students;
drop policy if exists "academy_students_insert_demo" on public.academy_students;
drop policy if exists "academy_students_update_demo" on public.academy_students;
drop policy if exists "academy_students_delete_demo" on public.academy_students;

create policy "academy_students_select_demo"
on public.academy_students
for select
to authenticated
using (true);

create policy "academy_students_insert_demo"
on public.academy_students
for insert
to authenticated
with check (true);

create policy "academy_students_update_demo"
on public.academy_students
for update
to authenticated
using (true)
with check (true);

create policy "academy_students_delete_demo"
on public.academy_students
for delete
to authenticated
using (true);

insert into public.academy_students
  (name, phone, batch, fee, paid, fee_status, attendance, is_active)
select *
from (
  values
    ('Aarav Shrestha', '9841001122', 'Junior', 4500::numeric, 0::numeric, 'Pending', 'Present', true),
    ('Nima Lama', '9851022210', 'Senior', 5500::numeric, 5500::numeric, 'Paid', 'Present', true),
    ('Rehan Karki', '9803318899', 'Weekend', 3500::numeric, 2000::numeric, 'Partial', 'Late', true),
    ('Prisha Gurung', '9860134567', 'Evening', 5000::numeric, 5000::numeric, 'Paid', 'Present', true),
    ('Kabir Basnet', '9841447766', 'Morning', 5000::numeric, 0::numeric, 'Pending', 'Absent', true)
) as seed(name, phone, batch, fee, paid, fee_status, attendance, is_active)
where not exists (
  select 1
  from public.academy_students existing
  where existing.phone = seed.phone
);
