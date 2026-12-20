import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, ArrowRight } from "lucide-react";
import { db } from "@/shared/supabase/client";
import { useResource } from "@/shared/hooks/use-resource";
import { QueryState } from "@/shared/components/query-state";
import { useAuth } from "@/features/auth/auth-context";

const art = ["books", "blocks", "rainbow", "kite"] as const;
async function loadClasses() {
  const { data, error } = await db().from("classes")
    .select("*,enrollments(id,status),teacher_classes(profiles(full_name))")
    .order("school_year", { ascending: false }).order("name");
  if (error) throw new Error("Não foi possível carregar as turmas.");
  return data ?? [];
}
export default function ClassesList() {
  const { profile } = useAuth();
  const resource = useResource(`classes-list:${profile!.id}`, loadClasses);
  const [search, setSearch] = useState("");
  const [shift, setShift] = useState("all");
  const [status, setStatus] = useState("active");
  if (!resource.data || resource.error) return <QueryState {...resource} />;
  const classes = resource.data;
  const normalized = search.trim().toLocaleLowerCase("pt-BR");
  const filtered = classes.filter(c =>
    (shift === "all" || c.shift === shift) &&
    (status === "all" || (status === "active" ? c.active : !c.active)) &&
    `${c.name} ${c.grade_level} ${c.shift} ${c.school_year}`.toLocaleLowerCase("pt-BR").includes(normalized)
  );
  const shifts = [...new Set(classes.map(c => c.shift))];
  return <div className="classes-selection">
    <div className="classes-selection-heading">
      <div><span className="eyebrow">UM CAMINHO PARA CADA TURMA</span><h1>Minhas turmas</h1><p>Escolha uma turma para acessar os bimestres e o resultado final.</p></div>
      <Link className="button secondary" to="/portal/alunos"><Users size={17}/> Ver todos os alunos</Link>
    </div>
    <div className="classes-selection-filters">
      <label>Pesquisar turma<input type="search" aria-label="Pesquisar turmas" placeholder="Nome, etapa ou ano" value={search} onChange={e => setSearch(e.target.value)}/></label>
      <label>Turno<select value={shift} onChange={e => setShift(e.target.value)}><option value="all">Todos</option>{shifts.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
      <label>Situação<select value={status} onChange={e => setStatus(e.target.value)}><option value="active">Ativas</option><option value="all">Todas</option><option value="archived">Arquivadas</option></select></label>
    </div>
    <p className="classes-selection-count" aria-live="polite">{filtered.length} de {classes.length} turmas</p>
    {filtered.length ? <div className="classes-selection-grid">{filtered.map((c, i) => {
      const teachers = (c.teacher_classes ?? []).flatMap((link: { profiles: { full_name: string }[] | { full_name: string } | null }) => Array.isArray(link.profiles) ? link.profiles.map(p => p.full_name) : link.profiles ? [link.profiles.full_name] : []);
      return <Link to={`/portal/turmas/${c.id}`} className="selection-class-card" key={c.id} aria-label={`Abrir turma ${c.name}`}>
        <div className={`selection-class-art selection-art-${i % 4}`}><img src={`/images/playful/${art[i % art.length]}.svg`} alt="" width={144} height={144}/><span>{c.shift}</span></div>
        <div className="selection-class-copy"><small>{c.grade_level} · {c.school_year}</small><h2>{c.name}</h2><p>{teachers.join(", ") || "Equipe da escola"}</p><div><span><Users size={16}/>{(c.enrollments ?? []).filter((e: { status: string }) => e.status === "active").length} alunos</span><span className="selection-class-status">{c.active ? "Em andamento" : "Arquivada"}</span></div><strong>Escolher esta turma <ArrowRight size={17}/></strong></div>
      </Link>;
    })}</div> : <div className="empty"><Search/><h2>Nenhuma turma encontrada</h2><p>Altere os filtros para ver outras turmas.</p></div>}
  </div>;
}
