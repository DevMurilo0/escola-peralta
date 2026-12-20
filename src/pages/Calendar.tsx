import { useState, useTransition } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, ClipboardCheck } from "lucide-react";
import { useResource, invalidateResources } from "@/shared/hooks/use-resource";
import { QueryState } from "@/shared/components/query-state";
import { Feedback } from "@/shared/components/feedback";
import { db } from "@/shared/supabase/client";
import { useAuth } from "@/features/auth/auth-context";
import { todayRecife } from "@/shared/academic/utils";
type Session = { id: string; date: string; term: number; class_id: string; classes: { name: string } | { name: string }[] | null };
type SchoolEvent = { id: string; event_date: string; title: string; description: string; category: string; school_year: number };
type ClassItem = { id: string; name: string };
const categories: Record<string,string> = {evento:"Evento escolar",reuniao:"Reunião",avaliacao:"Avaliação",feriado:"Feriado / recesso",atividade:"Atividade"};
const weekdays = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const formatDate = (date: string) => date.split("-").reverse().join("/");
function className(session: Session) {
  return Array.isArray(session.classes) ? session.classes[0]?.name : session.classes?.name;
}
async function loadCalendar() {
  const client = db();
  const [attendance, events, classes] = await Promise.all([
    client.from("attendance_sessions").select("id,date,term,class_id,classes(name)").order("date", { ascending: false }).limit(500),
    client.from("school_events").select("id,event_date,title,description,category,school_year").order("event_date"),
    client.from("classes").select("id,name").order("name"),
  ]);
  if (attendance.error || events.error || classes.error) throw new Error("Não foi possível carregar o calendário.");
  return { attendance: (attendance.data ?? []) as unknown as Session[], events: (events.data ?? []) as SchoolEvent[], classes: (classes.data ?? []) as ClassItem[] };
}
export default function Calendar() {
  const { profile } = useAuth();
  const initial = todayRecife();
  const [month, setMonth] = useState(Number(initial.slice(5,7)) - 1);
  const [year, setYear] = useState(Number(initial.slice(0,4)));
  const [selectedDate, setSelectedDate] = useState(initial);
  const [classId, setClassId] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("evento");
  const [formDate, setFormDate] = useState(initial);
  const [feedback, setFeedback] = useState("");
  const [pending, startTransition] = useTransition();
  const resource = useResource(`school-calendar:${profile!.id}`, loadCalendar);
  const canEdit = profile?.role === "admin";
  function move(delta: number) {
    const date = new Date(Date.UTC(year,month+delta,1));
    setYear(date.getUTCFullYear()); setMonth(date.getUTCMonth());
    setSelectedDate(date.toISOString().slice(0,10));
  }
  function beginCreate() {
    setEditingEvent(null); setTitle(""); setDescription(""); setCategory("evento");
    setFormDate(selectedDate); setCreating(true); setFeedback("");
  }
  function beginEdit(event: SchoolEvent) {
    setEditingEvent(event); setTitle(event.title); setDescription(event.description);
    setCategory(event.category); setFormDate(event.event_date); setCreating(true); setFeedback("");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || pending) return;
    startTransition(async () => {
      setFeedback("");
      const values = {title: title.trim(),description:description.trim(),category,event_date:formDate,school_year:Number(formDate.slice(0,4))};
      try {
        const result = editingEvent
          ? await db().from("school_events").update(values).eq("id",editingEvent.id).select("id").single()
          : await db().from("school_events").insert(values).select("id").single();
        if (result.error) {setFeedback("Não foi possível salvar o evento. Confira os dados e permissões.");return;}
        setCreating(false); setSelectedDate(formDate);
        setYear(Number(formDate.slice(0,4))); setMonth(Number(formDate.slice(5,7))-1);
        setFeedback("Evento salvo com sucesso."); invalidateResources();
      } catch {setFeedback("Erro de conexão ao salvar evento.");}
    });
  }
  function removeEvent(event: SchoolEvent) {
    if (!canEdit || !window.confirm(`Excluir o evento "${event.title}"?`)) return;
    startTransition(async () => {
      const result = await db().from("school_events").delete().eq("id",event.id).select("id").single();
      if (result.error) setFeedback("Não foi possível excluir o evento.");
      else {setFeedback("Evento excluído.");invalidateResources();}
    });
  }
  if (!resource.data || resource.error) return <QueryState {...resource}/>;
  const { attendance, events, classes } = resource.data;
  const sessions = attendance.filter(s => classId === "all" || s.class_id === classId);
  const prefix = `${year}-${String(month+1).padStart(2,"0")}`;
  const firstWeekday = new Date(Date.UTC(year,month,1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year,month+1,0)).getUTCDate();
  const cells = Array.from({length: Math.ceil((firstWeekday+daysInMonth)/7)*7},(_,index)=>{
    const day = index-firstWeekday+1;
    return day>0 && day<=daysInMonth ? `${prefix}-${String(day).padStart(2,"0")}` : null;
  });
  const selectedEvents = events.filter(e=>e.event_date===selectedDate);
  const selectedSessions = sessions.filter(s=>s.date===selectedDate);
  const monthLabel = new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(year,month,1)));
  return <div className="peralta-school-calendar">
    <div className="calendar-page-heading">
      <div><span className="eyebrow">AGENDA DA ESCOLA</span><h1>Calendário de chamadas</h1>
      <p className="muted">Datas importantes, atividades escolares e frequência em um só lugar.</p></div>
      {canEdit && <button className="calendar-new" onClick={beginCreate}><Plus size={18}/> Novo evento</button>}
    </div>
    <Feedback message={feedback}/>
    <div className="school-calendar-layout">
      <section className="school-calendar-panel" aria-label="Calendário escolar mensal">
        <div className="school-calendar-toolbar">
          <h2>{monthLabel}</h2><div className="school-calendar-navigation">
            <button className="secondary" onClick={()=>move(-1)} aria-label="Mês anterior"><ChevronLeft/></button>
            <button className="secondary" onClick={()=>{setYear(Number(initial.slice(0,4)));setMonth(Number(initial.slice(5,7))-1);setSelectedDate(initial);}}>Hoje</button>
            <button className="secondary" onClick={()=>move(1)} aria-label="Próximo mês"><ChevronRight/></button>
          </div>
        </div>
        <div className="school-calendar-weekdays">{weekdays.map(d=><span key={d}>{d}</span>)}</div>
        <div className="school-calendar-days">{cells.map((date,index)=>date ? <button
          key={date} aria-label={`Selecionar ${formatDate(date)}`} aria-pressed={selectedDate===date}
          className={`school-calendar-day ${selectedDate===date?"is-selected":""} ${date===initial?"is-today":""}`}
          onClick={()=>setSelectedDate(date)}>
          <span>{Number(date.slice(-2))}</span>
          <span className="school-calendar-dots">
            {events.some(e=>e.event_date===date)&&<i className="event-dot"/>}
            {sessions.some(s=>s.date===date)&&<i className="attendance-dot"/>}
          </span>
        </button> : <span aria-hidden="true" key={index} className="school-calendar-blank"/>)}</div>
        <div className="school-calendar-legend"><span><i className="event-dot"/> Eventos escolares</span><span><i className="attendance-dot"/> Chamadas registradas</span></div>
      </section>
      <aside className="school-calendar-detail" aria-label="Compromissos do dia selecionado">
        <span className="eyebrow">DETALHES DO DIA</span><h2>{formatDate(selectedDate)}</h2>
        {selectedEvents.map(event=><article className="school-calendar-entry" key={event.id}>
          <span className="school-calendar-category"><CalendarDays size={14}/>{categories[event.category]??"Evento"}</span>
          <h3>{event.title}</h3>{event.description&&<p>{event.description}</p>}
          {canEdit&&<div className="school-calendar-event-actions"><button className="secondary" onClick={()=>beginEdit(event)}>Editar</button><button className="secondary" onClick={()=>removeEvent(event)} disabled={pending}>Excluir</button></div>}
        </article>)}
        {selectedSessions.map(session=><Link className="school-calendar-entry school-calendar-attendance" to={`/portal/turmas/${session.class_id}?term=${session.term}&module=attendance`} key={session.id}>
          <span className="school-calendar-category"><ClipboardCheck size={14}/> Chamada registrada</span>
          <h3>{className(session)||"Turma"} · {session.term}º bimestre</h3><small>Consultar frequência →</small>
        </Link>)}
        {!selectedEvents.length&&!selectedSessions.length&&<div className="school-calendar-empty">Nenhum registro neste dia.</div>}
        <label className="school-calendar-class-filter">Ver chamadas da turma
          <select value={classId} onChange={e=>setClassId(e.target.value)}><option value="all">Todas as turmas</option>{classes.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select>
        </label>
      </aside>
    </div>
    <section className="school-calendar-recent"><h2>Chamadas recentes</h2>
      {sessions.slice(0,8).map(s=><Link className="school-calendar-recent-row" key={s.id} to={`/portal/turmas/${s.class_id}?term=${s.term}&module=attendance`}>
        <strong>{className(s)||"Turma"}</strong><span>{formatDate(s.date)} · {s.term}º bimestre <ChevronRight size={16}/></span>
      </Link>)}
      {!sessions.length&&<div className="empty">Nenhuma chamada registrada ainda.</div>}
    </section>
    {creating&&canEdit&&<div className="school-calendar-modal-backdrop" onClick={()=>{if(!pending)setCreating(false)}}>
      <section className="school-calendar-modal" role="dialog" aria-modal="true" aria-label={editingEvent?"Editar evento":"Novo evento"} onClick={e=>e.stopPropagation()}>
        <div className="school-calendar-modal-heading"><h2>{editingEvent?"Editar evento":"Novo evento escolar"}</h2><button type="button" className="secondary" onClick={()=>setCreating(false)} disabled={pending}>Fechar</button></div>
        <form onSubmit={submit} className="stack">
          <label>Data<input type="date" value={formDate} onChange={e=>setFormDate(e.target.value)} required/></label>
          <label>Título<input value={title} onChange={e=>setTitle(e.target.value)} required minLength={3} maxLength={120} placeholder="Ex.: Reunião com os responsáveis"/></label>
          <label>Tipo<select value={category} onChange={e=>setCategory(e.target.value)}>{Object.entries(categories).map(([key,value])=><option key={key} value={key}>{value}</option>)}</select></label>
          <label>Descrição (opcional)<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3} placeholder="Informações importantes para os professores"/></label>
          <button disabled={pending}>{pending?"Salvando…":"Salvar evento"}</button>
        </form>
      </section></div>}
  </div>;
}
