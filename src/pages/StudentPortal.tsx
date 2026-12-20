import { useState } from "react";
import { Link, Navigate, NavLink, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Home,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const logo = "/images/brand/escola-peralta-logo-refinada.webp";
const student = { name: "Lia Exemplo", grade: "4º Ano", group: "Turma A", year: 2026 };
const sections = [
  { id: "", label: "Início", icon: Home },
  { id: "notas", label: "Notas", icon: BookOpen },
  { id: "frequencia", label: "Frequência", icon: CalendarCheck },
  { id: "atividades", label: "Atividades", icon: ClipboardList },
  { id: "avisos", label: "Avisos", icon: Bell },
] as const;
const periods = [
  { label: "1º bimestre", grades: [8.5, 9, 7.5, 8], present: 48, absent: 2 },
  { label: "2º bimestre", grades: [9, 8, 8.5, 9], present: 51, absent: 1 },
  { label: "3º bimestre", grades: [8, 8.5, 9, 8.5], present: 49, absent: 1 },
  { label: "4º bimestre", grades: [9, 9, 8.5, 9], present: 50, absent: 0 },
];
const subjects = ["Português", "Matemática", "Ciências", "História"];
const activities = [
  { title: "Leitura: histórias do nosso lugar", subject: "Português", date: "22/12/2026", status: "Pendente", detail: "Leia o texto e converse sobre a história com sua família." },
  { title: "Desafios de adição", subject: "Matemática", date: "23/12/2026", status: "Concluída", detail: "Atividade registrada pela professora." },
  { title: "Observando as plantas", subject: "Ciências", date: "20/12/2026", status: "Pendente", detail: "Desenhe uma planta que você observou no caminho." },
];
const notices = [
  { category: "Comunicado", date: "18/12/2026", title: "Encontro de encerramento do bimestre", detail: "As famílias estão convidadas para o encontro de encerramento na escola." },
  { category: "Turma 4º Ano A", date: "16/12/2026", title: "Materiais para a atividade de Ciências", detail: "A turma fará uma observação das plantas. Não é necessário trazer materiais especiais." },
  { category: "Escola", date: "12/12/2026", title: "Calendário escolar", detail: "Consulte as datas e os avisos da escola nesta área." },
];
const formatGrade = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 1 });
const attendanceRate = (present: number, absent: number) =>
  Math.round((present / Math.max(present + absent, 1)) * 100);

export default function StudentPortal() {
  const location = useLocation();
  const section = location.pathname.replace(/^\/portal\/aluno\/?/, "").split("/")[0];
  const [term, setTerm] = useState(0);
  const [activityFilter, setActivityFilter] = useState<"Todas" | "Pendentes" | "Concluídas">("Todas");
  const selected = periods[term];
  const currentSection = sections.find((item) => item.id === section);
  const pending = activities.filter((item) => item.status === "Pendente");
  const average = selected.grades.reduce((sum, grade) => sum + grade, 0) / selected.grades.length;
  const rate = attendanceRate(selected.present, selected.absent);
  const filteredActivities = activities.filter((item) =>
    activityFilter === "Todas" ||
    (activityFilter === "Pendentes" ? item.status === "Pendente" : item.status === "Concluída"),
  );

  if (!currentSection) return <Navigate to="/portal/aluno" replace />;

  const portalPath = (id: string) => id ? `/portal/aluno/${id}` : "/portal/aluno";
  const periodPicker = (
    <label className="student-period-picker">
      Bimestre
      <select aria-label="Bimestre" value={term} onChange={(event) => setTerm(Number(event.target.value))}>
        {periods.map((item, index) => <option value={index} key={item.label}>{item.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="student-portal">
      <header className="student-portal-header">
        <Link className="student-portal-brand" to="/portal-escola">
          <img src={logo} width={54} height={54} alt="" />
          <span><strong>Portal do Aluno</strong><small>Aluno e responsáveis</small></span>
        </Link>
        <Link className="student-switch-link" to="/portal-escola"><ArrowLeft size={17} /> Trocar portal</Link>
      </header>

      <nav className="student-portal-nav" aria-label="Navegação do aluno">
        {sections.map(({ id, label, icon: Icon }) => (
          <NavLink key={id || "inicio"} to={portalPath(id)} end={!id}>
            <Icon size={20} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <main id="main" className="student-portal-main">
        <div className="student-demo-notice">
          <ShieldCheck size={18} aria-hidden="true" />
          <span><strong>Prévia do Portal do Aluno.</strong> Os dados exibidos são fictícios e servem para apresentar os recursos.</span>
        </div>

        {section === "" && <>
          <section className="student-welcome">
            <div><span className="student-eyebrow">ACOMPANHAMENTO ESCOLAR</span><h1>Olá, família!</h1><p>Veja como está a vida escolar de {student.name.split(" ")[0]}.</p></div>
            <div className="student-profile-chip"><span><UserRound size={23} /></span><div><strong>{student.name}</strong><small>{student.grade} · {student.group} · {student.year}</small></div></div>
          </section>
          <div className="student-section-heading"><h2>Acompanhe a escola</h2>{periodPicker}</div>
          <section className="student-overview-grid" aria-label="Resumo escolar">
            <Link className="student-summary-tile student-tile-grades" to={portalPath("notas")}><span className="student-tile-icon"><BookOpen size={23}/></span><h3>Notas</h3><strong>{formatGrade(average)}<small> / 10</small></strong><p>Média do bimestre</p><span className="student-tile-action">Ver boletim <ArrowRight size={17}/></span></Link>
            <Link className="student-summary-tile student-tile-attendance" to={portalPath("frequencia")}><span className="student-tile-icon"><CalendarCheck size={23}/></span><h3>Frequência</h3><strong>{selected.absent}<small> {selected.absent === 1 ? "falta" : "faltas"}</small></strong><progress value={rate} max={100} aria-label="Taxa de frequência"/><p>{rate}% de presença</p><span className="student-tile-action">Ver frequência <ArrowRight size={17}/></span></Link>
            <Link className="student-summary-tile student-tile-activities" to={portalPath("atividades")}><span className="student-tile-icon"><ClipboardList size={23}/></span><h3>Atividades</h3><strong>{pending.length}<small> {pending.length === 1 ? "pendente" : "pendentes"}</small></strong><p>{activities.length - pending.length} concluídas</p><span className="student-tile-action">Ver atividades <ArrowRight size={17}/></span></Link>
            <Link className="student-summary-tile student-tile-notices" to={portalPath("avisos")}><span className="student-tile-icon"><Bell size={23}/></span><h3>Avisos</h3><strong>{notices.length}<small> comunicados</small></strong><p>Recados da escola</p><span className="student-tile-action">Ver avisos <ArrowRight size={17}/></span></Link>
          </section>
          <section className="student-panel student-latest-notice">
            <div className="student-panel-heading"><h2>Último aviso</h2><Link to={portalPath("avisos")}>Todos os avisos <ArrowRight size={16}/></Link></div>
            <article><span className="student-record-icon"><Bell size={21}/></span><div><small>{notices[0].category} · {notices[0].date}</small><h3>{notices[0].title}</h3><p>{notices[0].detail}</p></div></article>
          </section>
        </>}

        {section !== "" && <>
          <Link className="student-return-link" to={portalPath("")}><ArrowLeft size={17}/> Voltar ao início</Link>
          <div className="student-section-heading student-detail-heading">
            <div><span className="student-eyebrow">PORTAL DO ALUNO</span><h1>{section === "notas" ? "Notas e boletim" : section === "frequencia" ? "Presenças e faltas" : section === "atividades" ? "Atividades escolares" : "Avisos da escola"}</h1><p>{student.name} · {student.grade}</p></div>
            {(section === "notas" || section === "frequencia") && periodPicker}
          </div>

          {section === "notas" && <>
            <div className="student-stat-card student-stat-blue"><span><GraduationCap size={20}/> Média do bimestre</span><strong>{formatGrade(average)}<small> / 10</small></strong><small>Média de {subjects.length} matérias</small></div>
            <section className="student-panel"><h2>Notas por matéria</h2><div className="student-grade-list">{subjects.map((subject, index) => <div key={subject}><span>{subject}</span><strong>{formatGrade(selected.grades[index])}</strong></div>)}</div></section>
            <details className="student-panel student-year-grades"><summary>Notas do ano letivo</summary><div>{subjects.map((subject, index) => <article key={subject}><strong>{subject}</strong>{periods.map((period) => <span key={period.label}><small>{period.label}</small><b>{formatGrade(period.grades[index])}</b></span>)}</article>)}</div></details>
          </>}

          {section === "frequencia" && <>
            <div className="student-stats-row"><article className="student-stat-card student-stat-blue"><span><CheckCircle2 size={20}/> Presenças</span><strong>{selected.present}<small> aulas</small></strong><progress value={rate} max={100} aria-label="Taxa de frequência"/><small>{rate}% de presença no bimestre</small></article><article className="student-stat-card student-stat-yellow"><span><CalendarCheck size={20}/> Faltas</span><strong>{selected.absent}<small> aulas</small></strong><small>De {selected.present + selected.absent} aulas registradas</small></article></div>
            <section className="student-panel"><h2>Frequência por bimestre</h2><div className="student-attendance-list">{periods.map((period) => <div key={period.label}><strong>{period.label}</strong><span>{period.present} presenças · {period.absent} faltas</span><b>{attendanceRate(period.present, period.absent)}%</b></div>)}</div></section>
          </>}

          {section === "atividades" && <section className="student-panel"><div className="student-filter-tabs" aria-label="Filtrar atividades">{(["Todas", "Pendentes", "Concluídas"] as const).map((filter) => <button key={filter} type="button" aria-pressed={activityFilter === filter} onClick={() => setActivityFilter(filter)}>{filter}</button>)}</div><div className="student-record-list">{filteredActivities.map((item) => <article key={item.title}><span className="student-record-icon"><ClipboardList size={20}/></span><div><small>{item.subject} · Prazo: {item.date}</small><h3>{item.title}</h3><p>{item.detail}</p><span className={`student-activity-status ${item.status === "Concluída" ? "is-done" : "is-pending"}`}>{item.status}</span></div></article>)}{filteredActivities.length === 0 && <p>Nenhuma atividade neste filtro.</p>}</div></section>}

          {section === "avisos" && <section className="student-panel"><div className="student-record-list">{notices.map((item) => <article key={item.title}><span className="student-record-icon"><Bell size={20}/></span><div><small>{item.category} · {item.date}</small><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div></section>}
        </>}
      </main>
      <footer className="student-portal-footer"><span>Escola Peralta</span><span>Prévia visual · dados fictícios</span></footer>
    </div>
  );
}
