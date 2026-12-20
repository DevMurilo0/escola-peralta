import { useState } from "react";
import { Link } from "react-router-dom";
import { useResource } from "@/shared/hooks/use-resource";
import { QueryState } from "@/shared/components/query-state";
import { db } from "@/shared/supabase/client";
import { useAuth } from "@/features/auth/auth-context";
import { todayRecife } from "@/shared/academic/utils";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cake,
  CalendarDays,
  CheckCircle,
  Search,
  Users,
} from "lucide-react";
import { school } from "@/config/school-config";

async function loadDashboard() {
  const client = db();
  const [{ data: classes, error }, { data: sessions, error: sessionError }] =
    await Promise.all([
      client
        .from("classes")
        .select(
          "*,enrollments(id,status,students(id,full_name,birth_date,active)),teacher_classes(teacher_id,can_manage_students)",
        )
        .order("school_year", { ascending: false })
        .order("name"),
      client
        .from("attendance_sessions")
        .select("class_id,attendance_records(student_id,status)")
        .eq("date", todayRecife()),
    ]);
  if (error || sessionError)
    throw new Error("Não foi possível carregar suas turmas.");
  return { classes, sessions };
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [classQuery, setClassQuery] = useState("");
  const resource = useResource(`dashboard:${profile!.id}`, loadDashboard);
  if (!resource.data || resource.error) return <QueryState {...resource} />;

  const { classes, sessions } = resource.data;
  const today = todayRecife();
  const active = classes?.filter((c) => c.active) || [];
  const current = active.filter((c) => c.school_year === Number(today.slice(0, 4)));
  const currentClassIds = new Set(current.map((schoolClass) => schoolClass.id));
  const todaySessions = (sessions ?? []).filter((session) =>
    currentClassIds.has(session.class_id),
  );
  const completedClassIds = new Set(todaySessions.map((session) => session.class_id));
  const totalStudents = current
    .flatMap((schoolClass) => schoolClass.enrollments ?? [])
    .filter((enrollment) => enrollment.status === "active").length;
  const attendanceRecords = todaySessions.flatMap(
    (session) => session.attendance_records ?? [],
  );
  const presentCount = attendanceRecords.filter(
    (record) => record.status === "present",
  ).length;
  const attendanceRate = attendanceRecords.length
    ? `${Math.round((presentCount / attendanceRecords.length) * 100)}%`
    : "—";
  const pendingClasses = Math.max(current.length - completedClassIds.size, 0);
  const attendanceDestination =
    current.length === 1 ? `/portal/turmas/${current[0].id}` : "/portal/turmas";
  const attendanceAction =
    current.length === 1 ? "Abrir turma para chamada" : "Escolher turma para chamada";

  const birthdays = new Map<
    string,
    { id: string; name: string; className: string }
  >();
  for (const schoolClass of current) {
    for (const enrollment of schoolClass.enrollments ?? []) {
      const student = enrollment.students;
      if (
        enrollment.status === "active" &&
        student?.active &&
        student.birth_date.slice(5) === today.slice(5)
      ) {
        birthdays.set(student.id, {
          id: student.id,
          name: student.full_name,
          className: schoolClass.name,
        });
      }
    }
  }

  const normalizedClassQuery = classQuery.trim().toLocaleLowerCase("pt-BR");
  const visibleClasses = (classes ?? []).filter((schoolClass) =>
    `${schoolClass.name} ${schoolClass.grade_level} ${schoolClass.shift} ${schoolClass.school_year}`
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedClassQuery),
  );

  return (
    <>
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <span className="eyebrow">SEU DIA NA PERALTA</span>
          <h1>Olá, {profile!.full_name.split(" ")[0]}.</h1>
          <p>
            Vamos acompanhar mais um dia de aprendizagem, presença e
            descobertas?
          </p>
          <span className="pill dashboard-date">
            {new Intl.DateTimeFormat("pt-BR", {
              dateStyle: "long",
              timeZone: "America/Recife",
            }).format(new Date())}
          </span>
          <Link
            className="button dashboard-attendance-link"
            to={attendanceDestination}
          >
            {attendanceAction} <ArrowRight size={17} />
          </Link>
        </div>
        <div className="dashboard-welcome-brand" aria-hidden="true">
          <img src={school.logo} alt="" width={84} height={84} />
          <span>Escola Peralta</span>
        </div>
      </section>

      <div className="stats dashboard-stats">
        <div>
          <BookOpen />
          <strong>{active.length}</strong>
          <span>Turmas ativas</span>
          <small>No espaço docente</small>
        </div>
        <div>
          <Users />
          <strong>{totalStudents}</strong>
          <span>Alunos acompanhados</span>
          <small>Matrículas ativas neste ano</small>
        </div>
        <div>
          <CalendarDays />
          <strong>{completedClassIds.size}</strong>
          <span>Chamadas de hoje</span>
          <small>{pendingClasses} turma(s) sem chamada</small>
        </div>
        <div>
          <CheckCircle />
          <strong>{attendanceRate}</strong>
          <span>Frequência do dia</span>
          <small>
            {attendanceRecords.length
              ? `${presentCount} presentes entre ${attendanceRecords.length} registros`
              : "Nenhum registro até agora"}
          </small>
        </div>
      </div>

      {birthdays.size > 0 && (
        <section className="dashboard-birthday-panel" aria-label="Aniversariantes de hoje">
          <span className="dashboard-birthday-icon">
            <Cake size={23} aria-hidden="true" />
          </span>
          <div className="dashboard-birthday-copy">
            <span className="eyebrow">HOJE NA PERALTA</span>
            <h2>
              {birthdays.size === 1
                ? "Temos um aniversariante hoje!"
                : `${birthdays.size} aniversariantes hoje!`}
            </h2>
            <p>
              {[...birthdays.values()]
                .slice(0, 3)
                .map((student) => student.name)
                .join(", ")}
              {birthdays.size > 3 ? ` e mais ${birthdays.size - 3}` : ""}.
            </p>
          </div>
          <Link
            className="button secondary dashboard-birthday-link"
            to="/portal/alunos?aniversarios=hoje"
          >
            Ver aniversariantes <ArrowUpRight size={16} />
          </Link>
        </section>
      )}

      <div className="actions dashboard-shortcuts">
        <Link className="secondary button" to="/portal/calendario">
          Chamadas recentes →
        </Link>
        <Link className="secondary button" to="/portal/perfil">
          Meu perfil →
        </Link>
      </div>

      <section id="turmas">
        <div className="page-heading dashboard-classes-heading">
          <div>
            <h2>
              {profile!.role === "admin" ? "Turmas da escola" : "Minhas turmas"}
            </h2>
            {profile!.role === "teacher" && (
              <p className="muted small">
                As turmas são cadastradas pela direção e aparecem aqui quando
                você for vinculado a elas.
              </p>
            )}
          </div>
          {!!classes?.length && (
            <label className="dashboard-class-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                aria-label="Pesquisar turmas"
                placeholder="Buscar turma, etapa ou turno"
                value={classQuery}
                onChange={(event) => setClassQuery(event.target.value)}
              />
            </label>
          )}
        </div>

        <div className="class-grid">
          {visibleClasses.map((schoolClass) => (
            <article className="class-card" key={schoolClass.id}>
              <span className="class-icon">
                <BookOpen />
              </span>
              <span className="pill">
                {schoolClass.school_year}
                {!schoolClass.active ? " · Arquivada" : ""}
              </span>
              <h3>{schoolClass.name}</h3>
              <p>
                {schoolClass.grade_level} · {schoolClass.shift}
              </p>
              <div className="row class-card-enrollment">
                <span>
                  {
                    schoolClass.enrollments.filter(
                      (enrollment: { status: string }) => enrollment.status === "active",
                    ).length
                  }{" "}
                  alunos
                </span>
              </div>
              <div className="actions dashboard-class-actions">
                <Link
                  to={`/portal/turmas/${schoolClass.id}`}
                  className="button secondary"
                >
                  Acessar turma <ArrowUpRight size={16} />
                </Link>
                <Link
                  to={`/portal/turmas/${schoolClass.id}?section=results`}
                  className="button secondary"
                >
                  Resultado final
                </Link>
              </div>
            </article>
          ))}
        </div>

        {!classes?.length && (
          <div className="empty">
            <BookOpen />
            <h3>Nenhuma turma disponível.</h3>
            <p>
              {profile!.role === "teacher"
                ? "A direção ainda não vinculou uma turma ao seu perfil."
                : "Crie e organize as turmas pela área de Administração."}
            </p>
          </div>
        )}
        {!!classes?.length && !visibleClasses.length && (
          <div className="empty dashboard-no-classes">
            <Search />
            <h3>Nenhuma turma encontrada.</h3>
            <p>Tente outro nome, etapa ou turno.</p>
          </div>
        )}
      </section>
    </>
  );
}
