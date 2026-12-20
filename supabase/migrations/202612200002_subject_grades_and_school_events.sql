begin;
-- Preserve all existing grade rows as 'Geral'; do not overwrite historic marks.
alter table public.grades add column if not exists subject text not null default 'Geral';
alter table public.grades drop constraint if exists grades_student_id_class_id_term_key;
alter table public.grades add constraint grades_student_class_term_subject_key unique(student_id,class_id,term,subject);
alter table public.grades add constraint grades_subject_length check(length(trim(subject)) between 1 and 60);

-- Subject-aware RPC validates the authenticated user's class access and active enrollment.
create function public.save_subject_grades(p_class uuid,p_term integer,p_subject text,p_rows jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare r jsonb; sid uuid;
begin
  perform private.require_class(p_class);
  if p_term is null or p_term not between 1 and 4
     or p_subject is null or trim(p_subject) not in
     ('Geral','Língua Portuguesa','Matemática','Ciências','História','Geografia',
      'Inglês','Arte','Educação Física','Ensino Religioso')
     or p_rows is null or jsonb_typeof(p_rows) <> 'array'
     or jsonb_array_length(p_rows) > 500 then
    raise exception 'Dados das notas inválidos';
  end if;
  if (select count(distinct value->>'student_id') from jsonb_array_elements(p_rows))
     <> jsonb_array_length(p_rows) then raise exception 'Aluno duplicado'; end if;
  for r in select value from jsonb_array_elements(p_rows) loop
    sid := (r->>'student_id')::uuid;
    if not exists(select 1 from public.enrollments
                  where class_id=p_class and student_id=sid and status='active') then
      raise exception 'Matrícula inativa ou inválida';
    end if;
    insert into public.grades(student_id,class_id,term,subject,activity_score,exam_score,updated_by)
    values(sid,p_class,p_term,trim(p_subject),(r->>'activity_score')::numeric,
           (r->>'exam_score')::numeric,auth.uid())
    on conflict(student_id,class_id,term,subject) do update
    set activity_score=excluded.activity_score,exam_score=excluded.exam_score,
        updated_by=auth.uid(),updated_at=now();
  end loop;
end $$;
revoke all on function public.save_subject_grades(uuid,integer,text,jsonb) from public,anon;
grant execute on function public.save_subject_grades(uuid,integer,text,jsonb) to authenticated;

-- Existing clients still save legacy marks under the historical 'Geral' label.
create or replace function public.save_grades(p_class uuid,p_term integer,p_rows jsonb)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.save_subject_grades(p_class,p_term,'Geral',p_rows);
end $$;

-- Central school calendar: teachers read, administration edits; no public student access.
create table public.school_events (
 id uuid primary key default gen_random_uuid(),
 school_year integer not null check(school_year between 2000 and 2200),
 event_date date not null,
 title text not null check(length(trim(title)) between 3 and 120),
 description text not null default '' check(length(description) <= 1000),
 category text not null default 'evento' check(category in ('evento','reuniao','avaliacao','feriado','atividade')),
 created_by uuid not null default auth.uid() references public.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint school_events_year_valid check(extract(year from event_date)::int=school_year)
);
create index school_events_year_date on public.school_events(school_year,event_date);
alter table public.school_events enable row level security;
revoke all on public.school_events from public,anon,authenticated;
grant select,insert,update,delete on public.school_events to authenticated;
create policy school_events_read on public.school_events for select to authenticated
 using(exists(select 1 from public.profiles where id=auth.uid() and active));
create policy school_events_insert on public.school_events for insert to authenticated
 with check(private.is_admin() and created_by=auth.uid());
create policy school_events_update on public.school_events for update to authenticated
 using(private.is_admin()) with check(private.is_admin());
create policy school_events_delete on public.school_events for delete to authenticated
 using(private.is_admin());
commit;