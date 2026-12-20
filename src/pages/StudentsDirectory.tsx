import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Cake, Search, Users } from "lucide-react";
import { useResource } from "@/shared/hooks/use-resource";
import { QueryState } from "@/shared/components/query-state";
import { db } from "@/shared/supabase/client";
import { age, todayRecife } from "@/shared/academic/utils";

async function loadStudentsDirectory() {
  const { data, error } = await db()
    .from("enrollments")
    .select(
      "id,student_id,status,school_year,students(id,full_name,birth_date,active),classes(id,name,grade_level,active)",
    )
    .order("school_year", { ascending: false });
  if (error) throw new Error("Não foi possível carregar os alunos.");
  return (data ?? []).map((row) => ({
    ...row,
    students: row.students[0] ?? null,
    classes: row.classes[0] ?? null,
  }));
}

export default function StudentsDirectory() {
  const resource = useResource("students-directory", loadStudentsDirectory);
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  if (!resource.data || resource.error) return <QueryState {...resource} />;

  const today = todayRecife();
  const year = Number(today.slice(0, 4));
  const birthdaysOnly = searchParams.get("aniversarios") === "hoje";
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const currentStudents = resource.data.filter(
    (row) =>
      row.status === "active" &&
      row.school_year === year &&
      row.students?.active &&
      row.classes?.active,
  );
  const birthdaysCount = currentStudents.filter(
    (row) => row.students.birth_date.slice(5) === today.slice(5),
  ).length;
  const visibleStudents = currentStudents
    .filter(
      (row) =>
        !birthdaysOnly || row.students.birth_date.slice(5) === today.slice(5),
    )
    .filter((row) =>
      `${row.students.full_name} ${row.classes.name} ${row.classes.grade_level}`
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery),
    )
    .sort((a, b) =>
      a.students.full_name.localeCompare(b.students.full_name, "pt-BR", {
        sensitivity: "base",
      }),
    );

  function toggleBirthdays() {
    const next = new URLSearchParams(searchParams);
    if (birthdaysOnly) next.delete("aniversarios");
    else next.set("aniversarios", "hoje");
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <span className="eyebrow">ACOMPANHAMENTO DA ESCOLA</span>
      <div className="page-heading directory-heading">
        <div>
          <h1>Alunos</h1>
          <p className="muted">
            Consulte os alunos das turmas vinculadas ao seu acesso.
          </p>
        </div>
        <span className="pill directory-count">
          <Users size={15} aria-hidden="true" />
          {currentStudents.length} matrículas ativas
        </span>
      </div>

      <section className="panel directory-panel">
        <div className="directory-toolbar">
          <label className="directory-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label="Pesquisar alunos"
              placeholder="Buscar aluno, turma ou etapa"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <button
            type="button"
            className={birthdaysOnly ? "directory-birthday-filter selected" : "secondary directory-birthday-filter"}
            aria-pressed={birthdaysOnly}
            onClick={toggleBirthdays}
          >
            <Cake size={17} aria-hidden="true" />
            Aniversariantes de hoje
            <span>{birthdaysCount}</span>
          </button>
        </div>

        <div className="table-scroll">
          <table className="directory-table">
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Turma</th>
                <th>Etapa</th>
                <th>Nascimento</th>
                <th>Idade</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((row) => {
                const isBirthday = row.students.birth_date.slice(5) === today.slice(5);
                return (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.students.full_name}</strong>
                      {isBirthday && (
                        <span className="directory-birthday-tag">
                          <Cake size={13} aria-hidden="true" />
                          Aniversário hoje
                        </span>
                      )}
                    </td>
                    <td>{row.classes.name}</td>
                    <td>{row.classes.grade_level}</td>
                    <td>{row.students.birth_date.split("-").reverse().join("/")}</td>
                    <td>{age(row.students.birth_date, today)} anos</td>
                    <td>
                      <Link
                        className="button secondary directory-academic-link"
                        aria-label={`Notas e frequência de ${row.students.full_name}`}
                        to={`/portal/turmas/${row.classes.id}?student=${row.students.id}`}
                      >
                        Notas e frequência <ArrowUpRight size={15} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!visibleStudents.length && (
          <div className="empty directory-empty">
            {birthdaysOnly ? <Cake size={28} /> : <Search size={28} />}
            <h2>
              {birthdaysOnly
                ? "Nenhum aniversariante hoje."
                : "Nenhum aluno encontrado."}
            </h2>
            <p>
              {birthdaysOnly
                ? "Confira novamente em outro dia."
                : "Tente buscar por outro nome, turma ou etapa."}
            </p>
            {(birthdaysOnly || query) && (
              <button
                className="secondary"
                onClick={() => {
                  setQuery("");
                  if (birthdaysOnly) {
                    const next = new URLSearchParams(searchParams);
                    next.delete("aniversarios");
                    setSearchParams(next, { replace: true });
                  }
                }}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
