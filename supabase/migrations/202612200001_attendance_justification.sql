begin;
alter table public.attendance_records add column if not exists justification text;
alter table public.attendance_records add constraint attendance_justification_valid check (justification is null or (status = 'justified' and char_length(justification) <= 300));
create or replace function public.save_attendance(p_class uuid,p_date date,p_term int,p_rows jsonb,p_expected timestamptz default null) returns uuid language plpgsql security definer set search_path='' as $$
declare sid uuid; previous timestamptz; r jsonb; n int;
begin perform private.require_class(p_class);
if p_date > (now() at time zone 'America/Recife')::date or p_date is null or p_term not between 1 and 4 or p_term is null then raise exception 'Data ou bimestre inválido'; end if;
if extract(year from p_date)::int <> (select school_year from public.classes where id=p_class) then raise exception 'Data fora do ano letivo'; end if;
perform pg_advisory_xact_lock(hashtextextended(p_class::text||p_date::text,0));
select id,updated_at into sid,previous from public.attendance_sessions where class_id=p_class and date=p_date;
if sid is not null and (p_expected is null or previous<>p_expected) then raise exception 'Chamada alterada por outra pessoa. Reabra a data.'; end if;
if sid is not null and exists(select 1 from public.attendance_sessions where id=sid and term<>p_term) then raise exception 'Esta data pertence a outro bimestre'; end if;
if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)>500 then raise exception 'Lista inválida'; end if;
select count(distinct x->>'student_id') into n from jsonb_array_elements(p_rows) x;
if n<>jsonb_array_length(p_rows) then raise exception 'Aluno duplicado'; end if;
-- Existing sessions retain the original roster; new sessions require all active enrollments.
if sid is null then
 if n<>(select count(*) from public.enrollments where class_id=p_class and status='active') or n=0 then raise exception 'Informe todos os alunos ativos'; end if;
else
 if n<>(select count(*) from public.attendance_records where attendance_session_id=sid) then raise exception 'Preserve os alunos da chamada original'; end if;
end if;
for r in select * from jsonb_array_elements(p_rows) loop
 if length(coalesce(r->>'justification','')) > 300 then raise exception 'Justificativa muito longa'; end if;
 if sid is null then
  if not exists(select 1 from public.enrollments where class_id=p_class and student_id=(r->>'student_id')::uuid and status='active') then raise exception 'Aluno fora da turma'; end if;
 else
  if not exists(select 1 from public.attendance_records where attendance_session_id=sid and student_id=(r->>'student_id')::uuid) then raise exception 'Aluno fora da chamada original'; end if;
 end if;
end loop;
if sid is null then insert into public.attendance_sessions(class_id,date,term,created_by) values(p_class,p_date,p_term,auth.uid()) returning id into sid; else update public.attendance_sessions set updated_at=clock_timestamp() where id=sid; end if;
for r in select * from jsonb_array_elements(p_rows) loop
 insert into public.attendance_records(attendance_session_id,student_id,status,justification,updated_by) values(sid,(r->>'student_id')::uuid,r->>'status',case when r->>'status'='justified' then nullif(btrim(r->>'justification'),'') else null end,auth.uid()) on conflict(attendance_session_id,student_id) do update set status=excluded.status,justification=excluded.justification,updated_by=auth.uid(),updated_at=now();
end loop; return sid; end $$;
commit;
