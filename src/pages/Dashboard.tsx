import { Link } from "react-router-dom";
import { useResource } from "@/shared/hooks/use-resource";
import { QueryState } from "@/shared/components/query-state";
import { db } from "@/shared/supabase/client";
import { useAuth } from "@/features/auth/auth-context";
import { todayRecife } from "@/shared/academic/utils";
import { ArrowUpRight, BookOpen, CheckCircle, Clock, Search } from "lucide-react";
import { useState } from "react";
import { school } from "@/config/school-config";
async function loadDashboard() {
  const client = db();
  const [{ data: classes, error }, { data: sessions, error: sessionError }] =
    await Promise.all([
      client
        .from("classes")
        .select("*,enrollments(id,status),teacher_classes(teacher_id,can_manage_students)")
        .order("school_year", { ascending: false })
        .order("name"),
      client
        .from("attendance_sessions")
        .select("class_id")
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
  const active = classes?.filter((c) => c.active) || [];
  const current = active.filter(
    (c) => c.school_year === Number(todayRecife().slice(0, 4)),
  );
  const done = current.filter((c) =>
    sessions?.some((s) => s.class_id === c.id),
  ).length;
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
          <Link className="button dashboard-attendance-link" to="/portal/turmas">
            Ir para minhas turmas <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="dashboard-welcome-brand" aria-hidden="true">
          <img src={school.logo} alt="" width={84} height={84} />
          <span>Escola Peralta</span>
        </div>
      </section>
      <div className="stats">
        <div>
          <BookOpen />
          <strong>{active.length}</strong>
          <span>Turmas ativas</span>
        </div>
        <div>
          <CheckCircle />
          <strong>{done}</strong>
          <span>Chamadas de hoje</span>
        </div>
        <div>
          <Clock />
          <strong>{current.length - done}</strong>
          <span>Turmas sem chamada hoje*</span>
        </div>
      </div>
      <p className="small muted">
        *Sem calendário de dias letivos configurado; este indicador não
        representa atraso.
      </p>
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
        </div>
        <div className="class-grid">
          {visibleClasses.map((c) => (
            <article
              className="class-card"
              key={c.id}
            >
              <span className="class-icon">
                <BookOpen />
              </span>
              <span className="pill">
                {c.school_year}
                {!c.active ? " · Arquivada" : ""}
              </span>
              <h3>{c.name}</h3>
              <p>
                {c.grade_level} · {c.shift}
              </p>
              <div className="row">
                <span>
                  {
                    c.enrollments.filter(
                      (e: { status: string }) => e.status === "active",
                    ).length
                  }{" "}
                  alunos
                </span>
                <Link to={`/portal/turmas/${c.id}`} className="button secondary">
                  Acessar turma <ArrowUpRight size={16} />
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
